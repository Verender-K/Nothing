import { expect } from "@playwright/test";

export class UserAPI {
  constructor(request) {
    this.request = request;
    this.baseURL = process.env.API_BASE_URL;
  }

  async registerUser(userData) {
    const response = await this.request.post(
      `${this.baseURL}/users`,
      {
        data: {
          user: userData,
        },
      }
    );

    expect(response.ok(), `Registration status: ${response.status()}`)
      .toBeTruthy();

    const responseBody = await response.json();

    expect(responseBody.user.email).toBe(userData.email);
    expect(responseBody.user.username).toBe(userData.username);
    expect(responseBody.user.token).toBeTruthy();

    return responseBody.user;
  }
}