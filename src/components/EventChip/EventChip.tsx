import type { ComponentPropsWithRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import './EventChip.scss';

/** Colori degli eventi (Figma: Color). */
export type EventColor = 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'teal';
/**
 * Tipo di evento (Figma: Type): `dot` = riga di testo con pallino, orario e titolo (senza sfondo); `block` = blocco con
 * sfondo tenue e titolo con l'orario sotto; `all-day` = barra a fondo pieno per gli eventi di tutto il giorno.
 */
export type EventChipKind = 'dot' | 'block' | 'all-day';

export interface EventChipProps extends Omit<ComponentPropsWithRef<'button'>, 'color' | 'title'> {
  /** Tipo (Figma: Type). Predefinito `dot`. */
  kind?: EventChipKind;
  /** Titolo dell'evento (Figma: Label text). */
  title: string;
  /** Orario (Figma: Show Time + Time): prima del titolo nel dot, sotto il titolo nel block. Non compare nell'all-day. */
  time?: string;
  /** Sottotitolo, per esempio il luogo (Figma: Show Subtitle): accanto al titolo nel dot, sotto l'orario nel block. */
  subtitle?: string;
  /** Icona Lucide prima del testo (Figma: Show Icon + Icon). */
  icon?: LucideIcon;
  /** Colore (Figma: Color). */
  color?: EventColor;
  /** Mostra il pallino del tipo dot (Figma: Show Dot). */
  showDot?: boolean;
}

/**
 * Evento del calendario (Figma: Event Chip), in tre tipi: dot (riga con pallino), block (sfondo tenue, orario sotto)
 * e all-day (fondo pieno). È un bottone: si può cliccare per aprire il dettaglio dell'evento.
 */
export function EventChip({ kind = 'dot', title, time, subtitle, icon: Icon, color = 'blue', showDot = true, className, type = 'button', ...rest }: EventChipProps) {
  const icon = Icon && <Icon size={14} aria-hidden="true" className="kp-event-chip__icon" />;
  return (
    <button type={type} className={['kp-event-chip', `kp-event-chip-${color}`, `kp-event-chip-kind-${kind}`, className].filter(Boolean).join(' ')} {...rest}>
      {kind === 'dot' && (
        <span className="kp-event-chip__row">
          {showDot && <span className="kp-event-chip__dot" aria-hidden="true" />}
          {icon}
          {time && <span className="kp-event-chip__time">{time}</span>}
          <span className="kp-event-chip__title">{title}</span>
          {subtitle && <span className="kp-event-chip__subtitle">{subtitle}</span>}
        </span>
      )}
      {kind === 'block' && (
        <>
          <span className="kp-event-chip__row">{icon}<span className="kp-event-chip__title">{title}</span></span>
          {time && <span className="kp-event-chip__line">{time}</span>}
          {subtitle && <span className="kp-event-chip__line">{subtitle}</span>}
        </>
      )}
      {kind === 'all-day' && <span className="kp-event-chip__row">{icon}<span className="kp-event-chip__title">{title}</span></span>}
    </button>
  );
}
