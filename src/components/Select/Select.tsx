import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from 'react';
import { autoUpdate, flip, offset, size as sizeMiddleware, useFloating } from '@floating-ui/react-dom';
import type { LucideIcon } from 'lucide-react';
import { InputField, type InputFieldElement, type InputFieldSize, type InputFieldValidation, type SelectOption } from '../InputField/InputField';
import { FormField, helpRowText, labelIdOf } from '../FormField/FormField';
import { DropdownItem, DropdownMenu } from '../Dropdown/Dropdown';
import './Select.scss';

export type { SelectOption };

interface SelectBaseProps {
  /** Testo della label (Figma: Label text). Obbligatorio: è il nome accessibile del campo. */
  label: string;
  /** Testo d'aiuto sotto il campo (Figma: Help text / Show Help text). */
  helpText?: string;
  /** Messaggio mostrato con `validation` al posto dell'aiuto (Figma: Feedback text). */
  feedback?: string;
  /** Label visibile (Figma: Show Label). Se `false` la label resta per gli screen reader. */
  showLabel?: boolean;
  /** Taglia (Figma: Size). */
  size?: InputFieldSize;
  /** Campo disabilitato (Figma: State = disabled). */
  disabled?: boolean;
  /** Sola lettura: mostra il valore senza freccia e senza lista (Figma: State = readonly). */
  readOnly?: boolean;
  /** Esito della validazione (Figma: State = valid / invalid). */
  validation?: InputFieldValidation;
  /** Testo mostrato finché non si sceglie un'opzione (Figma: Placeholder text). */
  placeholder?: string;
  /**
   * All'apertura la lista scorre fino alla voce scelta (predefinito `true`). Con `false` si apre sempre dall'inizio, in ordine,
   * anche se la voce scelta è più in basso (la voce scelta resta evidenziata).
   */
  scrollToSelected?: boolean;
  /** Icona Lucide a sinistra nel campo (Figma: Show Icon + Icon dell'Input Field). */
  icon?: LucideIcon;
  /** Colore dell'icona del campo (valore CSS, di solito un token). Senza, ha il colore del testo. */
  iconColor?: string;
  /** Opzioni della lista. */
  options: SelectOption[];
  /** Nome del campo nel form: il valore viene inviato con un campo nascosto (uno per voce, con `multiple`). */
  name?: string;
  id?: string;
  required?: boolean;
  className?: string;
  'aria-describedby'?: string;
  ref?: Ref<HTMLButtonElement | HTMLInputElement>;
}

/** Scelta singola: il valore è una stringa. */
interface SingleSelectProps {
  multiple?: false;
  /** Valore iniziale (Figma: Value text). */
  defaultValue?: string;
  /** Valore scelto (controllato). */
  value?: string;
  /** Chiamata con il nuovo valore quando si sceglie un'opzione diversa. */
  onChange?: (value: string) => void;
}

/** Scelta multipla (Figma: Show Checkbox del Dropdown): il valore è l'elenco delle voci spuntate. */
interface MultipleSelectProps {
  multiple: true;
  /** Voci spuntate all'inizio. */
  defaultValue?: string[];
  /** Voci spuntate (controllato). */
  value?: string[];
  /** Chiamata con il nuovo elenco ogni volta che si spunta o si toglie una voce. */
  onChange?: (value: string[]) => void;
}

export type SelectProps = SelectBaseProps & (SingleSelectProps | MultipleSelectProps);

/** Valore (singolo o multiplo) come elenco: '' vale "nessuna voce". */
const toList = (v: string | string[] | undefined) => (v === undefined ? undefined : Array.isArray(v) ? v : v === '' ? [] : [v]);

const TYPEAHEAD_RESET_MS = 500;
const PAGE_STEP = 10;
const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/**
 * Select del DS (Figma: Select): label + campo (Input Field Type=select) + riga d'aiuto, con la lista
 * aperta disegnata dal Dropdown. Segue lo schema ARIA "select-only combobox": il focus resta sul campo,
 * la voce evidenziata è indicata da aria-activedescendant. Con `multiple` le voci hanno la checkbox e la lista
 * resta aperta mentre si spuntano.
 */
export function Select({
  label,
  showLabel = true,
  helpText,
  feedback,
  validation,
  size = 'md',
  icon,
  iconColor,
  scrollToSelected = true,
  placeholder,
  options,
  multiple = false,
  value,
  defaultValue,
  onChange,
  name,
  id,
  disabled = false,
  readOnly = false,
  required,
  className,
  'aria-describedby': describedBy,
  ref,
}: SelectProps) {
  const autoId = useId();
  const controlId = id ?? `kp-select-${autoId}`;
  const helpId = `${controlId}-help`;
  const listId = `${controlId}-list`;
  const optionId = (i: number) => `${controlId}-option-${i}`;
  const { text: helpRow } = helpRowText({ helpText, feedback, validation });

  const [innerValues, setInnerValues] = useState<string[]>(toList(defaultValue) ?? []);
  const selectedValues = toList(value) ?? innerValues;
  const isSelected = (v: string) => selectedValues.includes(v);
  /** Prima voce scelta: la lista si apre lì. */
  const selectedIndex = options.findIndex(o => isSelected(o.value));
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  // true se l'ultima mossa nella lista è venuta dalla tastiera: solo allora la voce mostra l'anello di focus
  const [keyboardNav, setKeyboardNav] = useState(false);
  const typeahead = useRef({ text: '', timer: 0 });
  const fieldRef = useRef<HTMLButtonElement | null>(null);

  const { refs, floatingStyles } = useFloating<HTMLButtonElement>({
    open,
    placement: 'bottom-start',
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(8), // spacer/2 tra campo e lista, come in Figma (l'alone di focus del campo resta libero)
      flip({ padding: 8 }),
      sizeMiddleware({
        padding: 8,
        apply({ rects, elements, availableHeight, availableWidth }) {
          // Larga quanto il campo, anche se è più stretto di dropdown/min-width (sostituisce il minimo del Dropdown);
          // più larga solo se una voce è più lunga del campo; mai oltre lo schermo.
          // Non più alta dello spazio disponibile (il massimo resta 6 voci)
          elements.floating.style.minWidth = `${rects.reference.width}px`;
          elements.floating.style.maxWidth = `${Math.max(availableWidth, rects.reference.width)}px`;
          elements.floating.style.setProperty('--kp-select-available-height', `${Math.max(availableHeight, 0)}px`);
        },
      }),
    ],
  });

  // Con `scrollToSelected={false}` la prima volta dopo l'apertura la lista resta all'inizio
  const startAtTop = useRef(false);
  useEffect(() => { startAtTop.current = open && !scrollToSelected; }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // La voce evidenziata resta visibile quando la lista scorre
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    if (startAtTop.current) {
      startAtTop.current = false;
      const list = document.getElementById(listId);
      if (list) list.scrollTop = 0;
      return;
    }
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => window.clearTimeout(typeahead.current.timer), []);

  const openAt = (index: number) => {
    if (options.length === 0) return;
    setActiveIndex(Math.min(Math.max(index, 0), options.length - 1));
    setOpen(true);
  };
  const close = () => setOpen(false);
  const commit = (next: string[]) => {
    if (value === undefined) setInnerValues(next);
    if (multiple) (onChange as MultipleSelectProps['onChange'])?.(next);
    else (onChange as SingleSelectProps['onChange'])?.(next[0] ?? '');
  };
  /** Scelta singola: sceglie la voce e chiude. Scelta multipla: spunta o toglie la voce e la lista resta aperta. */
  const choose = (index: number) => {
    const option = options[index];
    if (!option) return;
    if (multiple) {
      const checked = !isSelected(option.value);
      // L'elenco segue l'ordine delle opzioni
      commit(options.filter(o => (o.value === option.value ? checked : isSelected(o.value))).map(o => o.value));
      return;
    }
    close();
    if (!isSelected(option.value)) commit([option.value]);
  };

  /** Ricerca digitando: va alla prima voce che inizia con le lettere battute di seguito. */
  const findByTypeahead = (char: string) => {
    const t = typeahead.current;
    window.clearTimeout(t.timer);
    t.text += normalize(char);
    t.timer = window.setTimeout(() => { t.text = ''; }, TYPEAHEAD_RESET_MS);
    const from = open ? activeIndex : selectedIndex;
    // La stessa lettera ripetuta scorre tra le voci che iniziano con quella lettera
    const sameLetter = t.text.length > 1 && [...t.text].every(c => c === t.text[0]);
    const search = sameLetter ? t.text[0] : t.text;
    const start = sameLetter || t.text.length === 1 ? from + 1 : Math.max(from, 0);
    for (let k = 0; k < options.length; k++) {
      const i = (start + k) % options.length;
      if (normalize(options[i].label).startsWith(search)) return i;
    }
    return -1;
  };

  const onKeyDown = (e: KeyboardEvent<InputFieldElement>) => {
    setKeyboardNav(true);
    const last = options.length - 1;
    const printable = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openAt(selectedIndex >= 0 ? selectedIndex : 0);
      } else if (e.key === 'Home') { e.preventDefault(); openAt(0); }
      else if (e.key === 'End') { e.preventDefault(); openAt(last); }
      else if (printable) {
        const i = findByTypeahead(e.key);
        if (i >= 0) openAt(i);
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setActiveIndex(i => Math.min(i + 1, last)); break;
      case 'ArrowUp':
        e.preventDefault();
        if (e.altKey) { if (multiple) close(); else choose(activeIndex); }
        else setActiveIndex(i => Math.max(i - 1, 0));
        break;
      case 'Home': e.preventDefault(); setActiveIndex(0); break;
      case 'End': e.preventDefault(); setActiveIndex(last); break;
      case 'PageDown': e.preventDefault(); setActiveIndex(i => Math.min(i + PAGE_STEP, last)); break;
      case 'PageUp': e.preventDefault(); setActiveIndex(i => Math.max(i - PAGE_STEP, 0)); break;
      case 'Enter': e.preventDefault(); choose(activeIndex); break;
      case 'Escape': e.preventDefault(); close(); break;
      // Tab: nella scelta singola sceglie la voce evidenziata; nella multipla chiude e basta. Poi passa al campo successivo
      case 'Tab': if (multiple) close(); else choose(activeIndex); break;
      case ' ':
        e.preventDefault();
        if (typeahead.current.text) { const i = findByTypeahead(' '); if (i >= 0) setActiveIndex(i); }
        else choose(activeIndex);
        break;
      default:
        if (printable) { const i = findByTypeahead(e.key); if (i >= 0) setActiveIndex(i); }
    }
  };

  const setFieldRef = (el: InputFieldElement | null) => {
    const button = el instanceof HTMLButtonElement ? el : null;
    fieldRef.current = button;
    refs.setReference(button);
    if (typeof ref === 'function') ref(el as HTMLButtonElement | HTMLInputElement | null);
    else if (ref) (ref as { current: unknown }).current = el;
  };

  const ariaDescribedBy = [describedBy, helpRow ? helpId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <FormField
      controlId={controlId}
      helpId={helpId}
      label={label}
      showLabel={showLabel}
      helpText={helpText}
      feedback={feedback}
      validation={validation}
      className={['kp-select', className].filter(Boolean).join(' ')}
      // Il click sulla label dà il focus al campo senza aprire la lista
      onLabelClick={readOnly ? undefined : e => { e.preventDefault(); fieldRef.current?.focus(); }}
    >
      <InputField
        ref={setFieldRef}
        type="select"
        id={controlId}
        size={size}
        icon={icon}
        iconColor={iconColor}
        validation={validation}
        placeholder={placeholder}
        options={options}
        value={multiple ? selectedValues : (selectedValues[0] ?? '')}
        name={name}
        disabled={disabled}
        readOnly={readOnly}
        aria-labelledby={readOnly ? undefined : labelIdOf(controlId)}
        aria-describedby={ariaDescribedBy}
        aria-required={required || undefined}
        aria-expanded={readOnly ? undefined : open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        onClick={readOnly ? undefined : e => {
          (e.currentTarget as HTMLElement).focus(); // Safari non dà il focus ai pulsanti al click
          // Invio e Spazio sul pulsante arrivano come click con detail = 0: lì decide onKeyDown
          if (e.detail === 0) return;
          setKeyboardNav(false);
          if (open) close(); else openAt(selectedIndex >= 0 ? selectedIndex : 0);
        }}
        onKeyDown={readOnly ? undefined : onKeyDown}
        onBlur={readOnly ? undefined : close}
      />
      {open && (
        <DropdownMenu
          ref={refs.setFloating}
          id={listId}
          aria-labelledby={labelIdOf(controlId)}
          aria-multiselectable={multiple || undefined}
          className="kp-select__menu"
          style={floatingStyles}
          // Il focus resta sul campo anche cliccando nella lista
          onMouseDown={e => e.preventDefault()}
        >
          {options.map((option, i) => (
            <DropdownItem
              key={option.value}
              id={optionId(i)}
              text={option.label}
              icon={option.icon}
              iconColor={option.iconColor}
              showCheckbox={multiple}
              selected={isSelected(option.value)}
              active={i === activeIndex}
              focused={keyboardNav && i === activeIndex}
              onMouseMove={() => { setKeyboardNav(false); if (i !== activeIndex) setActiveIndex(i); }}
              onClick={() => choose(i)}
            />
          ))}
        </DropdownMenu>
      )}
    </FormField>
  );
}
