/**
 * Sends a push notification through Expo's push service, which forwards to
 * FCM on Android and APNs on iOS. Failures are logged, never thrown, because a
 * missed notification must not break an order update.
 */
export async function sendPush(token: string | undefined, title: string, body: string, data: object = {}) {
  if (!token) return;
  try {
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: token, title, body, data, sound: 'default' }),
    });
  } catch (err) {
    console.warn('push failed', err);
  }
}
