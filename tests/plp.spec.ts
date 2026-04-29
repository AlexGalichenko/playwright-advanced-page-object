import { test, expect } from '../playwright/core';

const PRODUCTS_AZ = [
    'Sauce Labs Backpack',
    'Sauce Labs Bike Light',
    'Sauce Labs Bolt T-Shirt',
    'Sauce Labs Fleece Jacket',
    'Sauce Labs Onesie',
    'Test.allTheThings() T-Shirt (Red)',
];

const PRICES_LOW_HIGH = ['$7.99', '$9.99', '$15.99', '$15.99', '$29.99', '$49.99'];

test.describe('Product Listing Page', () => {
    test.beforeEach(async ({ app }) => {
        await app.login.goto();
        await app.login.login({ username: 'standard_user', password: 'secret_sauce' });
    });

    test('shows 6 products', async ({ app }) => {
        await expect(app.plp.products.locator).toHaveCount(6);
    });

    test('each product has name, price, and add-to-cart button', async ({ app }) => {
        await expect(app.plp.products.locator.locator('.inventory_item_name')).toHaveCount(6);
        await expect(app.plp.products.locator.locator('.inventory_item_price')).toHaveCount(6);
        await expect(app.plp.products.locator.locator('button[data-test^="add-to-cart"]')).toHaveCount(6);
    });

    test('sort A to Z shows products in alphabetical order', async ({ app }) => {
        await app.plp.sortBy('az');
        await expect(app.plp.products.locator.locator('.inventory_item_name')).toHaveText(PRODUCTS_AZ);
    });

    test('sort Z to A shows products in reverse alphabetical order', async ({ app }) => {
        await app.plp.sortBy('za');
        await expect(app.plp.products.locator.locator('.inventory_item_name')).toHaveText([...PRODUCTS_AZ].reverse());
    });

    test('sort price low to high shows cheapest product first', async ({ app }) => {
        await app.plp.sortBy('lohi');
        await expect(app.plp.products.locator.locator('.inventory_item_price')).toHaveText(PRICES_LOW_HIGH);
    });

    test('sort price high to low shows most expensive product first', async ({ app }) => {
        await app.plp.sortBy('hilo');
        await expect(app.plp.products.locator.locator('.inventory_item_price')).toHaveText([...PRICES_LOW_HIGH].reverse());
    });

    test('adding item to cart shows badge with count 1', async ({ app }) => {
        await app.plp.products.first().addToCart();
        await expect(app.plp.cartBadge).toHaveText('1');
    });

    test('adding two items shows badge with count 2', async ({ app }) => {
        await app.plp.products.first().addToCart();
        await app.plp.products.nth(1).addToCart();
        await expect(app.plp.cartBadge).toHaveText('2');
    });

    test('add-to-cart button changes to remove after adding', async ({ app }) => {
        const product = app.plp.products.first();
        await product.addToCart();
        await expect(product.removeButton).toBeVisible();
        await expect(product.addToCartButton).not.toBeVisible();
    });

    test('removing item from PLP updates badge count', async ({ app }) => {
        const product = app.plp.products.first();
        await product.addToCart();
        await expect(app.plp.cartBadge).toHaveText('1');
        await product.remove();
        await expect(app.plp.cartBadge).not.toBeVisible();
    });
});
