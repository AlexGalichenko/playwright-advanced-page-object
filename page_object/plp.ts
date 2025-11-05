import { Component } from '../playwright/component';

export class PLP extends Component {
    logo = this.page.locator('.app_logo');
}