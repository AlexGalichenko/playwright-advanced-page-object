import { Expect, Locator, Page, expect } from '@playwright/test';

export class Component {
    locator: Locator;
    page: Page;
    root: Locator;
    expect: Expect;

    constructor(baseLocator: Locator) {
        this.locator = baseLocator;
        this.page = this.locator.page();
        this.root = this.locator.locator('xpath=./ancestor-or-self::html');
        this.expect = expect;
    }
}
