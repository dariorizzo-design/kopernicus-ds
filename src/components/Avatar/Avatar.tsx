import type { ComponentPropsWithRef } from 'react';
import { User } from 'lucide-react';
import './Avatar.scss';

export type AvatarType = 'initials' | 'image';
export type AvatarColor = 'blue' | 'gray' | 'green' | 'red' | 'yellow' | 'indigo' | 'purple' | 'pink' | 'orange' | 'teal' | 'cyan';
export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline';

/** Lato dell'icona segnaposto per ogni taglia (come in Figma). */
const ICON_SIZE: Record<AvatarSize, number> = { sm: 16, md: 20, lg: 24 };

/** Stato letto dagli screen reader dopo il nome. */
export const AVATAR_STATUS_LABEL: Record<AvatarStatus, string> = {
  online: 'online',
  away: 'assente',
  busy: 'occupato',
  offline: 'offline',
};

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface AvatarProps extends Omit<ComponentPropsWithRef<'span'>, 'color' | 'children'> {
  /** Iniziali mostrate (Figma: Initials). Se mancano si ricavano da `name` (es. "Anna Bianchi" → "AB"). */
  initials?: string;
  /** Stato della persona nel pallino in basso a destra (Figma: Show Status + Status Badge). */
  status?: AvatarStatus;
  /** Iniziali o immagine (Figma: Type). Con `image` senza `src` si vede l'icona segnaposto. */
  type?: AvatarType;
  /** Colore delle iniziali (Figma: Color). Con `image` non conta. */
  color?: AvatarColor;
  /** Taglia (Figma: Size): sm 32, md 40, lg 48 px. */
  size?: AvatarSize;
  /** Nome della persona: è il nome letto dagli screen reader. Senza nome l'avatar è decorativo. */
  name?: string;
  /** Indirizzo della foto (con `type="image"`). */
  src?: string;
}

/** Iniziali da un nome: prima lettera della prima e dell'ultima parola, in maiuscolo. */
export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

/**
 * Avatar del DS (Figma: Avatar): cerchio con le iniziali nei colori tenui, oppure foto o icona segnaposto;
 * pallino di stato opzionale in basso a destra. Per gli screen reader è un'immagine con il nome (e lo stato).
 */
export function Avatar({
  initials,
  status,
  type = 'initials',
  color = 'blue',
  size = 'sm',
  name,
  src,
  className,
  ...rest
}: AvatarProps) {
  const text = initials ?? (name ? initialsOf(name) : '');
  const label = name ? [name, status && AVATAR_STATUS_LABEL[status]].filter(Boolean).join(', ') : undefined;
  const classes = [
    'kp-avatar',
    `kp-avatar-${size}`,
    type === 'image' ? 'kp-avatar-image' : `kp-avatar-${color}`,
    className,
  ];

  return (
    <span
      className={classes.filter(Boolean).join(' ')}
      // Con il nome è un'immagine per gli screen reader; senza nome è decorativo
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
    >
      {type === 'image' ? (
        src ? (
          <img className="kp-avatar__img" src={src} alt="" />
        ) : (
          <User className="kp-avatar__icon" size={ICON_SIZE[size]} fill="currentColor" aria-hidden="true" />
        )
      ) : (
        <span className="kp-avatar__initials" aria-hidden="true">{text}</span>
      )}
      {status && <span className={`kp-avatar__status kp-avatar__status-${status}`} aria-hidden="true" />}
    </span>
  );
}
