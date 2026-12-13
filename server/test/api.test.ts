import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app';
import { createPayments } from '../src/payments';
import { createMemoryStore } from '../src/store/memoryStore';

let base = '';
let server: ReturnType<ReturnType<typeof createApp>['listen']>;
let token = '';

before(async () => {
  server = createApp(createMemoryStore(), createPayments()).listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());

const call = async (method: string, path: string, body?: unknown) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: (await res.json()) as any };
};

test('register and login', async () => {
  const reg = await call('POST', '/auth/register', { name: 'Test', email: 'T@x.com', password: 'secret1' });
  assert.equal(reg.status, 201);
  const login = await call('POST', '/auth/login', { email: 't@x.com', password: 'secret1' });
  assert.equal(login.status, 200);
  token = login.body.token;
  assert.equal((await call('GET', '/auth/me')).body.email, 't@x.com');
});

test('search, filter and paginate products', async () => {
  const page = await call('GET', '/products?category=Sports&limit=4');
  assert.equal(page.body.items.length, 4);
  assert.equal(page.body.total, 10);
  assert.equal(page.body.hasMore, true);
  const search = await call('GET', '/products?q=yoga');
  assert.equal(search.body.items[0].title, 'Yoga Mat');
});

test('cart, wishlist, checkout and order status', async () => {
  await call('PUT', '/cart/items', { productId: 'p1', quantity: 2 });
  const cart = await call('PUT', '/cart/items', { productId: 'p2', quantity: 1 });
  assert.equal(cart.body.length, 2);
  assert.equal(cart.body[0].product.id, 'p1');

  assert.deepEqual((await call('POST', '/wishlist/p5/toggle')).body, ['p5']);
  assert.deepEqual((await call('POST', '/wishlist/p5/toggle')).body, []);

  const intent = await call('POST', '/orders/payment-intent');
  assert.equal(intent.body.testMode, true);
  const order = await call('POST', '/orders', {
    address: '12 MG Road, Jaipur 302001',
    paymentIntentId: intent.body.id,
  });
  assert.equal(order.status, 201);
  assert.equal(order.body.lines.length, 2);
  assert.equal((await call('GET', '/cart')).body.length, 0);

  const advanced = await call('POST', `/orders/${order.body.id}/advance`);
  assert.equal(advanced.body.status, 'shipped');
  assert.equal((await call('GET', '/orders')).body.length, 1);
});

test('rejects requests without a token', async () => {
  token = '';
  assert.equal((await call('GET', '/cart')).status, 401);
});
