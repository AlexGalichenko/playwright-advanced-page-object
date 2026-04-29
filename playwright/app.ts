import { Page, Browser, BrowserContext, expect, Expect, FrameLocator } from '@playwright/test';

export class App {
    page: Page;
    browser: Browser;
    context: BrowserContext;
    expect: Expect;
    root: Page | FrameLocator;

    constructor({ page, browser, context }: { page: Page; browser: Browser; context: BrowserContext }) {
        this.root = this.page = page;
        this.browser = browser;
        this.context = context;
        this.expect = expect;
    }

    async switchWindow(predicate: (page: Page, index: number, pages: Page[]) => boolean): Promise<void> {
        const prototype = Object.getPrototypeOf(this);
        await this.expect.poll(() => this.context.pages().find(predicate), { intervals: [1000] }).not.toBeFalsy();
        const newPage = this.context.pages().find(predicate)!;
        await newPage.bringToFront();
        this.page = newPage;
    }

    async switchWindowByIndex(index: number): Promise<void> {
        await this.switchWindow((_, i) => i === index);
    }

    async sleep(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(() => resolve(), ms));
    }
}
