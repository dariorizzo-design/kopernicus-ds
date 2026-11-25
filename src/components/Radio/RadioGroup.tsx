import { useId, useState, type ComponentPropsWithRef, type ReactNode } from 'react';
import { RadioGroupContext } from './Radio';
import { warnIfTooManyOptions } from '../Checkbox/groupLimit';
import '../Checkbox/CheckboxGroup.scss';

export type RadioGroupLayout = 'stack' | 'inline';

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface RadioGroupProps extends Omit<ComponentPropsWithRef<'fieldset'>, 'children' | 'onChange' | 'defaultValue'> {
  /** Etichetta del gruppo (Figma: Group label text). Obbligatoria: è il nome del gruppo per gli screen reader. */
  label: string;
  /** Etichetta visibile (Figma: Show Label). Se `false` resta per gli screen reader. */
  showLabel?: boolean;
  /** Testo d'aiuto sotto i radio (Figma: Help text / Show Help text). Se manca non occupa spazio. */
  helpText?: string;
  /** Disposizione: in colonna o in riga (Figma: Layout). */
  layout?: RadioGroupLayout;
  /** Opzione scelta, quando è la pagina a gestirla (insieme a `onChange`). */
  value?: string;
  /** Opzione scelta all'inizio. */
  defaultValue?: string;
  /** Chiamata con il valore dell'opzione appena scelta. */
  onChange?: (value: string) => void;
  /** Nome dei radio nel form; se manca viene generato. */
  name?: string;
  /** Sola lettura per tutti i radio del gruppo. */
  readOnly?: boolean;
  /** I `Radio` del gruppo, ognuno con il suo `value`: al massimo 4. */
  children: ReactNode;
}

/**
 * Gruppo di radio (Figma: Radio Group): `<fieldset>` con `<legend>`, i radio e il testo d'aiuto.
 * Tiene la scelta e passa `name` ai radio: con Tab si entra nel gruppo, con le frecce si cambia scelta.
 */
export function RadioGroup({
  label,
  showLabel = true,
  helpText,
  layout = 'stack',
  value,
  defaultValue,
  onChange,
  name,
  readOnly,
  disabled,
  className,
  children,
  ...rest
}: RadioGroupProps) {
  warnIfTooManyOptions('RadioGroup', children);
  const autoId = useId();
  const helpId = `kp-radio-group-${autoId}-help`;
  const legendId = `kp-radio-group-${autoId}-label`;
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const onSelect = (next: string) => {
    if (value === undefined) setInner(next);
    if (next !== current) onChange?.(next);
  };
  return (
    <fieldset
      {...rest}
      disabled={disabled}
      // radiogroup: lo screen reader lo annuncia come gruppo di scelta singola; qui vale anche aria-readonly
      role="radiogroup"
      aria-labelledby={legendId}
      aria-readonly={readOnly || undefined}
      className={['kp-check-group', 'kp-radio-group', `kp-check-group-${layout}`, className].filter(Boolean).join(' ')}
      aria-describedby={[rest['aria-describedby'], helpText ? helpId : undefined].filter(Boolean).join(' ') || undefined}
    >
      <legend id={legendId} className={showLabel ? 'form-label kp-check-group__label' : 'visually-hidden'}>{label}</legend>
      <RadioGroupContext.Provider value={{ name: name ?? `kp-radio-${autoId}`, value: current, onSelect, readOnly, disabled }}>
        <div className="kp-check-group__options">{children}</div>
      </RadioGroupContext.Provider>
      {helpText && (
        <div id={helpId} className="form-text kp-check-group__help">
          {helpText}
        </div>
      )}
    </fieldset>
  );
}
