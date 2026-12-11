import { expect } from "@playwright/test";

export class CommentPage {
  constructor(page) {
    this.page = page;

    this.commentInput = page.getByRole("textbox", {
      name: "Write a comment...",
    });

    this.postCommentButton = page.getByRole("button", {
      name: "Post Comment",
      exact: true,
    });
  }

  getCommentText(commentBody) {
    return this.page.getByText(commentBody, {
      exact: true,
    });
  }

  getCommentCard(commentBody) {
    return this.page.locator(".card").filter({
      has: this.getCommentText(commentBody),
    });
  }

  async addComment(commentBody) {
    await expect(this.commentInput).toBeVisible();

    await this.commentInput.fill(commentBody);

    await expect(this.postCommentButton).toBeEnabled();

    await this.postCommentButton.click();
  }

  async verifyComment(commentBody, username) {
    const commentCard = this.getCommentCard(commentBody);

    await expect(commentCard).toHaveCount(1);

    await expect(
      this.getCommentText(commentBody)
    ).toBeVisible();

    await expect(
      commentCard.getByRole("link", {
        name: username,
        exact: true,
      })
    ).toBeVisible();
  }

  async deleteComment(commentBody) {
    const commentCard = this.getCommentCard(commentBody);

    const deleteButton = commentCard.locator(
      "i.ion-trash-a"
    );

    await expect(deleteButton).toBeVisible();

    await deleteButton.click();
  }

  async verifyCommentRemoved(commentBody) {
    await expect(
      this.getCommentText(commentBody)
    ).toHaveCount(0);
  }
}