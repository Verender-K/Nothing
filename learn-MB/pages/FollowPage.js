import { expect } from "@playwright/test";

export class FollowPage {
  constructor(page) {
    this.page = page;
  }

  getProfileHeading(username) {
    return this.page.getByRole("heading", {
      name: username,
      exact: true,
    });
  }

  getFollowButton(username, following) {
    const action = following ? "Unfollow" : "Follow";

    return this.page.getByRole("button", {
      name: new RegExp(`\\b${action}\\s+${username}\\s*$`, "i"),
    });
  }

  async openProfile(username) {
    const [response] = await Promise.all([
      this.page.waitForResponse(response =>
        new URL(response.url()).pathname.endsWith(
          `/profiles/${encodeURIComponent(username)}`
        ) &&
        response.request().method() === "GET"
      ),

      this.page.goto(
        `/profile/${encodeURIComponent(username)}`
      ),
    ]);

    expect(
      response.ok(),
      `Profile retrieval status: ${response.status()}`
    ).toBeTruthy();

    const responseBody = await response.json();

    expect(responseBody.profile.username).toBe(username);

    await expect(
      this.getProfileHeading(username)
    ).toBeVisible();

    return responseBody.profile;
  }

  async verifyFollowButton(username, following) {
    await expect(
      this.getFollowButton(username, following)
    ).toBeVisible();
  }

  async followUser(username) {
    const followButton = this.getFollowButton(
      username,
      false
    );

    await expect(followButton).toBeVisible();
    await expect(followButton).toBeEnabled();

    const [response] = await Promise.all([
      this.page.waitForResponse(response =>
        new URL(response.url()).pathname.endsWith(
          `/profiles/${encodeURIComponent(username)}/follow`
        ) &&
        response.request().method() === "POST"
      ),

      followButton.click(),
    ]);

    expect(
      response.ok(),
      `Follow request status: ${response.status()}`
    ).toBeTruthy();

    const responseBody = await response.json();

    return responseBody.profile;
  }
}