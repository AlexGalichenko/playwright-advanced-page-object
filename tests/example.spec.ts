import { test, expect } from '../playwright/core';

test('simple login', async ({ app }) => {
  await app.login.goto();
  await app.login.login({ username: 'standard_user', password: 'secret_sauce' });
  await expect(app.plp.logo).toBeVisible();
});