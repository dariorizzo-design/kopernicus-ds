import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from 'lucide-react';
import './Toast.scss';

export type ToastColor = 'info' | 'success' | 'warning' | 'danger';

/** Icona di ogni colore, come in Figma (info-circle, check-circle, exclamation-triangle, exclamation-circle). */
const ICONS: Record<ToastColor, LucideIcon> = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert };

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface ToastProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'color' | 'children'> {
  /** Titolo nell'intestazione (Figma: Title). Senza titolo l'intestazione non si mostra (Show Header spento). */
  title?: ReactNode;
  /** Quando è successo, es. "adesso", "2 min fa" (Figma: Time / Show Time). */
  time?: ReactNode;
  /** Messaggio (Figma: Message). */
  message?: ReactNode;
  /** Icona del colore prima del titolo (Figma: Show Icon). */
  showIcon?: boolean;
  /** Colore (Figma: Color). `info` è grigio, come nell'Alert. */
  color?: ToastColor;
  /** Chiamata dal bottone X (Figma: Show Close): senza `onClose` la X non si mostra. */
  onClose?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Nome della X per gli screen reader (predefinito "Chiudi notifica"). */
  closeLabel?: string;
  /**
   * Annuncio agli screen reader quando compare: `alert` (subito) per warning e danger, `status` (senza interrompere)
   * per info e success. `false` quando lo annuncia già chi lo mostra (es. il ToastProvider).
   */
  announce?: boolean;
}

/**
 * Notifica breve (Figma: Toast): `.toast` di Bootstrap 5.3 nello stile tenue dell'Alert (sfondo *-bg-subtle,
 * bordo *-border-subtle, testo *-text-emphasis) con l'ombra grande. Intestazione con icona, titolo, ora e X; sotto il messaggio.
 * Per mostrarle sopra la pagina, in pila e con la chiusura automatica, si usa `useToast()` dentro un `ToastProvider`.
 */
export function Toast({
  title,
  time,
  message,
  showIcon = true,
  color = 'info',
  onClose,
  closeLabel = 'Chiudi notifica',
  announce = true,
  className,
  ...rest
}: ToastProps) {
  const Icon = ICONS[color];
  const close = onClose && (
    <button type="button" className="kp-toast__close" aria-label={closeLabel} onClick={onClose}>
      <X size={16} aria-hidden="true" />
    </button>
  );
  const hasHeader = title !== undefined && title !== null && title !== '';

  return (
    <div
      role={announce ? (color === 'danger' || color === 'warning' ? 'alert' : 'status') : undefined}
      aria-atomic={announce ? true : undefined}
      className={['toast', 'show', 'kp-toast', `kp-toast-${color}`, className].filter(Boolean).join(' ')}
      {...rest}
    >
      {hasHeader && (
        <div className="kp-toast__header">
          {showIcon && (
            <span className="kp-toast__icon">
              <Icon size={16} aria-hidden="true" />
            </span>
          )}
          <strong className="kp-toast__title">{title}</strong>
          {time && <small className="kp-toast__time">{time}</small>}
          {close}
        </div>
      )}
      {(message || (!hasHeader && close)) && (
        <div className="kp-toast__body">
          <div className="kp-toast__message">{message}</div>
          {!hasHeader && close}
        </div>
      )}
    </div>
  );
}
