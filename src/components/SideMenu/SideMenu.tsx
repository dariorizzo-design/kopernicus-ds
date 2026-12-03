import { useState, type HTMLAttributes, type ReactNode } from 'react';
import { PanelLeft } from 'lucide-react';
import { IconButton } from '../Button/IconButton';
import { SideMenuContext } from './context';
import './SideMenu.scss';

export interface SideMenuProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Voci (`MenuItem`) e sezioni (`MenuSection`). */
  children: ReactNode;
  /** Logo esteso nell'intestazione (Figma: Menu Logo, Size = wide). Predefinito: un segnaposto "Logo". */
  logo?: ReactNode;
  /** Logo quadrato del menu compresso (Size = square). Predefinito: un segnaposto "L". */
  logoCollapsed?: ReactNode;
  /** Menu compresso (Figma: Collapsed), controllato; oppure `defaultCollapsed` per quello iniziale. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Nome della navigazione per gli screen reader (predefinito "Menu principale"). */
  label?: string;
  /** Spazio in fondo al menu, sotto le voci (per esempio la persona che ha fatto l'accesso). Riceve `collapsed` dal contesto del menu. */
  footer?: ReactNode;
}

/**
 * Menu laterale dell'app (Figma: Side Menu), esteso (260 px) o compresso (64 px, solo icone), con il logo e il bottone
 * che lo comprime in alto. Contiene `MenuSection` e `MenuItem`, che si adattano da soli allo stato.
 */
export function SideMenu({ children, logo, logoCollapsed, collapsed: collapsedProp, defaultCollapsed = false, onCollapsedChange, label = 'Menu principale', footer, className, ...rest }: SideMenuProps) {
  const [inner, setInner] = useState(defaultCollapsed);
  const collapsed = collapsedProp ?? inner;
  const toggle = () => {
    if (collapsedProp === undefined) setInner(!collapsed);
    onCollapsedChange?.(!collapsed);
  };
  const mark = collapsed ? (logoCollapsed ?? <span className="kp-side-menu__logo kp-side-menu__logo-square">L</span>) : (logo ?? <span className="kp-side-menu__logo kp-side-menu__logo-wide">Logo</span>);
  return (
    <SideMenuContext value={{ collapsed }}>
      <nav aria-label={label} {...rest} className={['kp-side-menu', collapsed && 'kp-side-menu-collapsed', className].filter(Boolean).join(' ')}>
        <div className="kp-side-menu__header">
          {mark}
          <IconButton icon={PanelLeft} label={collapsed ? 'Espandi il menu' : 'Comprimi il menu'} color="secondary" variant="subtle" size="sm" tooltip={false} aria-expanded={!collapsed} onClick={toggle} />
        </div>
        <ul className="kp-side-menu__list">{children}</ul>
        {footer && <div className="kp-side-menu__footer">{footer}</div>}
      </nav>
    </SideMenuContext>
  );
}
