import type { ComponentPropsWithRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { buttonClassName, ButtonNotification, ICON_SIZE, type ButtonColor, type ButtonSize } from './Button';
import { notificationText } from '../NotificationBadge/NotificationBadge';
import { Tooltip, type TooltipPlacement } from '../Tooltip/Tooltip';

export type IconButtonVariant = 'solid' | 'outline' | 'subtle' | 'text';

// Le prop Figma sono nell'ordine del pannello Figma: Storybook mostra i controlli in quest'ordine.
export interface IconButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'color' | 'children' | 'disabled'> {
  /** Icona Lucide (Figma: Icon). */
  icon: LucideIcon;
  /** Badge di notifica (Figma: Show Notification): un numero, oppure `'dot'` per il pallino senza numero. */
  notification?: number | 'dot';
  /** Colore (Figma: Color). */
  color?: ButtonColor;
  /** Stile (Figma: Style). `text` = senza bordo né sfondo. */
  variant?: IconButtonVariant;
  /** Taglia (Figma: Size). */
  size?: ButtonSize;
  /** Bottone disabilitato (Figma: State = disabled). */
  disabled?: boolean;
  /** Nome accessibile, obbligatorio: il bottone non ha testo visibile. È anche il testo del tooltip. */
  label: string;
  notificationLabel?: string;
  /** Mostra `label` in un Tooltip con il mouse sopra e con il focus da tastiera (predefinito true). */
  tooltip?: boolean;
  /** Lato del tooltip (predefinito `top`). */
  tooltipPlacement?: TooltipPlacement;
}

export function IconButton({
  icon: Icon,
  label,
  color = 'primary',
  variant = 'solid',
  size = 'md',
  notification,
  notificationLabel,
  className,
  type = 'button',
  tooltip = true,
  tooltipPlacement = 'top',
  ...rest
}: IconButtonProps) {
  // Il badge è un'informazione visibile: deve far parte del nome accessibile (WCAG 2.5.3)
  const badge =
    notification === undefined
      ? undefined
      : notification === 'dot'
        ? notificationText('dot', undefined, notificationLabel)
        : notificationText('number', notification, notificationLabel);
  const name = badge ? `${label}, ${badge}` : label;
  const button = (
    <button
      type={type}
      className={buttonClassName(variant, color, size, ['kp-btn-icon', className].filter(Boolean).join(' '))}
      aria-label={name}
      {...rest}
    >
      <Icon size={ICON_SIZE[size]} aria-hidden="true" />
      <ButtonNotification notification={notification} label={notificationLabel} />
    </button>
  );
  // Il testo del tooltip è già il nome del bottone: non diventa anche la sua descrizione (describe = false)
  return tooltip ? (
    <Tooltip text={label} placement={tooltipPlacement} describe={false}>
      {button}
    </Tooltip>
  ) : (
    button
  );
}
