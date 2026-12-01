import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type PropsWithChildren,
} from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';

import type { ColorScheme } from '@/constants/theme';
import { kv } from '@/data/kv';

export type ThemePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'pref.theme';
const isWeb = Platform.OS === 'web';

function readPreference(): ThemePreference {
  const value = kv.get(STORAGE_KEY);
  return value === 'light' || value === 'dark' ? value : 'system';
}

function applyNativeOverride(preference: ThemePreference) {
  if (isWeb) return;
  // Makes native chrome (tab bar, alerts, keyboard) follow the in-app choice.
  Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
}

/** Tiny external store so the persisted value is read synchronously and SSR-safe on web. */
let current: ThemePreference | null = null;
const listeners = new Set<() => void>();

function getPreference(): ThemePreference {
  if (current === null) {
    current = readPreference();
    applyNativeOverride(current);
  }
  return current;
}

function setPreference(next: ThemePreference) {
  current = next;
  kv.set(STORAGE_KEY, next);
  applyNativeOverride(next);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const noopSubscribe = () => () => {};

type ThemePreferenceContextValue = {
  preference: ThemePreference;
  colorScheme: ColorScheme;
  setPreference: (preference: ThemePreference) => void;
};

const ThemePreferenceContext = createContext<ThemePreferenceContextValue | null>(null);

export function ThemePreferenceProvider({ children }: PropsWithChildren) {
  // The server render (web) uses 'system' + light; the client then picks up the stored value.
  const preference = useSyncExternalStore(subscribe, getPreference, () => 'system' as const);
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const systemScheme = useColorScheme();

  const colorScheme: ColorScheme = !hydrated
    ? 'light'
    : preference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  const value = useMemo(() => ({ preference, colorScheme, setPreference }), [preference, colorScheme]);

  return <ThemePreferenceContext value={value}>{children}</ThemePreferenceContext>;
}

export function useThemePreference() {
  const context = useContext(ThemePreferenceContext);
  if (!context) {
    throw new Error('useThemePreference must be used inside ThemePreferenceProvider');
  }
  return context;
}
