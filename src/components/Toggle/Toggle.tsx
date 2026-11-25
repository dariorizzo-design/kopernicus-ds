import { CheckControl, type CheckboxProps } from '../Checkbox/Checkbox';
import './Toggle.scss';

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma (Label text, Checked, State).
// In Figma il Toggle non ha indeterminate né valid / invalid.
export type ToggleProps = Omit<CheckboxProps, 'indeterminate' | 'validation'>;

/**
 * Toggle del DS (Figma: Toggle): `<input type="checkbox" role="switch">` con `.form-switch` di Bootstrap 5.3.
 * Gli screen reader lo leggono come interruttore attivo / disattivo. Gli stati sono quelli del Checkbox
 * (readonly: si raggiunge con Tab ma non cambia).
 */
export function Toggle(props: ToggleProps) {
  return <CheckControl kind="switch" {...props} />;
}
