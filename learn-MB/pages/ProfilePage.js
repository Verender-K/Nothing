import { expect } from "@playwright/test";

export class ProfilePage {
  constructor(page) {
    this.page = page;

    this.myPostsTab = page.getByRole("link", {
      name: "My Posts",
      exact: true,
    });

    this.favoritedPostsTab = page.getByRole("link", {
      name: "Favorited Posts",
      exact: true,
    });

    this.emptyArticlesMessage = page.getByText(
      "No articles are here... yet.",
      { exact: true }
    );
  }

  getArticleHeading(title) {
    return this.page.getByRole("heading", {
      name: title,
      exact: true,
    });
  }

  getArticleCard(title) {
    return this.page.locator(".article-preview").filter({
      has: this.getArticleHeading(title),
    });
  }

  getFavoriteButton(title) {
    return this.getArticleCard(title).getByRole("button", {
      name: /\d+$/,
    });
  }

  async openMyPosts() {
    await expect(this.myPostsTab).toBeVisible();

    await this.myPostsTab.click();
  }

  async openFavoritedPosts() {
    await expect(this.favoritedPostsTab).toBeVisible();

    await this.favoritedPostsTab.click();

    await expect(this.page).toHaveURL(/\/favorites/);
  }

  async verifyArticlePresent(title) {
    await expect(
      this.getArticleHeading(title)
    ).toBeVisible();
  }

  async verifyFavoriteCount(title, expectedCount) {
    const favoriteButton = this.getFavoriteButton(title);

    await expect(favoriteButton).toBeVisible();

    await expect(favoriteButton).toHaveText(
      new RegExp(`\\b${expectedCount}\\s*$`)
    );
  }

  async toggleFavorite(title) {
    const favoriteButton = this.getFavoriteButton(title);

    await expect(favoriteButton).toBeEnabled();

    await favoriteButton.click();
  }

  async verifyArticleAbsent(title) {
    await expect(
      this.emptyArticlesMessage
    ).toBeVisible();

    await expect(
      this.getArticleHeading(title)
    ).toHaveCount(0);
  }
}