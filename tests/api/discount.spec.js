import { test, expect } from '@playwright/test';
import { createCart } from '../helpers/api.js';
import { UNKNOWN_CART_ID } from '../helpers/constants.js';

test.describe('POST /cart/:cartId/discount', () => {
  test('applies SAVE10 and summary matches 10% off cart subtotal', async ({
    request,
  }) => {
    const cartId = await createCart(request);
    await request.post(`/cart/${cartId}/items`, {
      data: { name: 'A', price: 100, quantity: 1 },
    });

    const discRes = await request.post(`/cart/${cartId}/discount`, {
      data: { code: 'SAVE10' },
    });
    expect(discRes.status()).toBe(200);
    expect(await discRes.json()).toEqual({
      message: 'Discount code applied',
      discount: '10%',
    });

    const summary = await (await request.get(`/cart/${cartId}`)).json();
    expect(summary.subtotal).toBe(100);
    expect(summary.discountCode).toBe('SAVE10');
    expect(summary.discount).toBe(10);
    expect(summary.total).toBe(90);
  });

  test('applies SAVE20 on multi-line cart: discount is 20% of full subtotal', async ({
    request,
  }) => {
    const cartId = await createCart(request);
    await request.post(`/cart/${cartId}/items`, {
      data: { name: 'A', price: 30, quantity: 1 },
    });
    await request.post(`/cart/${cartId}/items`, {
      data: { name: 'B', price: 70, quantity: 1 },
    });
    await request.post(`/cart/${cartId}/discount`, {
      data: { code: 'SAVE20' },
    });

    const summary = await (await request.get(`/cart/${cartId}`)).json();
    expect(summary.subtotal).toBe(100);
    expect(summary.discountCode).toBe('SAVE20');
    expect(summary.discount).toBe(20);
    expect(summary.total).toBe(80);
  });

  test('applies HALF (50% off subtotal)', async ({ request }) => {
    const cartId = await createCart(request);
    await request.post(`/cart/${cartId}/items`, {
      data: { name: 'A', price: 40, quantity: 1 },
    });

    const discRes = await request.post(`/cart/${cartId}/discount`, {
      data: { code: 'HALF' },
    });
    expect(discRes.status()).toBe(200);
    expect(await discRes.json()).toEqual({
      message: 'Discount code applied',
      discount: '50%',
    });

    const summary = await (await request.get(`/cart/${cartId}`)).json();
    expect(summary.subtotal).toBe(40);
    expect(summary.discount).toBe(20);
    expect(summary.total).toBe(20);
  });

  test('rejects unknown discount code (400)', async ({ request }) => {
    const cartId = await createCart(request);
    const res = await request.post(`/cart/${cartId}/discount`, {
      data: { code: 'NOCODE' },
    });
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid discount code' });
  });
});
