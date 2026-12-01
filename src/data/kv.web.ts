/** Web implementation backed by localStorage (expo-sqlite on web needs extra server headers). */
export const kv = {
  get(key: string): string | null {
    try {
      return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore: private mode or storage disabled.
    }
  },
};
