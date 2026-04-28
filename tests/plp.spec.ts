import { test, expect } from '../playwright/core';

test.describe('Product Listing Page', () => {
    test.beforeEach(async ({ app }) => {
        await app.login.goto();
        await app.login.login({ username: 'standard_user', password: 'secret_sauce' });
    });

    test('shows 6 products', async ({ app }) => {
        const count = await app.plp.products.count();
        expect(count).toBe(6);
    });

    test('each product has name, price, and add-to-cart button', async ({ app }) => {
        const items = await app.plp.products.all();
        for (const item of items) {
            await expect(item.name).toBeVisible();
            await expect(item.price).toBeVisible();
            await expect(item.addToCartButton).toBeVisible();
        }
    });

    test('sort A to Z shows products in alphabetical order', async ({ app }) => {
        await app.plp.sortBy('az');
        const items = await app.plp.products.all();
        const names = await Promise.all(items.map((item) => item.getName()));
        expect(names).toEqual([...names].sort());
    });

    test('sort Z to A shows products in reverse alphabetical order', async ({ app }) => {
        await app.plp.sortBy('za');
        const items = await app.plp.products.all();
        const names = await Promise.all(items.map((item) => item.getName()));
        expect(names).toEqual([...names].sort().reverse());
    });

    test('sort price low to high shows cheapest product first', async ({ app }) => {
        await app.plp.sortBy('lohi');
        const items = await app.plp.products.all();
        const prices = await Promise.all(items.map((item) => item.getPrice()));
        const sorted = [...prices].sort((a, b) => a - b);
        expect(prices).toEqual(sorted);
    });

    test('sort price high to low shows most expensive product first', async ({ app }) => {
        await app.plp.sortBy('hilo');
        const items = await app.plp.products.all();
        const prices = await Promise.all(items.map((item) => item.getPrice()));
        const sorted = [...prices].sort((a, b) => b - a);
        expect(prices).toEqual(sorted);
    });

    test('adding item to cart shows badge with count 1', async ({ app }) => {
        await app.plp.products.first().addToCart();
        await expect(app.plp.cartBadge).toBeVisible();
        await expect(app.plp.cartBadge).toHaveText('1');
    });

    test('adding two items shows badge with count 2', async ({ app }) => {
        const items = await app.plp.products.all();
        await items[0].addToCart();
        await items[1].addToCart();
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
