import type { HTMLInputTypeAttribute, InputHTMLAttributes, ReactNode, Ref } from 'react';
import { Check, ChevronDown, CircleAlert, type LucideIcon } from 'lucide-react';
import './InputField.scss';

export type InputFieldType = 'text' | 'select' | 'textarea';
export type InputFieldSize = 'sm' | 'md' | 'lg';
export type InputFieldValidation = 'valid' | 'invalid';

/** Elemento HTML che il campo può rendere, secondo `type` (il select è un pulsante "combobox"). */
export type InputFieldElement = HTMLInputElement | HTMLButtonElement | HTMLTextAreaElement;

/** Opzione di un select. */
export interface SelectOption {
  value: string;
  label: string;
  /** Icona Lucide mostrata accanto alla voce nella lista aperta. */
  icon?: LucideIcon;
  /** Colore dell'icona (valore CSS, di solito un token: `var(--kp-event-teal-text)`). Senza, ha il colore del testo. */
  iconColor?: string;
}

/** Dimensione delle icone per ogni taglia (come in Figma). */
export const FIELD_ICON_SIZE: Record<InputFieldSize, number> = { sm: 14, md: 16, lg: 20 };

export interface InputFieldProps
  extends Omit<InputHTMLAttributes<InputFieldElement>, 'type' | 'size' | 'children'> {
  /** Tipo di controllo (Figma: Type). */
  type?: InputFieldType;
  /** Taglia (Figma: Size). */
  size?: InputFieldSize;
  /** Esito della validazione (Figma: State = valid / invalid). `invalid` imposta anche `aria-invalid`. */
  validation?: InputFieldValidation;
  /** Icona Lucide a sinistra, solo per `type="select"` (Figma: Show Icon + Icon). */
  icon?: LucideIcon;
  /** Colore dell'icona a sinistra (valore CSS, di solito un token). Senza, ha il colore del testo. */
  iconColor?: string;
  /** Tipo HTML dell'input quando `type="text"` (es. `email`, `password`). */
  inputType?: HTMLInputTypeAttribute;
  /** Righe visibili della textarea (Figma: 3). */
  rows?: number;
  /** Opzioni del select: servono per mostrare il testo dell'opzione scelta (o delle opzioni, se `value` è un elenco). */
  options?: SelectOption[];
  ref?: Ref<InputFieldElement>;
}

/**
 * Campo base dei form (Figma: Input Field): `form-control`, `form-select` o textarea di Bootstrap 5.3
 * con gli stili del DS. Componente interno, non esportato dalla libreria: è la base di Input Text, Select e
 * Textarea, che aggiungono label, testo d'aiuto e messaggio di validazione.
 */
export function InputField({
  type = 'text',
  size = 'md',
  validation,
  icon: Icon,
  iconColor,
  inputType = 'text',
  rows = 3,
  placeholder,
  className,
  options = [],
  ref,
  ...rest
}: InputFieldProps) {
  const iconSize = FIELD_ICON_SIZE[size];
  const { disabled, readOnly, value, defaultValue, name } = rest;
  const isSelect = type === 'select';
  // Il select in sola lettura diventa un input readonly con il testo dell'opzione scelta
  // (selezionabile, senza freccia). In entrambi i casi un campo nascosto invia il valore nel form.
  const readOnlySelect = isSelect && readOnly;
  // L'icona a sinistra c'è nel select e nei campi di testo (non nella textarea)
  const showIcon = (isSelect || type !== 'textarea') && Icon;
  const showChevron = isSelect && !readOnly;
  const ValidationIcon = validation === 'valid' ? Check : validation === 'invalid' ? CircleAlert : undefined;
  const endIcons = (ValidationIcon ? 1 : 0) + (showChevron ? 1 : 0);

  const wrapperClass = [
    'kp-field',
    `kp-field-${size}`,
    `kp-field-${type}`,
    validation && `kp-field-${validation}`,
    disabled && 'kp-field-disabled',
    readOnly && 'kp-field-readonly',
    showIcon && 'kp-field-with-icon',
    endIcons > 0 && `kp-field-end-${endIcons}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const common = {
    ...rest,
    'aria-invalid': validation === 'invalid' ? true : rest['aria-invalid'],
  };

  let control: ReactNode;
  if (isSelect) {
    // Un valore (scelta singola) o un elenco di valori (scelta multipla): nel campo i testi separati da virgola
    const current = value ?? defaultValue;
    const multiple = Array.isArray(current);
    const values = multiple ? current.map(String) : current === undefined || current === '' ? [] : [String(current)];
    const text = values.map(v => options.find(o => o.value === v)?.label ?? v).join(', ');
    const { name: _name, value: _value, defaultValue: _default, onChange: _onChange, ...controlProps } = common;
    // Nel form: un campo nascosto per valore (con la scelta multipla, uno per ogni voce scelta)
    const hidden = !name
      ? null
      : multiple
        ? values.map(v => <input key={v} type="hidden" name={name} value={v} />)
        : <input type="hidden" name={name} value={values[0] ?? ''} />;
    control = readOnlySelect ? (
      <>
        <input
          {...controlProps}
          ref={ref as Ref<HTMLInputElement>}
          type="text"
          className="form-control kp-field__control"
          placeholder={placeholder}
          value={text}
          readOnly
        />
        {hidden}
      </>
    ) : (
      <>
        <button
          {...(controlProps as InputHTMLAttributes<HTMLButtonElement>)}
          ref={ref as Ref<HTMLButtonElement>}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={controlProps['aria-expanded'] ?? false}
          className="form-select kp-field__control"
        >
          <span className={text ? 'kp-field__value' : 'kp-field__value kp-field__placeholder'}>{text || placeholder}</span>
        </button>
        {hidden}
      </>
    );
  } else if (type === 'textarea') {
    control = (
      <textarea
        {...(common as InputHTMLAttributes<HTMLTextAreaElement>)}
        ref={ref as Ref<HTMLTextAreaElement>}
        rows={rows}
        placeholder={placeholder}
        className="form-control kp-field__control"
      />
    );
  } else {
    control = (
      <input
        {...common}
        ref={ref as Ref<HTMLInputElement>}
        type={inputType}
        placeholder={placeholder}
        className="form-control kp-field__control"
      />
    );
  }

  return (
    <span className={wrapperClass}>
      {showIcon && <Icon className="kp-field__icon kp-field__start" size={iconSize} style={iconColor ? { color: iconColor } : undefined} aria-hidden="true" />}
      {control}
      {endIcons > 0 && (
        <span className="kp-field__end" aria-hidden="true">
          {ValidationIcon && <ValidationIcon className="kp-field__icon kp-field__validation" size={iconSize} />}
          {showChevron && <ChevronDown className="kp-field__icon" size={iconSize} />}
        </span>
      )}
    </span>
  );
}
