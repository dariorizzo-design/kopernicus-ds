import type { HTMLAttributes, MouseEvent } from 'react';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import { buttonClassName, ICON_SIZE } from '../Button/Button';
import './Widget.scss';

export type WidgetSize = 'sm' | 'md';
/** Toni di Figma (neutral, warning, success, danger, info) più i colori delle presenze, come nelle Absence Chip. */
export type WidgetTone = 'neutral' | 'warning' | 'success' | 'danger' | 'info' | 'blue' | 'yellow' | 'purple' | 'teal' | 'orange' | 'pink' | 'gray';

export interface WidgetProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'onClick'> {
  /** Taglia (Figma: Size): `sm` in riga, `md` con titolo e numero grande. */
  size?: WidgetSize;
  /** Tono (Figma: Tone): colore dello sfondo e dell'icona. */
  tone?: WidgetTone;
  /** Icona Lucide nel riquadro a sinistra (Figma: Icon). */
  icon: LucideIcon;
  /** Numero o valore in evidenza (Figma: Value). */
  value: string | number;
  /** Descrizione sotto il valore (Figma: Label). */
  label: string;
  /** Titolo, solo nella taglia `md` (Figma: Title). */
  title?: string;
  /** Con `href` tutto il widget è un link, con `onClick` un bottone; senza nessuno dei due è statico e la freccia non compare. */
  href?: string;
  /** Click sul widget. Riceve l'evento: con un router si chiama `event.preventDefault()` e si cambia pagina senza ricaricare. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

/**
 * Riepilogo con un numero in evidenza (Figma: Widget), per esempio "Da giustificare" o "Ferie residue".
 * Due taglie (sm in riga, md con titolo) e cinque toni. Con `href` o `onClick` è interattivo su tutta la superficie
 * (link o bottone, un solo punto di focus) e mostra a destra la freccia, che è decorativa: il nome accessibile è il testo del widget.
 */
export function Widget({ size = 'sm', tone = 'neutral', icon: Icon, value, label, title, href, onClick, className, ...rest }: WidgetProps) {
  const interactive = href !== undefined || onClick !== undefined;
  const icon = (
    <span className="kp-widget__icon" aria-hidden="true">
      <Icon size={16} />
    </span>
  );
  // Freccia decorativa con l'aspetto dell'Icon Button subtle secondary sm: il click è di tutto il widget
  const action = interactive && (
    <span className={buttonClassName('subtle', 'secondary', 'sm', 'kp-btn-icon kp-widget__action')} aria-hidden="true">
      <ArrowRight size={ICON_SIZE.sm} />
    </span>
  );
  const classes = ['kp-widget', `kp-widget-${size}`, `kp-widget-${tone}`, interactive && 'kp-widget-interactive', className].filter(Boolean).join(' ');
  const content =
    size === 'md' ? (
      <>
        <span className="kp-widget__header">
          {icon}
          {title && <span className="kp-widget__title">{title}</span>}
        </span>
        <span className="kp-widget__content">
          <span className="kp-widget__text">
            <span className="kp-widget__value">{value}</span>
            <span className="kp-widget__label">{label}</span>
          </span>
          {action}
        </span>
      </>
    ) : (
      <>
        {icon}
        <span className="kp-widget__value">{value}</span>
        <span className="kp-widget__label">{label}</span>
        {action}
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
