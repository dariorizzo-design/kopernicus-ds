import type { HTMLAttributes, MouseEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import './Widget.scss';

/** Toni di Figma (neutral, warning, success, danger, info) più i colori delle presenze, come nelle Absence Chip. */
export type WidgetTone = 'neutral' | 'warning' | 'success' | 'danger' | 'info' | 'blue' | 'yellow' | 'purple' | 'teal' | 'orange' | 'pink' | 'gray';

export interface WidgetProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'onClick'> {
  /** Tono: colore del riquadro dell'icona (predefinito neutral). */
  tone?: WidgetTone;
  /** Icona Lucide nel riquadro a sinistra. */
  icon: LucideIcon;
  /** Titolo, per esempio "ROL residui". */
  title: string;
  /** Descrizione sotto il titolo, su una riga, per esempio "56 h maturati". */
  description: string;
  /** Cifra in evidenza, a destra. Un numero negativo si scrive con il segno meno (−4), senza cambiare colore. */
  value: string | number;
  /** Unità accanto alla cifra, più piccola (per esempio "h" o "gg"). */
  unit?: string;
  /** Con `href` tutto il widget è un link, con `onClick` un bottone; senza nessuno dei due è statico. */
  href?: string;
  /** Click sul widget. Riceve l'evento: con un router si chiama `event.preventDefault()` e si cambia pagina senza ricaricare. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

/** Il segno meno tipografico (−) al posto del trattino, per i numeri negativi. */
const format = (value: string | number) => (typeof value === 'number' && value < 0 ? `−${Math.abs(value)}` : value);

/**
 * Riepilogo con una cifra in evidenza, per esempio "ROL residui 32 h" o "Ferie residue 14 gg".
 * Un solo layout, largo almeno 320 px (si allunga se il contenuto lo richiede) e basso (circa 66 px): icona a sinistra, titolo e descrizione al centro, cifra grande a destra.
 * Con `href` o `onClick` è interattivo su tutta la superficie (link o bottone, un solo punto di focus) con ombra in hover.
 */
export function Widget({ tone = 'neutral', icon: Icon, title, description, value, unit, href, onClick, className, ...rest }: WidgetProps) {
  const interactive = href !== undefined || onClick !== undefined;
  const classes = ['kp-widget', `kp-widget-${tone}`, interactive && 'kp-widget-interactive', className].filter(Boolean).join(' ');
  const content = (
    <>
      <span className="kp-widget__icon" aria-hidden="true">
        <Icon size={16} />
      </span>
      <span className="kp-widget__text">
        <span className="kp-widget__title">{title}</span>
        <span className="kp-widget__description">{description}</span>
      </span>
      <span className="kp-widget__value">
        {format(value)}
        {unit && <span className="kp-widget__unit">{unit}</span>}
      </span>
    </>
  );
  if (href !== undefined) {
    return (
      <a {...rest} href={href} onClick={onClick} className={classes}>
        {content}
      </a>
    );
  }
  if (onClick) {
    return (
      <button {...(rest as HTMLAttributes<HTMLButtonElement>)} type="button" onClick={onClick} className={classes}>
        {content}
      </button>
    );
  }
  return (
    <div {...(rest as HTMLAttributes<HTMLDivElement>)} className={classes}>
      {content}
    </div>
  );
}
