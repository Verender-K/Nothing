import { test, expect } from "@playwright/test";

import { UserAPI } from "../../api/UserAPI";
import { ArticleAPI } from "../../api/ArticleAPI";

import { LoginPage } from "../../pages/LoginPage";
import { ArticlePage } from "../../pages/ArticlePage";

import {
  generateUserData,
  generateArticleData,
} from "../../utils/testData";

test("Create a user and article through API and verify in UI", async ({
  request,
  page,
}) => {
  const userAPI = new UserAPI(request);
  const articleAPI = new ArticleAPI(request);

  const loginPage = new LoginPage(page);
  const articlePage = new ArticlePage(page);

  const userData = generateUserData();
  const articleData = generateArticleData();

  // Step 1: Register user through API
  const user = await userAPI.registerUser(userData);

  // Step 2: Create article through API
  const article = await articleAPI.createArticle(
    articleData,
    user.token
  );

  expect(article.author.username).toBe(userData.username);

  // Step 3: Login through UI
  await loginPage.goto();

  await loginPage.login(
    userData.email,
    userData.password
  );

  await loginPage.verifyLoggedInUser(userData.username);
  // Step 4: Open user profile
  await articlePage.openUserProfile(userData.username);

  // Step 5: Verify article appears in the list
  await articlePage.verifyArticleInList(articleData);

  // Step 6: Open article
  await articlePage.openArticle(articleData.title);

  // Step 7: Verify article details
  await articlePage.verifyArticleDetails(
    articleData,
    userData.username
  );

  console.log("Article verified:", articleData.title);
});