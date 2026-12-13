import bcrypt from 'bcryptjs';
import { createApp } from './app';
import { config } from './config';
import { createPayments } from './payments';
import { createMemoryStore } from './store/memoryStore';
import { createMongoStore } from './store/mongoStore';

async function main() {
  const store = config.mongoUri ? await createMongoStore(config.mongoUri) : createMemoryStore();
  const payments = createPayments();
  // Demo account so the app can be tried straight away.
  if (!(await store.findUserByEmail('demo@shopease.dev'))) {
    await store.createUser({
      name: 'Demo User',
      email: 'demo@shopease.dev',
      passwordHash: await bcrypt.hash('demo123', 10),
    });
  }
  createApp(store, payments).listen(config.port, '0.0.0.0', () => {
    console.log(`ShopEase API on http://localhost:${config.port}`);
    console.log(`  store:    ${config.mongoUri ? 'MongoDB' : 'in-memory (set MONGODB_URI to persist)'}`);
    console.log(`  payments: ${payments.enabled ? 'Stripe' : 'test mode (set STRIPE_SECRET_KEY for Stripe)'}`);
  });
}

main();
