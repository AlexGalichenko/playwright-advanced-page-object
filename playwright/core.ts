import { expect as baseExpect, test as baseTest } from '@playwright/test';
import { SauceDemo } from '../page_object/app';
import { TestData } from '../test_data';

interface Fixture {
    app: SauceDemo;
    data: TestData;
}

export const test = baseTest.extend<Fixture>({
    app: async ({ page, browser, context }, use) => use(new SauceDemo({ page, browser, context })),
    data: async ({}, use) => use(new TestData())
});

export const expect = baseExpect.extend({

});