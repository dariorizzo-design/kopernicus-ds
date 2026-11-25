import { createContext, useContext, type ChangeEvent } from 'react';
import { CheckControl, type CheckboxProps } from '../Checkbox/Checkbox';
import './Radio.scss';

/** Dati che il Radio Group passa ai suoi Radio. */
export interface RadioGroupContextValue {
  name: string;
  value: string | undefined;
  onSelect: (value: string) => void;
  readOnly?: boolean;
  disabled?: boolean;
}
export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma (Label text, Checked, State).
export interface RadioProps extends Omit<CheckboxProps, 'indeterminate' | 'value'> {
  /** Valore inviato quando il radio è scelto; nel Radio Group identifica l'opzione. */
  value?: string;
}

/**
 * Radio del DS (Figma: Radio): `<input type="radio">` con `.form-check` di Bootstrap 5.3 e gli stili del DS,
 * gli stessi stati del Checkbox. Si usa dentro un `RadioGroup`, che gli passa `name` e la scelta.
 */
export function Radio({ value, checked, defaultChecked, readOnly, disabled, onChange, ...props }: RadioProps) {
  const group = useContext(RadioGroupContext);
  if (!group) {
    return (
      <CheckControl kind="radio" {...props} value={value} checked={checked} defaultChecked={defaultChecked} readOnly={readOnly} disabled={disabled} onChange={onChange} />
    );
  }
  return (
    <CheckControl
      kind="radio"
      {...props}
      name={group.name}
      value={value}
      checked={value !== undefined && group.value === value}
      readOnly={readOnly ?? group.readOnly}
      disabled={disabled ?? group.disabled}
      onChange={(e: ChangeEvent<HTMLInputElement>) => {
        onChange?.(e);
        if (e.target.checked && value !== undefined) group.onSelect(value);
      }}
    />
  );
}
