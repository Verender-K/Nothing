import { randomUUID } from "node:crypto";

export function generateUserData() {
  const uniqueId = randomUUID();

  if (!process.env.TEST_PASSWORD) {
    throw new Error("TEST_PASSWORD is missing in .env");
  }

  return {
    username: `user${uniqueId.replace(/-/g, "").slice(0, 16)}`,
    email: `testuser-${uniqueId}@example.com`,
    password: process.env.TEST_PASSWORD,
  };
}

export function generateArticleData() {
  const uniqueId = randomUUID();

  return {
    title: `Playwright Article ${uniqueId}`,
    description: "Article created through API automation",
    body: "This article is created using Playwright API testing.",
    tagList: ["Playwright", "Automation", "QA"],
  };
}

export function generateUpdatedArticleData(articleData) {
  return {
    title: `Updated ${articleData.title}`,
    description: "Updated article description",
    body: "This article has been updated through UI automation.",
    tagList: [...articleData.tagList],
  };
}

export function generateCommentData() {
  return {
    body: `Playwright test comment ${randomUUID()}`,
  };
}