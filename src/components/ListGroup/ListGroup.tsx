import type { ComponentPropsWithRef, MouseEventHandler, ReactNode } from 'react';
import { ChevronRight, type LucideIcon } from 'lucide-react';
import { NotificationBadge } from '../NotificationBadge/NotificationBadge';
import './ListGroup.scss';

export interface ListGroupProps extends ComponentPropsWithRef<'ul'> {
  /** Senza bordo esterno né angoli arrotondati, solo le linee tra gli elementi, per stare a tutta larghezza (Figma: Flush). */
  flush?: boolean;
  /** Nome della lista per gli screen reader, es. "Conversazioni". */
  label?: string;
  /** Gli elementi: `<ListGroupItem>`. */
  children?: ReactNode;
}

/**
 * Lista di elementi (Figma: List Group): `.list-group` di Bootstrap 5.3 con bordo border-color e raggio
 * border-radius/default, o flush. Gli elementi sono `<ListGroupItem>`.
 */
export function ListGroup({ flush = false, label, children, className, ...rest }: ListGroupProps) {
  return (
    <ul
      aria-label={label}
      className={['list-group', 'kp-list-group', flush && 'list-group-flush kp-list-group-flush', className].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
    </ul>
  );
}

export type ListGroupIconTone = 'neutral' | 'warning' | 'success' | 'danger';

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface ListGroupItemProps {
  /** Titolo (Figma: Title). */
  title: ReactNode;
  /** Testo secondario sotto il titolo (Figma: Description / Show Description). */
  description?: ReactNode;
  /** Ora o data a destra, es. "12:30", "Ieri" (Figma: Time / Show Time). */
  time?: ReactNode;
  /** Avatar a sinistra: `<Avatar size="md" … />` (40 px, come in Figma; Figma: Show Avatar). */
  avatar?: ReactNode;
  /** Icona su un riquadro colorato 32 px a sinistra, per le righe d'azione ("Cosa devi fare"). Al posto dell'avatar. */
  icon?: LucideIcon;
  /** Colore del riquadro dell'icona (predefinito neutral, grigio). */
  iconTone?: ListGroupIconTone;
  /** Pallino blu "da leggere" a sinistra (comunicazioni): `true` lo mostra, `false` lascia lo spazio vuoto così i titoli restano allineati. Senza la prop non c'è. */
  unread?: boolean;
  /** Chevron a destra, per dire che la riga apre qualcosa. Con `onClick` o `href`. */
  chevron?: boolean;
  /** Numero nel badge rosso sotto l'ora, es. i messaggi non letti (Figma: Show Badge). Con 0 non si mostra. */
  badge?: number;
  /** Elemento selezionato, es. la conversazione aperta (Figma: State = active). Letto come "corrente". */
  active?: boolean;
  /** Elemento disabilitato (Figma: State = disabled): non si clicca e non si raggiunge con Tab. */
  disabled?: boolean;
  /** Click sull'elemento: diventa un bottone. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Indirizzo: l'elemento diventa un link. */
  href?: string;
  /** Testo letto dopo il numero del badge (predefinito "non letti"). */
  badgeLabel?: string;
  /** Classe CSS in più sull'elemento. */
  className?: string;
}

/**
 * Elemento del List Group (Figma: List Group Item): avatar, titolo e descrizione su una riga ciascuno
 * (con "…" se troppo lunghi), ora e badge a destra. Con `onClick` è un bottone, con `href` un link
 * (hover e focus solo in questi casi); altrimenti è una riga di testo.
 */
export function ListGroupItem({
  title,
  description,
  time,
  avatar,
  icon: Icon,
  iconTone = 'neutral',
  chevron = false,
  unread,
  badge,
  active = false,
  disabled = false,
  onClick,
  href,
  badgeLabel = 'non letti',
  className,
}: ListGroupItemProps) {
  const classes = [
    'list-group-item',
    'kp-list-group__item',
    (onClick || href) && 'list-group-item-action',
    active && 'active',
    disabled && 'disabled',
    className,
  ].filter(Boolean).join(' ');

  const content = (
    <>
      {Icon && (
        <span className={`kp-list-group__icon kp-list-group__icon-${iconTone}`} aria-hidden="true"><Icon size={18} /></span>
      )}
      {unread !== undefined && <span className={`kp-list-group__dot${unread ? ' is-unread' : ''}`} aria-hidden="true" />}
      {!Icon && avatar && <span className="kp-list-group__avatar">{avatar}</span>}
      <span className="kp-list-group__content">
        <span className="kp-list-group__title">{unread && <span className="visually-hidden">Da leggere: </span>}{title}</span>
        {description && <span className="kp-list-group__description">{description}</span>}
      </span>
      {(time || (badge !== undefined && badge > 0)) && (
        <span className="kp-list-group__meta">
          {time && <span className="kp-list-group__time">{time}</span>}
          <NotificationBadge count={badge} label={badgeLabel} />
        </span>
      )}
      {chevron && <ChevronRight className="kp-list-group__chevron" size={16} aria-hidden="true" />}
    </>
  );

  const current = active ? ('true' as const) : undefined;
  let item: ReactNode;
  if (href) {
    item = disabled ? (
      <a className={classes} aria-disabled="true" aria-current={current}>{content}</a>
    ) : (
      <a className={classes} href={href} onClick={onClick} aria-current={current}>{content}</a>
    );
  } else if (onClick) {
    item = <button type="button" className={classes} onClick={onClick} disabled={disabled} aria-current={current}>{content}</button>;
  } else {
    item = <div className={classes} aria-disabled={disabled || undefined} aria-current={current}>{content}</div>;
  }

  return <li className="kp-list-group__row">{item}</li>;
}
