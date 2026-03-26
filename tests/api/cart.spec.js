import { test, expect } from '@playwright/test';
import { UUID_V4_REGEX, UNKNOWN_CART_ID } from '../helpers/constants.js';

test.describe('POST /cart', () => {
  test('creates a new cart and returns 201 with a valid cartId', async ({
    request,
  }) => {
    const response = await request.post('/cart', { data: {} });

    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(typeof body.cartId).toBe('string');
    expect(UUID_V4_REGEX(body.cartId)).toBe(true);
  });
});

test.describe('GET /cart/:cartId', () => {
  test('returns summary for an empty cart (200)', async ({ request }) => {
    const createRes = await request.post('/cart', { data: {} });
    expect(createRes.status()).toBe(201);
    const { cartId } = await createRes.json();

    const getRes = await request.get(`/cart/${cartId}`);
    expect(getRes.status()).toBe(200);

    const summary = await getRes.json();
    expect(summary).toEqual({
      items: [],
      subtotal: 0,
      discountCode: null,
      discount: 0,
      total: 0,
    });
  });
});
