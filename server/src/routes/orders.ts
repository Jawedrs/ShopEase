import { Router } from 'express';
import { z } from 'zod';
import { productById } from '../data/products';
import { requireAuth, type AuthedRequest } from '../middleware/auth';
import type { Payments } from '../payments';
import { sendPush } from '../push';
import type { OrderLine, OrderStatus, Store } from '../types';

const nextStatus: Record<OrderStatus, OrderStatus | null> = {
  placed: 'shipped',
  shipped: 'out_for_delivery',
  out_for_delivery: 'delivered',
  delivered: null,
};

const statusText: Record<OrderStatus, string> = {
  placed: 'has been placed',
  shipped: 'has been shipped',
  out_for_delivery: 'is out for delivery',
  delivered: 'has been delivered',
};

export function orderRoutes(store: Store, payments: Payments) {
  const r = Router();
  r.use(requireAuth);

  /** Price the cart on the server. Never trust prices sent by the app. */
  async function priceCart(userId: string) {
    const cart = await store.getCart(userId);
    const lines: OrderLine[] = cart.flatMap((i) => {
      const p = productById.get(i.productId);
      return p ? [{ productId: p.id, title: p.title, image: p.image, price: p.price, quantity: i.quantity }] : [];
    });
    return { lines, total: lines.reduce((sum, l) => sum + l.price * l.quantity, 0) };
  }

  // Step 1 of checkout: create a Stripe PaymentIntent for the cart total.
  r.post('/payment-intent', async (req: AuthedRequest, res) => {
    const { total } = await priceCart(req.userId!);
    if (total === 0) return res.status(400).json({ message: 'Your cart is empty' });
    const intent = await payments.createIntent(total, req.userId!);
    res.json({ ...intent, amount: total, testMode: !payments.enabled });
  });

  // Step 2 of checkout: after the payment sheet succeeds, turn the cart into an order.
  const placeBody = z.object({ address: z.string().trim().min(10), paymentIntentId: z.string() });
  r.post('/', async (req: AuthedRequest, res) => {
    const parsed = placeBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Enter a full delivery address' });
    const { lines, total } = await priceCart(req.userId!);
    if (!lines.length) return res.status(400).json({ message: 'Your cart is empty' });
    if (!(await payments.isPaid(parsed.data.paymentIntentId, total))) {
      return res.status(402).json({ message: 'Payment not completed' });
    }
    const order = await store.createOrder({
      userId: req.userId!,
      lines,
      total,
      status: 'placed',
      address: parsed.data.address,
      paymentRef: parsed.data.paymentIntentId,
    });
    await store.setCart(req.userId!, []);
    const user = await store.findUserById(req.userId!);
    await sendPush(user?.pushToken, 'Order placed', `Order #${order.id} ${statusText.placed}.`, { orderId: order.id });
    res.status(201).json(order);
  });

  r.get('/', async (req: AuthedRequest, res) => {
    res.json(await store.listOrders(req.userId!));
  });

  r.get('/:id', async (req: AuthedRequest, res) => {
    const order = await store.getOrder(req.userId!, String(req.params.id));
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  });

  // Demo helper: moves an order to its next status and sends a push, like a warehouse system would.
  r.post('/:id/advance', async (req: AuthedRequest, res) => {
    const order = await store.getOrder(req.userId!, String(req.params.id));
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const next = nextStatus[order.status];
    if (!next) return res.status(409).json({ message: 'Order already delivered' });
    const updated = await store.setOrderStatus(order.id, next);
    const user = await store.findUserById(req.userId!);
    await sendPush(user?.pushToken, 'Order update', `Order #${order.id} ${statusText[next]}.`, { orderId: order.id });
    res.json(updated);
  });

  return r;
}
