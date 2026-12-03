import { useState, type MouseEvent, type ReactNode } from 'react';
import { fromISO, type ISODate } from '../DateCalendar/dates';
import './CalendarDayCell.scss';

/** Aspetto della cella: `grid` = cella di una griglia con bordi (calendario del mese), `tile` = tessera staccata e arrotondata (presenze). */
export type CalendarDayCellAppearance = 'grid' | 'tile';

export interface CalendarDayCellProps {
  /** Giorno della cella ("AAAA-MM-GG"). */
  date: ISODate;
  /** Aspetto (Figma: Appearance). */
  appearance?: CalendarDayCellAppearance;
  /** Stato: oggi, con il numero nel cerchio primary (Figma: State = today). */
  today?: boolean;
  /** Stato: sabato o domenica (grigio pieno nella tessera). */
  weekend?: boolean;
  /** Stato: giorno festivo (Figma: State = holiday): numero e nome in rosso; nella griglia anche sfondo rosso chiaro, nella tessera lo sfondo non cambia. */
  holiday?: boolean;
  /** Nome della festività, mostrato accanto al numero con `holiday` (es. "Ognissanti"). Sotto i 640 px si nasconde ma resta nel nome accessibile. */
  holidayName?: string;
  /** Stato: giorno non giustificato, da giustificare o con richiesta rifiutata (Figma: State = unjustified): sfondo giallo. */
  unjustified?: boolean;
  /** Stato: giorno di un altro mese (sfondo tenue, testo secondario). */
  outside?: boolean;
  /** Stato: giorno selezionato (bordo primary). Se lo passi, lo decidi tu (controllato); se lo ometti, la cella si seleziona al click e si deseleziona al click successivo. */
  selected?: boolean;
  /** Selezione iniziale della cella che si seleziona da sola (senza `selected`). */
  defaultSelected?: boolean;
  /** La selezione cambia: un click seleziona la cella, un altro click la deseleziona. */
  onSelectedChange?: (selected: boolean) => void;
  /** Stato: aspetto hover forzato (Figma: State = hover). L'hover vero lo gestisce il browser quando la cella è interattiva. */
  hover?: boolean;
  /** Stato: giorno non selezionabile. */
  disabled?: boolean;
  /** Contenuto sotto il numero: Event Chip, puntini, "+N altri". */
  children?: ReactNode;
  /** Click sul giorno (su tutta la cella, non sui chip al suo interno). La cella è interattiva (cursore a mano e hover) con questa funzione o quando si seleziona da sola. */
  onDayClick?: (date: ISODate) => void;
  /** Lingua del nome accessibile del giorno (predefinita: italiano). */
  locale?: string;
  className?: string;
}

/**
 * Cella di un giorno del calendario (Figma: Calendar Day Cell): numero del giorno e, sotto, il contenuto (gli eventi).
 * Si compone con Calendar Header, Event Chip e Absence Chip nei calendari del mese e delle presenze.
 */
export function CalendarDayCell({
  date,
  appearance = 'grid',
  today,
  weekend,
  holiday,
  holidayName,
  unjustified,
  outside,
  selected: selectedProp,
  defaultSelected = false,
  onSelectedChange,
  hover,
  disabled,
  children,
  onDayClick,
  locale = 'it-IT',
  className,
}: CalendarDayCellProps) {
  const name = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(fromISO(date));
  const [innerSelected, setInnerSelected] = useState(defaultSelected);
  const selected = selectedProp ?? innerSelected;
  const interactive = !disabled && (!!onDayClick || selectedProp === undefined);
  // Click su tutta la cella; i chip al suo interno hanno il proprio click e non contano come click sul giorno
  // (a meno che siano quelli del calendario, `data-chip`, che non hanno un click proprio: contano come click sul giorno)
  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const button = (e.target as HTMLElement).closest('button');
    if (button && !button.classList.contains('kp-day-tile__num') && !button.hasAttribute('data-chip')) return;
    if (selectedProp === undefined) setInnerSelected(!selected);
    onSelectedChange?.(!selected);
    onDayClick?.(date);
  };
  const classes = [
    'kp-day-tile',
    `kp-day-tile-${appearance}`,
    weekend && 'kp-day-tile-weekend',
    holiday && 'kp-day-tile-holiday',
    unjustified && 'kp-day-tile-unjustified',
    outside && 'kp-day-tile-outside',
    selected && 'kp-day-tile-selected',
    disabled && 'kp-day-tile-disabled',
    interactive && 'kp-day-tile-interactive',
    hover && 'kp-day-tile-hover',
    className,
  ];
  return (
    <div role="gridcell" data-date={date} aria-selected={selected || undefined} aria-disabled={disabled || undefined} className={classes.filter(Boolean).join(' ')} onClick={handleClick}>
      <div className="kp-day-tile__header">
        <button
          type="button"
          disabled={disabled}
          className={['kp-day-tile__num', today && 'kp-day-tile__num-today'].filter(Boolean).join(' ')}
          aria-current={today ? 'date' : undefined}
          aria-label={name + (holiday ? ` (${holidayName ?? 'festivo'})` : '')}
        >
          {Number(date.slice(8))}
        </button>
        {holiday && holidayName && <span className="kp-day-tile__holiday-name" aria-hidden="true">{holidayName}</span>}
      </div>
      {children}
    </div>
  );
}
