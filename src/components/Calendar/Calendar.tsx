import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AgendaItem } from '../AgendaItem/AgendaItem';
import { CalendarDayCell } from '../CalendarDayCell/CalendarDayCell';
import { CalendarHeader, CalendarWeekdays } from '../CalendarHeader/CalendarHeader';
import { EventChip, type EventColor } from '../EventChip/EventChip';
import {
  addDays,
  addMonths,
  capitalize,
  fromISO,
  monthGrid,
  monthKey,
  startOfWeek,
  todayISO,
  type ISODate,
} from '../DateCalendar/dates';
import { placeEvents, toMinutes } from './layout';
import './Calendar.scss';

export type CalendarView = 'month' | 'week' | 'day' | 'year' | 'agenda';

/** Evento del calendario. Gli eventi durano un solo giorno; senza `start` (o con `allDay`) stanno nella riga "Tutto il giorno". */
export interface CalendarEvent {
  id: string;
  title: string;
  /** Giorno dell'evento ("AAAA-MM-GG"). */
  date: ISODate;
  /** Ora di inizio "HH:mm". */
  start?: string;
  /** Ora di fine "HH:mm" (se manca, un'ora). */
  end?: string;
  allDay?: boolean;
  /** Sottotitolo, per esempio il luogo: si vede nell'agenda mobile. */
  subtitle?: string;
  color?: EventColor;
}

export interface CalendarProps {
  /** Eventi da mostrare. */
  events?: CalendarEvent[];
  /** Vista iniziale (Figma: View). */
  defaultView?: CalendarView;
  view?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** Giorno mostrato (qualsiasi giorno del periodo). */
  defaultDate?: ISODate;
  date?: ISODate;
  onDateChange?: (date: ISODate) => void;
  /** Click su un evento. */
  onEventClick?: (event: CalendarEvent) => void;
  /** Giorno selezionato nel mese (bordo primary). Se lo passi lo decidi tu; altrimenti si seleziona al click (un secondo click sullo stesso giorno lo deseleziona). */
  selectedDate?: ISODate;
  defaultSelectedDate?: ISODate;
  onSelectedDateChange?: (date: ISODate | undefined) => void;
  /** Click su un giorno (mese e anno); nel mese le celle diventano interattive, con hover. */
  onDayClick?: (date: ISODate) => void;
  /** Giorni festivi ("AAAA-MM-GG", o con il nome): numero in rosso nell'anno e cella rossa nel mese. */
  holidays?: (ISODate | { date: ISODate; name?: string })[];
  /** Lingua di nomi di mesi e giorni (predefinita: italiano). */
  locale?: string;
  /** Data di oggi (predefinita: quella del computer). */
  today?: ISODate;
  /** Eventi mostrati per cella nella vista mese prima di "+N altri". */
  maxEventsPerDay?: number;
  /** Prima e ultima ora mostrate nelle viste giorno e settimana (predefinite 7 e 20, come in Figma). Gli eventi fuori da questa finestra non compaiono. */
  startHour?: number;
  endHour?: number;
  /** Ora attuale "HH:mm" per la linea rossa (predefinita: l'ora del computer, aggiornata ogni minuto). */
  now?: string;
  className?: string;
}

const VIEWS: { value: CalendarView; label: string }[] = [
  { value: 'day', label: 'Giorno' },
  { value: 'week', label: 'Settimana' },
  { value: 'month', label: 'Mese' },
  { value: 'year', label: 'Anno' },
  { value: 'agenda', label: 'Agenda' },
];

/** Durata minima di un blocco: con 48 minuti (38 px) ci stanno il titolo e i margini del blocco. */
const MIN_BLOCK_MINUTES = 48;
/** Sotto i 72 minuti (56 px) il blocco non ha spazio per l'orario sotto il titolo: si vede solo il titolo. */
const MIN_TIME_MINUTES = 72;
/** Larghezza massima (px) della versione mobile: come il breakpoint dei container query dello stile. */
const MOBILE_MAX_WIDTH = 640;
const clockTime = () => new Date().toTimeString().slice(0, 5);
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Calendario completo (Figma: Calendar): barra con navigazione e cambio vista, poi vista giorno, settimana (da lunedì, 07:00–20:00),
 * mese, anno e agenda. Su schermi stretti la vista mese mostra i puntini colorati al posto delle etichette.
 */
export function Calendar({
  events = [],
  defaultView = 'month',
  view: viewProp,
  onViewChange,
  defaultDate,
  date: dateProp,
  onDateChange,
  onEventClick,
  onDayClick,
  selectedDate: selectedProp,
  defaultSelectedDate,
  onSelectedDateChange,
  holidays = [],
  locale = 'it-IT',
  today: todayProp,
  maxEventsPerDay = 3,
  startHour = 7,
  endHour = 20,
  now: nowProp,
  className,
}: CalendarProps) {
  const today = todayProp ?? todayISO();
  const [innerView, setInnerView] = useState<CalendarView>(defaultView);
  const [innerDate, setInnerDate] = useState<ISODate>(defaultDate ?? today);
  // Ora attuale per la linea rossa: si aggiorna ogni minuto, salvo che sia passata con `now`
  const [clock, setClock] = useState(clockTime);
  useEffect(() => {
    if (nowProp) return;
    const id = setInterval(() => setClock(clockTime()), 60_000);
    return () => clearInterval(id);
  }, [nowProp]);
  // Versione mobile: l'agenda c'è solo quando il calendario è stretto
  const rootRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    setNarrow(el.getBoundingClientRect().width <= MOBILE_MAX_WIDTH);
    const observer = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width <= MOBILE_MAX_WIDTH));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const requestedView = viewProp ?? innerView;
  const view: CalendarView = requestedView === 'agenda' && !narrow ? 'month' : requestedView;
  const date = dateProp ?? innerDate;
  const [innerSelected, setInnerSelected] = useState<ISODate | undefined>(defaultSelectedDate);
  const selectedDate = selectedProp ?? innerSelected;
  const handleDayClick = (d: ISODate) => {
    const next = d === selectedDate ? undefined : d; // secondo click sullo stesso giorno: deseleziona
    if (selectedProp === undefined) setInnerSelected(next);
    onSelectedDateChange?.(next);
    onDayClick?.(d);
  };

  const setView = (v: CalendarView) => {
    if (viewProp === undefined) setInnerView(v);
    onViewChange?.(v);
  };
  const setDate = (d: ISODate) => {
    if (dateProp === undefined) setInnerDate(d);
    onDateChange?.(d);
  };

  const byDay = useMemo(() => {
    const map = new Map<ISODate, CalendarEvent[]>();
    for (const e of events) map.set(e.date, [...(map.get(e.date) ?? []), e]);
    for (const list of map.values()) list.sort((a, b) => (a.allDay || !a.start ? '' : a.start).localeCompare(b.allDay || !b.start ? '' : b.start));
    return map;
  }, [events]);
  const eventsOf = (d: ISODate) => byDay.get(d) ?? [];
  const holidayNames = new Map<ISODate, string | undefined>(holidays.map(h => (typeof h === 'string' ? [h, undefined] : [h.date, h.name])));

  const fmt = (iso: ISODate, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options).format(fromISO(iso));
  
  const step = (dir: 1 | -1) => {
    if (view === 'day') setDate(addDays(date, dir));
    else if (view === 'week') setDate(addDays(date, 7 * dir));
    else if (view === 'year') setDate(addMonths(date, 12 * dir));
    else setDate(addMonths(date, dir));
  };

  const weekStart = startOfWeek(date);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Titolo della settimana: "23 nov – 29 nov 2026"; nella versione mobile (Figma) "23–29 nov", o "30 nov – 6 dic" a cavallo di due mesi
  const weekTitle = () => {
    const [first, last] = [weekDays[0], weekDays[6]];
    if (!narrow) return `${fmt(first, { day: 'numeric', month: 'short' })} – ${fmt(last, { day: 'numeric', month: 'short', year: 'numeric' })}`;
    return monthKey(first) === monthKey(last)
      ? `${Number(first.slice(8))}–${fmt(last, { day: 'numeric', month: 'short' })}`
      : `${fmt(first, { day: 'numeric', month: 'short' })} – ${fmt(last, { day: 'numeric', month: 'short' })}`;
  };

  const title =
    view === 'year' ? date.slice(0, 4)
    : view === 'day' ? capitalize(narrow ? fmt(date, { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '') : fmt(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
    : view === 'week' ? weekTitle()
    : capitalize(fmt(date, { month: 'long', year: 'numeric' }));

  const dayNumber = (d: ISODate) => (
    <span className={['kp-calendar__num', d === today && 'kp-calendar__num-today'].filter(Boolean).join(' ')} aria-current={d === today ? 'date' : undefined}>
      {Number(d.slice(8))}
    </span>
  );

  const winStart = startHour * 60;
  const winEnd = endHour * 60;
  const nowMinutes = toMinutes(nowProp ?? clock);
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);

  const timeGrid = (days: ISODate[]): ReactNode => {
    const withAllDay = days.some(d => eventsOf(d).some(e => e.allDay || !e.start));
    return (
      <div className="kp-calendar__time" style={{ ['--kp-cal-days' as string]: days.length, ['--kp-cal-hours' as string]: hours.length }}>
        <div className="kp-calendar__time-head">
          <span />
          {days.map(d => (
            <button key={d} type="button" className="kp-calendar__time-day" onClick={() => { setDate(d); if (view === 'week') setView('day'); }}>
              <span className={['kp-calendar__weekday', d === today && 'kp-calendar__weekday-today'].filter(Boolean).join(' ')}>{fmt(d, { weekday: 'short' }).replace('.', '')}</span>
              {dayNumber(d)}
            </button>
          ))}
        </div>
        {withAllDay && (
          <div className="kp-calendar__allday" role="group" aria-label="Tutto il giorno">
            <span aria-hidden="true" />
            {days.map(d => (
              <div key={d} className="kp-calendar__allday-cell">
                {eventsOf(d).filter(e => e.allDay || !e.start).map(e => <EventChip key={e.id} kind="all-day" title={e.title} color="red" onClick={() => onEventClick?.(e)} />)}
              </div>
            ))}
          </div>
        )}
        <div className="kp-calendar__time-body">
          <div className="kp-calendar__hours" aria-hidden="true">
            {hours.map((h, i) => <span key={h} className="kp-calendar__hour">{i === 0 ? '' : `${pad(h)}:00`}</span>)}
          </div>
          {days.map(d => (
            <div
              key={d}
              className={['kp-calendar__time-col', (fromISO(d).getDay() + 6) % 7 >= 5 && 'kp-calendar__time-col-off'].filter(Boolean).join(' ')}
              role="group"
              aria-label={fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}
            >
              {hours.map(h => <div key={h} className="kp-calendar__slot" />)}
              {placeEvents(eventsOf(d), MIN_BLOCK_MINUTES).map(p => {
                const from = Math.max(p.top, winStart);
                const to = Math.min(p.top + p.height, winEnd);
                if (to <= from) return null;
                // Blocchi a 2 px dalle linee (4 px a destra); più eventi sovrapposti si dividono la larghezza con 2 px tra loro
                const width = `calc((100% - 5px - ${2 * (p.columns - 1)}px) / ${p.columns})`;
                return (
                  <div
                    key={p.event.id}
                    className="kp-calendar__placed"
                    style={{
                      top: `calc(var(--kp-calendar-hour-height) * ${(from - winStart) / 60} + 2px)`,
                      height: `calc(var(--kp-calendar-hour-height) * ${(to - from) / 60} - 4px)`,
                      width,
                      left: `calc(1px + ${width} * ${p.column} + ${2 * p.column}px)`,
                    }}
                  >
                    <EventChip
                      title={p.event.title}
                      kind="block"
                      time={to - from >= MIN_TIME_MINUTES ? p.event.start : undefined}
                      color={p.event.color}
                      className="kp-calendar__placed-chip"
                      onClick={() => onEventClick?.(p.event)}
                    />
                  </div>
                );
              })}
              {d === today && nowMinutes >= winStart && nowMinutes <= winEnd && (
                <span className="kp-calendar__now" style={{ top: `calc(var(--kp-calendar-hour-height) * ${(nowMinutes - winStart) / 60})` }} aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const monthView = (
    <div className="kp-calendar__month" role="grid" aria-label={title}>
      <CalendarWeekdays week={monthGrid(date)[0]} locale={locale} />
      {monthGrid(date).map(week => (
        <div key={week[0]} className="kp-calendar__month-row" role="row">
          {week.map((d, index) => {
            const list = eventsOf(d);
            const extra = list.length - maxEventsPerDay;
            return (
              <CalendarDayCell key={d} date={d} locale={locale} today={d === today} weekend={index >= 5} holiday={holidayNames.has(d)} holidayName={holidayNames.get(d)} outside={monthKey(d) !== monthKey(date)} selected={d === selectedDate} onDayClick={handleDayClick}>
                <div className="kp-calendar__cell-events">{list.slice(0, maxEventsPerDay).map(e => <EventChip key={e.id} kind="dot" title={e.title} color={e.color} time={e.allDay ? undefined : e.start} onClick={() => onEventClick?.(e)} />)}</div>
                {extra > 0 && (
                  <button type="button" className="kp-calendar__more" onClick={() => { setDate(d); setView('day'); }}>
                    +{extra} altri
                  </button>
                )}
              </CalendarDayCell>
            );
          })}
        </div>
      ))}
    </div>
  );

  /** Mese mobile (Figma: Mobile Month): griglia senza bordi con i puntini sotto i numeri, poi gli eventi del giorno scelto. */
  const mobileSelected = selectedDate ?? (monthKey(today) === monthKey(date) ? today : date);
  const selectMobileDay = (d: ISODate) => {
    if (selectedProp === undefined) setInnerSelected(d);
    onSelectedDateChange?.(d);
    onDayClick?.(d);
  };
  const mobileMonthView = (
    <div className="kp-calendar__mmonth">
      <div className="kp-calendar__mgrid" role="grid" aria-label={title}>
        <div role="row" className="kp-calendar__mweekdays">
          {monthGrid(date)[0].map(d => (
            <span key={d} role="columnheader" className="kp-calendar__mweekday" aria-label={capitalize(fmt(d, { weekday: 'long' }))}>
              {fmt(d, { weekday: 'narrow' })}
            </span>
          ))}
        </div>
        {monthGrid(date).map(week => (
          <div key={week[0]} role="row" className="kp-calendar__mrow">
            {week.map(d => {
              const list = eventsOf(d);
              const isSelected = d === mobileSelected;
              return (
                <div key={d} role="gridcell" aria-selected={isSelected || undefined} className="kp-calendar__mcell">
                  <button
                    type="button"
                    className="kp-calendar__mday"
                    aria-label={fmt(d, { day: 'numeric', month: 'long', year: 'numeric' }) + (list.length ? `, ${list.length} ${list.length === 1 ? 'evento' : 'eventi'}` : '')}
                    aria-current={d === today ? 'date' : undefined}
                    onClick={() => selectMobileDay(d)}
                  >
                    <span className={['kp-calendar__mnum', monthKey(d) !== monthKey(date) && 'kp-calendar__mnum-out', d === today && 'kp-calendar__mnum-today', isSelected && d !== today && 'kp-calendar__mnum-selected'].filter(Boolean).join(' ')}>
                      {Number(d.slice(8))}
                    </span>
                    <span className="kp-calendar__mdots" aria-hidden="true">
                      {list.slice(0, 2).map(e => <span key={e.id} className="kp-calendar__mdot" />)}
                      {list.length > 2 && <span className="kp-calendar__mmore" data-more={`+${list.length - 2}`} />}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="kp-calendar__mdivider" />
      <section className="kp-calendar__mlist" aria-label={capitalize(fmt(mobileSelected, { weekday: 'long', day: 'numeric', month: 'long' }))}>
        <h3 className="kp-calendar__mtitle">{capitalize(fmt(mobileSelected, { weekday: 'long', day: 'numeric', month: 'long' }))}</h3>
        {eventsOf(mobileSelected).length === 0 && <p className="kp-calendar__empty">Nessun evento.</p>}
        {eventsOf(mobileSelected).map(e => {
          const allDay = e.allDay || !e.start;
          return <AgendaItem key={e.id} start={allDay ? undefined : e.start} end={allDay ? undefined : e.end} title={e.title} subtitle={e.subtitle} color={allDay ? 'red' : e.color} onClick={() => onEventClick?.(e)} />;
        })}
      </section>
    </div>
  );

  /** Anno (Figma: Year View): 12 mesi in 4 colonne; per ogni mese titolo, iniziali dei giorni e numeri. Festivi in rosso, oggi nel cerchio blu. */
  const weekdayInitials = monthGrid(`${date.slice(0, 4)}-01-01`)[0];
  const yearView = (
    <div className="kp-calendar__year">
      {Array.from({ length: 12 }, (_, m) => `${date.slice(0, 4)}-${pad(m + 1)}-01`).map(first => (
        <section key={first} className="kp-calendar__mini" aria-label={capitalize(fmt(first, { month: 'long', year: 'numeric' }))}>
          <button type="button" className="kp-calendar__mini-title" onClick={() => { setDate(first); setView('month'); }}>
            {capitalize(fmt(first, { month: 'long' }))}
          </button>
          <div className="kp-calendar__mini-weekdays" aria-hidden="true">
            {weekdayInitials.map(d => <span key={d} className="kp-calendar__mini-weekday">{capitalize(fmt(d, { weekday: 'narrow' }))}</span>)}
          </div>
          <div className="kp-calendar__mini-grid">
            {monthGrid(first).flat().map(d => {
              const inMonth = monthKey(d) === monthKey(first);
              if (!inMonth) return <span key={d} className="kp-calendar__mini-blank" aria-hidden="true" />;
              const count = eventsOf(d).length;
              const holiday = holidayNames.has(d);
              return (
                <button
                  key={d}
                  type="button"
                  aria-label={fmt(d, { day: 'numeric', month: 'long' }) + (holiday ? ` (${holidayNames.get(d) ?? 'festivo'})` : '') + (count ? `, ${count} ${count === 1 ? 'evento' : 'eventi'}` : '')}
                  aria-current={d === today ? 'date' : undefined}
                  className={['kp-calendar__mini-day', holiday && 'kp-calendar__mini-day-holiday'].filter(Boolean).join(' ')}
                  onClick={() => { setDate(d); onDayClick?.(d); setView('day'); }}
                >
                  <span className={['kp-calendar__mini-num', d === today && 'kp-calendar__mini-num-today'].filter(Boolean).join(' ')}>{Number(d.slice(8))}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );

  const agendaDays = useMemo(() => {
    const prefix = monthKey(date);
    return [...byDay.keys()].filter(d => monthKey(d) === prefix).sort();
  }, [byDay, date]);

  /** Agenda (versione mobile, Figma: Mobile Agenda): per ogni giorno con eventi la data a sinistra e gli Agenda Item a destra. */
  const agendaView = (
    <div className="kp-calendar__agenda">
      {agendaDays.length === 0 && <p className="kp-calendar__empty">Nessun evento questo mese.</p>}
      {agendaDays.map(d => (
        <section key={d} className="kp-calendar__agenda-day" aria-label={capitalize(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}>
          <div className={['kp-calendar__agenda-date', d === today && 'kp-calendar__agenda-date-today'].filter(Boolean).join(' ')} aria-current={d === today ? 'date' : undefined}>
            <span className="kp-calendar__agenda-weekday">{capitalize(fmt(d, { weekday: 'short' }).replace('.', ''))}</span>
            <span className="kp-calendar__agenda-num">{Number(d.slice(8))}</span>
          </div>
          <div className="kp-calendar__agenda-events">
            {eventsOf(d).map(e => {
              const allDay = e.allDay || !e.start;
              return (
                <AgendaItem key={e.id} start={allDay ? undefined : e.start} end={allDay ? undefined : e.end} title={e.title} subtitle={e.subtitle} color={allDay ? 'red' : e.color} onClick={() => onEventClick?.(e)} />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );

  return (
    <div ref={rootRef} className={['kp-calendar', className].filter(Boolean).join(' ')}>
      <CalendarHeader
        title={title}
        onToday={() => setDate(today)}
        onPrevious={() => step(-1)}
        onNext={() => step(1)}
        views={narrow ? VIEWS : VIEWS.filter(v => v.value !== 'agenda')}
        view={view}
        onViewChange={v => setView(v as CalendarView)}
      />
      {view === 'month' && (narrow ? mobileMonthView : monthView)}
      {view === 'week' && timeGrid(weekDays)}
      {view === 'day' && timeGrid([date])}
      {view === 'year' && yearView}
      {view === 'agenda' && agendaView}
    </div>
  );
}
