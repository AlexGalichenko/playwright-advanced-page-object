import { expect as baseExpect, test as baseTest } from '@playwright/test';
import { SauceDemo } from '../page_object/app';

interface Fixture {
    app: SauceDemo;
}

export const test = baseTest.extend<Fixture>({
    app: async ({ page, browser, context }, use) => use(new SauceDemo({ page, browser, context })),
});

export const expect = baseExpect.extend({

});