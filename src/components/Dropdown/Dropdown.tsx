import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import './Dropdown.scss';

export interface DropdownMenuProps extends ComponentPropsWithRef<'div'> {
  children: ReactNode;
}

/**
 * Lista di scelte del DS (Figma: Dropdown Menu). È un `listbox`: le voci sono `DropdownItem`.
 * Si usa come lista aperta del Select; da sola va accompagnata da un nome accessibile (`aria-label`).
 * Mostra al massimo 6 voci, poi scorre. Non riceve il focus: la tastiera la guida il campo che la apre
 * (aria-activedescendant), che fa scorrere la lista fino alla voce evidenziata.
 */
export function DropdownMenu({ className, children, ...rest }: DropdownMenuProps) {
  return (
    <div role="listbox" className={['kp-dropdown-menu', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </div>
  );
}

export interface DropdownItemProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Testo della voce (Figma: Text). */
  text: ReactNode;
  /** Icona Lucide a sinistra (Figma: Show Icon + Icon). */
  icon?: LucideIcon;
  /** Colore dell'icona (valore CSS, di solito un token). Senza, ha il colore del testo. Nella voce scelta (`selected`) l'icona è come il testo, bianca sul fondo blu. */
  iconColor?: string;
  /** Checkbox a sinistra, per le scelte multiple (Figma: Show Checkbox): la voce scelta si riconosce dalla spunta. */
  showCheckbox?: boolean;
  /** Voce scelta (Figma: State = selected). */
  selected?: boolean;
  /** Voce evidenziata (con il mouse o la tastiera): ha l'aspetto di hover (Figma: State = hover). */
  active?: boolean;
  /** Voce raggiunta con la tastiera: mostra l'anello di focus (Figma: State = focus). */
  focused?: boolean;
}

/** Voce del Dropdown (Figma: Dropdown Item). È un `option` del listbox. */
export function DropdownItem({ text, icon: Icon, iconColor, showCheckbox = false, selected = false, active = false, focused = false, className, ...rest }: DropdownItemProps) {
  const classes = [
    'kp-dropdown-item',
    showCheckbox && 'kp-dropdown-item-with-check',
    selected && 'kp-dropdown-item-selected',
    active && 'kp-dropdown-item-active',
    focused && 'kp-dropdown-item-focused',
    className,
  ];
  return (
    <div role="option" aria-selected={selected} className={classes.filter(Boolean).join(' ')} {...rest}>
      {showCheckbox && (
        // Solo visiva: lo stato lo comunica aria-selected della voce
        <span className={['kp-dropdown-item__check', selected && 'kp-dropdown-item__check-checked'].filter(Boolean).join(' ')} aria-hidden="true" />
      )}
      {Icon && <Icon className="kp-dropdown-item__icon" size={16} style={iconColor && !selected ? { color: iconColor } : undefined} aria-hidden="true" />}
      <span className="kp-dropdown-item__text">{text}</span>
    </div>
  );
}
