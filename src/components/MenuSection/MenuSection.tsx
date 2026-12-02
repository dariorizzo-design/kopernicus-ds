import { useSideMenu } from '../SideMenu/context';
import './MenuSection.scss';

export interface MenuSectionProps {
  /** Titolo della sezione (Figma: Title). Nel menu compresso diventa una linea di separazione. */
  label: string;
  /** Menu compresso (Figma: Collapsed). Predefinito: quello del Side Menu. */
  collapsed?: boolean;
  className?: string;
}

/** Intestazione di un gruppo di voci del menu laterale (Figma: Menu Section): titolo piccolo, o una linea se il menu è compresso. */
export function MenuSection({ label, collapsed: collapsedProp, className }: MenuSectionProps) {
  const ctx = useSideMenu();
  const collapsed = collapsedProp ?? ctx.collapsed;
  return collapsed ? (
    <li className={['kp-menu-section', 'kp-menu-section-collapsed', className].filter(Boolean).join(' ')}>
      <div role="separator" aria-label={label} className="kp-menu-section__line" />
    </li>
  ) : (
    <li className={['kp-menu-section', className].filter(Boolean).join(' ')}>
      <span className="kp-menu-section__title">{label}</span>
    </li>
  );
}
