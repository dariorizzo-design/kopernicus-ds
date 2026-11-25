import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { NotificationBadge } from '../NotificationBadge/NotificationBadge';
import './Button.scss';

export type ButtonColor = 'primary' | 'secondary' | 'success' | 'danger';
export type ButtonVariant = 'solid' | 'outline' | 'subtle' | 'link';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

/** Dimensione dell'icona per ogni taglia (come in Figma). */
export const ICON_SIZE: Record<ButtonSize, number> = { xs: 12, sm: 14, md: 16, lg: 20 };

// Le prop Figma sono nell'ordine del pannello Figma: Storybook mostra i controlli in quest'ordine
// (children e disabled sono tolte dalle prop del <button> e ridichiarate qui per questo).
export interface ButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'color' | 'children' | 'disabled'> {
  /** Testo del bottone (Figma: Label). */
  children?: ReactNode;
  /** Icona Lucide a sinistra del testo (Figma: Icon Left). */
  iconLeft?: LucideIcon;
  /** Icona Lucide a destra del testo (Figma: Icon Right). */
  iconRight?: LucideIcon;
  /** Badge di notifica (Figma: Show Notification): un numero, oppure `'dot'` per il pallino senza numero. */
  notification?: number | 'dot';
  /** Colore (Figma: Color). Ignorato per `variant="link"`, che usa sempre link-color. */
  color?: ButtonColor;
  /** Stile (Figma: Style). */
  variant?: ButtonVariant;
  /** Taglia (Figma: Size). */
  size?: ButtonSize;
  /** Bottone disabilitato (Figma: State = disabled). */
  disabled?: boolean;
  /** Testo per gli screen reader: dopo il numero del badge (predefinito "nuove") o per il pallino ("nuove notifiche"). */
  notificationLabel?: string;
}

export function buttonClassName(variant: ButtonVariant | 'text', color: ButtonColor, size: ButtonSize, extra?: string) {
  const look = variant === 'link' ? 'kp-btn-link' : `kp-btn-${variant}-${color}`;
  return ['btn', 'kp-btn', look, `kp-btn-${size}`, extra].filter(Boolean).join(' ');
}

/** Badge di notifica sull'angolo del bottone: numero o pallino. */
export function ButtonNotification({ notification, label }: { notification?: number | 'dot'; label?: string }) {
  if (notification === undefined) return null;
  return notification === 'dot' ? (
    <NotificationBadge type="dot" label={label} className="kp-btn__badge" />
  ) : (
    <NotificationBadge count={notification} label={label} className="kp-btn__badge" />
  );
}

export function Button({
  color = 'primary',
  variant = 'solid',
  size = 'md',
  iconLeft: IconLeft,
  iconRight: IconRight,
  notification,
  notificationLabel,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const iconSize = ICON_SIZE[size];
  return (
    <button type={type} className={buttonClassName(variant, color, size, className)} {...rest}>
      {IconLeft && <IconLeft size={iconSize} aria-hidden="true" />}
      {children}
      {IconRight && <IconRight size={iconSize} aria-hidden="true" />}
      <ButtonNotification notification={notification} label={notificationLabel} />
    </button>
  );
}
