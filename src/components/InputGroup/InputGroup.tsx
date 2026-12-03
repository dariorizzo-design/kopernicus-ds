import { useId, type ButtonHTMLAttributes, type HTMLInputTypeAttribute, type MouseEventHandler, type Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import { FIELD_ICON_SIZE, InputField, type InputFieldProps, type InputFieldSize, type InputFieldValidation } from '../InputField/InputField';
import { FormField, helpRowText } from '../FormField/FormField';
import { Button } from '../Button/Button';
import { IconButton } from '../Button/IconButton';
import './InputGroup.scss';

export type InputGroupLayout = 'addon-left' | 'addon-right';
export type InputGroupAddon = 'text' | 'icon' | 'icon-button' | 'button';

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma (tolte dalle prop ereditate e ridichiarate).
export interface InputGroupProps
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
  /** Label visibile (Figma: Show Label). */
  showLabel?: boolean;
  /** Addon a sinistra o a destra del campo (Figma: Layout). */
  layout?: InputGroupLayout;
  /** Tipo di addon: testo, icona, bottone con icona o bottone (Figma: Addon). */
  addon?: InputGroupAddon;
  /** Testo dell'addon `text` o del bottone `button` (Figma: Addon text). */
  addonText?: string;
  /** Icona Lucide dell'addon `icon` o `icon-button` (Figma: Addon icon). */
  addonIcon?: LucideIcon;
  /** Taglia (Figma: Size). */
  size?: InputFieldSize;
  /** Campo disabilitato (Figma: State = disabled): disabilita anche il bottone dell'addon. */
  disabled?: boolean;
  /** Sola lettura (Figma: State = readonly): i bottoni dell'addon (icon-button, button) non si mostrano. */
  readOnly?: boolean;
  /** Con `readOnly`, tiene comunque il bottone dell'addon: per le azioni che non modificano il valore (scaricare, copiare). */
  keepAddonButton?: boolean;
  /** Esito della validazione (Figma: State = valid / invalid). */
  validation?: InputFieldValidation;
  /** Testo mostrato quando il campo è vuoto (Figma: Placeholder text). */
  placeholder?: string;
  /** Valore iniziale (Figma: Value text). */
  defaultValue?: string;
  /** Nome del bottone con icona per gli screen reader (e tooltip): obbligatorio con `addon="icon-button"`. */
  addonLabel?: string;
  /** Click sul bottone dell'addon (`icon-button` o `button`). */
  onAddonClick?: MouseEventHandler<HTMLButtonElement>;
  /** Altri attributi del bottone dell'addon (es. `aria-expanded`), più il suo `ref`. */
  addonProps?: ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement>; /** Solo con `icon-button`: `false` toglie il tooltip (predefinito true). */ tooltip?: boolean };
  /** Tipo HTML dell'input (`text`, `email`, `search`...). */
  type?: HTMLInputTypeAttribute;
}

/**
 * Campo con un addon attaccato (Figma: Input Group): `.input-group` di Bootstrap 5.3 con il nostro Input Field
 * e, come addon, un testo, un'icona, un Icon Button o un Button. Label e riga d'aiuto come Input Text.
 */
export function InputGroup({
  label,
  helpText,
  feedback,
  showLabel = true,
  layout = 'addon-left',
  addon = 'text',
  addonText,
  addonIcon: AddonIcon,
  size = 'md',
  disabled = false,
  readOnly = false,
  keepAddonButton = false,
  validation,
  addonLabel,
  onAddonClick,
  addonProps,
  type = 'text',
  id,
  className,
  'aria-describedby': describedBy,
  ...rest
}: InputGroupProps) {
  const autoId = useId();
  const controlId = id ?? `kp-input-group-${autoId}`;
  const helpId = `${controlId}-help`;
  const addonId = `${controlId}-addon`;
  const { text } = helpRowText({ helpText, feedback, validation });
  // In sola lettura niente bottoni d'azione: resta solo il campo (come nel Date Picker readonly)
  const showAddon = !(readOnly && !keepAddonButton && (addon === 'icon-button' || addon === 'button'));
  // Il testo dell'addon (es. "€") fa parte della descrizione del campo
  const ariaDescribedBy =
    [describedBy, addon === 'text' && addonText ? addonId : undefined, text ? helpId : undefined].filter(Boolean).join(' ') || undefined;

  let addonEl = null;
  if (showAddon) {
    if (addon === 'text') {
      // un addon di testo vuoto non si mostra (lo usa il Date Picker in sola lettura)
      addonEl = !addonText ? null : <span id={addonId} className="input-group-text kp-input-group__addon">{addonText}</span>;
    } else if (addon === 'icon') {
      addonEl = (
        <span className="input-group-text kp-input-group__addon" aria-hidden="true">
          {AddonIcon && <AddonIcon size={FIELD_ICON_SIZE[size]} />}
        </span>
      );
    } else if (addon === 'icon-button' && AddonIcon) {
      addonEl = (
        <IconButton
          {...addonProps}
          icon={AddonIcon}
          label={addonLabel ?? addonText ?? ''}
          color="secondary"
          variant="subtle"
          size={size}
          disabled={disabled}
          onClick={onAddonClick}
          className="kp-input-group__button"
        />
      );
    } else if (addon === 'button') {
      addonEl = (
        <Button {...addonProps} color="secondary" variant="subtle" size={size} disabled={disabled} onClick={onAddonClick} className="kp-input-group__button">
          {addonText}
        </Button>
      );
    }
  }

  const groupClass = [
    'input-group',
    'kp-input-group',
    `kp-input-group-${size}`,
    `kp-input-group-${layout}`,
    disabled && 'kp-input-group-disabled',
    readOnly && 'kp-input-group-readonly',
    !addonEl && 'kp-input-group-no-addon',
  ];

  return (
    <FormField
      controlId={controlId}
      helpId={helpId}
      label={label}
      showLabel={showLabel}
      helpText={helpText}
      feedback={feedback}
      validation={validation}
      className={['kp-input-group-field', className].filter(Boolean).join(' ')}
    >
      <div className={groupClass.filter(Boolean).join(' ')}>
        {layout === 'addon-left' && addonEl}
        <InputField
          {...rest}
          id={controlId}
          type="text"
          inputType={type}
          size={size}
          disabled={disabled}
          readOnly={readOnly}
          validation={validation}
          aria-describedby={ariaDescribedBy}
        />
        {layout === 'addon-right' && addonEl}
      </div>
    </FormField>
  );
}
