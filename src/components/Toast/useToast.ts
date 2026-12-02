import { createContext, useContext, type ReactNode } from 'react';
import type { ToastColor } from './Toast';

/** Cosa mostrare con `toast(...)`. */
export interface ToastOptions {
  /** Colore (predefinito `info`). */
  color?: ToastColor;
  /** Titolo nell'intestazione. */
  title?: ReactNode;
  /** Messaggio. */
  message?: ReactNode;
  /** Quando è successo, es. "adesso". */
  time?: ReactNode;
  /** Icona del colore prima del titolo (predefinito `true`). */
  showIcon?: boolean;
  /**
   * Millisecondi prima che si chiuda da solo; `null` = resta finché non si chiude con la X.
   * Predefinito: 5000 per info e success, `null` per warning e danger.
   */
  duration?: number | null;
  /** Testo letto dagli screen reader, se titolo e messaggio non sono testo semplice. */
  announcement?: string;
}

export interface ToastApi {
  /** Mostra un toast e restituisce il suo id. */
  (options: ToastOptions): string;
  /** Chiude un toast dato il suo id. */
  dismiss: (id: string) => void;
}

export const ToastContext = createContext<ToastApi | null>(null);

/** Funzione per mostrare i toast: `const toast = useToast(); toast({ color: 'success', title: 'Salvato' })`. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast va usato dentro un <ToastProvider>.');
  return api;
}
