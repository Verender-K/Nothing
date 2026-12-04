import { test, expect } from "@playwright/test";

test("Verify Conduit application is accessible", async ({ page }) => {
  const response = await page.goto("/");

  expect(response.status()).toBe(200);
 await page.pause();
  await expect(page).toHaveTitle(/conduit/i);

  console.log("Conduit frontend is accessible");
});