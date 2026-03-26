import { test, expect } from '@playwright/test';

test.describe('GET /health', () => {
  test('returns 200 and status ok', async ({ request }) => {
    const res = await request.get('/health');
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
  });
});
