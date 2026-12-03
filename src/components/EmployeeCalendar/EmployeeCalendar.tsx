import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AbsenceChip, type AbsenceStatus } from '../AbsenceChip/AbsenceChip';
import { ABSENCE_TYPES, type AbsenceType } from '../AbsenceChip/absences';
import { CalendarDayCell } from '../CalendarDayCell/CalendarDayCell';
import { CalendarHeader, CalendarWeekdays } from '../CalendarHeader/CalendarHeader';
import { Tooltip } from '../Tooltip/Tooltip';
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

const MORE_HEIGHT = 21; // riga "+N altri": 14 px con interlinea 1.5
const CHIP_GAP = 4;

/**
 * Elenco delle assenze di un giorno che prende l'altezza disponibile nella tessera: i chip che non entrano si
 * nascondono e al loro posto compare "+N altri". Si ricalcola quando cambia lo spazio.
 */
function DayAbsences({ children, labels, onMore }: { children: ReactNode[]; /** Testo di ogni chip, nello stesso ordine: il tooltip di "+N" elenca quelli nascosti. */ labels: string[]; onMore: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(0);
  const [corner, setCorner] = useState(false); // non c'è posto sotto i chip: "+N" in alto a destra, accanto al numero
  const count = children.length;
  useLayoutEffect(() => {
    const wrap = ref.current;
    if (!wrap) return;
    const fit = () => {
      const chips = [...wrap.querySelectorAll<HTMLElement>('[data-chip]')];
      chips.forEach(c => { c.style.display = ''; });
      const avail = wrap.clientHeight;
      const top = wrap.getBoundingClientRect().top;
      const bottom = (i: number) => (i < 0 ? 0 : chips[i].getBoundingClientRect().bottom - top);
      let visible = chips.length;
      if (visible > 0 && bottom(visible - 1) > avail) {
        visible = chips.length - 1;
        while (visible > 1 && bottom(visible - 1) + CHIP_GAP + MORE_HEIGHT > avail) visible -= 1;
        visible = Math.max(visible, 1); // almeno un chip si vede sempre
      }
      chips.forEach((c, i) => { c.style.display = i < visible ? '' : 'none'; });
      // "+N altri" solo se c'è posto sotto l'ultimo chip visibile
      const moreFits = visible === 0 || bottom(visible - 1) + CHIP_GAP + MORE_HEIGHT <= avail;
      setHidden(chips.length - visible);
      setCorner(!moreFits);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [count]);
  return (
    <div ref={ref} className="kp-emp-cal__chips">
      {children}
      {hidden > 0 && (
        <Tooltip text={labels.slice(labels.length - hidden).join(', ')} placement="bottom">
          <button type="button" className={['kp-emp-cal__more', corner && 'kp-emp-cal__more-corner'].filter(Boolean).join(' ')} aria-label={`Altri ${hidden}`} onClick={onMore}>
            {corner ? `+${hidden}` : `+${hidden} altri`}
          </button>
        </Tooltip>
      )}
    </div>
  );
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
  /**
   * Selezione: `single` (predefinito) un giorno alla volta; `multiple` ogni click aggiunge o toglie un giorno e
   * Maiusc + click aggiunge l'intervallo dall'ultimo giorno cliccato. Si selezionano tutti i giorni non giustificati
   * (passati o futuri, vuoti, da giustificare o con richiesta rifiutata, anche di un altro mese). Un giorno già giustificato
   * (presenza registrata o richiesta approvata o in attesa) non entra mai nella selezione: senza una selezione in corso il click chiama `onDetailRequest`, mentre una selezione è in corso la sua cella non è interattiva.
   */
  selectionMode?: 'single' | 'multiple';
  /** Giorni selezionati con `selectionMode="multiple"` ("AAAA-MM-GG"). Se li passi li decidi tu; altrimenti si gestiscono da soli. */
  selectedDates?: ISODate[];
  defaultSelectedDates?: ISODate[];
  onSelectedDatesChange?: (dates: ISODate[]) => void;
  /** Con `selectionMode="multiple"`: click su un giorno già giustificato, per mostrarne il dettaglio. Solo se non c'è una selezione in corso (altrimenti la cella non è interattiva). */
  onDetailRequest?: (date: ISODate) => void;
  /** Click su un giorno (su tutta la tessera, non sui chip). Le tessere sono sempre interattive: hover e selezione al click. */
  onDayClick?: (date: ISODate) => void;
  locale?: string;
  /** Cosa fare quando le assenze di un giorno non entrano nella tessera: `grow` (predefinito) la tessera si allunga; `more` le assenze che non entrano si nascondono e compare "+N altri" (utile quando il calendario riempie lo spazio disponibile). */
  overflow?: 'grow' | 'more';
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
  selectionMode = 'single',
  selectedDates: selectedDatesProp,
  defaultSelectedDates = [],
  onSelectedDatesChange,
  onDetailRequest,
  onDayClick,
  locale = 'it-IT',
  headerAction,
  overflow = 'grow',
  today: todayProp,
}: EmployeeCalendarProps) {
  const today = todayProp ?? todayISO();
  const [innerDate, setInnerDate] = useState<ISODate>(defaultDate ?? today);
  const date = dateProp ?? innerDate;
  const [innerSelected, setInnerSelected] = useState<ISODate | undefined>(defaultSelectedDate);
  const selectedDate = selectedProp ?? innerSelected;
  const multiple = selectionMode === 'multiple';
  const [innerDates, setInnerDates] = useState<ISODate[]>(defaultSelectedDates);
  const selectedDates = selectedDatesProp ?? innerDates;
  const selectedSet = new Set(selectedDates);
  const anchor = useRef<ISODate | undefined>(undefined); // ultimo giorno cliccato, da cui parte l'intervallo con Maiusc
  const shift = useRef(false);
  const setSelectedDates = (dates: ISODate[]) => {
    if (selectedDatesProp === undefined) setInnerDates(dates);
    onSelectedDatesChange?.(dates);
  };
  // Giustificato: presenza registrata o richiesta approvata o in attesa. "Da giustificare" e richieste rifiutate lasciano il giorno scoperto.
  const justified = new Set(absences.filter(a => a.type !== 'daGiustificare' && a.status !== 'rejected').map(a => a.date));
  // Mentre c'è una selezione in corso i giorni già giustificati non sono interattivi (né click, né hover); senza selezione si aprono per il dettaglio
  const locked = multiple && selectedDates.length > 0 ? justified : new Set<ISODate>();
  const handleDayClick = (d: ISODate) => {
    if (multiple) {
      if (justified.has(d)) {
        onDetailRequest?.(d); // non entra nella selezione: se ne vede il dettaglio
        onDayClick?.(d);
        return;
      }
      if (shift.current && anchor.current) {
        // Intervallo dall'ultimo giorno cliccato a questo, tra i giorni mostrati
        const shown = weeks.flat();
        const a = shown.indexOf(anchor.current);
        const b = shown.indexOf(d);
        // Nell'intervallo entrano solo i giorni non giustificati: quelli già giustificati restano fuori
        const range = (a >= 0 && b >= 0 ? shown.slice(Math.min(a, b), Math.max(a, b) + 1) : [d]).filter(x => !justified.has(x));
        setSelectedDates([...new Set([...selectedDates, ...range])].sort());
      } else {
        setSelectedDates(selectedSet.has(d) ? selectedDates.filter(x => x !== d) : [...selectedDates, d].sort());
      }
      anchor.current = d;
      onDayClick?.(d);
      return;
    }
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
    <CalendarDayCell key={d} date={d} appearance="tile" locale={locale} today={d === today} weekend={index >= 5} holiday={holidayNames.has(d)} holidayName={holidayNames.get(d)} unjustified={unjustifiedSet.has(d)} selected={multiple ? selectedSet.has(d) : d === selectedDate} disabled={locked.has(d)} outside={outside} onDayClick={handleDayClick}>
      {(() => {
        // Le richieste rifiutate non si vedono nel calendario (solo nell'elenco delle richieste)
        const dayAbsences = absences.filter(a => a.date === d && a.status !== 'rejected');
        const chips = dayAbsences.map(a => <AbsenceChip key={`${a.type}-${a.hours ?? ''}`} type={a.type} hours={a.hours} status={a.status} data-chip="" />);
        return overflow === 'more' ? <DayAbsences labels={dayAbsences.map(a => [ABSENCE_TYPES[a.type].label, a.hours].filter(Boolean).join(' '))} onMore={() => handleDayClick(d)}>{chips}</DayAbsences> : chips;
      })()}
    </CalendarDayCell>
  );

  return (
    <div className={['kp-emp-cal', overflow === 'more' && 'kp-emp-cal-fit'].filter(Boolean).join(' ')}>
      <CalendarHeader
        title={title}
        previousLabel="Mese precedente"
        nextLabel="Mese successivo"
        onPrevious={() => setDate(addMonths(date, -1))}
        onNext={() => setDate(addMonths(date, 1))}
        onToday={() => setDate(today)}
        action={headerAction}
      />
      <div className="kp-emp-cal__grid" role="grid" aria-label={title} aria-multiselectable={multiple || undefined} onClickCapture={e => { shift.current = e.shiftKey; }}>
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
