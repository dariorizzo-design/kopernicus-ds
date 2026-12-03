import { useState, type MouseEvent, type ReactNode } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import { NotificationBadge, notificationText } from '../NotificationBadge/NotificationBadge';
import { Tooltip } from '../Tooltip/Tooltip';
import { useSideMenu } from '../SideMenu/context';
import './MenuItem.scss';

export interface MenuItemProps {
  /** Testo della voce (Figma: Title). */
  label: string;
  /** Icona Lucide (Figma: Icon). Al livello 2 è facoltativa: senza icona la sottovoce resta solo testo. */
  icon?: LucideIcon;
  /** Livello (Figma: Level): 1 voce principale, 2 sottovoce rientrata. */
  level?: 1 | 2;
  /** Voce della pagina corrente (Figma: State = active): fondo primary e `aria-current="page"`. */
  active?: boolean;
  /** Voce disabilitata (Figma: State = disabled). */
  disabled?: boolean;
  /** Numero nel badge di notifica (Figma: Badge). */
  badge?: number;
  /** Menu compresso (Figma: Collapsed): solo icona, con il testo in un tooltip. Predefinito: quello del Side Menu. */
  collapsed?: boolean;
  /** Con `href` la voce è un link, altrimenti un bottone. */
  href?: string;
  /** Click sulla voce. Riceve l'evento: con un router si chiama `event.preventDefault()` e si cambia pagina senza ricaricare. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Sottovoci (livello 2): la voce mostra il chevron e le apre o chiude. */
  children?: ReactNode;
  /** Sottovoci aperte (controllato) o all'inizio (`defaultExpanded`). */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
}

/**
 * Voce del menu laterale (Figma: Menu Item): icona, testo, badge di notifica e chevron. Stati default, hover, active,
 * disabled e focus; due livelli; versione compressa con la sola icona. Con delle sottovoci (`children`) le apre e chiude.
 */
export function MenuItem({
  label, icon: Icon, level = 1, active, disabled, badge, collapsed: collapsedProp, href, onClick, children,
  expanded: expandedProp, defaultExpanded = false, onExpandedChange, className,
}: MenuItemProps) {
  const ctx = useSideMenu();
  const collapsed = collapsedProp ?? ctx.collapsed;
  const [inner, setInner] = useState(defaultExpanded);
  const hasChildren = children !== undefined && children !== null && !collapsed;
  const expanded = expandedProp ?? inner;
  // Le sottovoci restano nella pagina finché l'animazione di chiusura non finisce. L'animazione parte solo dopo il primo cambio:
  // una voce che nasce già aperta non si anima.
  const [mounted, setMounted] = useState(expanded);
  const [animate, setAnimate] = useState(false);
  const [prevExpanded, setPrevExpanded] = useState(expanded);
  if (prevExpanded !== expanded) {
    setPrevExpanded(expanded);
    setAnimate(true);
    if (expanded) setMounted(true);
  }
  const toggle = () => {
    if (expandedProp === undefined) setInner(!expanded);
    onExpandedChange?.(!expanded);
  };

  const classes = ['kp-menu-item', `kp-menu-item-level-${level}`, level === 2 && Icon && 'kp-menu-item-with-icon', active && 'is-active', disabled && 'is-disabled', collapsed && 'kp-menu-item-collapsed', className].filter(Boolean).join(' ');
  const handle = (e: MouseEvent<HTMLElement>) => {
    if (disabled) return;
    if (hasChildren) toggle();
    onClick?.(e);
  };
  const badgeText = badge !== undefined ? notificationText('number', badge) : undefined;
  const content = (
    <>
      {Icon && <span className="kp-menu-item__icon" aria-hidden="true"><Icon size={16} /></span>}
      {!collapsed && <span className="kp-menu-item__title">{label}</span>}
      {badge !== undefined && <NotificationBadge count={badge} className="kp-menu-item__badge" />}
      {hasChildren && <ChevronDown size={16} aria-hidden="true" className="kp-menu-item__chevron" />}
    </>
  );
  const common = {
    className: classes,
    'aria-label': collapsed ? (badgeText ? `${label}, ${badgeText}` : label) : undefined,
    'aria-current': active ? ('page' as const) : undefined,
    'aria-expanded': hasChildren ? expanded : undefined,
  };
  const control = href && !disabled ? (
    <a href={href} {...common} onClick={handle}>{content}</a>
  ) : (
    <button type="button" disabled={disabled} {...common} onClick={handle}>{content}</button>
  );
  return (
    <li className="kp-menu-entry">
      {collapsed ? <Tooltip text={label} placement="right" describe={false}>{control}</Tooltip> : control}
      {hasChildren && (expanded || mounted) && (
        <div
          className={['kp-menu-entry__subwrap', animate && (expanded ? 'is-opening' : 'is-closing')].filter(Boolean).join(' ')}
          onAnimationEnd={e => { if (e.target === e.currentTarget) { if (!expanded) setMounted(false); setAnimate(false); } }}
        >
          <ul className="kp-menu-entry__sub">{children}</ul>
        </div>
      )}
    </li>
  );
}
