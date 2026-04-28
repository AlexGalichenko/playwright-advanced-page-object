import { test, expect } from '../playwright/core';

test.describe('Login', () => {
    test.beforeEach(async ({ app }) => {
        await app.login.goto();
    });

    test('standard user can log in', async ({ app }) => {
        await app.login.login({ username: 'standard_user', password: 'secret_sauce' });
        await expect(app.plp.logo).toBeVisible();
        await expect(app.plp.logo).toHaveText('Swag Labs');
    });

    test('locked out user sees error', async ({ app }) => {
        await app.login.login({ username: 'locked_out_user', password: 'secret_sauce' });
        await expect(app.login.errorMessage).toBeVisible();
        await expect(app.login.errorMessage).toContainText('locked out');
    });

    test('wrong password shows error', async ({ app }) => {
        await app.login.login({ username: 'standard_user', password: 'wrong_password' });
        await expect(app.login.errorMessage).toBeVisible();
        await expect(app.login.errorMessage).toContainText('do not match');
    });

    test('empty credentials shows error', async ({ app }) => {
        await app.login.loginButton.click();
        await expect(app.login.errorMessage).toBeVisible();
        await expect(app.login.errorMessage).toContainText('Username is required');
    });

    test('empty password shows error', async ({ app }) => {
        await app.login.username.fill('standard_user');
        await app.login.loginButton.click();
        await expect(app.login.errorMessage).toBeVisible();
        await expect(app.login.errorMessage).toContainText('Password is required');
    });
});
