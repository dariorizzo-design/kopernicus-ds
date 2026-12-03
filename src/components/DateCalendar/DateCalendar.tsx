import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from '../Button/IconButton';
import {
  addDays,
  addMonths,
  capitalize,
  clamp,
  fromISO,
  monthGrid,
  monthKey,
  startOfWeek,
  todayISO,
  type ISODate,
} from './dates';
import './DateCalendar.scss';

export type DateCalendarView = 'days' | 'months' | 'years';
export type DateCalendarSelection = 'single' | 'range' | 'multiple';
/** Intervallo di date: `end` manca finché non si sceglie la fine. */
export interface DateRange {
  start: ISODate;
  end?: ISODate;
}

interface DateCalendarBaseProps {
  /** Vista iniziale (Figma: View): giorni, mesi o anni. */
  view?: DateCalendarView;
  /** Prima data selezionabile ("AAAA-MM-GG"). */
  min?: ISODate;
  /** Ultima data selezionabile ("AAAA-MM-GG"). */
  max?: ISODate;
  /** Giorni non selezionabili (Figma: Day Cell State = disabled), es. i festivi. */
  isDateDisabled?: (date: ISODate) => boolean;
  /** Lingua di nomi di mesi e giorni (predefinita: italiano). */
  locale?: string;
  /** Data di oggi (predefinita: quella del computer); utile negli esempi e nei test. */
  today?: ISODate;
  /** Mese mostrato all'inizio se non c'è un valore (qualsiasi giorno del mese). */
  defaultMonth?: ISODate;
  /** Al primo render porta il focus sul giorno attivo (lo usa il Date Picker quando apre il calendario). */
  autoFocus?: boolean;
  /** Tasti premuti nel calendario (il Date Picker lo usa per Esc). */
  onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void;
  className?: string;
  id?: string;
}

/** Scelta di un giorno (Figma: Selection = single). */
interface SingleDateCalendarProps {
  selection?: 'single';
  value?: ISODate;
  defaultValue?: ISODate;
  onChange?: (value: ISODate) => void;
}

/** Scelta di un intervallo (Figma: Selection = range): primo click l'inizio, secondo la fine. */
interface RangeDateCalendarProps {
  selection: 'range';
  value?: DateRange;
  defaultValue?: DateRange;
  /** Chiamata alla scelta dell'inizio (senza `end`) e a quella della fine. */
  onChange?: (value: DateRange) => void;
}

/** Scelta di più giorni, anche non consecutivi: ogni click aggiunge o toglie un giorno. */
interface MultipleDateCalendarProps {
  selection: 'multiple';
  value?: ISODate[];
  defaultValue?: ISODate[];
  /** Chiamata a ogni giorno aggiunto o tolto, con l'elenco ordinato. */
  onChange?: (value: ISODate[]) => void;
}

export type DateCalendarProps = DateCalendarBaseProps & (SingleDateCalendarProps | RangeDateCalendarProps | MultipleDateCalendarProps);

const YEARS_PER_PAGE = 12;
/** Primo anno della pagina di 12 anni che contiene l'anno (pagine 2020–2031, 2032–2043...). */
const yearPageStart = (year: number) => year - ((((year - 2020) % YEARS_PER_PAGE) + YEARS_PER_PAGE) % YEARS_PER_PAGE);

/**
 * Calendario del DS (Figma: Calendar, con le celle Day Cell): vista giorni, mesi e anni; scelta di un giorno, di un intervallo
 * o di più giorni (`selection="multiple"`).
 * Segue lo schema ARIA della griglia di date: solo il giorno attivo è raggiungibile con Tab, le frecce muovono
 * tra i giorni, Pagina su/giù cambiano mese (con Maiusc l'anno), Invio o Spazio scelgono.
 */
export function DateCalendar(props: DateCalendarProps) {
  const {
    view: initialView = 'days',
    min,
    max,
    isDateDisabled,
    locale = 'it-IT',
    today = todayISO(),
    defaultMonth,
    autoFocus = false,
    onKeyDown,
    className,
    id,
  } = props;
  const isRange = props.selection === 'range';

  const isMultiple = props.selection === 'multiple';
  const [innerMultiple, setInnerMultiple] = useState<ISODate[]>(isMultiple ? ((props.defaultValue as ISODate[] | undefined) ?? []) : []);
  const multiple = isMultiple ? ((props.value as ISODate[] | undefined) ?? innerMultiple) : [];
  const [innerSingle, setInnerSingle] = useState<ISODate | undefined>(!isRange && !isMultiple ? (props.defaultValue as ISODate | undefined) : undefined);
  const [innerRange, setInnerRange] = useState<DateRange | undefined>(isRange ? (props.defaultValue as DateRange | undefined) : undefined);
  const single = !isRange && !isMultiple ? ((props.value as ISODate | undefined) ?? innerSingle) : undefined;
  const range = isRange ? ((props.value as DateRange | undefined) ?? innerRange) : undefined;

  const [view, setView] = useState<DateCalendarView>(initialView);
  const [focusDate, setFocusDate] = useState<ISODate>(() => clamp(single ?? range?.start ?? multiple[0] ?? defaultMonth ?? today, min, max));
  const [hoverDate, setHoverDate] = useState<ISODate>();
  const [keyboardNav, setKeyboardNav] = useState(false);
  const pendingFocus = useRef(autoFocus);
  const rootRef = useRef<HTMLDivElement>(null);
  const autoId = useId();
  const titleId = `${id ?? `kp-date-calendar-${autoId}`}-title`;

  const fmt = useMemo(
    () => ({
      monthYear: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
      monthShort: new Intl.DateTimeFormat(locale, { month: 'short' }),
      monthLong: new Intl.DateTimeFormat(locale, { month: 'long' }),
      day: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
      weekdayNarrow: new Intl.DateTimeFormat(locale, { weekday: 'narrow' }),
      weekdayLong: new Intl.DateTimeFormat(locale, { weekday: 'long' }),
    }),
    [locale],
  );

  // Dopo un movimento da tastiera (o all'apertura) il focus va sulla cella attiva
  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    rootRef.current?.querySelector<HTMLElement>('[data-active="true"]')?.focus();
  }, [focusDate, view]);

  const isDisabled = (iso: ISODate) => Boolean((min && iso < min) || (max && iso > max) || isDateDisabled?.(iso));

  const selectDay = (iso: ISODate) => {
    setFocusDate(iso);
    if (isDisabled(iso)) return;
    if (isMultiple) {
      const next = (multiple.includes(iso) ? multiple.filter(d => d !== iso) : [...multiple, iso]).sort();
      if (props.value === undefined) setInnerMultiple(next);
      (props.onChange as MultipleDateCalendarProps['onChange'])?.(next);
      return;
    }
    if (!isRange) {
      if (props.value === undefined) setInnerSingle(iso);
      (props.onChange as SingleDateCalendarProps['onChange'])?.(iso);
      return;
    }
    const next: DateRange = !range || range.end || iso < range.start ? { start: iso } : { start: range.start, end: iso };
    if (props.value === undefined) setInnerRange(next);
    (props.onChange as RangeDateCalendarProps['onChange'])?.(next);
  };

  /** Sposta il giorno attivo (e il mese mostrato) senza uscire da min / max. */
  const moveTo = (iso: ISODate) => {
    pendingFocus.current = true;
    setKeyboardNav(true);
    setFocusDate(clamp(iso, min, max));
  };

  const page = (dir: 1 | -1) => {
    const months = view === 'days' ? 1 : view === 'months' ? 12 : 12 * YEARS_PER_PAGE;
    setFocusDate(clamp(addMonths(focusDate, dir * months), min, max));
  };

  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = (days: number, months: number) => {
      e.preventDefault();
      moveTo(view === 'days' ? addDays(focusDate, days) : addMonths(focusDate, months));
    };
    const perRow = view === 'days' ? 7 : 3;
    const unit = view === 'years' ? 12 : 1; // nella vista anni ci si muove di un anno
    switch (e.key) {
      case 'ArrowLeft': return step(-1, -unit);
      case 'ArrowRight': return step(1, unit);
      case 'ArrowUp': return step(-7, -perRow * unit);
      case 'ArrowDown': return step(7, perRow * unit);
      case 'Home':
        e.preventDefault();
        return moveTo(view === 'days' ? startOfWeek(focusDate) : focusDate);
      case 'End':
        e.preventDefault();
        return moveTo(view === 'days' ? addDays(startOfWeek(focusDate), 6) : focusDate);
      case 'PageUp':
      case 'PageDown': {
        e.preventDefault();
        const dir = e.key === 'PageUp' ? -1 : 1;
        const months = view === 'years' ? 12 * YEARS_PER_PAGE : e.shiftKey || view === 'months' ? 12 : 1;
        return moveTo(addMonths(focusDate, dir * months));
      }
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (view === 'days') selectDay(focusDate);
        else {
          pendingFocus.current = true;
          setView(view === 'years' ? 'months' : 'days');
        }
        return;
    }
  };

  const year = fromISO(focusDate).getFullYear();
  const pageStart = yearPageStart(year);
  const title =
    view === 'days' ? capitalize(fmt.monthYear.format(fromISO(focusDate))) : view === 'months' ? String(year) : `${pageStart} – ${pageStart + YEARS_PER_PAGE - 1}`;
  const navLabels = {
    days: ['Mese precedente', 'Mese successivo'],
    months: ['Anno precedente', 'Anno successivo'],
    years: ['Anni precedenti', 'Anni successivi'],
  }[view];

  // Anteprima dell'intervallo: mentre si sceglie la fine, i giorni fino a quello sotto il mouse (o attivo) sono "in-range"
  const rangeEnd = range?.end ?? (range && (hoverDate ?? (keyboardNav ? focusDate : undefined)));
  const previewEnd = range && rangeEnd && rangeEnd > range.start ? rangeEnd : undefined;

  const dayClass = (iso: ISODate) => {
    const selected = isMultiple ? multiple.includes(iso) : isRange ? iso === range?.start || iso === range?.end : iso === single;
    const start = isRange && range && iso === range.start && previewEnd !== undefined;
    const end = isRange && previewEnd !== undefined && iso === previewEnd;
    const inRange = isRange && range && previewEnd !== undefined && iso > range.start && iso < previewEnd;
    return [
      'kp-date-calendar__cell',
      'kp-day',
      monthKey(iso) !== monthKey(focusDate) && 'kp-day-outside',
      iso === today && 'kp-day-today',
      isDisabled(iso) && 'kp-day-disabled',
      (selected || end) && 'kp-day-selected',
      start && 'kp-day-range-start',
      end && 'kp-day-range-end',
      inRange && 'kp-day-in-range',
      keyboardNav && 'kp-date-calendar__cell-keyboard',
    ]
      .filter(Boolean)
      .join(' ');
  };

  const weekdays = monthGrid('2024-01-01')[0]; // una settimana da lunedì

  return (
    <div
      ref={rootRef}
      id={id}
      className={['kp-date-calendar', `kp-date-calendar-${view}`, className].filter(Boolean).join(' ')}
      onKeyDown={onKeyDown}
      onMouseDown={() => setKeyboardNav(false)}
    >
      <div className="kp-date-calendar__header">
        <IconButton icon={ChevronLeft} label={navLabels[0]} color="secondary" variant="text" size="sm" onClick={() => page(-1)} />
        {view === 'years' ? (
          <span id={titleId} className="kp-date-calendar__title" aria-live="polite">{title}</span>
        ) : (
          <button
            type="button"
            id={titleId}
            className="kp-date-calendar__title kp-date-calendar__title-button"
            aria-live="polite"
            onClick={() => setView(view === 'days' ? 'months' : 'years')}
          >
            {title}
            <span className="visually-hidden">{view === 'days' ? ', scegli il mese' : ', scegli l\'anno'}</span>
          </button>
        )}
        <IconButton icon={ChevronRight} label={navLabels[1]} color="secondary" variant="text" size="sm" onClick={() => page(1)} />
      </div>

      <div role="grid" aria-multiselectable={isMultiple || undefined} className="kp-date-calendar__grid" aria-labelledby={titleId} onKeyDown={onGridKeyDown} onMouseLeave={() => setHoverDate(undefined)}>
        {view === 'days' && (
          <>
            <div role="row" className="kp-date-calendar__row kp-date-calendar__weekdays">
              {weekdays.map(d => (
                <div key={d} role="columnheader" className="kp-date-calendar__weekday">
                  {/* si vede l'iniziale, lo screen reader legge il nome intero */}
                  <span aria-hidden="true">{fmt.weekdayNarrow.format(fromISO(d)).toLocaleUpperCase()}</span>
                  <span className="visually-hidden">{fmt.weekdayLong.format(fromISO(d))}</span>
                </div>
              ))}
            </div>
            {monthGrid(focusDate).map(week => (
              <div key={week[0]} role="row" className="kp-date-calendar__row">
                {week.map(iso => (
                  <div
                    key={iso}
                    role="gridcell"
                    data-date={iso}
                    data-active={iso === focusDate}
                    tabIndex={iso === focusDate ? 0 : -1}
                    aria-label={fmt.day.format(fromISO(iso))}
                    aria-selected={isMultiple ? multiple.includes(iso) : isRange ? iso === range?.start || iso === range?.end : iso === single}
                    aria-current={iso === today ? 'date' : undefined}
                    aria-disabled={isDisabled(iso) || undefined}
                    className={dayClass(iso)}
                    onClick={() => selectDay(iso)}
                    onMouseEnter={() => { if (range && !range.end) setHoverDate(iso); }}
                  >
                    {fromISO(iso).getDate()}
                  </div>
                ))}
              </div>
            ))}
          </>
        )}

        {view !== 'days' &&
          [0, 1, 2, 3].map(row => (
            <div key={row} role="row" className="kp-date-calendar__row">
              {[0, 1, 2].map(col => {
                const i = row * 3 + col;
                const isMonths = view === 'months';
                const target = isMonths ? addMonths(focusDate, i - fromISO(focusDate).getMonth()) : addMonths(focusDate, (pageStart + i - year) * 12);
                const active = isMonths ? i === fromISO(focusDate).getMonth() : pageStart + i === year;
                const label = isMonths ? fmt.monthShort.format(new Date(2024, i, 1)).replace('.', '') : String(pageStart + i);
                return (
                  <div
                    key={i}
                    role="gridcell"
                    data-active={active}
                    tabIndex={active ? 0 : -1}
                    aria-selected={active}
                    className={['kp-date-calendar__cell', 'kp-date-calendar__cell-wide', active && 'kp-day-selected', keyboardNav && 'kp-date-calendar__cell-keyboard'].filter(Boolean).join(' ')}
                    onClick={() => {
                      setFocusDate(clamp(target, min, max));
                      setView(isMonths ? 'days' : 'months');
                    }}
                  >
                    {isMonths ? (
                      <>
                        {/* si vede "ott", lo screen reader legge "ottobre 2026" */}
                        <span aria-hidden="true">{label}</span>
                        <span className="visually-hidden">{`${fmt.monthLong.format(new Date(2024, i, 1))} ${year}`}</span>
                      </>
                    ) : (
                      label
                    )}
                  </div>
                );
              })}
            </div>
          ))}
      </div>
    </div>
  );
}
