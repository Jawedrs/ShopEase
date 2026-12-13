import { Router } from 'express';
import { allCategories, productById, products } from '../data/products';

export function productRoutes() {
  const r = Router();

  // GET /products?q=ear&category=Electronics&sort=price_asc&page=1&limit=20
  r.get('/', (req, res) => {
    const q = String(req.query.q ?? '')
      .trim()
      .toLowerCase();
    const category = String(req.query.category ?? '');
    const sort = String(req.query.sort ?? '');
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 20)));

    let list = products.filter(
      (p) => (!q || p.title.toLowerCase().includes(q)) && (!category || p.category === category),
    );
    if (sort === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);

    const start = (page - 1) * limit;
    res.json({
      items: list.slice(start, start + limit),
      page,
      total: list.length,
      hasMore: start + limit < list.length,
    });
  });

  r.get('/categories', (_req, res) => res.json(allCategories));

  r.get('/:id', (req, res) => {
    const p = productById.get(req.params.id);
    if (!p) return res.status(404).json({ message: 'Product not found' });
    res.json(p);
  });

  return r;
}
