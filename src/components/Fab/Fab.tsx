import type { ComponentPropsWithRef } from 'react';
import { CalendarCheck, Plus, type LucideIcon } from 'lucide-react';
import { ButtonNotification } from '../Button/Button';
import './Fab.scss';

export type FabType = 'icon' | 'extended';

export interface FabProps extends Omit<ComponentPropsWithRef<'button'>, 'color' | 'children'> {
  /** Tipo (Figma: Type): `icon` (tondo, solo icona) o `extended` (con testo). */
  kind?: FabType;
  /** Icona Lucide (Figma: Icon). Predefinita: `Plus` per `icon`, `CalendarCheck` per `extended`. */
  icon?: LucideIcon;
  /** Testo del tipo `extended`; nel tipo `icon` è il nome accessibile (obbligatorio). */
  label: string;
  /** Badge di notifica (Figma: Show Notification): un numero, oppure `'dot'`. */
  notification?: number | 'dot';
  /** Testo per gli screen reader dopo il numero del badge (predefinito "nuove"). */
  notificationLabel?: string;
}

/**
 * Bottone d'azione flottante (Figma: FAB), l'azione principale di una schermata mobile (per esempio "Giustifica").
 * Due tipi: tondo con la sola icona o esteso con il testo. Il posizionamento (di solito `position: fixed` in basso a
 * destra) lo decide chi lo usa.
 */
export function Fab({ kind = 'icon', icon, label, notification, notificationLabel, className, type = 'button', ...rest }: FabProps) {
  const Icon = icon ?? (kind === 'extended' ? CalendarCheck : Plus);
  const badge = notification === undefined ? undefined : notification === 'dot' ? 'nuove notifiche' : `${notification} ${notificationLabel ?? 'nuove'}`;
  return (
    <button
      type={type}
      className={['kp-fab', `kp-fab-${kind}`, className].filter(Boolean).join(' ')}
      aria-label={kind === 'icon' ? (badge ? `${label}, ${badge}` : label) : undefined}
      {...rest}
    >
      <Icon size={24} aria-hidden="true" />
      {kind === 'extended' && <span className="kp-fab__label">{label}</span>}
      <ButtonNotification notification={notification} label={notificationLabel} />
    </button>
  );
}
