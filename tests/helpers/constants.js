const { validate: validateUUID } = require('uuid');

export const UUID_V4_REGEX = validateUUID;

export const UNKNOWN_CART_ID = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
export const UNKNOWN_ITEM_ID = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';

class TestItem {
  constructor(name, price, quantity = 1) {
    this.name = name;
    this.price = price;
    this.quantity = quantity;
  }

  get subtotal() {
    return (this.price * this.quantity).toFixed(2);
  }

  get expectedSubtotal() {
    return `$${this.subtotal}`;
  }
}

export const createTestItem = (price, quantity = 1, name = 'Test Product') =>
  new TestItem(name, price, quantity);

export const createTestScenario = {
  singleItem: (price, quantity = 1, name = 'Test Product') => {
    const item = createTestItem(price, quantity, name);
    return {
      items: [item],
      subtotal: item.expectedSubtotal,
      discount: '-$0.00',
      total: item.expectedSubtotal,
    };
  },

  multiItem: (itemConfigs) => {
    const items = itemConfigs.map(config => createTestItem(config.price, config.quantity, config.name));
    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);
    return {
      items,
      subtotal: `$${subtotal.toFixed(2)}`,
      discount: '-$0.00',
      total: `$${subtotal.toFixed(2)}`,
    };
  },

  withDiscount: (itemConfigs, discountCode, discountAmount) => {
    const base = createTestScenario.multiItem(itemConfigs);
    const subtotal = parseFloat(base.subtotal.replace('$', ''));
    const discount = parseFloat(discountAmount.replace('$', ''));
    const total = subtotal - discount;

    return {
      ...base,
      discount: discountAmount,
      total: `$${total.toFixed(2)}`,
    };
  },
};
