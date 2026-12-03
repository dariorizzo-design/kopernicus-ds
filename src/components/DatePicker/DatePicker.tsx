import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { CalendarDays } from 'lucide-react';
import { autoUpdate, flip, offset, useFloating } from '@floating-ui/react-dom';
import { InputGroup } from '../InputGroup/InputGroup';
import { DateCalendar, type DateRange } from '../DateCalendar/DateCalendar';
import { formatDMY, parseDMY, type ISODate } from '../DateCalendar/dates';
import type { InputFieldSize, InputFieldValidation } from '../InputField/InputField';
import './DatePicker.scss';

export type DatePickerType = 'single' | 'range' | 'multiple';

interface DatePickerBaseProps {
  /** Testo della label (Figma: Label text). Obbligatorio: è il nome accessibile del campo. */
  label: string;
  /** Testo d'aiuto sotto il campo (Figma: Help text). */
  helpText?: string;
  /** Messaggio mostrato con `validation` al posto dell'aiuto (Figma: Feedback text). */
  feedback?: string;
  /** Label visibile (Figma: Show Label). */
  showLabel?: boolean;
  /** Taglia (Figma: Size). */
  size?: InputFieldSize;
  /** Campo disabilitato (Figma: State = disabled). */
  disabled?: boolean;
  /** Sola lettura (Figma: State = readonly): l'icona calendario non si mostra e il calendario non si apre. */
  readOnly?: boolean;
  /** Esito della validazione (Figma: State = valid / invalid). */
  validation?: InputFieldValidation;
  /** Testo nel campo vuoto (predefinito "gg/mm/aaaa"). */
  placeholder?: string;
  /** Prima e ultima data selezionabili ("AAAA-MM-GG"). */
  min?: ISODate;
  max?: ISODate;
  /** Giorni non selezionabili nel calendario. */
  isDateDisabled?: (date: ISODate) => boolean;
  /** Lingua del calendario (predefinita italiano). */
  locale?: string;
  /** Data di oggi (predefinita: quella del computer). */
  today?: ISODate;
  /** Chiamata quando il testo scritto nel campo non è una data valida (il valore non cambia). */
  onInvalidDate?: (text: string) => void;
  /** Nome nel form: con una data un campo nascosto `name`; con l'intervallo `name-start` e `name-end`. */
  name?: string;
  id?: string;
  className?: string;
}

/** Una data (Figma: Type = single). */
interface SingleDatePickerProps {
  type?: 'single';
  value?: ISODate;
  defaultValue?: ISODate;
  onChange?: (value: ISODate | undefined) => void;
}

/** Un intervallo di date (Figma: Type = range). */
interface RangeDatePickerProps {
  type: 'range';
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (value: DateRange | undefined) => void;
}

/** Più date, anche non consecutive (Type = multiple): il calendario resta aperto e ogni click aggiunge o toglie un giorno. */
interface MultipleDatePickerProps {
  type: 'multiple';
  value?: ISODate[];
  defaultValue?: ISODate[];
  /** Elenco ordinato delle date scelte (vuoto se non ce n'è nessuna). */
  onChange?: (value: ISODate[]) => void;
}

export type DatePickerProps = DatePickerBaseProps & (SingleDatePickerProps | RangeDatePickerProps | MultipleDatePickerProps);

const RANGE_SEPARATOR = ' – ';
const LIST_SEPARATOR = ', ';
type PickerValue = ISODate | DateRange | ISODate[] | undefined;
const formatValue = (v: PickerValue) =>
  !v ? '' : typeof v === 'string' ? formatDMY(v) : Array.isArray(v) ? v.map(formatDMY).join(LIST_SEPARATOR) : `${formatDMY(v.start)}${v.end ? RANGE_SEPARATOR + formatDMY(v.end) : ''}`;

/**
 * Date Picker del DS (Figma: Date Picker): Input Group con l'icona calendario e il DateCalendar in una finestra
 * sotto il campo. Il calendario si apre con un click sul campo (o sull'icona) e con Freccia giù; la data si può
 * anche scrivere (gg/mm/aaaa; per l'intervallo gg/mm/aaaa – gg/mm/aaaa; per più date separate da virgola). Il campo è una combobox
 * che apre un dialog. Con `type="multiple"` il calendario resta aperto e ogni click aggiunge o toglie un giorno.
 */
export function DatePicker(props: DatePickerProps) {
  const {
    label,
    helpText,
    feedback,
    showLabel = true,
    size = 'md',
    disabled = false,
    readOnly = false,
    validation,
    min,
    max,
    isDateDisabled,
    locale,
    today,
    onInvalidDate,
    name,
    id,
    className,
  } = props;
  const isRange = props.type === 'range';
  const isMultiple = props.type === 'multiple';
  const placeholder = props.placeholder ?? (isRange ? `gg/mm/aaaa${RANGE_SEPARATOR}gg/mm/aaaa` : isMultiple ? `gg/mm/aaaa${LIST_SEPARATOR}gg/mm/aaaa` : 'gg/mm/aaaa');

  const [inner, setInner] = useState<PickerValue>(props.defaultValue);
  const value = props.value !== undefined ? props.value : inner;
  const [text, setText] = useState(formatValue(value));
  const [open, setOpen] = useState(false);
  // true se il calendario è stato aperto da tastiera: allora il focus va sul giorno scelto
  const [focusCalendar, setFocusCalendar] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const canOpen = !disabled && !readOnly;
  const dialogId = `kp-date-picker-${useId()}-dialog`;

  // Se il valore cambia da fuori (o dal calendario), il testo del campo si aggiorna
  useEffect(() => { setText(formatValue(value)); }, [isRange ? `${(value as DateRange | undefined)?.start}-${(value as DateRange | undefined)?.end}` : isMultiple ? (value as ISODate[] | undefined)?.join() : value]); // eslint-disable-line react-hooks/exhaustive-deps

  const { refs, floatingStyles } = useFloating({
    open,
    placement: 'bottom-start',
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [offset(8), flip({ padding: 8 })], // 8 px sotto il campo, come il Select
  });

  // Il calendario si posiziona rispetto al gruppo campo + icona
  useEffect(() => {
    refs.setReference(wrapperRef.current?.querySelector<HTMLElement>('.kp-input-group') ?? null);
  }, [refs]);

  // Click fuori: chiude senza cambiare nulla
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!wrapperRef.current?.contains(t) && !refs.floating.current?.contains(t)) setOpen(false);
    };
    // Anche il focus che esce (Tab) dal campo e dal calendario lo chiude
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target as Node;
      if (!wrapperRef.current?.contains(t) && !refs.floating.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [open, refs]);

  const commit = (next: PickerValue) => {
    if (props.value === undefined) setInner(next);
    (props.onChange as ((v: PickerValue) => void) | undefined)?.(next);
    setText(formatValue(next));
  };

  const openCalendar = (fromKeyboard: boolean) => {
    if (!canOpen) return;
    setFocusCalendar(fromKeyboard);
    setOpen(true);
  };
  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) inputRef.current?.focus();
  };

  /** Click sul campo o sull'icona: apre il calendario; il cursore resta nel campo, così si può scrivere. */
  const onGroupClick = (e: MouseEvent<HTMLDivElement>) => {
    const group = wrapperRef.current?.querySelector('.kp-input-group');
    if (!canOpen || !group?.contains(e.target as Node)) return;
    if (e.target !== inputRef.current) inputRef.current?.focus();
    openCalendar(false);
  };

  /** Quando si esce dal campo, il testo scritto diventa il valore (se è una data valida). */
  const readText = () => {
    const t = text.trim();
    if (t === formatValue(value)) return;
    if (t === '') return commit(isMultiple ? [] : undefined);
    if (isMultiple) {
      // Date scritte a mano, separate da virgola o punto e virgola
      const dates = t.split(/\s*[,;]\s*/).map(parseDMY);
      if (dates.every(Boolean)) commit([...new Set(dates as ISODate[])].sort());
      else onInvalidDate?.(text);
      return;
    }
    if (!isRange) {
      const iso = parseDMY(t);
      if (iso) commit(iso);
      else onInvalidDate?.(text);
      return;
    }
    const [a, b] = t.split(/\s*[–—]\s*|\s+-\s+/);
    const start = a ? parseDMY(a) : undefined;
    const end = b ? parseDMY(b) : undefined;
    if (start && (!b || (end && end >= start))) commit({ start, end });
    else onInvalidDate?.(text);
  };

  const onInputKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowDown' && canOpen) {
      // Freccia giù (anche con Alt): apre il calendario e porta il focus sul giorno scelto
      e.preventDefault();
      if (open) refs.floating.current?.querySelector<HTMLElement>('[data-active="true"]')?.focus();
      else openCalendar(true);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      close(false);
    } else if (e.key === 'Tab' && open) {
      setOpen(false); // Tab esce dal campo come in un campo normale (non entra nel calendario aperto col mouse)
    } else if (e.key === 'Enter') readText();
  };

  const onCalendarKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
    }
  };

  const range = isRange ? (value as DateRange | undefined) : undefined;
  const multiple = isMultiple ? ((value as ISODate[] | undefined) ?? []) : [];
  const single = !isRange && !isMultiple ? (value as ISODate | undefined) : undefined;

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- da tastiera si apre con Freccia giù sul campo
    <div ref={wrapperRef} className={['kp-date-picker', isRange && 'kp-date-picker-range', isMultiple && 'kp-date-picker-multiple', className].filter(Boolean).join(' ')} onClick={onGroupClick}>
      <InputGroup
        id={id}
        label={label}
        helpText={helpText}
        feedback={feedback}
        showLabel={showLabel}
        layout="addon-right"
        // L'icona resta anche in sola lettura (il calendario però non si apre)
        addon="icon"
        addonIcon={CalendarDays}
        ref={(el: HTMLElement | null) => { inputRef.current = el as HTMLInputElement | null; }}
        role="combobox"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        size={size}
        disabled={disabled}
        readOnly={readOnly}
        validation={validation}
        placeholder={placeholder}
        value={text}
        onChange={e => setText(e.target.value)}
        onBlur={readText}
        onKeyDown={onInputKeyDown}
        autoComplete="off"
      />
      {name && !isRange && !isMultiple && <input type="hidden" name={name} value={single ?? ''} />}
      {name && isMultiple && multiple.map(d => <input key={d} type="hidden" name={name} value={d} />)}
      {name && isRange && (
        <>
          <input type="hidden" name={`${name}-start`} value={range?.start ?? ''} />
          <input type="hidden" name={`${name}-end`} value={range?.end ?? ''} />
        </>
      )}
      {open && (
        <div
          ref={refs.setFloating}
          id={dialogId}
          role="dialog"
          aria-label={isRange || isMultiple ? 'Scegli le date' : 'Scegli la data'}
          className="kp-date-picker__dialog"
          style={floatingStyles}
        >
          {isMultiple ? (
            <DateCalendar
              selection="multiple"
              defaultValue={multiple}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              locale={locale}
              today={today}
              autoFocus={focusCalendar}
              onKeyDown={onCalendarKeyDown}
              onChange={dates => commit(dates)} // resta aperto: si scelgono più giorni
            />
          ) : isRange ? (
            <DateCalendar
              selection="range"
              defaultValue={range}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              locale={locale}
              today={today}
              autoFocus={focusCalendar}
              onKeyDown={onCalendarKeyDown}
              onChange={r => {
                if (r.end) {
                  commit(r);
                  close(true);
                }
              }}
            />
          ) : (
            <DateCalendar
              defaultValue={single}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              locale={locale}
              today={today}
              autoFocus={focusCalendar}
              onKeyDown={onCalendarKeyDown}
              onChange={d => {
                commit(d);
                close(true);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
