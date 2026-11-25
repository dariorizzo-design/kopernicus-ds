import { useEffect, useId, useRef, type ComponentPropsWithRef, type MouseEvent, type ReactNode } from 'react';
import type { InputFieldValidation } from '../InputField/InputField';
import './Checkbox.scss';

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma (Label text, Checked, State).
export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'children' | 'checked' | 'defaultChecked' | 'disabled' | 'readOnly'> {
  /** Testo accanto alla casella (Figma: Label text). Obbligatorio: è il nome accessibile. */
  label: ReactNode;
  /** Spuntata, quando è la pagina a gestirla (Figma: Checked = checked). */
  checked?: boolean;
  /** Spuntata all'inizio (Figma: Checked = checked). */
  defaultChecked?: boolean;
  /** Né spuntata né vuota, per esempio "alcune voci scelte" (Figma: Checked = indeterminate). */
  indeterminate?: boolean;
  /** Disabilitata (Figma: State = disabled). */
  disabled?: boolean;
  /** Sola lettura: si vede e si raggiunge con Tab, ma non cambia (Figma: State = readonly). */
  readOnly?: boolean;
  /** Esito della validazione (Figma: State = valid / invalid). `invalid` imposta anche `aria-invalid`. */
  validation?: InputFieldValidation;
}

/** Tipo di controllo di scelta: la stessa struttura serve a Checkbox, Radio e Toggle. */
export type CheckKind = 'checkbox' | 'radio' | 'switch';

/**
 * Controllo di scelta (interno): `<input>` con `.form-check` di Bootstrap 5.3 e gli stili del DS.
 * In HTML checkbox e radio non possono essere readonly: con `readOnly` restano focusabili, hanno `aria-readonly`
 * e click, Spazio e frecce non li cambiano.
 */
export function CheckControl({
  kind,
  label,
  checked,
  defaultChecked,
  indeterminate = false,
  disabled = false,
  readOnly = false,
  validation,
  id,
  className,
  onClick,
  onChange,
  ref,
  ...rest
}: CheckboxProps & { kind: CheckKind }) {
  const autoId = useId();
  const inputId = id ?? `kp-${kind}-${autoId}`;
  const inputRef = useRef<HTMLInputElement | null>(null);

  // indeterminate esiste solo come proprietà del DOM, non come attributo HTML
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const setRef = (el: HTMLInputElement | null) => {
    inputRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  const handleClick = (e: MouseEvent<HTMLInputElement>) => {
    if (readOnly) {
      e.preventDefault(); // la casella non cambia (vale anche per Spazio e per il click sulla label)
      return;
    }
    onClick?.(e);
  };
  // React segnala il cambio già durante il click: in sola lettura non va passato alla pagina
  const handleChange: CheckboxProps['onChange'] = e => {
    if (!readOnly) onChange?.(e);
  };

  const classes = [
    'form-check',
    kind === 'switch' && 'form-switch',
    'kp-check',
    kind !== 'checkbox' && `kp-check-${kind}`,
    validation && `kp-check-${validation}`,
    disabled && 'kp-check-disabled',
    readOnly && 'kp-check-readonly',
    className,
  ];

  return (
    <div className={classes.filter(Boolean).join(' ')}>
      <input
        {...rest}
        ref={setRef}
        id={inputId}
        type={kind === 'radio' ? 'radio' : 'checkbox'}
        role={kind === 'switch' ? 'switch' : undefined}
        className="form-check-input kp-check__input"
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        // aria-readonly vale per checkbox e switch; per i radio va sul gruppo (role radiogroup)
        aria-readonly={(readOnly && kind !== 'radio') || undefined}
        aria-invalid={validation === 'invalid' ? true : rest['aria-invalid']}
        onClick={handleClick}
        onChange={handleChange}
      />
      <label className="form-check-label kp-check__label" htmlFor={inputId}>
        {label}
      </label>
    </div>
  );
}

/**
 * Checkbox del DS (Figma: Checkbox): `<input type="checkbox">` con `.form-check` di Bootstrap 5.3 e gli stili del DS.
 * In HTML una checkbox non può essere readonly: con `readOnly` resta focusabile, ha `aria-readonly` e click e Spazio
 * non la cambiano.
 */
export function Checkbox(props: CheckboxProps) {
  return <CheckControl kind="checkbox" {...props} />;
}
