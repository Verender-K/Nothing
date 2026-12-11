import { test, expect } from "@playwright/test";

import { UserAPI } from "../../api/UserAPI";
import { ArticleAPI } from "../../api/ArticleAPI";

import { LoginPage } from "../../pages/LoginPage";
import { ArticlePage } from "../../pages/ArticlePage";
import { ProfilePage } from "../../pages/ProfilePage";

import {
  generateUserData,
  generateArticleData,
} from "../../utils/testData";

test("Favorite and unfavorite an article and verify count", async ({
  request,
  page,
}) => {
  const userAPI = new UserAPI(request);
  const articleAPI = new ArticleAPI(request);

  const loginPage = new LoginPage(page);
  const articlePage = new ArticlePage(page);
  const profilePage = new ProfilePage(page);

  const userData = generateUserData();
  const articleData = generateArticleData();

  // Step 1: Register user through API
  const user = await userAPI.registerUser(userData);

  expect(user.username).toBe(userData.username);

  console.log("User registered through API");

  // Step 2: Create article through API
  const article = await articleAPI.createArticle(
    articleData,
    user.token
  );

  expect(article.author.username).toBe(userData.username);

  console.log("Article created through API");

  // Step 3: Login through UI
  await loginPage.goto();

  await loginPage.login(
    userData.email,
    userData.password
  );

  await loginPage.verifyLoggedInUser(userData.username);

  console.log("User login verified through UI");

  // Step 4: Open user profile
  await articlePage.openUserProfile(userData.username);

  await profilePage.openMyPosts();

  await articlePage.verifyArticleInList(articleData);

  // Step 5: Verify initial favorite count through UI
  await profilePage.verifyFavoriteCount(
    articleData.title,
    0
  );

  console.log("Initial favorite count verified through UI: 0");

  // Verify initial status through API
  await articleAPI.verifyFavoriteStatus(
    article.slug,
    user.token,
    false,
    0
  );

  console.log("Initial favorite status verified through API");

  // Verify initial favorites list is empty
  await profilePage.openFavoritedPosts();

  await profilePage.verifyArticleAbsent(articleData.title);

  // Return to My Posts
  await profilePage.openMyPosts();

  await profilePage.verifyArticlePresent(articleData.title);

  // Step 6: Favorite article through UI
  // Capture the POST API response
  const [favoriteResponse] = await Promise.all([
    page.waitForResponse(response =>
      new URL(response.url()).pathname.endsWith(
        `/articles/${article.slug}/favorite`
      ) &&
      response.request().method() === "POST"
    ),

    profilePage.toggleFavorite(articleData.title),
  ]);

  expect(favoriteResponse.ok()).toBeTruthy();

  const favoriteBody = await favoriteResponse.json();

  // Verify POST API response
  expect(favoriteBody.article.slug).toBe(article.slug);
  expect(favoriteBody.article.favorited).toBe(true);
  expect(favoriteBody.article.favoritesCount).toBe(1);

  console.log("Favorite POST response verified through API");

  // Step 7: Verify updated favorite count through UI
  await profilePage.verifyFavoriteCount(
    articleData.title,
    1
  );

  console.log("Favorite count verified through UI: 1");

  // Retrieve authorization header from browser request
  const browserAuth = await favoriteResponse.request()
    .headerValue("authorization");

  // Prepare article GET endpoint
  const articleURL = new URL(favoriteResponse.url());

  articleURL.pathname = articleURL.pathname.replace(
    /\/favorite$/,
    ""
  );

  // Retrieve article using browser authentication context
  const favoriteGetResponse = await page.request.get(
    articleURL.toString(),
    {
      headers: browserAuth
        ? { Authorization: browserAuth }
        : {},
    }
  );

  expect(favoriteGetResponse.status()).toBe(200);

  const favoriteGetBody = await favoriteGetResponse.json();

  expect(favoriteGetBody.article.slug).toBe(article.slug);
  expect(favoriteGetBody.article.favorited).toBe(true);
  expect(favoriteGetBody.article.favoritesCount).toBe(1);

  console.log("Favorite status verified through GET API");
  console.log("Favorite count verified through GET API: 1");

  // Step 8: Verify article appears in Favorited Posts
  await profilePage.openFavoritedPosts();

  await profilePage.verifyArticlePresent(articleData.title);

  await profilePage.verifyFavoriteCount(
    articleData.title,
    1
  );

  console.log("Article verified in Favorited Posts");

  // Return to My Posts
  await profilePage.openMyPosts();

  await profilePage.verifyFavoriteCount(
    articleData.title,
    1
  );

  // Step 9: Unfavorite article through UI
  // Capture the DELETE API response
  const [unfavoriteResponse] = await Promise.all([
    page.waitForResponse(response =>
      new URL(response.url()).pathname.endsWith(
        `/articles/${article.slug}/favorite`
      ) &&
      response.request().method() === "DELETE"
    ),

    profilePage.toggleFavorite(articleData.title),
  ]);

  expect(unfavoriteResponse.ok()).toBeTruthy();

  const unfavoriteBody = await unfavoriteResponse.json();

  // Verify DELETE API response
  expect(unfavoriteBody.article.slug).toBe(article.slug);
  expect(unfavoriteBody.article.favorited).toBe(false);
  expect(unfavoriteBody.article.favoritesCount).toBe(0);

  console.log("Unfavorite DELETE response verified through API");

  // Step 10: Verify unfavorite count through UI
  await profilePage.verifyFavoriteCount(
    articleData.title,
    0
  );

  console.log("Unfavorite count verified through UI: 0");

  // Retrieve authorization header from unfavorite request
  const unfavoriteAuth = await unfavoriteResponse.request()
    .headerValue("authorization");

  // Verify unfavorite status using browser authentication
  const unfavoriteGetResponse = await page.request.get(
    articleURL.toString(),
    {
      headers: unfavoriteAuth
        ? { Authorization: unfavoriteAuth }
        : {},
    }
  );

  expect(unfavoriteGetResponse.status()).toBe(200);

  const unfavoriteGetBody =
    await unfavoriteGetResponse.json();

  expect(unfavoriteGetBody.article.slug).toBe(article.slug);
  expect(unfavoriteGetBody.article.favorited).toBe(false);
  expect(unfavoriteGetBody.article.favoritesCount).toBe(0);

  console.log("Unfavorite status verified through GET API");
  console.log("Unfavorite count verified through GET API: 0");

  // Step 11: Verify removal from Favorited Posts
  await profilePage.openFavoritedPosts();

  await profilePage.verifyArticleAbsent(articleData.title);

  console.log("Article removed from Favorited Posts");

  // Step 12: Verify original article still exists
  await profilePage.openMyPosts();

  await articlePage.verifyArticleInList(articleData);

  const existingArticle = await articleAPI.getArticle(
    article.slug,
    user.token
  );

  expect(existingArticle.slug).toBe(article.slug);
  expect(existingArticle.title).toBe(articleData.title);

  console.log("Original article still exists in UI and API");

  console.log("B5 completed successfully");
});