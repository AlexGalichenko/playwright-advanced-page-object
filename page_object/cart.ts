import { Component } from '../playwright/component';
import { collection } from '../playwright/collection';
import { CartItem } from './cart_item';

export class Cart extends Component {
    items = collection(this.page.locator('.cart_item')).of(CartItem);
    cartBadge = this.page.locator('.shopping_cart_badge');
    continueShoppingButton = this.page.locator('[data-test="continue-shopping"]');
    checkoutButton = this.page.locator('[data-test="checkout"]');

    async goto(): Promise<void> {
        await this.page.goto('https://www.saucedemo.com/cart.html');
    }

    async checkout(): Promise<void> {
        await this.checkoutButton.click();
    }

    async continueShopping(): Promise<void> {
        await this.continueShoppingButton.click();
    }
}
