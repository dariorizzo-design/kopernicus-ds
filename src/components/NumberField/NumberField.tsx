import { useId, useState } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';
import { InputField, type InputFieldSize, type InputFieldValidation } from '../InputField/InputField';
import { FormField, helpRowText } from '../FormField/FormField';
import { IconButton } from '../Button/IconButton';
import './NumberField.scss';

/** Dove stanno i comandi: `stacked` freccia su e freccia giù impilate dentro il campo, a destra; `sides` bottoni − e + ai lati del numero. */
export type NumberFieldLayout = 'stacked' | 'sides';

export interface NumberFieldProps {
  /** Testo della label. Obbligatorio: è il nome accessibile del campo. */
  label: string;
  /** Testo d'aiuto sotto il campo. */
  helpText?: string;
  /** Messaggio mostrato con `validation` al posto dell'aiuto. */
  feedback?: string;
  /** Label visibile. Se `false` la label resta per gli screen reader. */
  showLabel?: boolean;
  /** Posizione dei comandi (predefinita `stacked`). */
  layout?: NumberFieldLayout;
  /** Taglia del campo. */
  size?: InputFieldSize;
  /** Campo disabilitato: anche i comandi. */
  disabled?: boolean;
  /** Sola lettura: il numero si vede e si seleziona ma non si cambia, e i comandi non compaiono. */
  readOnly?: boolean;
  /** Esito della validazione. `invalid` imposta anche `aria-invalid`. */
  validation?: InputFieldValidation;
  /** Testo mostrato quando il campo è vuoto. */
  placeholder?: string;
  /** Valore, quando è la pagina a gestirlo (insieme a `onChange`); `undefined` = vuoto. */
  value?: number;
  /** Valore iniziale. */
  defaultValue?: number;
  /** Chiamata con il nuovo numero (`undefined` se il campo è vuoto o non è un numero) quando si scrive o si usano i comandi. */
  onChange?: (value: number | undefined) => void;
  /** Valore minimo e massimo: i comandi si fermano ai limiti e i numeri scritti a mano si riportano dentro. */
  min?: number;
  max?: number;
  /** Di quanto cambia il numero a ogni click o freccia (predefinito 1). */
  step?: number;
  /** Nome del campo nel form. */
  name?: string;
  id?: string;
  className?: string;
  /** Nomi accessibili dei comandi (predefiniti "Aumenta" e "Diminuisci"). */
  incrementLabel?: string;
  decrementLabel?: string;
  'aria-describedby'?: string;
}

/** Decimali di un numero, per evitare 0.1 + 0.2 = 0.30000000000000004. */
const decimals = (n: number) => (String(n).split('.')[1] ?? '').length;

/**
 * Campo numerico con comandi per aumentare e diminuire (Input Field con `type="number"` e freccia su / giù o bottoni − e +).
 * Il campo è un vero `<input type="number">`: si scrive, e Freccia su e giù cambiano il numero come nel browser. I comandi
 * sono un aiuto per il mouse e il tocco: non si raggiungono con Tab (basta il campo) e si fermano a `min` e `max`.
 */
export function NumberField({
  label,
  helpText,
  feedback,
  showLabel = true,
  layout = 'stacked',
  size = 'md',
  disabled,
  readOnly,
  validation,
  placeholder,
  value: valueProp,
  defaultValue,
  onChange,
  min,
  max,
  step = 1,
  name,
  id,
  className,
  incrementLabel = 'Aumenta',
  decrementLabel = 'Diminuisci',
  'aria-describedby': describedBy,
}: NumberFieldProps) {
  const autoId = useId();
  const controlId = id ?? `kp-number-field-${autoId}`;
  const helpId = `${controlId}-help`;
  const { text: helpTextShown } = helpRowText({ helpText, feedback, validation });
  const ariaDescribedBy = [describedBy, helpTextShown ? helpId : undefined].filter(Boolean).join(' ') || undefined;

  // Il testo del campo si tiene a parte dal numero, così si può scrivere "1," o lasciare il campo vuoto
  const [inner, setInner] = useState(defaultValue === undefined ? '' : String(defaultValue));
  const text = valueProp !== undefined ? String(valueProp) : inner;
  const current = text === '' || Number.isNaN(Number(text)) ? undefined : Number(text);

  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const emit = (n: number | undefined) => {
    if (valueProp === undefined) setInner(n === undefined ? '' : String(n));
    onChange?.(n);
  };
  const stepBy = (direction: 1 | -1) => {
    const precision = Math.max(decimals(step), decimals(current ?? 0));
    const base = current ?? (direction === 1 ? (min !== undefined ? min - step : 0) : (max !== undefined ? max + step : 0));
    emit(clamp(Number((base + direction * step).toFixed(precision))));
  };
  const canDecrease = !disabled && !readOnly && (current === undefined || min === undefined || current > min);
  const canIncrease = !disabled && !readOnly && (current === undefined || max === undefined || current < max);
  const controls = !readOnly;

  const field = (
    <InputField
      type="text"
      inputType="number"
      id={controlId}
      size={size}
      validation={validation}
      placeholder={placeholder}
      name={name}
      disabled={disabled}
      readOnly={readOnly}
      min={min}
      max={max}
      step={step}
      value={text}
      onChange={event => {
        const raw = event.target.value;
        if (valueProp === undefined) setInner(raw);
        onChange?.(raw === '' || Number.isNaN(Number(raw)) ? undefined : Number(raw));
      }}
      onBlur={() => {
        // Uscendo dal campo un numero fuori dai limiti si riporta dentro
        if (current !== undefined && clamp(current) !== current) emit(clamp(current));
      }}
      aria-describedby={ariaDescribedBy}
    />
  );

  return (
    <FormField
      controlId={controlId}
      helpId={helpId}
      label={label}
      showLabel={showLabel}
      helpText={helpText}
      feedback={feedback}
      validation={validation}
      className={['kp-number-field', `kp-number-field-${layout}`, `kp-number-field-${size}`, controls && 'kp-number-field-controls', disabled && 'kp-number-field-disabled', className].filter(Boolean).join(' ')}
    >
      {layout === 'sides' ? (
        <div className="kp-number-field__row">
          {controls && (
            <IconButton icon={Minus} label={decrementLabel} variant="subtle" color="secondary" size={size} tooltip={false} tabIndex={-1} disabled={!canDecrease} onClick={() => stepBy(-1)} />
          )}
          <div className="kp-number-field__input">{field}</div>
          {controls && (
            <IconButton icon={Plus} label={incrementLabel} variant="subtle" color="secondary" size={size} tooltip={false} tabIndex={-1} disabled={!canIncrease} onClick={() => stepBy(1)} />
          )}
        </div>
      ) : (
        <div className="kp-number-field__input">
          {field}
          {controls && (
            <span className="kp-number-field__stack">
              <button type="button" tabIndex={-1} aria-label={incrementLabel} className="kp-number-field__step" disabled={!canIncrease} onClick={() => stepBy(1)}>
                <ChevronUp size={14} aria-hidden="true" />
              </button>
              <button type="button" tabIndex={-1} aria-label={decrementLabel} className="kp-number-field__step" disabled={!canDecrease} onClick={() => stepBy(-1)}>
                <ChevronDown size={14} aria-hidden="true" />
              </button>
            </span>
          )}
        </div>
      )}
    </FormField>
  );
}
