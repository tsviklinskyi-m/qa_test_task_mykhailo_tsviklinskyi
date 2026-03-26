import { test, expect } from '@playwright/test';
import { ShoppingCartPage } from './pages/ShoppingCartPage.js';
import { createTestItem, createTestScenario } from '../helpers/constants.js';

test.describe(
  'Shopping Cart UI',
  {
    annotation: {
      type: 'task',
      description:
        'UI Testing (Optional)',
    },
  },
  () => {
    test.beforeEach(async ({ page }) => {
      const cart = new ShoppingCartPage(page);
      await cart.openCart();
    });

    test.describe(
      'Form validation',
      {
        tag: ['@forms', '@ui'],
      },
      () => {
        test('required name: submit without name keeps field invalid', async ({
          page,
        }) => {
          const cart = new ShoppingCartPage(page);
          await cart.fillPrice('10');
          await cart.fillQuantity('1');
          await cart.submitAddItemForm();
          await cart.expectItemNameInvalid();
          await cart.expectEmptyCartMessage();
        });
      },
    );

    test('adding items: row appears and line subtotal matches', {
      tag: '@ui',
    }, async ({
      page,
    }) => {
      const cart = new ShoppingCartPage(page);
      const testItem = createTestItem(4.5, 2, 'Test Product 1');
      await cart.addItem(testItem);
      await cart.expectItemVisible(testItem.name, { lineSubtotal: testItem.expectedSubtotal });
      await cart.expectOrderSummary({
        subtotal: testItem.expectedSubtotal,
        discount: '-$0.00',
        total: testItem.expectedSubtotal,
      });
    });

    test('removing items: row disappears and totals reset', {
      tag: '@ui',
    }, async ({
      page,
    }) => {
      const cart = new ShoppingCartPage(page);
      const testItem = createTestItem(2, 1, 'Test Product 2');
      await cart.addItem(testItem);
      await cart.expectItemVisible(testItem.name);
      await cart.removeItemNamed(testItem.name);
      await cart.expectEmptyCartMessage();
      await cart.expectOrderSummary({
        subtotal: '$0.00',
        discount: '-$0.00',
        total: '$0.00',
      });
    });

    test('discount: valid SAVE10 updates summary', {
      tag: '@ui',
    }, async ({ page }) => {
      const cart = new ShoppingCartPage(page);
      const testItem = createTestItem(100, 1, 'Test Product 3');
      await cart.addItem(testItem);
      const msg = await cart.applyDiscountAndGetDialogMessage('SAVE10');
      expect(msg).toContain('Discount code applied');
      await cart.expectOrderSummary({
        subtotal: testItem.expectedSubtotal,
        discount: '-$10.00',
        total: '$90.00',
      });
    });

    test('discount: SAVE20 on multi-item cart shows correct discount calculation', {
      tag: '@ui',
    }, async ({ page }) => {
      const cart = new ShoppingCartPage(page);
      const item1 = createTestItem(30, 1, 'Test Product 4');
      const item2 = createTestItem(70, 1, 'Test Product 5');
      await cart.addItem(item1);
      await cart.addItem(item2);

      const scenario = createTestScenario.multiItem([
        { price: 30, quantity: 1, name: 'Test Product 4' },
        { price: 70, quantity: 1, name: 'Test Product 5' }
      ]);
      await cart.expectOrderSummary({
        subtotal: scenario.subtotal,
        discount: scenario.discount,
        total: scenario.total,
      });

      const msg = await cart.applyDiscountAndGetDialogMessage('SAVE20');
      expect(msg).toContain('Discount code applied');

      const discountedScenario = createTestScenario.withDiscount([
        { price: 30, quantity: 1, name: 'Test Product 4' },
        { price: 70, quantity: 1, name: 'Test Product 5' }
      ], 'SAVE20', '-$20.00');
      await cart.expectOrderSummary({
        subtotal: discountedScenario.subtotal,
        discount: discountedScenario.discount,
        total: discountedScenario.total,
      });
    });
  },
);
