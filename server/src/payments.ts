import Stripe from 'stripe';
import { config } from './config';

/**
 * Thin wrapper so the rest of the code does not care whether Stripe is configured.
 * Without STRIPE_SECRET_KEY we run in "test mode": no card sheet, orders are marked paid.
 */
export interface Payments {
  enabled: boolean;
  createIntent(amount: number, userId: string): Promise<{ clientSecret: string; id: string }>;
  isPaid(intentId: string, amount: number): Promise<boolean>;
}

export function createPayments(): Payments {
  if (!config.stripeSecretKey) {
    return {
      enabled: false,
      async createIntent() {
        return { clientSecret: '', id: `test_${Date.now()}` };
      },
      async isPaid() {
        return true;
      },
    };
  }
  const stripe = new Stripe(config.stripeSecretKey);
  return {
    enabled: true,
    async createIntent(amount, userId) {
      const intent = await stripe.paymentIntents.create({
        amount,
        currency: 'inr',
        automatic_payment_methods: { enabled: true },
        metadata: { userId },
      });
      return { clientSecret: intent.client_secret!, id: intent.id };
    },
    async isPaid(intentId, amount) {
      const intent = await stripe.paymentIntents.retrieve(intentId);
      return intent.status === 'succeeded' && intent.amount === amount;
    },
  };
}
