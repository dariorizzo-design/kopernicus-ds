import { useId, type HTMLInputTypeAttribute } from 'react';
import type { LucideIcon } from 'lucide-react';
import { InputField, type InputFieldProps, type InputFieldSize, type InputFieldValidation } from '../InputField/InputField';
import { FormField, helpRowText } from '../FormField/FormField';

// Le prop Figma sono dichiarate qui, nell'ordine del pannello Figma: Storybook mostra i controlli in quest'ordine
// (per questo sono tolte dalle prop ereditate dell'Input Field e ridichiarate).
export interface InputTextProps
  extends Omit<
    InputFieldProps,
    'type' | 'inputType' | 'icon' | 'rows' | 'options' | 'size' | 'disabled' | 'readOnly' | 'validation' | 'placeholder' | 'defaultValue'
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
  /** Sola lettura: il valore si vede e si seleziona ma non si modifica (Figma: State = readonly). */
  readOnly?: boolean;
  /** Esito della validazione (Figma: State = valid / invalid). `invalid` imposta anche `aria-invalid`. */
  validation?: InputFieldValidation;
  /** Testo mostrato quando il campo è vuoto (Figma: Placeholder text). */
  placeholder?: string;
  /** Valore iniziale (Figma: Value text). */
  defaultValue?: string;
  /**
   * Icona Lucide a sinistra, dentro il campo (Figma: Show Icon + Icon). Per un simbolo che descrive il campo (€, orologio, lente):
   * un addon attaccato al campo (Input Group) è invece per le azioni, come aprire un calendario o scaricare un file.
   */
  icon?: LucideIcon;
  /** Tipo HTML dell'input (`text`, `email`, `password`, `tel`, `number`...). */
  type?: HTMLInputTypeAttribute;
}

/**
 * Campo di testo con label e riga d'aiuto (Figma: Input Text): form-label + Input Field (Type=text)
 * + form-text. La riga d'aiuto c'è solo quando ha un testo (aiuto o feedback).
 */
export function InputText({
  label,
  showLabel = true,
  helpText,
  feedback,
  validation,
  type = 'text',
  id,
  className,
  'aria-describedby': describedBy,
  ...rest
}: InputTextProps) {
  const autoId = useId();
  const controlId = id ?? `kp-input-text-${autoId}`;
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
      className={['kp-input-text', className].filter(Boolean).join(' ')}
    >
      <InputField
        {...rest}
        id={controlId}
        type="text"
        inputType={type}
        validation={validation}
        aria-describedby={ariaDescribedBy}
      />
    </FormField>
  );
}
