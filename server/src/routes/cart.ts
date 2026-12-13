import { Router } from 'express';
import { z } from 'zod';
import { productById } from '../data/products';
import { requireAuth, type AuthedRequest } from '../middleware/auth';
import type { CartItem, Store } from '../types';

/** Attach product details so the app can render the cart without extra requests. */
const withProducts = (items: CartItem[]) =>
  items.flatMap((i) => {
    const product = productById.get(i.productId);
    return product ? [{ ...i, product }] : [];
  });

const itemBody = z.object({ productId: z.string(), quantity: z.number().int().min(0).max(10) });

export function cartRoutes(store: Store) {
  const r = Router();
  r.use(requireAuth);

  r.get('/', async (req: AuthedRequest, res) => {
    res.json(withProducts(await store.getCart(req.userId!)));
  });

  // Set one line's quantity. quantity 0 removes the line.
  r.put('/items', async (req: AuthedRequest, res) => {
    const parsed = itemBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid cart item' });
    const { productId, quantity } = parsed.data;
    const product = productById.get(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (quantity > product.stock) return res.status(409).json({ message: `Only ${product.stock} left in stock` });

    const cart = (await store.getCart(req.userId!)).filter((i) => i.productId !== productId);
    if (quantity > 0) cart.push({ productId, quantity });
    await store.setCart(req.userId!, cart);
    res.json(withProducts(cart));
  });

  r.delete('/', async (req: AuthedRequest, res) => {
    await store.setCart(req.userId!, []);
    res.json([]);
  });

  return r;
}
