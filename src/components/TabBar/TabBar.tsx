import type { HTMLAttributes, ReactNode } from 'react';
import './TabBar.scss';

export interface TabBarProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Da 3 a 5 `TabBarItem` (Figma: Items). Si dividono la larghezza in parti uguali. */
  children: ReactNode;
  /** Nome della navigazione per gli screen reader (predefinito "Navigazione principale"). */
  label?: string;
}

/**
 * Barra di navigazione in basso del mobile (Figma: Tab Bar): 3, 4 o 5 voci (`TabBarItem`) a larghezza uguale, alta
 * 56 px, con una linea sopra. Il posizionamento (di solito `position: fixed` in basso) lo decide chi la usa.
 */
export function TabBar({ children, label = 'Navigazione principale', className, ...rest }: TabBarProps) {
  return (
    <nav aria-label={label} {...rest} className={['kp-tab-bar', className].filter(Boolean).join(' ')}>
      <ul className="kp-tab-bar__list">{children}</ul>
    </nav>
  );
}
