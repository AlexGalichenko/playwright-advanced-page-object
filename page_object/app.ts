import { App } from '../playwright/app';
import { Login } from './login';
import { PLP } from './plp';
import { Cart } from './cart';
import { CheckoutInfo } from './checkout_info';
import { CheckoutOverview } from './checkout_overview';
import { CheckoutComplete } from './checkout_complete';
import { Menu } from './menu';

export class SauceDemo extends App {
    login = new Login(this.page.locator('body'));
    plp = new PLP(this.page.locator('body'));
    cart = new Cart(this.page.locator('body'));
    checkoutInfo = new CheckoutInfo(this.page.locator('body'));
    checkoutOverview = new CheckoutOverview(this.page.locator('body'));
    checkoutComplete = new CheckoutComplete(this.page.locator('body'));
    menu = new Menu(this.page.locator('body'));
}
