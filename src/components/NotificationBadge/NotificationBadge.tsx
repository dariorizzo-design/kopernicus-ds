import type { ComponentPropsWithRef } from 'react';
import './NotificationBadge.scss';

export type NotificationBadgeType = 'number' | 'dot';

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface NotificationBadgeProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Numero mostrato (Figma: Count text). Con 0 o meno il badge non si mostra; oltre 99 diventa "99+". */
  count?: number;
  /** Numero o pallino (Figma: Badge type). Il pallino non ha numero. */
  type?: NotificationBadgeType;
  /**
   * Testo letto dagli screen reader: dopo il numero (predefinito "nuove") o al posto del pallino
   * (predefinito "nuove notifiche").
   */
  label?: string;
}

/** Testo mostrato nel badge (oltre 99 diventa "99+"). */
export const badgeText = (count: number) => (count > 99 ? '99+' : String(count));

const DEFAULT_LABEL: Record<NotificationBadgeType, string> = { number: 'nuove', dot: 'nuove notifiche' };

/**
 * Quello che gli screen reader leggono per il badge (es. "4 nuove", "nuove notifiche"),
 * o `undefined` se il badge non si mostra. Serve ai bottoni con sola icona per il nome accessibile.
 */
export function notificationText(type: NotificationBadgeType, count?: number, label?: string) {
  if (type === 'dot') return label ?? DEFAULT_LABEL.dot;
  if (count === undefined || count <= 0) return undefined;
  return `${badgeText(count)} ${label ?? DEFAULT_LABEL.number}`;
}

/**
 * Notification Badge del DS (Figma: Notification Badge): numero in una pillola danger o pallino danger,
 * con bordo bianco. Da solo sta in linea con il testo; Button e Icon Button lo mettono sull'angolo in alto a destra.
 */
export function NotificationBadge({ count, type = 'number', label, className, ...rest }: NotificationBadgeProps) {
  if (type === 'number' && (count === undefined || count <= 0)) return null;
  const classes = ['kp-notification-badge', `kp-notification-badge-${type}`, className].filter(Boolean).join(' ');
  return (
    <span className={classes} {...rest}>
      {type === 'number' ? (
        <>
          {badgeText(count!)}
          <span className="visually-hidden"> {label ?? DEFAULT_LABEL.number}</span>
        </>
      ) : (
        <span className="visually-hidden">{label ?? DEFAULT_LABEL.dot}</span>
      )}
    </span>
  );
}
