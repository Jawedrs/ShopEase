import type { store as appStore } from '../../app/store';
import { KEYS, loadJSON, saveJSON } from '../../services/storage';
import type { CartLine } from '../../types';
import { cartApi } from './cartApi';

type AppStore = typeof appStore;

/**
 * Offline cart: every time the cached cart changes we save a copy in AsyncStorage.
 * On launch we put that copy back into the RTK Query cache, so the cart shows
 * instantly (even with no network) before the fresh server copy arrives.
 */
export async function hydrateCart(store: AppStore) {
  const saved = await loadJSON<CartLine[]>(KEYS.cart);
  if (saved) await store.dispatch(cartApi.util.upsertQueryData('getCart', undefined, saved));
}

export function persistCart(store: AppStore) {
  const selectCart = cartApi.endpoints.getCart.select();
  let last: CartLine[] | undefined;
  return store.subscribe(() => {
    const state = store.getState();
    const data = state.auth.token ? selectCart(state).data : undefined;
    if (data !== last) {
      last = data;
      saveJSON(KEYS.cart, data ?? null);
    }
  });
}
