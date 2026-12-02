import { useId, useState, type ChangeEvent, type ComponentPropsWithRef, type SyntheticEvent } from 'react';
import { FormField, helpRowText } from '../FormField/FormField';
import type { InputFieldValidation } from '../InputField/InputField';
import './OtpField.scss';

/** Numero di cifre (Figma: Length). */
export type OtpFieldLength = 4 | 6;

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface OtpFieldProps
  extends Omit<ComponentPropsWithRef<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'type' | 'maxLength' | 'children'> {
  /** Testo della label (Figma: Label text). Obbligatorio: è il nome accessibile del campo. */
  label: string;
  /** Testo d'aiuto sotto le caselle (Figma: Help text / Show Help text). */
  helpText?: string;
  /** Messaggio mostrato con `validation` al posto dell'aiuto (Figma: Feedback text). */
  feedback?: string;
  /** Label visibile (Figma: Show Label). Se `false` la label resta per gli screen reader. */
  showLabel?: boolean;
  /** Numero di cifre (Figma: Length). */
  length?: OtpFieldLength;
  /** Campo disabilitato (Figma: State = disabled). */
  disabled?: boolean;
  /** Esito della verifica (Figma: State = valid / invalid). `invalid` imposta anche `aria-invalid`. */
  validation?: InputFieldValidation;
  /** Codice, quando è la pagina a gestirlo (insieme a `onChange`). */
  value?: string;
  /** Codice iniziale. */
  defaultValue?: string;
  /** Chiamata a ogni modifica con il codice (solo cifre). */
  onChange?: (code: string) => void;
  /** Chiamata quando sono state inserite tutte le cifre, es. per inviare il codice. */
  onComplete?: (code: string) => void;
}

const onlyDigits = (text: string, length: number) => text.replace(/\D/g, '').slice(0, length);

/**
 * Campo per il codice di verifica (Figma: OTP Field): label, caselle da una cifra e riga d'aiuto/feedback.
 * È un solo `<input>` (trasparente, sopra le caselle disegnate): così funzionano la compilazione automatica
 * del codice ricevuto via SMS (`autocomplete="one-time-code"`), l'incolla e gli screen reader leggono un campo solo.
 * La casella evidenziata con il focus è quella da riempire (l'ultima, a codice completo).
 */
export function OtpField({
  label,
  helpText,
  feedback,
  showLabel = true,
  length = 4,
  disabled = false,
  validation,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  id,
  className,
  autoComplete = 'one-time-code',
  'aria-describedby': describedBy,
  onSelect,
  ...rest
}: OtpFieldProps) {
  const autoId = useId();
  const controlId = id ?? `kp-otp-field-${autoId}`;
  const helpId = `${controlId}-help`;
  const { text } = helpRowText({ helpText, feedback, validation });
  const ariaDescribedBy = [describedBy, text ? helpId : undefined].filter(Boolean).join(' ') || undefined;

  const [innerValue, setInnerValue] = useState(() => onlyDigits(defaultValue, length));
  const code = onlyDigits(value ?? innerValue, length);
  const activeIndex = Math.min(code.length, length - 1);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = onlyDigits(event.target.value, length);
    if (next === code) return;
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
    if (next.length === length) onComplete?.(next);
  };

  // Il cursore resta in fondo (si scrive e si cancella sempre dall'ultima cifra);
  // una selezione vera (es. ⌘A per sostituire tutto il codice) invece resta.
  const handleSelect = (event: SyntheticEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const end = input.value.length;
    if (input.selectionStart === input.selectionEnd && input.selectionStart !== end) input.setSelectionRange(end, end);
    onSelect?.(event);
  };

  const controlClass = [
    'kp-otp-field__control',
    disabled && 'kp-otp-field-disabled',
    validation && `kp-otp-field-${validation}`,
  ].filter(Boolean).join(' ');

  return (
    <FormField
      controlId={controlId}
      helpId={helpId}
      label={label}
      showLabel={showLabel}
      helpText={helpText}
      feedback={feedback}
      validation={validation}
      className={['kp-otp-field', className].filter(Boolean).join(' ')}
    >
      <div className={controlClass}>
        <input
          {...rest}
          id={controlId}
          className="kp-otp-field__input"
          type="text"
          inputMode="numeric"
          autoComplete={autoComplete}
          spellCheck={false}
          value={code}
          disabled={disabled}
          aria-invalid={validation === 'invalid' || undefined}
          aria-describedby={ariaDescribedBy}
          onChange={handleChange}
          onSelect={handleSelect}
        />
        <div className="kp-otp-field__slots" aria-hidden="true">
          {Array.from({ length }, (_, i) => (
            <div key={i} className={['kp-otp-field__slot', i === activeIndex && 'kp-otp-field__slot-active'].filter(Boolean).join(' ')}>
              {code[i]}
            </div>
          ))}
        </div>
      </div>
    </FormField>
  );
}
