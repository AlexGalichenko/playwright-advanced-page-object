import { Component } from '../playwright/component';
import { collection } from '../playwright/collection';
import { CartItem } from './cart_item';

export class CheckoutOverview extends Component {
    items = collection(this.page.locator('.cart_item')).of(CartItem);
    subtotalLabel = this.page.locator('.summary_subtotal_label');
    taxLabel = this.page.locator('.summary_tax_label');
    totalLabel = this.page.locator('.summary_total_label');
    finishButton = this.page.locator('[data-test="finish"]');
    cancelButton = this.page.locator('[data-test="cancel"]');

    async getSubtotal(): Promise<number> {
        const text = await this.subtotalLabel.textContent();
        return parseFloat(text!.replace(/[^0-9.]/g, ''));
    }

    async getTotal(): Promise<number> {
        const text = await this.totalLabel.textContent();
        return parseFloat(text!.replace(/[^0-9.]/g, ''));
    }

    async finish(): Promise<void> {
        await this.finishButton.click();
    }

    async cancel(): Promise<void> {
        await this.cancelButton.click();
    }
}
