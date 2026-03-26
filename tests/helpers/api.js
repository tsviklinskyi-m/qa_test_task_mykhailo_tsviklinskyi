import { expect } from '@playwright/test';

export async function createCart(request) {
  const res = await request.post('/cart', { data: {} });
  expect(res.status()).toBe(201);
  return (await res.json()).cartId;
}
