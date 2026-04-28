import { Component } from '../playwright/component';

export class CheckoutComplete extends Component {
    header = this.page.locator('.complete-header');
    text = this.page.locator('.complete-text');
    backToProductsButton = this.page.locator('[data-test="back-to-products"]');

    async backToProducts(): Promise<void> {
        await this.backToProductsButton.click();
    }
}
