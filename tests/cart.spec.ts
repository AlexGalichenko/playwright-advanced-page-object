import { test, expect } from '../playwright/core';

test.describe('Cart', () => {
    test.beforeEach(async ({ app }) => {
        await app.login.goto();
        await app.login.login({ username: 'standard_user', password: 'secret_sauce' });
    });

    test('added item appears in cart', async ({ app }) => {
        const product = app.plp.products.first();
        const productName = await product.getName();
        await product.addToCart();
        await app.plp.openCart();

        const cartItem = app.cart.items.first();
        await expect(cartItem.name).toHaveText(productName);
    });

    test('cart shows correct item count', async ({ app }) => {
        const items = await app.plp.products.all();
        await items[0].addToCart();
        await items[1].addToCart();
        await app.plp.openCart();

        const count = await app.cart.items.count();
        expect(count).toBe(2);
    });

    test('removing item from cart empties the cart', async ({ app }) => {
        await app.plp.products.first().addToCart();
        await app.plp.openCart();

        await app.cart.items.first().remove();
        const count = await app.cart.items.count();
        expect(count).toBe(0);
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
        const plpPrice = await product.getPrice();
        await product.addToCart();
        await app.plp.openCart();

        const cartPrice = await app.cart.items.first().getPrice();
        expect(cartPrice).toBe(plpPrice);
    });
});
