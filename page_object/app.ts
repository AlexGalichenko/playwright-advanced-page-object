import { App } from '../playwright/app';
import { component } from '../playwright/component';
import { Login } from './login';
import { PLP } from './plp';
import { Cart } from './cart';
import { CheckoutInfo } from './checkout_info';
import { CheckoutOverview } from './checkout_overview';
import { CheckoutComplete } from './checkout_complete';
import { Menu } from './menu';

export class SauceDemo extends App {
    login = component(this.page.locator('body')).of(Login);
    plp = component(this.page.locator('body')).of(PLP);
    cart = component(this.page.locator('body')).of(Cart);
    checkoutInfo = component(this.page.locator('body')).of(CheckoutInfo);
    checkoutOverview = component(this.page.locator('body')).of(CheckoutOverview);
    checkoutComplete = component(this.page.locator('body')).of(CheckoutComplete);
    menu = component(this.page.locator('body')).of(Menu);
}
