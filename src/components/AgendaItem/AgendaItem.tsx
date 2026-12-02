import type { ComponentPropsWithRef } from 'react';
import './AgendaItem.scss';

/** Colori della barra (Figma: Color). */
export type AgendaItemColor = 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'teal' | 'orange' | 'pink';

export interface AgendaItemProps extends Omit<ComponentPropsWithRef<'button'>, 'color' | 'title' | 'children'> {
  /** Ora di inizio "HH:mm", in medium (Figma: Start). Senza, la colonna dell'orario resta vuota (evento di tutto il giorno). */
  start?: string;
  /** Ora di fine "HH:mm", sotto l'inizio in testo secondario (Figma: End). */
  end?: string;
  /** Titolo dell'evento, in medium (Figma: Title). */
  title: string;
  /** Sottotitolo in testo secondario, per esempio il luogo (Figma: Subtitle). */
  subtitle?: string;
  /** Colore della barra verticale (Figma: Color). */
  color?: AgendaItemColor;
}

/**
 * Riga di un evento nell'agenda (Figma: Agenda Item): a sinistra l'ora di inizio e di fine, poi una barra verticale
 * colorata, poi titolo e sottotitolo. È un bottone: si può cliccare per aprire il dettaglio; in hover ha lo sfondo
 * tertiary-bg.
 */
export function AgendaItem({ start, end, title, subtitle, color = 'blue', className, type = 'button', ...rest }: AgendaItemProps) {
  return (
    <button type={type} className={['kp-agenda-item', `kp-agenda-item-${color}`, className].filter(Boolean).join(' ')} {...rest}>
      <span className="kp-agenda-item__time">
        {start ? <span className="kp-agenda-item__start">{start}</span> : <span className="kp-agenda-item__sr">Tutto il giorno</span>}
        {start && end && <span className="kp-agenda-item__end">{end}</span>}
      </span>
      <span className="kp-agenda-item__bar" aria-hidden="true" />
      <span className="kp-agenda-item__content">
        <span className="kp-agenda-item__title">{title}</span>
        {subtitle && <span className="kp-agenda-item__subtitle">{subtitle}</span>}
      </span>
    </button>
  );
}
