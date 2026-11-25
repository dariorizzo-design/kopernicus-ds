import { useState, type AriaRole, type ComponentPropsWithRef, type MouseEvent, type MouseEventHandler, type ReactNode } from 'react';
import { X, type LucideIcon } from 'lucide-react';
import './Alert.scss';

export type AlertColor = 'info' | 'success' | 'danger' | 'warning';

export interface AlertLink {
  /** Testo del link (Figma: Link text). */
  label: string;
  href?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'color' | 'children'> {
  /** Messaggio (Figma: Message text). */
  children?: ReactNode;
  /** Link dopo il messaggio (Figma: Show Link + Link text). */
  link?: AlertLink;
  /**
   * Bottone di chiusura (Figma: Show Close button). Con `onClose` la chiusura la gestisce la pagina;
   * con `dismissible` senza `onClose` l'alert si nasconde da solo.
   */
  dismissible?: boolean;
  /** Icona Lucide a sinistra (Figma: Show Icon + Icon), del colore del testo. */
  icon?: LucideIcon;
  /** Colore (Figma: Color). `info` è grigio (come secondary). */
  color?: AlertColor;
  /** Chiamata dal bottone di chiusura (lo mostra anche senza `dismissible`). */
  onClose?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Nome del bottone di chiusura per gli screen reader (predefinito "Chiudi avviso"). */
  closeLabel?: string;
  /**
   * Ruolo per gli screen reader. Predefinito: `alert` (annunciato subito) per danger e warning,
   * `status` (annunciato senza interrompere) per info e success.
   */
  role?: AriaRole;
}

/**
 * Alert del DS (Figma: Alert): `.alert` di Bootstrap 5.3 nello stile tenue (sfondo *-bg-subtle, bordo
 * *-border-subtle, testo *-text-emphasis), con messaggio, link, icona e bottone di chiusura opzionali.
 */
export function Alert({
  children,
  link,
  dismissible = false,
  icon: Icon,
  color = 'info',
  onClose,
  closeLabel = 'Chiudi avviso',
  role,
  className,
  ...rest
}: AlertProps) {
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  const showClose = dismissible || onClose !== undefined;

  const close = (e: MouseEvent<HTMLButtonElement>) => {
    if (onClose) onClose(e);
    else setClosed(true);
  };

  return (
    <div
      role={role ?? (color === 'danger' || color === 'warning' ? 'alert' : 'status')}
      className={['alert', 'kp-alert', `kp-alert-${color}`, className].filter(Boolean).join(' ')}
      {...rest}
    >
      {Icon && (
        <span className="kp-alert__icon">
          <Icon size={16} aria-hidden="true" />
        </span>
      )}
      <div className="kp-alert__content">
        {children}
        {link && (
          <>
            {' '}
            <a className="alert-link kp-alert__link" href={link.href} onClick={link.onClick}>
              {link.label}
            </a>
          </>
        )}
      </div>
      {showClose && (
        <button type="button" className="kp-alert__close" aria-label={closeLabel} onClick={close}>
          <X size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
