import { Component } from '../playwright/component';

export class ProductItem extends Component {
    name = this.locator.locator('.inventory_item_name');
    description = this.locator.locator('.inventory_item_desc');
    price = this.locator.locator('.inventory_item_price');
    addToCartButton = this.locator.locator('button[data-test^="add-to-cart"]');
    removeButton = this.locator.locator('button[data-test^="remove"]');

    async getPrice(): Promise<number> {
        const text = await this.price.textContent();
        return parseFloat(text!.replace('$', ''));
    }

    async getName(): Promise<string> {
        return (await this.name.textContent())!;
    }

    async addToCart(): Promise<void> {
        await this.addToCartButton.click();
    }

    async remove(): Promise<void> {
        await this.removeButton.click();
    }
}
