import { Router } from 'express';
import { productById } from '../data/products';
import { requireAuth, type AuthedRequest } from '../middleware/auth';
import type { Store } from '../types';

export function wishlistRoutes(store: Store) {
  const r = Router();
  r.use(requireAuth);

  r.get('/', async (req: AuthedRequest, res) => {
    res.json(await store.getWishlist(req.userId!));
  });

  // Toggle: adds the product if missing, removes it if present. Returns the new list of ids.
  r.post('/:productId/toggle', async (req: AuthedRequest, res) => {
    const id = String(req.params.productId);
    if (!productById.has(id)) return res.status(404).json({ message: 'Product not found' });
    const list = await store.getWishlist(req.userId!);
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    await store.setWishlist(req.userId!, next);
    res.json(next);
  });

  return r;
}
