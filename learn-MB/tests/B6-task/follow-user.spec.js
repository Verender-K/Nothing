import { test, expect } from "@playwright/test";

import { UserAPI } from "../../api/UserAPI";

import { LoginPage } from "../../pages/LoginPage";
import { FollowPage } from "../../pages/FollowPage";

import { generateUserData } from "../../utils/testData";

test("Follow another user using two browser contexts", async ({
  browser,
  request,
  baseURL,
}) => {
  const userAPI = new UserAPI(request);

  // Step 1: Generate independent test data
  const userAData = generateUserData();
  const userBData = generateUserData();

  // Step 2: Register User A through API
  const userA = await userAPI.registerUser(userAData);

  expect(userA.username).toBe(userAData.username);

  console.log("User A registered through API");

  // Step 3: Register User B through API
  const userB = await userAPI.registerUser(userBData);

  expect(userB.username).toBe(userBData.username);

  expect(userA.username).not.toBe(userB.username);

  console.log("User B registered through API");
  console.log("Two independent users verified");

  // Step 4: Create independent browser contexts
  const contextA = await browser.newContext({
    baseURL,
  });

  let contextB;

  try {
    contextB = await browser.newContext({
      baseURL,
    });

    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    console.log("Two independent browser contexts created");

    // Initialize Page Objects
    const loginPageA = new LoginPage(pageA);
    const loginPageB = new LoginPage(pageB);

    const followPageA = new FollowPage(pageA);
    const followPageB = new FollowPage(pageB);

    // Step 5: Login User A through UI
    await loginPageA.goto();

    await loginPageA.login(
      userAData.email,
      userAData.password
    );

    await loginPageA.verifyLoggedInUser(
      userAData.username
    );

    console.log("User A login verified in Context A");

    // Step 6: Login User B through UI
    await loginPageB.goto();

    await loginPageB.login(
      userBData.email,
      userBData.password
    );

    await loginPageB.verifyLoggedInUser(
      userBData.username
    );

    console.log("User B login verified in Context B");

    // Step 7: User B opens their own profile
    const ownProfile = await followPageB.openProfile(
      userBData.username
    );

    expect(ownProfile.username).toBe(userBData.username);

    console.log("User B profile verified in Context B");

    // Step 8: User A opens User B's profile
    const initialProfile = await followPageA.openProfile(
      userBData.username
    );

    expect(initialProfile.username)
      .toBe(userBData.username);

    expect(initialProfile.following).toBe(false);

    console.log("Initial following status verified through API: false");

    // Verify Follow button through UI
    await followPageA.verifyFollowButton(
      userBData.username,
      false
    );

    console.log("Follow button verified through UI");

    // Step 9: User A follows User B through UI
    const followedProfile = await followPageA.followUser(
      userBData.username
    );

    // Verify POST API response
    expect(followedProfile.username)
      .toBe(userBData.username);

    expect(followedProfile.following).toBe(true);

    console.log("User A successfully followed User B");
    console.log("POST following status verified through API: true");

    // Step 10: Verify button changes to Unfollow
    await followPageA.verifyFollowButton(
      userBData.username,
      true
    );

    console.log("Unfollow button verified through UI");

    // Step 11: Reopen profile to verify persistence
    const updatedProfile = await followPageA.openProfile(
      userBData.username
    );

    expect(updatedProfile.username)
      .toBe(userBData.username);

    expect(updatedProfile.following).toBe(true);

    console.log("GET following status verified through API: true");

    // Verify Unfollow button after reopening
    await followPageA.verifyFollowButton(
      userBData.username,
      true
    );

    console.log("Follow status persisted after reopening profile");

    // Step 12: Verify both sessions remain independent
    await loginPageA.verifyLoggedInUser(
      userAData.username
    );

    await loginPageB.verifyLoggedInUser(
      userBData.username
    );

    console.log("User A session remains active");
    console.log("User B session remains active");
    console.log("Browser context isolation verified");

  } finally {
    // Step 13: Close browser contexts
    await Promise.all([
      contextA.close(),
      contextB?.close(),
    ]);

    console.log("Both browser contexts closed");
  }

  console.log("B6 completed successfully");
});