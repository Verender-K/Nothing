import { expect } from "@playwright/test";

export class EditorPage {
    constructor(page) {
        this.page = page;

        this.newArticleLink = page.getByRole("link", {
            name: /New Article/i,
        });

        this.titleInput = page.getByPlaceholder("Article Title");

        this.descriptionInput = page.getByPlaceholder(
            "What's this article about?"
        );

        this.bodyInput = page.getByPlaceholder(
            "Write your article (in markdown)"
        );

        this.tagInput = page.getByPlaceholder("Enter tags");

        this.publishButton = page.getByRole("button", {
            name: "Publish Article",
            exact: true,
        });
    }

    async openEditor() {
        await this.newArticleLink.click();

        await expect(this.titleInput).toBeVisible();
    }

    async fillArticle(articleData) {
        await this.titleInput.fill(articleData.title);

        await this.descriptionInput.fill(
            articleData.description
        );

        await this.bodyInput.fill(articleData.body);

        for (const tag of articleData.tagList) {
            await this.tagInput.fill(tag);
            await this.tagInput.press("Enter");
        }
    }

    async publishArticle() {
        await this.publishButton.click();

        await expect(this.page).toHaveURL(
            /\/article\/[^/?#]+/
        );
    }

    getArticleSlug() {
        const articleURL = this.page.url();

        const match = articleURL.match(
            /\/article\/([^/?#]+)/
        );

        if (!match) {
            throw new Error("Article slug not found in URL");
        }

        return decodeURIComponent(match[1]);
    }

    async updateArticle(articleData) {
        await expect(this.titleInput).toBeVisible();

        // Verify existing tags are loaded before editing
        for (const tag of articleData.tagList) {
            await expect(
                this.page.getByText(tag, { exact: true })
            ).toBeVisible();
        }

        await this.titleInput.fill(articleData.title);

        await this.descriptionInput.fill(
            articleData.description
        );

        await this.bodyInput.fill(articleData.body);

        // Verify tags are retained before publishing
        for (const tag of articleData.tagList) {
            await expect(
                this.page.getByText(tag, { exact: true })
            ).toBeVisible();
        }
    }
}