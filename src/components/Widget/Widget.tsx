import type { HTMLAttributes } from 'react';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import { IconButton } from '../Button/IconButton';
import './Widget.scss';

export type WidgetSize = 'sm' | 'md';
/** Toni di Figma (neutral, warning, success, danger, info) più i colori delle presenze, come nelle Absence Chip. */
export type WidgetTone = 'neutral' | 'warning' | 'success' | 'danger' | 'info' | 'blue' | 'yellow' | 'purple' | 'teal' | 'orange' | 'pink' | 'gray';

export interface WidgetProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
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
  /** Click sull'azione a freccia. Senza, l'azione non compare. */
  onAction?: () => void;
  /** Nome accessibile dell'azione (predefinito "Vai al dettaglio"). */
  actionLabel?: string;
}

/**
 * Riepilogo con un numero in evidenza (Figma: Widget), per esempio "Da giustificare" o "Ferie residue".
 * Due taglie (sm in riga, md con titolo) e cinque toni; l'azione a destra è un Icon Button con la freccia.
 */
export function Widget({ size = 'sm', tone = 'neutral', icon: Icon, value, label, title, onAction, actionLabel = 'Vai al dettaglio', className, ...rest }: WidgetProps) {
  const icon = (
    <span className="kp-widget__icon" aria-hidden="true">
      <Icon size={16} />
    </span>
  );
  const action = onAction && <IconButton icon={ArrowRight} label={actionLabel} color="secondary" variant="subtle" size="sm" tooltip={false} onClick={onAction} className="kp-widget__action" />;
  const classes = ['kp-widget', `kp-widget-${size}`, `kp-widget-${tone}`, className].filter(Boolean).join(' ');
  if (size === 'md') {
    return (
      <div {...rest} className={classes}>
        <div className="kp-widget__header">
          {icon}
          {title && <span className="kp-widget__title">{title}</span>}
        </div>
        <div className="kp-widget__content">
          <div className="kp-widget__text">
            <span className="kp-widget__value">{value}</span>
            <span className="kp-widget__label">{label}</span>
          </div>
          {action}
        </div>
      </div>
    );
  }
  return (
    <div {...rest} className={classes}>
      {icon}
      <span className="kp-widget__value">{value}</span>
      <span className="kp-widget__label">{label}</span>
      {action}
    </div>
  );
}
