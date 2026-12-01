import Storage from 'expo-sqlite/kv-store';

/** Small synchronous key-value store for preferences (SQLite-backed on native). */
export const kv = {
  get(key: string): string | null {
    try {
      return Storage.getItemSync(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      Storage.setItemSync(key, value);
    } catch {
      // Preferences are best-effort; the app keeps working with defaults.
    }
  },
};
