import { Component } from '../playwright/component';
import { collection } from '../playwright/collection';
import { ProductItem } from './product_item';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class PLP extends Component {
    logo = this.page.locator('.app_logo');
    title = this.page.locator('.title');
    sortDropdown = this.page.locator('[data-test="product-sort-container"]');
    products = collection(this.page.locator('.inventory_item')).of(ProductItem);
    cartBadge = this.page.locator('.shopping_cart_badge');
    cartLink = this.page.locator('.shopping_cart_link');

    async sortBy(option: SortOption): Promise<void> {
        await this.sortDropdown.selectOption(option);
    }

    async openCart(): Promise<void> {
        await this.cartLink.click();
    }

    async getCartCount(): Promise<number> {
        const badge = this.cartBadge;
        if (await badge.isVisible()) {
            return parseInt((await badge.textContent())!, 10);
        }
        return 0;
    }
}
