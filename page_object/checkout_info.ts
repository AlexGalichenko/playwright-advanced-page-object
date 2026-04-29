import { Component } from '../playwright/component';

export class CheckoutInfo extends Component {
    firstNameInput = this.page.locator('[data-test="firstName"]');
    lastNameInput = this.page.locator('[data-test="lastName"]');
    postalCodeInput = this.page.locator('[data-test="postalCode"]');
    continueButton = this.page.locator('[data-test="continue"]');
    cancelButton = this.page.locator('[data-test="cancel"]');
    errorMessage = this.page.locator('[data-test="error"]');

    async fill(firstName: string, lastName: string, postalCode: string): Promise<void> {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.postalCodeInput.fill(postalCode);
    }

    async continue(): Promise<void> {
        await this.continueButton.click();
    }

    async cancel(): Promise<void> {
        await this.cancelButton.click();
    }
}
