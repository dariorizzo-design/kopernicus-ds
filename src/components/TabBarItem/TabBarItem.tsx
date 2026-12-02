import type { MouseEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import './TabBarItem.scss';

export interface TabBarItemProps {
  /** Testo sotto l'icona (Figma: Label). */
  label: string;
  /** Icona Lucide (Figma: Icon). */
  icon: LucideIcon;
  /** Voce della sezione corrente (Figma: State = active): colore primary-text e `aria-current="page"`. */
  active?: boolean;
  /** Con `href` la voce è un link, altrimenti un bottone. */
  href?: string;
  /** Click sulla voce. Riceve l'evento: con un router si chiama `event.preventDefault()` e si cambia pagina senza ricaricare. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  className?: string;
}

/** Voce della barra in basso del mobile (Figma: Tab Bar Item): icona sopra e testo sotto, attiva in blu. */
export function TabBarItem({ label, icon: Icon, active, href, onClick, className }: TabBarItemProps) {
  const props = {
    className: ['kp-tab-bar-item', active && 'is-active', className].filter(Boolean).join(' '),
    'aria-current': active ? ('page' as const) : undefined,
    onClick,
  };
  const content = (
    <>
      <Icon size={16} aria-hidden="true" />
      <span className="kp-tab-bar-item__label">{label}</span>
    </>
  );
  return <li className="kp-tab-bar__entry">{href ? <a href={href} {...props}>{content}</a> : <button type="button" {...props}>{content}</button>}</li>;
}
