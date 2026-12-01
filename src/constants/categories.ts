import type { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';

/**
 * Initial categories shown before the CMS is connected (Fase 1–2).
 * Once content comes from Sanity this list will be replaced by synced data.
 */
export type CategorySeed = {
  slug: string;
  title: string;
  description: string;
  /** SF Symbol on iOS, Material Symbol on Android and web. */
  icon: ComponentProps<typeof SymbolView>['name'];
};

export const INITIAL_CATEGORIES: CategorySeed[] = [
  {
    slug: 'pagamentos',
    title: 'Pagamentos',
    description: 'Cartões, redes, adquirência, PSD2, instant payments e mais.',
    icon: { ios: 'creditcard', android: 'credit_card', web: 'credit_card' },
  },
  {
    slug: 'ia',
    title: 'Inteligência Artificial',
    description: 'Fundamentos de ML, LLMs, agentes e aplicações práticas.',
    icon: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  },
  {
    slug: 'python',
    title: 'Python',
    description: 'Da sintaxe básica a tipagem, async e boas práticas.',
    icon: { ios: 'chevron.left.forwardslash.chevron.right', android: 'code', web: 'code' },
  },
];
