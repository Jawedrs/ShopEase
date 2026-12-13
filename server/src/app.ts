import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { Payments } from './payments';
import { authRoutes } from './routes/auth';
import { cartRoutes } from './routes/cart';
import { orderRoutes } from './routes/orders';
import { productRoutes } from './routes/products';
import { wishlistRoutes } from './routes/wishlist';
import type { Store } from './types';

/** Builds the Express app. Kept separate from index.ts so tests can create it with a memory store. */
export function createApp(store: Store, payments: Payments) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use('/auth', authRoutes(store));
  app.use('/products', productRoutes());
  app.use('/cart', cartRoutes(store));
  app.use('/wishlist', wishlistRoutes(store));
  app.use('/orders', orderRoutes(store, payments));

  // Express 5 forwards rejected promises here, so routes don't need try/catch.
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  });
  return app;
}
