import { Component } from '../playwright/component';

export class CartItem extends Component {
    name = this.locator.locator('.inventory_item_name');
    price = this.locator.locator('.inventory_item_price');
    quantity = this.locator.locator('.cart_quantity');
    removeButton = this.locator.locator('button[data-test^="remove"]');

    async getName(): Promise<string> {
        return (await this.name.textContent())!;
    }

    async getPrice(): Promise<number> {
        const text = await this.price.textContent();
        return parseFloat(text!.replace('$', ''));
    }

    async remove(): Promise<void> {
        await this.removeButton.click();
    }
}
