import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Toast } from './Toast';
import { ToastContext, type ToastApi, type ToastOptions } from './useToast';

interface Item extends ToastOptions {
  id: string;
}

export interface ToastProviderProps {
  children?: ReactNode;
  /** Quanti toast al massimo insieme (predefinito 3): con uno nuovo, il più vecchio si chiude. */
  max?: number;
  /** Nome dell'area dei toast per gli screen reader (predefinito "Notifiche"). */
  label?: string;
}

/** Testo annunciato: quello indicato, oppure titolo e messaggio se sono testo. */
function announcementOf({ announcement, title, message }: ToastOptions) {
  if (announcement) return announcement;
  return [title, message].filter(part => typeof part === 'string' || typeof part === 'number').join('. ');
}

/** Un toast della pila: si chiude da solo dopo `duration`, con il tempo fermo mentre il mouse o il focus ci sono sopra. */
function ToastItem({ item, onDismiss }: { item: Item; onDismiss: (id: string) => void }) {
  const { id, color = 'info', title, message, time, showIcon, duration = color === 'info' || color === 'success' ? 5000 : null } = item;
  const remaining = useRef(duration ?? 0);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hovered = useRef(false);
  const focused = useRef(false);

  const start = useCallback(() => {
    if (duration === null || timer.current !== undefined) return;
    startedAt.current = Date.now();
    timer.current = setTimeout(() => onDismiss(id), remaining.current);
  }, [duration, id, onDismiss]);

  const pause = useCallback(() => {
    if (timer.current === undefined) return;
    clearTimeout(timer.current);
    timer.current = undefined;
    remaining.current -= Date.now() - startedAt.current;
  }, []);

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
  }, [start]);

  const update = () => (hovered.current || focused.current ? pause() : start());

  return (
    <Toast
      color={color}
      title={title}
      message={message}
      time={time}
      showIcon={showIcon}
      announce={false}
      onClose={() => onDismiss(id)}
      onMouseEnter={() => { hovered.current = true; update(); }}
      onMouseLeave={() => { hovered.current = false; update(); }}
      onFocus={() => { focused.current = true; update(); }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          focused.current = false;
          update();
        }
      }}
    />
  );
}

let counter = 0;

/**
 * Mostra i toast chiesti con `useToast()`, in pila in alto a destra (su mobile in alto, larghi quanto lo schermo).
 * Il più recente sta in cima; info e success si chiudono da soli dopo 5 s, warning e danger restano finché non si chiudono.
 * Gli screen reader li leggono senza spostare il focus: info e success senza interrompere, warning e danger subito.
 * Se quando compare un toast c'è una Modal aperta, la pila va dentro la Modal (così la X resta cliccabile).
 * Va messo una volta, attorno all'app.
 */
export function ToastProvider({ children, max = 3, label = 'Notifiche' }: ToastProviderProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [announcements, setAnnouncements] = useState<{ polite?: { id: string; text: string }; assertive?: { id: string; text: string } }>({});
  const region = useRef<HTMLDivElement>(null);
  // Dove stanno i toast: nella pagina, o dentro la Modal aperta quando compaiono (fuori sarebbero inattivi:
  // la X non si potrebbe cliccare e gli screen reader non li leggerebbero).
  const [container, setContainer] = useState<HTMLElement | null>(null);

  const dismiss = useCallback((id: string) => setItems(list => list.filter(item => item.id !== id)), []);

  const api = useMemo<ToastApi>(() => {
    const show = (options: ToastOptions) => {
      const id = `kp-toast-${++counter}`;
      const modal = [...document.querySelectorAll('dialog')].reverse().find(dialog => dialog.matches(':modal'));
      setContainer(modal ?? null);
      setItems(list => [{ ...options, id }, ...list].slice(0, max));
      const text = announcementOf(options);
      if (text) {
        const urgent = options.color === 'warning' || options.color === 'danger';
        setAnnouncements(a => ({ ...a, [urgent ? 'assertive' : 'polite']: { id, text } }));
      }
      return id;
    };
    return Object.assign(show, { dismiss });
  }, [dismiss, max]);

  // La pila è un popover "manual": sta nel livello più alto, anche sopra una Modal aperta.
  // Si apre con il primo toast e si chiude quando non ce ne sono più (senza riaprirla: i toast già visibili non si animano di nuovo).
  const hasItems = items.length > 0;
  useLayoutEffect(() => {
    const el = region.current;
    // Se la Modal che ospitava la pila è già stata tolta dalla pagina, showPopover() lancerebbe InvalidStateError:
    // si aspetta che `container` torni null (effetto qui sotto) e la pila rientri nella pagina.
    if (!el || !el.isConnected || typeof el.showPopover !== 'function') return;
    const open = el.matches(':popover-open');
    if (hasItems && !open) el.showPopover();
    if (!hasItems && open) el.hidePopover();
  }, [hasItems, container]);

  // Chiusa la Modal (o tolta dalla pagina), i toast tornano nella pagina
  useEffect(() => {
    if (!container) return;
    const back = () => setContainer(null);
    // La Modal può essere già stata tolta prima che l'osservatore parta (chiusa e toast() nello stesso istante)
    if (!container.isConnected) { back(); return; }
    container.addEventListener('close', back);
    const observer = new MutationObserver(() => { if (!container.isConnected) back(); });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      container.removeEventListener('close', back);
      observer.disconnect();
    };
  }, [container]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <>
          <div ref={region} popover="manual" role="region" aria-label={label} className="kp-toaster">
            {items.map(item => <ToastItem key={item.id} item={item} onDismiss={dismiss} />)}
          </div>
          {/* Annunci per gli screen reader: aree "live" sempre presenti, il testo cambia a ogni toast */}
          <div className="visually-hidden" role="status" aria-live="polite">
            {announcements.polite && <span key={announcements.polite.id}>{announcements.polite.text}</span>}
          </div>
          <div className="visually-hidden" role="alert" aria-live="assertive">
            {announcements.assertive && <span key={announcements.assertive.id}>{announcements.assertive.text}</span>}
          </div>
        </>,
        container ?? document.body,
      )}
    </ToastContext.Provider>
  );
}
