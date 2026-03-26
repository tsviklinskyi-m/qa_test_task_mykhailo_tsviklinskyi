import { test, expect } from '@playwright/test';
import { createCart } from '../helpers/api.js';
import { UNKNOWN_CART_ID, UNKNOWN_ITEM_ID } from '../helpers/constants.js';

test.describe('POST /cart/:cartId/items', () => {
  test('adds valid item (201) and cart summary reflects line subtotals', async ({
    request,
  }) => {
    const cartId = await createCart(request);
    const itemRes = await request.post(`/cart/${cartId}/items`, {
      data: { name: 'Book', price: 12.5, quantity: 2 },
    });
    expect(itemRes.status()).toBe(201);
    const item = await itemRes.json();
    expect(item).toMatchObject({
      name: 'Book',
      price: 12.5,
      quantity: 2,
    });
    expect(item.id).toMatch(/^[0-9a-f-]{36}$/i);

    const getRes = await request.get(`/cart/${cartId}`);
    expect(getRes.status()).toBe(200);
    const summary = await getRes.json();
    expect(summary.items).toHaveLength(1);
    expect(summary.items[0]).toMatchObject({
      name: 'Book',
      price: 12.5,
      quantity: 2,
      subtotal: 25,
    });
    expect(summary.subtotal).toBe(25);
    expect(summary.discountCode).toBeNull();
    expect(summary.total).toBe(25);
  });

  test('rejects negative price (400)', async ({ request }) => {
    const cartId = await createCart(request);
    const res = await request.post(`/cart/${cartId}/items`, {
      data: { name: 'X', price: -1, quantity: 1 },
    });
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid price' });
  });

  test('rejects zero quantity (400)', async ({ request }) => {
    const cartId = await createCart(request);
    const res = await request.post(`/cart/${cartId}/items`, {
      data: { name: 'X', price: 1, quantity: 0 },
    });
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid quantity' });
  });

  test('rejects missing or non-string name (400)', async ({ request }) => {
    const cartId = await createCart(request);
    const res1 = await request.post(`/cart/${cartId}/items`, {
      data: { price: 1, quantity: 1 },
    });
    expect(res1.status()).toBe(400);
    expect(await res1.json()).toEqual({ error: 'Invalid item name' });

    const res2 = await request.post(`/cart/${cartId}/items`, {
      data: { name: 123, price: 1, quantity: 1 },
    });
    expect(res2.status()).toBe(400);
    expect(await res2.json()).toEqual({ error: 'Invalid item name' });
  });

  test('returns 404 when cart does not exist', async ({ request }) => {
    const res = await request.post(`/cart/${UNKNOWN_CART_ID}/items`, {
      data: { name: 'X', price: 1, quantity: 1 },
    });
    expect(res.status()).toBe(404);
    expect(await res.json()).toEqual({ error: 'Cart not found' });
  });
});

test.describe('DELETE /cart/:cartId/items/:itemId', () => {
  test('removes item (204) and summary is empty again', async ({ request }) => {
    const cartId = await createCart(request);
    const itemRes = await request.post(`/cart/${cartId}/items`, {
      data: { name: 'A', price: 10, quantity: 1 },
    });
    const { id: itemId } = await itemRes.json();

    const delRes = await request.delete(`/cart/${cartId}/items/${itemId}`);
    expect(delRes.status()).toBe(204);

    const getRes = await request.get(`/cart/${cartId}`);
    const summary = await getRes.json();
    expect(summary.items).toEqual([]);
    expect(summary.subtotal).toBe(0);
    expect(summary.total).toBe(0);
  });

  test('returns 404 when item is not in cart', async ({ request }) => {
    const cartId = await createCart(request);
    const res = await request.delete(
      `/cart/${cartId}/items/${UNKNOWN_ITEM_ID}`,
    );
    expect(res.status()).toBe(404);
    expect(await res.json()).toEqual({ error: 'Item not found' });
  });
});
