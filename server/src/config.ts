export const config = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-only-secret-change-me',
  jwtExpiresIn: '7d' as const,
  // Leave MONGODB_URI empty to use the in-memory store (handy for demos).
  mongoUri: process.env.MONGODB_URI ?? '',
  // Leave empty to run checkout in "test mode" without Stripe.
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? '',
};
