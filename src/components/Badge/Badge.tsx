import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import './Badge.scss';

export type BadgeColor = 'primary' | 'secondary' | 'success' | 'danger' | 'warning';
export type BadgeSize = 'sm' | 'md';

/** Lato dell'icona per ogni taglia (come in Figma). */
const ICON_SIZE: Record<BadgeSize, number> = { sm: 14, md: 16 };

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface BadgeProps extends Omit<ComponentPropsWithRef<'span'>, 'color' | 'children'> {
  /** Testo del badge (Figma: Label text). */
  children?: ReactNode;
  /**
   * Icona Lucide a sinistra del testo (Figma: Show Icon + Icon). Ha il colore del testo ed è nascosta
   * agli screen reader: il significato deve stare nel testo.
   */
  icon?: LucideIcon;
  /** Colore (Figma: Color). */
  color?: BadgeColor;
  /** Taglia (Figma: Size): sm testo 14 px, md testo 16 px. */
  size?: BadgeSize;
}

/**
 * Badge del DS (Figma: Badge): etichetta tenue nello stile degli alert, con sfondo, bordo e testo
 * dei token *-bg-subtle, *-border-subtle, *-text-emphasis. Icona opzionale a sinistra.
 */
export function Badge({ children, icon: Icon, color = 'primary', size = 'sm', className, ...rest }: BadgeProps) {
  return (
    <span className={['badge', 'kp-badge', `kp-badge-${color}`, `kp-badge-${size}`, className].filter(Boolean).join(' ')} {...rest}>
      {Icon && <Icon className="kp-badge__icon" size={ICON_SIZE[size]} aria-hidden="true" />}
      {children}
    </span>
  );
}
