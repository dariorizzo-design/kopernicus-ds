import { useEffect, useRef, type HTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '../Button/Button';
import './SelectionBar.scss';

/** Aspetto della barra: `default` (chiara, come le altre superfici) o `inverted` (scura con testo chiaro, in Dark mode il contrario). */
export type SelectionBarAppearance = 'default' | 'inverted';

export interface SelectionBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Aspetto: `inverted` la fa risaltare sopra contenuti chiari, per esempio sulle tessere di un calendario. Predefinito: `default`. */
  appearance?: SelectionBarAppearance;
  /** Quanti elementi sono selezionati (Figma: Count). Con 0 la barra non compare. */
  count: number;
  /** Testo al posto di "N elementi selezionati". */
  label?: string;
  /** Testo dell'azione principale (Figma: Action, il Button): predefinito "Applica". */
  actionLabel?: string;
  /** Icona Lucide a sinistra del testo dell'azione. */
  actionIcon?: LucideIcon;
  /** Testo del bottone che annulla la selezione (Figma: Cancel, Button text secondary): predefinito "Annulla selezione". */
  cancelLabel?: string;
  /** Click sull'azione principale. */
  onAction?: () => void;
  /** Annulla la selezione: click sul bottone oppure tasto Esc. */
  onCancel?: () => void;
}

/**
 * Barra delle azioni di gruppo (Figma: Selection Bar), da mostrare quando uno o più elementi sono selezionati
 * (giorni del calendario, righe di una tabella, voci di un elenco). A sinistra il conteggio, poi il bottone secondario che annulla
 * la selezione e l'azione principale. Anche il tasto Esc annulla la selezione. Il posizionamento (per esempio fissa in
 * basso) lo decide chi la usa.
 */
export function SelectionBar({ appearance = 'default', count, label, actionLabel = 'Applica', actionIcon, cancelLabel = 'Annulla selezione', onAction, onCancel, className, ...rest }: SelectionBarProps) {
  // Esc annulla la selezione, salvo che un altro elemento (menu aperto, finestra) l'abbia già gestito
  const cancel = useRef(onCancel);
  useEffect(() => {
    cancel.current = onCancel;
  });
  const visible = count > 0;
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) cancel.current?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [visible]);

  if (!visible) return null;
  return (
    <div role="region" aria-label="Azioni sulla selezione" {...rest} className={['kp-selection-bar', appearance === 'inverted' && 'kp-selection-bar-inverted', className].filter(Boolean).join(' ')}>
      <span role="status" className="kp-selection-bar__count">{label ?? (count === 1 ? '1 elemento selezionato' : `${count} elementi selezionati`)}</span>
      <Button variant="text" color="secondary" size="sm" className="kp-selection-bar__cancel" onClick={onCancel}>{cancelLabel}</Button>
      <Button size="sm" iconLeft={actionIcon} onClick={onAction}>{actionLabel}</Button>
    </div>
  );
}
