import { AbsenceChip } from '../AbsenceChip/AbsenceChip';
import type { CalendarEvent } from '../Calendar/Calendar';
import { placeEvents, toMinutes } from '../Calendar/layout';
import { capitalize, fromISO, type ISODate } from '../DateCalendar/dates';
import type { Absence } from './EmployeeCalendar';
import './EmployeeWeekGrid.scss';

/** Assenza con l'orario "HH:mm" di inizio e di fine: diventa un blocco alto quanto la durata (senza orario: 09:00-18:00). */
export type TimedAbsence = Absence & { start?: string; end?: string };

/** Ore mostrate nella griglia: dalle 07:00 alle 20:00 (13 righe da 48 px). */
const FIRST_HOUR = 7;
const LAST_HOUR = 20;
/** Orario di una giornata intera (ferie, malattia, da giustificare...) quando l'assenza non indica un orario. */
const WORKDAY_START = '09:00';
const WORKDAY_END = '18:00';

export interface EmployeeWeekGridProps {
  /** I 7 giorni della settimana, da lunedì ("AAAA-MM-GG"). */
  days: ISODate[];
  absences: TimedAbsence[];
  holidayNames: Map<ISODate, string | undefined>;
  unjustified: Set<ISODate>;
  today: ISODate;
  /** Ora attuale "HH:mm": nella colonna di oggi compare la linea rossa. */
  now: string;
  locale: string;
}

/**
 * Vista settimanale del calendario presenze (Figma: Week View, Mode=employee): intestazione con i giorni, riga delle
 * festività, griglia oraria con le assenze come Attendance Block, colonne grigie per weekend e festivi, colonna gialla
 * per il giorno non giustificato e linea rossa dell'ora attuale.
 */
export function EmployeeWeekGrid({ days, absences, holidayNames, unjustified, today, now, locale }: EmployeeWeekGridProps) {
  const fmt = (iso: ISODate, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o).format(fromISO(iso));
  const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => FIRST_HOUR + i);
  const nowMinutes = toMinutes(now);
  const nowVisible = nowMinutes >= FIRST_HOUR * 60 && nowMinutes <= LAST_HOUR * 60;

  return (
    <div className="kp-emp-week">
      <div role="row" className="kp-emp-week__row kp-emp-week__head">
        <span className="kp-emp-week__gutter" aria-hidden="true" />
        {days.map(d => {
          const holiday = holidayNames.has(d);
          const isToday = d === today;
          return (
            <div key={d} role="columnheader" className="kp-emp-week__day" aria-current={isToday ? 'date' : undefined}>
              <span className={['kp-emp-week__weekday', isToday && 'kp-emp-week__weekday-today'].filter(Boolean).join(' ')}>
                {capitalize(fmt(d, { weekday: 'short' }).replace('.', ''))}
              </span>
              <span className={['kp-emp-week__num', isToday && 'kp-emp-week__num-today', holiday && 'kp-emp-week__num-holiday'].filter(Boolean).join(' ')}>
                {Number(d.slice(8))}
              </span>
            </div>
          );
        })}
      </div>
      <div role="row" className="kp-emp-week__row kp-emp-week__allday">
        <span className="kp-emp-week__gutter" aria-hidden="true" />
        {days.map(d => (
          <div key={d} role="gridcell" className="kp-emp-week__allday-cell">
            {holidayNames.has(d) && <span className="kp-emp-week__holiday-name">{holidayNames.get(d) ?? 'Festivo'}</span>}
          </div>
        ))}
      </div>
      <div role="row" className="kp-emp-week__row kp-emp-week__body">
        <div className="kp-emp-week__gutter kp-emp-week__hours" aria-hidden="true">
          {hours.slice(1).map(h => (
            <span key={h} className="kp-emp-week__hour" style={{ top: `calc(var(--kp-calendar-hour-height) * ${h - FIRST_HOUR})` }}>
              {String(h).padStart(2, '0')}:00
            </span>
          ))}
        </div>
        {days.map((d, index) => {
          const isUnjustified = unjustified.has(d);
          const items = absences.filter(a => a.date === d).map((a, i) => ({ a, id: String(i), start: a.start ?? WORKDAY_START, end: a.end ?? WORKDAY_END }));
          const placed = placeEvents(items.map(it => ({ id: it.id, title: '', date: d, start: it.start, end: it.end }) as CalendarEvent));
          const classes = [
            'kp-emp-week__col',
            isUnjustified && 'kp-emp-week__col-unjustified',
            !isUnjustified && (index >= 5 || holidayNames.has(d)) && 'kp-emp-week__col-off',
          ];
          return (
            <div key={d} role="gridcell" className={classes.filter(Boolean).join(' ')}>
              {hours.slice(1).map(h => (
                <span key={h} className="kp-emp-week__line" style={{ top: `calc(var(--kp-calendar-hour-height) * ${h - FIRST_HOUR})` }} aria-hidden="true" />
              ))}
              {placed.map(p => {
                const it = items[Number(p.event.id)];
                const gaps = 2 * (p.columns - 1);
                const width = `calc((100% - 5px - ${gaps}px) / ${p.columns})`;
                const blockStart = Math.max(p.top, FIRST_HOUR * 60);
                const blockEnd = Math.min(p.top + p.height, LAST_HOUR * 60);
                if (blockEnd <= blockStart) return null;
                const explicit = !!(it.a.start && it.a.end);
                return (
                  <div
                    key={p.event.id}
                    className="kp-emp-week__placed"
                    style={{
                      top: `calc(var(--kp-calendar-hour-height) * ${(blockStart - FIRST_HOUR * 60) / 60} + 2px)`,
                      height: `calc(var(--kp-calendar-hour-height) * ${(blockEnd - blockStart) / 60} - 4px)`,
                      width,
                      left: `calc(1px + ${width} * ${p.column} + ${2 * p.column}px)`,
                    }}
                  >
                    <AbsenceChip
                      kind="block"
                      type={it.a.type}
                      start={it.a.start}
                      end={it.a.end}
                      status={it.a.status}
                      showTime={explicit && it.a.type !== 'ferie' && it.a.type !== 'daGiustificare'}
                      className={isUnjustified ? 'kp-absence-chip-in-unjustified' : undefined}
                    />
                  </div>
                );
              })}
              {d === today && nowVisible && (
                <span className="kp-emp-week__now" style={{ top: `calc(var(--kp-calendar-hour-height) * ${(nowMinutes - FIRST_HOUR * 60) / 60})` }} aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
