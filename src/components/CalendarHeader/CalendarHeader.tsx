import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../Button/Button';
import { IconButton } from '../Button/IconButton';
import { Select } from '../Select/Select';
import { fromISO, type ISODate } from '../DateCalendar/dates';
import './CalendarHeader.scss';

export interface CalendarHeaderView {
  value: string;
  label: string;
}

export interface CalendarHeaderProps {
  /** Titolo del periodo, es. "Novembre 2026" (Figma: Title). */
  title: string;
  onPrevious?: () => void;
  onNext?: () => void;
  /** Se c'è, mostra il bottone "Oggi" (Figma: Show Today). */
  onToday?: () => void;
  /** Viste tra cui scegliere (Figma: Show View select): senza, la select non compare. */
  views?: CalendarHeaderView[];
  /** Vista attiva (uno dei `value` di `views`). */
  view?: string;
  onViewChange?: (view: string) => void;
  /** Bottone d'azione a destra, es. "Giustifica" (Figma: Show Action + Action). Di solito un `Button` sm. */
  action?: ReactNode;
  /** Nomi accessibili delle frecce. */
  previousLabel?: string;
  nextLabel?: string;
  /** Nome accessibile della select delle viste. */
  viewLabel?: string;
  /** Aspetto dei bottoni: `default` ("Oggi" con bordo) o `subtle` ("Oggi" con sfondo tenue). Le frecce sono sempre Icon Button text. */
  buttons?: 'default' | 'subtle';
  className?: string;
}

/**
 * Intestazione del calendario (Figma: Calendar Toolbar): freccia, titolo e freccia vicini; poi "Oggi"; a destra,
 * dopo lo spazio flessibile, la select della vista e un bottone d'azione. Ogni parte è facoltativa:
 * il calendario delle presenze usa solo frecce e titolo.
 */
export function CalendarHeader({
  title,
  onPrevious,
  onNext,
  onToday,
  views,
  view,
  onViewChange,
  action,
  previousLabel = 'Precedente',
  nextLabel = 'Successivo',
  viewLabel = 'Vista del calendario',
  buttons = 'default',
  className,
}: CalendarHeaderProps) {
  const subtle = buttons === 'subtle';
  return (
    <div className={['kp-cal-header', className].filter(Boolean).join(' ')}>
      <div className="kp-cal-header__nav">
        <IconButton icon={ChevronLeft} label={previousLabel} variant="text" color="secondary" size="sm" tooltip={false} onClick={onPrevious} />
        <h2 className="kp-cal-header__title" aria-live="polite">{title}</h2>
        <IconButton icon={ChevronRight} label={nextLabel} variant="text" color="secondary" size="sm" tooltip={false} onClick={onNext} />
      </div>
      {onToday && <Button variant={subtle ? 'subtle' : 'outline'} color="secondary" size="sm" className="kp-cal-header__today" onClick={onToday}>Oggi</Button>}
      <span className="kp-cal-header__spacer" />
      {views && (
        <Select className="kp-cal-header__view" label={viewLabel} showLabel={false} size="sm" value={view} onChange={v => onViewChange?.(v)} options={views} />
      )}
      {action && <span className="kp-cal-header__action">{action}</span>}
    </div>
  );
}

export interface CalendarWeekdaysProps {
  /** Giorni di una settimana, da lunedì ("AAAA-MM-GG"): servono per i nomi nella lingua scelta. */
  week: ISODate[];
  /** Aspetto come quello delle celle: nella griglia ha sfondo e bordo, sulle tessere è solo testo. */
  appearance?: 'grid' | 'tile';
  locale?: string;
}

/** Riga con i nomi dei giorni della settimana (lun, mar, ...) sopra le celle. */
export function CalendarWeekdays({ week, appearance = 'grid', locale = 'it-IT' }: CalendarWeekdaysProps) {
  return (
    <div role="row" className={['kp-cal-weekdays', `kp-cal-weekdays-${appearance}`].join(' ')}>
      {week.map(d => (
        <span key={d} role="columnheader" className="kp-cal-weekdays__day">
          {new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(fromISO(d)).replace('.', '')}
        </span>
      ))}
    </div>
  );
}
