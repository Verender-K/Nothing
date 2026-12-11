import { test, expect } from "@playwright/test";

import { UserAPI } from "../../api/UserAPI";
import { ArticleAPI } from "../../api/ArticleAPI";

import { LoginPage } from "../../pages/LoginPage";
import { EditorPage } from "../../pages/EditorPage";

import {
  generateUserData,
  generateArticleData,
} from "../../utils/testData";

test("Create article through UI and verify through API", async ({
  request,
  page,
}) => {
  const userAPI = new UserAPI(request);
  const articleAPI = new ArticleAPI(request);

  const loginPage = new LoginPage(page);
  const editorPage = new EditorPage(page);

  const userData = generateUserData();
  const articleData = generateArticleData();

  // Step 1: Register user through API
  const user = await userAPI.registerUser(userData);

  // Step 2: Login through UI
  await loginPage.goto();

  await loginPage.login(
    userData.email,
    userData.password
  );

  await loginPage.verifyLoggedInUser(
    userData.username
  );

  // Step 3: Open article editor
  await editorPage.openEditor();

  // Step 4: Enter article details
  await editorPage.fillArticle(articleData);

  // Step 5: Publish article through UI
  await editorPage.publishArticle();

  // Step 6: Retrieve article slug
  const slug = editorPage.getArticleSlug();

  // Step 7: Retrieve article through API
  const article = await articleAPI.getArticle(
    slug,
    user.token
  );

  // Step 8: Verify article details
  expect(article.slug).toBe(slug);

  expect(article.title).toBe(articleData.title);

  expect(article.description)
    .toBe(articleData.description);

  expect(article.body).toBe(articleData.body);

  expect([...article.tagList].sort()).toEqual(
    [...articleData.tagList].sort()
  );

  expect(article.author.username)
    .toBe(userData.username);

  console.log("Article verified through API");
  console.log("Article title:", article.title);
  console.log("Article slug:", article.slug);
});