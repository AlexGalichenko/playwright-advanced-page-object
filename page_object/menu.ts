import { Component } from '../playwright/component';

export class Menu extends Component {
    openButton = this.page.locator('#react-burger-menu-btn');
    closeButton = this.page.locator('#react-burger-cross-btn');
    allItemsLink = this.page.locator('#inventory_sidebar_link');
    logoutLink = this.page.locator('#logout_sidebar_link');
    resetLink = this.page.locator('#reset_sidebar_link');

    async open(): Promise<void> {
        await this.openButton.click();
    }

    async close(): Promise<void> {
        await this.closeButton.click();
    }

    async logout(): Promise<void> {
        await this.open();
        await this.logoutLink.click();
    }

    async resetAppState(): Promise<void> {
        await this.open();
        await this.resetLink.click();
        await this.close();
    }
}
