import { useId } from 'react';
import { InputField, type InputFieldProps, type InputFieldSize, type InputFieldValidation } from '../InputField/InputField';
import { FormField, helpRowText } from '../FormField/FormField';

// Le prop Figma sono dichiarate qui, nell'ordine del pannello Figma (tolte dalle prop ereditate dell'Input Field
// e ridichiarate).
export interface TextareaProps
  extends Omit<
    InputFieldProps,
    'type' | 'inputType' | 'icon' | 'options' | 'size' | 'disabled' | 'readOnly' | 'validation' | 'placeholder' | 'defaultValue'
  > {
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
  /** Sola lettura: il testo si vede e si seleziona ma non si modifica, e il campo non si ridimensiona (Figma: State = readonly). */
  readOnly?: boolean;
  /** Esito della validazione (Figma: State = valid / invalid). `invalid` imposta anche `aria-invalid`. */
  validation?: InputFieldValidation;
  /** Testo mostrato quando il campo è vuoto (Figma: Placeholder text). */
  placeholder?: string;
  /** Valore iniziale (Figma: Value text). */
  defaultValue?: string;
  /** Righe visibili (predefinito 3, come in Figma). Il campo si allunga in verticale trascinando la maniglia. */
  rows?: number;
}

/**
 * Area di testo con label e riga d'aiuto (Figma: Textarea): form-label + Input Field (Type=textarea)
 * + form-text. La riga d'aiuto c'è solo quando ha un testo (aiuto o feedback).
 */
export function Textarea({
  label,
  showLabel = true,
  helpText,
  feedback,
  validation,
  rows = 3,
  id,
  className,
  'aria-describedby': describedBy,
  ...rest
}: TextareaProps) {
  const autoId = useId();
  const controlId = id ?? `kp-textarea-${autoId}`;
  const helpId = `${controlId}-help`;
  const { text } = helpRowText({ helpText, feedback, validation });
  const ariaDescribedBy = [describedBy, text ? helpId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <FormField
      controlId={controlId}
      helpId={helpId}
      label={label}
      showLabel={showLabel}
      helpText={helpText}
      feedback={feedback}
      validation={validation}
      className={['kp-textarea', className].filter(Boolean).join(' ')}
    >
      <InputField
        {...rest}
        id={controlId}
        type="textarea"
        rows={rows}
        validation={validation}
        aria-describedby={ariaDescribedBy}
      />
    </FormField>
  );
}
