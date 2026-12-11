import { test, expect } from "@playwright/test";

import { UserAPI } from "../../api/UserAPI";
import { ArticleAPI } from "../../api/ArticleAPI";
import { CommentAPI } from "../../api/CommentAPI";

import { LoginPage } from "../../pages/LoginPage";
import { ArticlePage } from "../../pages/ArticlePage";
import { CommentPage } from "../../pages/CommentPage";

import {
  generateUserData,
  generateArticleData,
  generateCommentData,
} from "../../utils/testData";

test("Add and delete a comment and verify removal", async ({
  request,
  page,
}) => {
  const userAPI = new UserAPI(request);
  const articleAPI = new ArticleAPI(request);
  const commentAPI = new CommentAPI(request);

  const loginPage = new LoginPage(page);
  const articlePage = new ArticlePage(page);
  const commentPage = new CommentPage(page);

  const userData = generateUserData();
  const articleData = generateArticleData();
  const commentData = generateCommentData();

  // Step 1: Register user through API
  const user = await userAPI.registerUser(userData);

  console.log("User registered through API");

  // Step 2: Create article through API
  const article = await articleAPI.createArticle(
    articleData,
    user.token
  );

  expect(article.author.username)
    .toBe(userData.username);

  console.log("Article created through API");

  // Step 3: Login through UI
  await loginPage.goto();

  await loginPage.login(
    userData.email,
    userData.password
  );

  await loginPage.verifyLoggedInUser(
    userData.username
  );

  console.log("User login verified through UI");

  // Step 4: Open the created article
  await articlePage.openUserProfile(
    userData.username
  );

  await articlePage.verifyArticleInList(articleData);

  await articlePage.openArticle(articleData.title);

  await articlePage.verifyArticleDetails(
    articleData,
    userData.username
  );

  // Verify that the new article has no comments
  const originalComments = await commentAPI.getComments(
    article.slug,
    user.token
  );

  expect(originalComments).toHaveLength(0);

  // Step 5: Add comment through UI
  await commentPage.addComment(commentData.body);

  // Step 6: Verify comment through UI
  await commentPage.verifyComment(
    commentData.body,
    userData.username
  );

  console.log("Comment creation verified through UI");

  // Step 7: Verify comment through API
  const createdComment =
    await commentAPI.verifyCommentCreated(
      article.slug,
      user.token,
      commentData,
      userData.username
    );

  console.log("Comment creation verified through API");
  console.log("Created comment ID:", createdComment.id);

  // Step 8: Delete comment through UI
  await commentPage.deleteComment(commentData.body);

  // Step 9: Verify comment removal through UI
  await commentPage.verifyCommentRemoved(
    commentData.body
  );

  console.log("Comment removal verified through UI");

  // Step 10: Verify comment removal through API
  await commentAPI.verifyCommentDeleted(
    article.slug,
    user.token,
    createdComment
  );

  console.log("Comment removal verified through API");

  // Step 11: Verify original article still exists
  const existingArticle = await articleAPI.getArticle(
    article.slug,
    user.token
  );

  expect(existingArticle.slug).toBe(article.slug);

  expect(existingArticle.title).toBe(articleData.title);

  expect(existingArticle.description)
    .toBe(articleData.description);

  expect(existingArticle.body).toBe(articleData.body);

  await articlePage.verifyArticleDetails(
    articleData,
    userData.username
  );

  console.log("Original article still exists in UI and API");
});