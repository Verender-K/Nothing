import { test, expect } from "@playwright/test";

import { UserAPI } from "../../api/UserAPI";
import { ArticleAPI } from "../../api/ArticleAPI";

import { LoginPage } from "../../pages/LoginPage";
import { ArticlePage } from "../../pages/ArticlePage";
import { EditorPage } from "../../pages/EditorPage";

import {
  generateUserData,
  generateArticleData,
  generateUpdatedArticleData,
} from "../../utils/testData";

test("Edit and delete an article and verify removal", async ({
  request,
  page,
}) => {
  const userAPI = new UserAPI(request);
  const articleAPI = new ArticleAPI(request);

  const loginPage = new LoginPage(page);
  const articlePage = new ArticlePage(page);
  const editorPage = new EditorPage(page);

  const userData = generateUserData();
  const articleData = generateArticleData();

  const updatedArticleData =
    generateUpdatedArticleData(articleData);

  // Step 1: Register user through API
  const user = await userAPI.registerUser(userData);

  // Step 2: Create article through API
  const originalArticle = await articleAPI.createArticle(
    articleData,
    user.token
  );

  expect(originalArticle.author.username)
    .toBe(userData.username);

  expect([...originalArticle.tagList].sort()).toEqual(
    [...articleData.tagList].sort()
  );

  console.log("Article creation verified through API");

  // Step 3: Login through UI
  await loginPage.goto();

  await loginPage.login(
    userData.email,
    userData.password
  );

  await loginPage.verifyLoggedInUser(
    userData.username
  );

  // Step 4: Open the existing article
  await articlePage.openUserProfile(
    userData.username
  );

  await articlePage.verifyArticleInList(articleData);

  await articlePage.openArticle(articleData.title);

  // Step 5: Edit article through UI
  await articlePage.editArticle();

  await editorPage.updateArticle(updatedArticleData);

  await editorPage.publishArticle();

  // Step 6: Verify updated article through UI
  await articlePage.verifyArticleDetails(
    updatedArticleData,
    userData.username
  );

  // Step 7: Retrieve the updated article slug
  const updatedSlug = editorPage.getArticleSlug();

  // Step 8: Verify updated article through API
  const updatedArticle = await articleAPI.getArticle(
    updatedSlug,
    user.token
  );

  expect(updatedArticle.slug).toBe(updatedSlug);

  expect(updatedArticle.title)
    .toBe(updatedArticleData.title);

  expect(updatedArticle.description)
    .toBe(updatedArticleData.description);

  expect(updatedArticle.body)
    .toBe(updatedArticleData.body);

  expect(updatedArticle.author.username)
    .toBe(userData.username);

  expect(
    [...updatedArticle.tagList].sort(),
    "Existing article tags should be retained after editing"
  ).toEqual(
    [...articleData.tagList].sort()
  );

  console.log("Article update verified through API");

  // Step 9: Verify updated article in profile
  await articlePage.openUserProfile(
    userData.username
  );

  await articlePage.verifyArticleInList(
    updatedArticleData
  );

  await articlePage.openArticle(
    updatedArticleData.title
  );

  console.log("Article update verified through UI");

  // Step 10: Delete article through UI
  await articlePage.deleteArticle();

  console.log("Article deleted successfully through UI");

  // Step 11: Verify article deletion through API
  await articleAPI.verifyArticleDeleted(
    updatedSlug,
    user.token
  );

  console.log("Article removal verified through API (404)");

  // Step 12: Verify article removal from profile
  await articlePage.openUserProfile(
    userData.username
  );

  await articlePage.verifyArticleRemoved(
    articleData.title,
    updatedArticleData.title
  );

  console.log("Article removal verified through UI");
});