import { Expect, Locator, Page, expect } from '@playwright/test';

type ComponentClass<T> = new (locator: Locator) => T;

class ComponentBuilder {
    constructor(private locator: Locator) {}

    of<T>(componentClass: ComponentClass<T>): T {
        return new componentClass(this.locator);
    }
}

export function component(locator: Locator): ComponentBuilder {
    return new ComponentBuilder(locator);
}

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
