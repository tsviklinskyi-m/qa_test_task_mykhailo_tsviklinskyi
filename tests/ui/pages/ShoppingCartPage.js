import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class ShoppingCartPage extends BasePage {
  static CART_PAGE_PATH = '/';

  constructor(page) {
    super(page);
    this._itemName = page.locator('#itemName');
    this._itemPrice = page.locator('#itemPrice');
    this._itemQuantity = page.locator('#itemQuantity');
    this._addSubmit = page.locator('#addItemForm button[type="submit"]');
    this._cartItems = page.locator('#cartItems');
    this._discountCode = page.locator('#discountCode');
    this._applyDiscount = page.locator('#applyDiscount');
    this._subtotal = page.locator('#subtotal');
    this._discount = page.locator('#discount');
    this._total = page.locator('#total');
  }

  async openCart() {
    await this.open(ShoppingCartPage.CART_PAGE_PATH);
  }

  async addItem(item) {
    await this._itemName.fill(item.name);
    await this._itemPrice.fill(String(item.price));
    await this._itemQuantity.fill(String(item.quantity));
    await Promise.all([
      this.page.waitForResponse(
        (r) =>
          r.url().includes('/items') &&
          r.request().method() === 'POST' &&
          r.status() === 201,
      ),
      this._addSubmit.click(),
    ]);
  }

  async removeItemNamed(productName) {
    const row = this._cartItems
      .locator('.cart-item')
      .filter({ hasText: productName });
    await row.getByRole('button', { name: 'Remove' }).click();
  }

  async applyDiscountAndGetDialogMessage(code) {
    await this._discountCode.fill(code);
    const dialogPromise = this.page.waitForEvent('dialog');
    await this._applyDiscount.click();
    const dialog = await dialogPromise;
    const message = dialog.message();
    await dialog.accept();
    return message;
  }

  async expectItemVisible(name, options = {}) {
    const row = this._cartItems.locator('.cart-item').filter({ hasText: name });
    await expect(row).toBeVisible();
    if (options.lineSubtotal) {
      await expect(
        row.locator('.cart-item-subtotal'),
      ).toHaveText(options.lineSubtotal);
    }
  }

  async expectEmptyCartMessage() {
    await expect(this._cartItems.locator('.empty-cart')).toBeVisible();
  }

  async expectOrderSummary(values) {
    await expect(this._subtotal).toHaveText(values.subtotal);
    await expect(this._discount).toHaveText(values.discount);
    await expect(this._total).toHaveText(values.total);
  }

  async submitAddItemForm() {
    await this._addSubmit.click();
  }

  async fillPrice(value) {
    await this._itemPrice.fill(value);
  }

  async fillQuantity(value) {
    await this._itemQuantity.fill(value);
  }

  async fillItemName(value) {
    await this._itemName.fill(value);
  }

  async clearPrice() {
    await this._itemPrice.fill('');
  }

  async expectItemNameInvalid() {
    await expect(this.page.locator('#itemName:invalid')).toBeVisible();
  }

  async expectItemPriceInvalid() {
    await expect(this.page.locator('#itemPrice:invalid')).toBeVisible();
  }

  async expectItemQuantityInvalid() {
    await expect(this.page.locator('#itemQuantity:invalid')).toBeVisible();
  }
}
