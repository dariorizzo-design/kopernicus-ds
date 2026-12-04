import { useEffect, useId, useRef, type ComponentPropsWithRef, type KeyboardEvent, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react';
import { X } from 'lucide-react';
import { Button } from '../Button/Button';
import { IconButton } from '../Button/IconButton';
import './Modal.scss';

/** Elementi raggiungibili con Tab. */
const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export type ModalType = 'default' | 'delete';
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface ModalProps extends Omit<ComponentPropsWithRef<'dialog'>, 'title' | 'children' | 'open' | 'onClose'> {
  /** Tipo (Figma: Type): `delete` ha il bottone di conferma rosso e si annuncia come richiesta di conferma. */
  type?: ModalType;
  /** Larghezza (Figma: Size): sm 320, md 500, lg 800, xl 1140 px. */
  size?: ModalSize;
  /** Mostra l'intestazione con titolo e X (Figma: Show Header). */
  showHeader?: boolean;
  /** Titolo nell'intestazione (Figma: Title). */
  title?: ReactNode;
  /** Mostra la X di chiusura nell'intestazione (Figma: Show Close button). */
  showCloseButton?: boolean;
  /** Mostra il corpo (Figma: Show Body). */
  showBody?: boolean;
  /** Contenuto del corpo (Figma: Body text). */
  children?: ReactNode;
  /** Mostra il piede con i bottoni (Figma: Show Footer). */
  showFooter?: boolean;
  /** Aperto o chiuso. Il Modal è controllato: lo apre e lo chiude la pagina. */
  open: boolean;
  /** Chiamata quando il Modal chiede di chiudersi: X, Annulla, Esc o click sullo sfondo. */
  onClose: () => void;
  /** Chiamata dal bottone di conferma. */
  onConfirm?: () => void;
  /** Testo del bottone di conferma (predefinito "Salva", con `type="delete"` "Elimina"). */
  confirmLabel?: string;
  /** Testo del bottone di annullamento (predefinito "Annulla"). */
  cancelLabel?: string;
  /** Piede personalizzato al posto di Annulla + conferma (al massimo 3 bottoni, allineati a destra). */
  footer?: ReactNode;
  /** Nome della X per gli screen reader (predefinito "Chiudi"). */
  closeLabel?: string;
  /** Chiude il Modal con un click sullo sfondo (predefinito true, come in Bootstrap). */
  closeOnBackdrop?: boolean;
  /** Mostra il pannello dentro la pagina, senza sfondo e senza bloccare la pagina (anteprime e documentazione). */
  inline?: boolean;
}

/**
 * Modal del DS (Figma: Modal): finestra di dialogo sopra la pagina, con intestazione, corpo e piede opzionali.
 * Usa il `<dialog>` del browser: il focus resta nel Modal, la pagina sotto non si può usare, Esc lo chiude
 * e alla chiusura il focus torna dove era prima. Con `type="delete"` il focus parte da Annulla.
 */
export function Modal({
  type = 'default',
  size = 'md',
  showHeader = true,
  title,
  showCloseButton = true,
  showBody = true,
  children,
  showFooter = true,
  open,
  onClose,
  onConfirm,
  confirmLabel = type === 'delete' ? 'Elimina' : 'Salva',
  cancelLabel = 'Annulla',
  footer,
  closeLabel = 'Chiudi',
  closeOnBackdrop = true,
  inline = false,
  className,
  ref,
  onCancel,
  onClick,
  onKeyDown,
  ...rest
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const autoId = useId();
  const titleId = `kp-modal-${autoId}-title`;
  const bodyId = `kp-modal-${autoId}-body`;
  const isDelete = type === 'delete';

  // Apre e chiude il <dialog> seguendo `open` (con `inline` si apre dentro la pagina, senza sfondo)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialog.open) dialog.close();
    if (!open) return;
    if (inline) {
      dialog.show();
      return;
    }
    dialog.showModal();
    // Il focus parte dal Modal stesso (gli screen reader leggono il titolo; Tab porta alla X), come in Bootstrap.
    // Nella conferma di eliminazione parte invece dalla scelta sicura (Annulla).
    (dialog.querySelector<HTMLElement>('[data-kp-autofocus]') ?? dialog).focus();
  }, [open, inline]);

  // Se il Modal sparisce mentre è aperto, chiude il <dialog> (così il focus torna dov'era)
  useEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  const setRef = (node: HTMLDialogElement | null) => {
    dialogRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  // Esc: il browser chiuderebbe da solo il <dialog>; la chiusura invece la decide la pagina con onClose
  const handleCancel = (e: SyntheticEvent<HTMLDialogElement>) => {
    onCancel?.(e);
    e.preventDefault();
    onClose();
  };

  // Tab gira dentro il Modal: dopo l'ultimo elemento torna al primo (e viceversa con Maiusc), come in Bootstrap.
  // Il <dialog> del browser lascerebbe uscire il focus verso la barra degli indirizzi.
  const handleKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    onKeyDown?.(e);
    if (e.key !== 'Tab' || inline || e.defaultPrevented) return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>(TABBABLE)].filter(el => el.getClientRects().length > 0);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === e.currentTarget)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // Click sullo sfondo: il target è il <dialog> stesso, fuori dal pannello
  const handleClick = (e: MouseEvent<HTMLDialogElement>) => {
    onClick?.(e);
    if (!closeOnBackdrop || e.target !== e.currentTarget) return;
    const r = e.currentTarget.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) onClose();
  };

  const hasTitle = showHeader && title !== undefined && title !== null && title !== '';

  return (
    <dialog
      ref={setRef}
      tabIndex={-1}
      role={isDelete ? 'alertdialog' : undefined}
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-describedby={isDelete && showBody ? bodyId : undefined}
      className={['kp-modal', `kp-modal-${size}`, inline && 'kp-modal-inline', className].filter(Boolean).join(' ')}
      onCancel={handleCancel}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {showHeader && (
        <div className="kp-modal__header">
          <h2 id={titleId} className="kp-modal__title">{title}</h2>
          {showCloseButton && (
            <IconButton icon={X} label={closeLabel} variant="text" color="secondary" size="sm" tooltip={false} className="kp-modal__close" onClick={onClose} />
          )}
        </div>
      )}
      {showBody && (
        <div id={bodyId} className="kp-modal__body">
          {children}
        </div>
      )}
      {showFooter && (
        <div className="kp-modal__footer">
          {footer ?? (
            <>
              <Button color="secondary" variant="subtle" onClick={onClose} data-kp-autofocus={isDelete || undefined}>
                {cancelLabel}
              </Button>
              <Button color={isDelete ? 'danger' : 'primary'} onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </>
          )}
        </div>
      )}
    </dialog>
  );
}
