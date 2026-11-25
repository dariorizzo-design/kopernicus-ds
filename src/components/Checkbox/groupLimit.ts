import { Children, type ReactNode } from 'react';

/** Numero massimo di opzioni in un Checkbox Group o Radio Group (stack e inline). */
export const MAX_GROUP_OPTIONS = 4;

/** Durante lo sviluppo avvisa in console se il gruppo ha più opzioni del massimo previsto dal DS. */
export function warnIfTooManyOptions(component: string, children: ReactNode) {
  if (!import.meta.env.DEV) return;
  const count = Children.count(children);
  if (count > MAX_GROUP_OPTIONS) {
    console.warn(`[Kopernicus DS] ${component}: ${count} opzioni, il massimo è ${MAX_GROUP_OPTIONS}. Con più opzioni usa un Select.`);
  }
}
