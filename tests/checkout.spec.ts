import { test, expect } from '../playwright/core';

const CUSTOMER = { firstName: 'John', lastName: 'Doe', postalCode: '12345' };

test.describe('Checkout', () => {
    test.beforeEach(async ({ app }) => {
        await app.login.goto();
        await app.login.login({ username: 'standard_user', password: 'secret_sauce' });
        await app.plp.products.first().addToCart();
        await app.plp.openCart();
    });

    test.describe('Checkout Info (Step 1)', () => {
        test.beforeEach(async ({ app }) => {
            await app.cart.checkout();
        });

        test('empty first name shows validation error', async ({ app }) => {
            await app.checkoutInfo.fill('', CUSTOMER.lastName, CUSTOMER.postalCode);
            await app.checkoutInfo.continue();
            await expect(app.checkoutInfo.errorMessage).toContainText('First Name is required');
        });

        test('empty last name shows validation error', async ({ app }) => {
            await app.checkoutInfo.fill(CUSTOMER.firstName, '', CUSTOMER.postalCode);
            await app.checkoutInfo.continue();
            await expect(app.checkoutInfo.errorMessage).toContainText('Last Name is required');
        });

        test('empty postal code shows validation error', async ({ app }) => {
            await app.checkoutInfo.fill(CUSTOMER.firstName, CUSTOMER.lastName, '');
            await app.checkoutInfo.continue();
            await expect(app.checkoutInfo.errorMessage).toContainText('Postal Code is required');
        });

        test('cancel returns to cart', async ({ app }) => {
            await app.checkoutInfo.cancel();
            await expect(app.cart.checkoutButton).toBeVisible();
        });

        test('valid info proceeds to overview', async ({ app }) => {
            await app.checkoutInfo.fill(CUSTOMER.firstName, CUSTOMER.lastName, CUSTOMER.postalCode);
            await app.checkoutInfo.continue();
            await expect(app.checkoutOverview.finishButton).toBeVisible();
        });
    });

    test.describe('Checkout Overview (Step 2)', () => {
        test.beforeEach(async ({ app }) => {
            await app.cart.checkout();
            await app.checkoutInfo.fill(CUSTOMER.firstName, CUSTOMER.lastName, CUSTOMER.postalCode);
            await app.checkoutInfo.continue();
        });

        test('overview shows the ordered item', async ({ app }) => {
            await expect(app.checkoutOverview.items.locator).toHaveCount(1);
        });

        test('overview shows subtotal, tax, and total', async ({ app }) => {
            await expect(app.checkoutOverview.subtotalLabel).toContainText('Item total: $');
            await expect(app.checkoutOverview.taxLabel).toContainText('Tax: $');
            await expect(app.checkoutOverview.totalLabel).toContainText('Total: $');
        });

        test('total equals subtotal plus tax', async ({ app }) => {
            const [subtotalText, taxText, totalText] = await Promise.all([
                app.checkoutOverview.subtotalLabel.textContent(),
                app.checkoutOverview.taxLabel.textContent(),
                app.checkoutOverview.totalLabel.textContent(),
            ]);
            const subtotal = parseFloat(subtotalText!.replace(/[^0-9.]/g, ''));
            const tax = parseFloat(taxText!.replace(/[^0-9.]/g, ''));
            const total = parseFloat(totalText!.replace(/[^0-9.]/g, ''));
            expect(total).toBeCloseTo(subtotal + tax, 2);
        });

        test('cancel from overview returns to inventory', async ({ app }) => {
            await app.checkoutOverview.cancel();
            await expect(app.plp.logo).toBeVisible();
        });
    });

    test.describe('Checkout Complete', () => {
        test.beforeEach(async ({ app }) => {
            await app.cart.checkout();
            await app.checkoutInfo.fill(CUSTOMER.firstName, CUSTOMER.lastName, CUSTOMER.postalCode);
            await app.checkoutInfo.continue();
            await app.checkoutOverview.finish();
        });

        test('shows order confirmation', async ({ app }) => {
            await expect(app.checkoutComplete.header).toContainText('Thank you');
        });

        test('shows completion message', async ({ app }) => {
            await expect(app.checkoutComplete.text).toBeVisible();
        });

        test('back to products returns to inventory', async ({ app }) => {
            await app.checkoutComplete.backToProducts();
            await expect(app.plp.logo).toBeVisible();
        });
    });

    test('complete purchase flow end-to-end', async ({ app }) => {
        await app.cart.checkout();
        await app.checkoutInfo.fill(CUSTOMER.firstName, CUSTOMER.lastName, CUSTOMER.postalCode);
        await app.checkoutInfo.continue();
        await app.checkoutOverview.finish();

        await expect(app.checkoutComplete.header).toContainText('Thank you');
    });
});
