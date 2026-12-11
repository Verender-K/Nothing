import { expect } from "@playwright/test";

export class ArticleAPI {
  constructor(request) {
    this.request = request;
    this.baseURL = process.env.API_BASE_URL;
  }

  // B1 - Create article
  async createArticle(articleData, token) {
    const response = await this.request.post(
      `${this.baseURL}/articles`,
      {
        headers: {
          Authorization: `Token ${token}`,
        },
        data: {
          article: articleData,
        },
      }
    );

    expect(response.ok()).toBeTruthy();

    const responseBody = await response.json();

    expect(responseBody.article.title)
      .toBe(articleData.title);

    expect(responseBody.article.description)
      .toBe(articleData.description);

    expect(responseBody.article.body)
      .toBe(articleData.body);

    expect(responseBody.article.slug).toBeTruthy();

    return responseBody.article;
  }

  // B2 - Retrieve article
  async getArticle(slug, token) {
    const response = await this.request.get(
      `${this.baseURL}/articles/${encodeURIComponent(slug)}`,
      {
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    expect(response.status()).toBe(200);

    const responseBody = await response.json();

    expect(responseBody.article).toBeDefined();

    return responseBody.article;
  }

  // B3 - Verify article deletion
  async verifyArticleDeleted(slug, token) {
    const response = await this.request.get(
      `${this.baseURL}/articles/${encodeURIComponent(slug)}`,
      {
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    expect(response.status()).toBe(404);
  }

  // B5 - Verify favorite status and count
  async verifyFavoriteStatus(
    slug,
    token,
    expectedStatus,
    expectedCount
  ) {
    const article = await this.getArticle(slug, token);

    console.log("Expected favorite status:", expectedStatus);
    console.log("Actual favorite status:", article.favorited);
    console.log("Expected count:", expectedCount);
    console.log("Actual count:", article.favoritesCount);

    expect(
      article.favorited,
      "Article favorite status is incorrect"
    ).toBe(expectedStatus);

    expect(
      article.favoritesCount,
      "Article favorites count is incorrect"
    ).toBe(expectedCount);

    return article;
  }
}