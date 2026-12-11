import { expect } from "@playwright/test";

export class CommentAPI {
  constructor(request) {
    this.request = request;
    this.baseURL = process.env.API_BASE_URL;
  }

  async getComments(slug, token) {
    const response = await this.request.get(
      `${this.baseURL}/articles/${encodeURIComponent(slug)}/comments`,
      {
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    expect(
      response.status(),
      "Failed to retrieve article comments"
    ).toBe(200);

    const responseBody = await response.json();

    expect(Array.isArray(responseBody.comments))
      .toBeTruthy();

    return responseBody.comments;
  }

  async verifyCommentCreated(slug, token, commentData, username) {
    const comments = await this.getComments(slug, token);

    const matchingComments = comments.filter(
      (comment) => comment.body === commentData.body
    );

    expect(matchingComments).toHaveLength(1);

    const comment = matchingComments[0];

    expect(comment.body).toBe(commentData.body);

    expect(comment.author.username).toBe(username);

    expect(comment.id).toBeTruthy();

    return comment;
  }

  async verifyCommentDeleted(slug, token, deletedComment) {
    const comments = await this.getComments(slug, token);

    expect(
      comments.some(
        (comment) => comment.id === deletedComment.id
      )
    ).toBe(false);

    expect(
      comments.some(
        (comment) => comment.body === deletedComment.body
      )
    ).toBe(false);
  }
}