import { expect } from "@playwright/test";

export class ArticlePage {
  constructor(page) {
    this.page = page;

    this.editArticleLink = page.getByRole("link", {
      name: /Edit Article/i,
    }).first();

    this.deleteArticleButton = page.getByRole("button", {
      name: /Delete Article/i,
    }).first();

    this.myArticlesTab = page.getByRole("link", {
      name: "My Posts",
      exact: true,
    });

    this.emptyArticlesMessage = page.getByText(
      "No articles are here... yet.",
      { exact: true }
    );
  }

  async openUserProfile(username) {
    await this.page.getByRole("link", {
      name: username,
      exact: true,
    }).first().click();
  }

  async verifyArticleInList(articleData) {
    await expect(
      this.page.getByRole("heading", {
        name: articleData.title,
        exact: true,
      })
    ).toBeVisible();

    await expect(
      this.page.getByText(articleData.description, {
        exact: true,
      })
    ).toBeVisible();
  }

  async openArticle(title) {
    await this.page.getByRole("heading", {
      name: title,
      exact: true,
    }).click();
  }

  async verifyArticleDetails(articleData, username) {
    await expect(
      this.page.getByRole("heading", {
        name: articleData.title,
        exact: true,
      })
    ).toBeVisible();

    await expect(
      this.page.getByText(articleData.body, {
        exact: true,
      })
    ).toBeVisible();

    await expect(
      this.page.getByRole("link", {
        name: username,
        exact: true,
      }).first()
    ).toBeVisible();
  }

  // B3 - Edit article
  async editArticle() {
    await expect(this.editArticleLink).toBeVisible();

    await this.editArticleLink.click();

    await expect(this.page).toHaveURL(/\/editor\//);
  }

  // B3 - Delete article
  async deleteArticle() {
    await expect(this.deleteArticleButton).toBeVisible();

    await this.deleteArticleButton.click();

    await expect(this.page).not.toHaveURL(
      /\/article\//
    );
  }

  // B3 - Verify article is removed from profile
  async verifyArticleRemoved(originalTitle, updatedTitle) {
    await expect(this.myArticlesTab).toBeVisible();

    await this.myArticlesTab.click();

    await expect(this.emptyArticlesMessage).toBeVisible();

    await expect(
      this.page.getByRole("heading", {
        name: originalTitle,
        exact: true,
      })
    ).toHaveCount(0);

    await expect(
      this.page.getByRole("heading", {
        name: updatedTitle,
        exact: true,
      })
    ).toHaveCount(0);
  }
}