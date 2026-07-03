import { test, expect } from '../playwright/core';

test.describe('Cart', () => {
    test.beforeEach(async ({ app }) => {
        await app.login.goto();
        await app.login.login({ username: 'standard_user', password: 'secret_sauce' });
    });

    test('added item appears in cart', async ({ app, data }) => {
        await app.plp.products.first().addToCart();
        await app.plp.openCart();

        await expect(app.cart.items.locator).toHaveCount(1);
        await expect(app.cart.items.first().name).toHaveText('Sauce Labs Backpack');
    });

    test('cart shows correct item count', async ({ app }) => {
        await app.plp.products.first().addToCart();
        await app.plp.products.nth(1).addToCart();
        await app.plp.openCart();

        await expect(app.cart.items.locator).toHaveCount(2);
    });

    test('removing item from cart empties the cart', async ({ app }) => {
        await app.plp.products.first().addToCart();
        await app.plp.openCart();

        await app.cart.items.first().remove();
        await expect(app.cart.items.locator).toHaveCount(0);
    });

    test('removing item from cart removes badge', async ({ app }) => {
        await app.plp.products.first().addToCart();
        await app.plp.openCart();

        await app.cart.items.first().remove();
        await expect(app.cart.cartBadge).not.toBeVisible();
    });

    test('continue shopping returns to product listing', async ({ app }) => {
        await app.plp.products.first().addToCart();
        await app.plp.openCart();
        await app.cart.continueShopping();

        await expect(app.plp.logo).toBeVisible();
    });

    test('cart preserves item price', async ({ app }) => {
        const product = app.plp.products.first();
        const priceText = await product.price.textContent();
        await product.addToCart();
        await app.plp.openCart();

        await expect(app.cart.items.first().price).toHaveText(priceText!);
    });
});
