import { useState, type ReactNode } from 'react';
import { AbsenceChip, type AbsenceStatus } from '../AbsenceChip/AbsenceChip';
import type { AbsenceType } from '../AbsenceChip/absences';
import { CalendarDayCell } from '../CalendarDayCell/CalendarDayCell';
import { CalendarHeader, CalendarWeekdays } from '../CalendarHeader/CalendarHeader';
import { addMonths, capitalize, fromISO, monthGrid, monthKey, todayISO, type ISODate } from '../DateCalendar/dates';
import './EmployeeCalendar.scss';

/** Assenza o presenza speciale di un giorno. */
export interface Absence {
  date: ISODate;
  type: AbsenceType;
  /** Ore a destra del chip, es. "14–16" per un permesso. */
  hours?: string;
  /** Stato della richiesta: approvata (predefinito), in attesa (chip tratteggiato) o rifiutata (titolo barrato). */
  status?: AbsenceStatus;
}

export interface EmployeeCalendarProps {
  absences?: Absence[];
  /** Giorni festivi: una data ("AAAA-MM-GG") o `{ date, name }` con il nome della festività. Numero e nome in rosso. */
  holidays?: (ISODate | { date: ISODate; name?: string })[];
  /** Giorni non giustificati (es. con una richiesta rifiutata): sfondo giallo. I giorni con un chip "Da giustificare" lo sono già. */
  unjustifiedDays?: ISODate[];
  /** Mese mostrato (qualsiasi giorno del mese); predefinito: oggi. */
  date?: ISODate;
  defaultDate?: ISODate;
  onDateChange?: (date: ISODate) => void;
  /** Giorno selezionato (bordo primary). Se lo passi lo decidi tu; altrimenti si seleziona al click (un secondo click sullo stesso giorno lo deseleziona). */
  selectedDate?: ISODate;
  defaultSelectedDate?: ISODate;
  onSelectedDateChange?: (date: ISODate | undefined) => void;
  /** Click su un giorno (su tutta la tessera, non sui chip). Le tessere sono sempre interattive: hover e selezione al click. */
  onDayClick?: (date: ISODate) => void;
  locale?: string;
  /** Aspetto dei bottoni dell'intestazione (vedi CalendarHeader). */
  headerButtons?: 'default' | 'subtle';
  /** Bottone d'azione a destra nell'intestazione, es. "Giustifica" (vedi CalendarHeader). */
  headerAction?: ReactNode;
  today?: ISODate;
}

/**
 * Calendario presenze del dipendente (Figma: Employee calendar), a vista mensile.
 * È composto da Calendar Header (frecce, titolo e Oggi), Calendar Weekdays, Calendar Day Cell (aspetto tile)
 * e Absence Chip.
 */
export function EmployeeCalendar({
  absences = [],
  holidays = [],
  unjustifiedDays = [],
  date: dateProp,
  defaultDate,
  onDateChange,
  selectedDate: selectedProp,
  defaultSelectedDate,
  onSelectedDateChange,
  onDayClick,
  locale = 'it-IT',
  headerButtons,
  headerAction,
  today: todayProp,
}: EmployeeCalendarProps) {
  const today = todayProp ?? todayISO();
  const [innerDate, setInnerDate] = useState<ISODate>(defaultDate ?? today);
  const date = dateProp ?? innerDate;
  const [innerSelected, setInnerSelected] = useState<ISODate | undefined>(defaultSelectedDate);
  const selectedDate = selectedProp ?? innerSelected;
  const handleDayClick = (d: ISODate) => {
    const next = d === selectedDate ? undefined : d; // secondo click sullo stesso giorno: deseleziona
    if (selectedProp === undefined) setInnerSelected(next);
    onSelectedDateChange?.(next);
    onDayClick?.(d);
  };

  const setDate = (d: ISODate) => {
    if (dateProp === undefined) setInnerDate(d);
    onDateChange?.(d);
  };

  const holidayNames = new Map<ISODate, string | undefined>(holidays.map(h => (typeof h === 'string' ? [h, undefined] : [h.date, h.name])));
  const unjustifiedSet = new Set([...unjustifiedDays, ...absences.filter(a => a.type === 'daGiustificare').map(a => a.date)]);
  const weeks = monthGrid(date);
  const title = capitalize(new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(fromISO(date)));

  /** Tessera di un giorno con le sue assenze; `index` è la posizione nella settimana (5 e 6 = weekend). */
  const cell = (d: ISODate, index: number, outside = false) => (
    <CalendarDayCell key={d} date={d} appearance="tile" locale={locale} today={d === today} weekend={index >= 5} holiday={holidayNames.has(d)} holidayName={holidayNames.get(d)} unjustified={unjustifiedSet.has(d)} selected={d === selectedDate} outside={outside} onDayClick={handleDayClick}>
      {!outside && absences.filter(a => a.date === d).map(a => <AbsenceChip key={`${a.type}-${a.hours ?? ''}`} type={a.type} hours={a.hours} status={a.status} />)}
    </CalendarDayCell>
  );

  return (
    <div className="kp-emp-cal">
      <CalendarHeader
        title={title}
        previousLabel="Mese precedente"
        nextLabel="Mese successivo"
        onPrevious={() => setDate(addMonths(date, -1))}
        onNext={() => setDate(addMonths(date, 1))}
        onToday={() => setDate(today)}
        buttons={headerButtons}
        action={headerAction}
      />
      <div className="kp-emp-cal__grid" role="grid" aria-label={title}>
        <CalendarWeekdays week={weeks[0]} appearance="tile" locale={locale} />
        {weeks.map(week => (
          <div key={week[0]} className="kp-emp-cal__row" role="row">
            {week.map((d, i) => cell(d, i, monthKey(d) !== monthKey(date)))}
          </div>
        ))}
      </div>
    </div>
  );
}
