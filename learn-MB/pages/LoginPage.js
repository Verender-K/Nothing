import { expect } from "@playwright/test";

export class LoginPage {
  constructor(page) {
    this.page = page;

    this.emailInput = page.getByPlaceholder("Email", {
      exact: true,
    });

    this.passwordInput = page.getByPlaceholder("Password", {
      exact: true,
    });

    this.loginButton = page.getByRole("button", {
      name: "Sign in",
      exact: true,
    });
  }

  async goto() {
    await this.page.goto("/login");

    await expect(this.emailInput).toBeVisible();
  }

  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async verifyLoggedInUser(username) {
    await expect(
      this.page.getByRole("link", {
        name: username,
        exact: true,
      }).first()
    ).toBeVisible();
  }
}