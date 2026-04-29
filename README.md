# Playwright Advanced Page Object Framework

A TypeScript framework for Playwright that structures test code around three building blocks: **App**, **Component**, and **Collection**. The goal is to keep test files free of selectors and page mechanics, and to express all UI interactions through a typed object graph.

## Table of Contents

- [Installation](#installation)
- [Project Structure](#project-structure)
- [Core Concepts](#core-concepts)
  - [App](#app)
  - [Component](#component)
  - [Collection](#collection)
  - [Test Fixture](#test-fixture)
- [Building Page Objects](#building-page-objects)
  - [1. Define components](#1-define-components)
  - [2. Compose an App class](#2-compose-an-app-class)
  - [3. Register the fixture](#3-register-the-fixture)
- [Writing Tests](#writing-tests)
- [Collection API Reference](#collection-api-reference)
- [App API Reference](#app-api-reference)

---

## Installation

```bash
npm install
npx playwright install
```

Run the suite:

```bash
npx playwright test                        # all browsers
npx playwright test --project=chromium     # chromium only
npx playwright test tests/login.spec.ts    # single file
```

Type-check without running tests:

```bash
npx tsc --noEmit
```

---

## Project Structure

```
playwright/          # framework primitives (do not edit per-project)
  app.ts             # App base class
  component.ts       # Component base class + component() builder
  collection.ts      # Collection class + collection() builder
  core.ts            # Playwright test fixture wiring

page_object/         # your app-specific page objects
  app.ts             # top-level App subclass (entry point in tests)
  login.ts           # one file per page / feature area
  plp.ts
  product_item.ts    # reusable component used inside a page
  cart.ts
  ...

tests/               # spec files — selectors never appear here
  login.spec.ts
  plp.spec.ts
  cart.spec.ts
  checkout.spec.ts
```

---

## Core Concepts

### App

`App` (`playwright/app.ts`) is the root of the object graph. It holds Playwright's `page`, `browser`, and `context`, and exposes helpers for multi-window scenarios.

Your application subclasses `App` once and declares every page/feature as a property:

```ts
export class SauceDemo extends App {
    login    = component(this.page.locator('body')).of(Login);
    plp      = component(this.page.locator('body')).of(PLP);
    cart     = component(this.page.locator('body')).of(Cart);
}
```

Tests never instantiate `SauceDemo` directly — the fixture (see below) does that.

---

### Component

`Component` (`playwright/component.ts`) is the base class for every page object. It receives a **root locator** that scopes all selectors declared inside it.

**Two kinds of selectors inside a Component:**

| Use | When |
|-----|------|
| `this.locator.locator(...)` | Selector is **relative** to the component's root (e.g. a row inside a table) |
| `this.page.locator(...)` | Selector is **absolute** from the page root (e.g. a modal that renders outside the component's DOM subtree) |

**Available properties inherited from `Component`:**

| Property | Type | Description |
|----------|------|-------------|
| `this.locator` | `Locator` | The root locator passed to the constructor |
| `this.page` | `Page` | The Playwright page |
| `this.root` | `Locator` | Locator for the `<html>` element (useful for full-page assertions) |
| `this.expect` | `Expect` | Playwright's `expect` bound to the current page |

**Creating a component:**

Use the `component()` builder — never call `new` directly:

```ts
import { component } from '../playwright/component';

// inside an App subclass or another Component:
login = component(this.page.locator('body')).of(Login);
```

`component(locator).of(Class)` instantiates `Class` with `locator` as its root.

---

### Collection

`Collection` (`playwright/collection.ts`) represents a **list of components** that all share the same structure. Use it whenever a page contains a repeating element (rows, cards, list items).

**Creating a collection:**

Use the `collection()` builder:

```ts
import { collection } from '../playwright/collection';

// inside a Component or App:
products = collection(this.page.locator('.inventory_item')).of(ProductItem);
```

`collection(locator).of(ItemClass)` returns a `Collection<ProductItem>` where every access method instantiates `ProductItem` with the appropriate scoped locator.

---

### Test Fixture

`playwright/core.ts` extends Playwright's `test` with an `app` fixture that automatically creates and injects the application object:

```ts
import { test, expect } from '../playwright/core';

test('example', async ({ app }) => {
    // app is a fully typed SauceDemo instance
});
```

Import `test` and `expect` from `../playwright/core` in every spec file — not from `@playwright/test` directly.

---

## Building Page Objects

### 1. Define components

**Page-level component** — selectors are absolute (`this.page`):

```ts
// page_object/login.ts
import { Component } from '../playwright/component';

export class Login extends Component {
    username     = this.page.locator('#user-name');
    password     = this.page.locator('#password');
    loginButton  = this.page.locator('#login-button');
    errorMessage = this.page.locator('[data-test="error"]');

    async goto(): Promise<void> {
        await this.page.goto('https://example.com/');
    }

    async login(username: string, password: string): Promise<void> {
        await this.username.fill(username);
        await this.password.fill(password);
        await this.loginButton.click();
    }
}
```

**Item component** — selectors are relative (`this.locator`), used inside a collection:

```ts
// page_object/product_item.ts
import { Component } from '../playwright/component';

export class ProductItem extends Component {
    name          = this.locator.locator('.inventory_item_name');
    price         = this.locator.locator('.inventory_item_price');
    addToCartButton = this.locator.locator('button[data-test^="add-to-cart"]');

    async addToCart(): Promise<void> {
        await this.addToCartButton.click();
    }
}
```

**Page with a nested collection:**

```ts
// page_object/plp.ts
import { Component } from '../playwright/component';
import { collection } from '../playwright/collection';
import { ProductItem } from './product_item';

export class PLP extends Component {
    logo        = this.page.locator('.app_logo');
    cartBadge   = this.page.locator('.shopping_cart_badge');
    products    = collection(this.page.locator('.inventory_item')).of(ProductItem);

    async openCart(): Promise<void> {
        await this.page.locator('.shopping_cart_link').click();
    }
}
```

---

### 2. Compose an App class

```ts
// page_object/app.ts
import { App } from '../playwright/app';
import { component } from '../playwright/component';
import { Login } from './login';
import { PLP } from './plp';
import { Cart } from './cart';

export class MyApp extends App {
    login = component(this.page.locator('body')).of(Login);
    plp   = component(this.page.locator('body')).of(PLP);
    cart  = component(this.page.locator('body')).of(Cart);
}
```

---

### 3. Register the fixture

```ts
// playwright/core.ts
import { expect as baseExpect, test as baseTest } from '@playwright/test';
import { MyApp } from '../page_object/app';

export const test = baseTest.extend<{ app: MyApp }>({
    app: async ({ page, browser, context }, use) => use(new MyApp({ page, browser, context })),
});

export const expect = baseExpect.extend({});
```

---

## Writing Tests

```ts
import { test, expect } from '../playwright/core';

test.describe('Login', () => {
    test.beforeEach(async ({ app }) => {
        await app.login.goto();
    });

    test('valid credentials navigate to product page', async ({ app }) => {
        await app.login.login('standard_user', 'secret_sauce');
        await expect(app.plp.logo).toBeVisible();
    });

    test('locked user sees error message', async ({ app }) => {
        await app.login.login('locked_out_user', 'secret_sauce');
        await expect(app.login.errorMessage).toContainText('locked out');
    });
});
```

**Working with collections in tests:**

```ts
test('shows 6 products', async ({ app }) => {
    // toHaveCount works directly on the collection's locator
    await expect(app.plp.products.locator).toHaveCount(6);
});

test('first product can be added to cart', async ({ app }) => {
    await app.plp.products.first().addToCart();
    await expect(app.plp.cartBadge).toHaveText('1');
});

test('find a product by name and add it', async ({ app }) => {
    await app.plp.products
        .find({ hasText: 'Sauce Labs Backpack' })
        .addToCart();
    await expect(app.plp.cartBadge).toHaveText('1');
});

test('verify sorted product names', async ({ app }) => {
    await app.plp.sortBy('az');
    await expect(app.plp.products.locator.locator('.inventory_item_name')).toHaveText([
        'Sauce Labs Backpack',
        'Sauce Labs Bike Light',
        'Sauce Labs Bolt T-Shirt',
        'Sauce Labs Fleece Jacket',
        'Sauce Labs Onesie',
        'Test.allTheThings() T-Shirt (Red)',
    ]);
});
```

**Guidelines:**
- Use `expect(locator).toXxx()` (UI-first) over reading values imperatively and comparing in JS — locator-based assertions have built-in auto-waiting and retry.
- Selectors belong in page objects, never in test files.
- `beforeEach` handles shared setup (navigation, login); each test asserts one behaviour.

---

## Collection API Reference

| Method | Returns | Description |
|--------|---------|-------------|
| `.first()` | `T` | First matching item as an instance of the item class |
| `.last()` | `T` | Last matching item |
| `.nth(n)` | `T` | Zero-based index access |
| `.find(options)` | `T` | First item matching filter options |
| `.filter(options)` | `Collection<T>` | Narrows the collection; chainable |
| `.locate(fn)` | `T` | Narrows via an arbitrary locator predicate |
| `.all()` | `Promise<T[]>` | All items as an array (resolves immediately) |
| `.count()` | `Promise<number>` | Number of matching items |
| `.locator` | `Locator` | The underlying Playwright locator (use with `expect`) |

**Filter options** (passed to `.find()` and `.filter()`):

| Option | Type | Description |
|--------|------|-------------|
| `hasText` | `string \| RegExp` | Item contains this text |
| `hasNotText` | `string \| RegExp` | Item does not contain this text |
| `has` | `Locator` | Item contains a matching element |
| `hasNot` | `Locator` | Item does not contain a matching element |

**Examples:**

```ts
// index access
await app.plp.products.nth(2).addToCart();

// filter then chain
await app.plp.products
    .filter({ hasText: 'Fleece' })
    .first()
    .addToCart();

// find (filter + first combined)
const item = app.plp.products.find({ hasText: 'Onesie' });
await expect(item.price).toHaveText('$7.99');

// custom predicate
const item = app.plp.products.locate(
    (loc) => loc.filter({ hasText: 'Backpack' }).filter({ hasText: '$29.99' })
);

// iterate all
const items = await app.plp.products.all();
for (const item of items) {
    await expect(item.name).toBeVisible();
}

// count assertion (UI-first)
await expect(app.plp.products.locator).toHaveCount(6);
```

---

## App API Reference

| Method | Description |
|--------|-------------|
| `switchWindow(predicate)` | Waits for a window matching the predicate and brings it to front |
| `switchWindowByIndex(n)` | Switches to the nth open window (zero-based) |
| `sleep(ms)` | Resolves after `ms` milliseconds |

**Properties:**

| Property | Type |
|----------|------|
| `page` | `Page` — current active page |
| `browser` | `Browser` |
| `context` | `BrowserContext` |
| `expect` | Playwright `expect` |

**Multi-window example:**

```ts
// click opens a new tab
await app.plp.externalLink.click();
await app.switchWindowByIndex(1);
await expect(app.page).toHaveURL(/expected-url/);
```
