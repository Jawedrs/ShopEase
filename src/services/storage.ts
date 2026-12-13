import AsyncStorage from '@react-native-async-storage/async-storage';

/** Small JSON helpers around AsyncStorage. Errors are swallowed: storage is a cache, not the source of truth. */
export async function loadJSON<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function saveJSON(key: string, value: unknown) {
  try {
    if (value === null || value === undefined) await AsyncStorage.removeItem(key);
    else await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export const KEYS = { session: 'shopease.session', cart: 'shopease.cart' };
