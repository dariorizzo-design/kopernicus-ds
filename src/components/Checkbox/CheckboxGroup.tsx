import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { warnIfTooManyOptions } from './groupLimit';
import './CheckboxGroup.scss';

export type CheckboxGroupLayout = 'stack' | 'inline';

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface CheckboxGroupProps extends Omit<ComponentPropsWithRef<'fieldset'>, 'children'> {
  /** Etichetta del gruppo (Figma: Group label text). Obbligatoria: è il nome del gruppo per gli screen reader. */
  label: string;
  /** Etichetta visibile (Figma: Show Label). Se `false` resta per gli screen reader. */
  showLabel?: boolean;
  /** Testo d'aiuto sotto le checkbox (Figma: Help text / Show Help text). Se manca non occupa spazio. */
  helpText?: string;
  /** Disposizione: in colonna o in riga (Figma: Layout). */
  layout?: CheckboxGroupLayout;
  /** Le `Checkbox` del gruppo: al massimo 4. */
  children: ReactNode;
}

/**
 * Gruppo di checkbox (Figma: Checkbox Group): `<fieldset>` con `<legend>`, le checkbox e il testo d'aiuto.
 * Lo screen reader legge l'etichetta del gruppo entrando nelle checkbox. Al massimo 4 opzioni; in inline restano su una riga.
 */
export function CheckboxGroup({ label, showLabel = true, helpText, layout = 'stack', className, children, ...rest }: CheckboxGroupProps) {
  warnIfTooManyOptions('CheckboxGroup', children);
  const helpId = `kp-check-group-${useId()}-help`;
  return (
    <fieldset
      {...rest}
      className={['kp-check-group', `kp-check-group-${layout}`, className].filter(Boolean).join(' ')}
      aria-describedby={[rest['aria-describedby'], helpText ? helpId : undefined].filter(Boolean).join(' ') || undefined}
    >
      <legend className={showLabel ? 'form-label kp-check-group__label' : 'visually-hidden'}>{label}</legend>
      <div className="kp-check-group__options">{children}</div>
      {helpText && (
        <div id={helpId} className="form-text kp-check-group__help">
          {helpText}
        </div>
      )}
    </fieldset>
  );
}
