import type { MouseEventHandler, ReactNode } from 'react';
import type { InputFieldValidation } from '../InputField/InputField';
import './FormField.scss';

export interface FormFieldProps {
  /** id del controllo: la label punta qui. */
  controlId: string;
  /** id della riga d'aiuto, da usare in `aria-describedby` del controllo. */
  helpId: string;
  /** Testo della label (Figma: Label text). */
  label: string;
  /** Label visibile (Figma: Show Label). Se `false` resta per gli screen reader. */
  showLabel?: boolean;
  /** Testo d'aiuto (Figma: Help text). */
  helpText?: string;
  /** Messaggio di validazione (Figma: Feedback text): con `validation` prende il posto dell'aiuto. */
  feedback?: string;
  validation?: InputFieldValidation;
  className?: string;
  /** Click sulla label (il Select lo usa per dare il focus al campo senza aprire la lista). */
  onLabelClick?: MouseEventHandler<HTMLLabelElement>;
  children: ReactNode;
}

/** id della label di un controllo (per `aria-labelledby`). */
export const labelIdOf = (controlId: string) => `${controlId}-label`;

/** Testo mostrato nella riga d'aiuto: il feedback quando c'è una validazione, altrimenti l'aiuto. */
export function helpRowText({ helpText, feedback, validation }: Pick<FormFieldProps, 'helpText' | 'feedback' | 'validation'>) {
  if (validation && feedback) return { text: feedback, isFeedback: true };
  return { text: helpText, isFeedback: false };
}

/**
 * Struttura comune dei controlli dei form (interna): label, controllo e riga d'aiuto/feedback.
 * La riga d'aiuto (Figma: 21 px) c'è solo quando ha un testo: aiuto o messaggio di validazione.
 * Senza testo il campo finisce sotto il controllo; quando compare un errore il contenuto sotto scende.
 */
export function FormField({ controlId, helpId, label, showLabel = true, helpText, feedback, validation, className, onLabelClick, children }: FormFieldProps) {
  const { text, isFeedback } = helpRowText({ helpText, feedback, validation });
  return (
    <div className={['kp-form-field', className].filter(Boolean).join(' ')}>
      <label
        id={labelIdOf(controlId)}
        htmlFor={controlId}
        className={showLabel ? 'form-label kp-form-field__label' : 'visually-hidden'}
        onClick={onLabelClick}
      >
        {label}
      </label>
      {children}
      {text && (
        <div
          id={helpId}
          className={['form-text', 'kp-form-field__help', isFeedback && `kp-form-field__help-${validation}`].filter(Boolean).join(' ')}
        >
          {text}
        </div>
      )}
    </div>
  );
}
