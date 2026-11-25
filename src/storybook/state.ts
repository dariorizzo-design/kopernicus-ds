// Controllo "State" delle story (non fa parte della libreria).
//
// In Figma lo stato è una sola proprietà (State); nel codice corrisponde a più prop (disabled, readOnly,
// validation). Nel pannello Controls lo mostriamo come un unico select con gli stati che si possono impostare:
// hover e focus li fa il browser e si provano con il mouse e con Tab.

/** Stati impostabili dei campi dei form (Input Text, Select...). */
export const FIELD_STATES = ['default', 'disabled', 'readonly', 'valid', 'invalid'] as const;
export type FieldState = (typeof FIELD_STATES)[number];

/** Prop del componente che corrispondono a uno State di Figma. */
export function fieldStateProps(state: FieldState = 'default') {
  return {
    ...(state === 'disabled' && { disabled: true }),
    ...(state === 'readonly' && { readOnly: true }),
    ...((state === 'valid' || state === 'invalid') && { validation: state }),
  };
}

/** Controllo State: un select con le opzioni indicate. */
export function stateControl<const T extends readonly string[]>(options: T, description: string) {
  return { name: 'State', description, control: { type: 'select' as const }, options };
}

/** Righe della sezione "Per gli sviluppatori" che spiegano a quali prop corrisponde State. */
export const FIELD_STATE_DEV_ROWS: [string, string][] = [
  ['disabled', 'Campo disabilitato (State = disabled).'],
  ['readOnly', 'Sola lettura (State = readonly).'],
  ['validation', '`"valid"` o `"invalid"` (State = valid / invalid); `invalid` imposta anche `aria-invalid`. Il testo va in `feedback`.'],
];
