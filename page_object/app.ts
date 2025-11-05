import { App } from '../playwright/app';
import { Login } from './login';
import { PLP } from './plp';

export class SauceDemo extends App {
    login = new Login(this.page.locator('body'));
    plp = new PLP(this.page.locator('body'));
}