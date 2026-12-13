import type { store as appStore } from '../app/store';
import { baseApi } from '../api/baseApi';
import { hydrateCart } from '../features/cart/cartPersistence';
import { signedIn, signedOut } from '../features/auth/authSlice';
import type { User } from '../types';
import { KEYS, loadJSON, saveJSON } from './storage';

type AppStore = typeof appStore;
type Session = { token: string; user: User };

/** On launch: restore the saved login (if any) and the offline cart copy. */
export async function restoreSession(store: AppStore) {
  const session = await loadJSON<Session>(KEYS.session);
  if (session?.token) {
    await hydrateCart(store);
    store.dispatch(signedIn(session));
  } else {
    store.dispatch(signedOut());
  }
}

/** Keep the saved session in sync with the auth slice, and clear cached data on sign-out. */
export function persistSession(store: AppStore) {
  let lastToken: string | null = store.getState().auth.token;
  return store.subscribe(() => {
    const { token, user } = store.getState().auth;
    if (token === lastToken) return;
    lastToken = token;
    if (token && user) {
      saveJSON(KEYS.session, { token, user });
    } else {
      saveJSON(KEYS.session, null);
      saveJSON(KEYS.cart, null);
      store.dispatch(baseApi.util.resetApiState());
    }
  });
}
