import { Component } from '../playwright/component';

export class Login extends Component {
    username = this.page.locator('#user-name');
    password = this.page.locator('#password');
    loginButton = this.page.locator('#login-button');
    errorMessage = this.page.locator('[data-test="error"]');

    async goto() {
        await this.page.goto('https://www.saucedemo.com/');
    }

    async login({ username, password }: { username: string; password: string }) {
        await this.username.fill(username);
        await this.password.fill(password);
        await this.loginButton.click();
    }
}
