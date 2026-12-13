import { randomUUID } from 'node:crypto';
import type { CartItem, Order, Store, User } from '../types';

/** In-memory store: data resets when the server restarts. Good for demos and tests. */
export function createMemoryStore(): Store {
  const users = new Map<string, User>();
  const carts = new Map<string, CartItem[]>();
  const wishlists = new Map<string, string[]>();
  const orders = new Map<string, Order>();

  return {
    async createUser(data) {
      const user = { ...data, id: randomUUID() };
      users.set(user.id, user);
      return user;
    },
    async findUserByEmail(email) {
      return [...users.values()].find((u) => u.email === email) ?? null;
    },
    async findUserById(id) {
      return users.get(id) ?? null;
    },
    async setPushToken(userId, token) {
      const u = users.get(userId);
      if (u) u.pushToken = token;
    },
    async getCart(userId) {
      return carts.get(userId) ?? [];
    },
    async setCart(userId, items) {
      carts.set(userId, items);
    },
    async getWishlist(userId) {
      return wishlists.get(userId) ?? [];
    },
    async setWishlist(userId, ids) {
      wishlists.set(userId, ids);
    },
    async createOrder(data) {
      const order: Order = { ...data, id: randomUUID().slice(0, 8), createdAt: new Date().toISOString() };
      orders.set(order.id, order);
      return order;
    },
    async listOrders(userId) {
      return [...orders.values()]
        .filter((o) => o.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async getOrder(userId, orderId) {
      const o = orders.get(orderId);
      return o && o.userId === userId ? o : null;
    },
    async setOrderStatus(orderId, status) {
      const o = orders.get(orderId);
      if (!o) return null;
      o.status = status;
      return o;
    },
  };
}
