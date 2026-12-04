import { useCallback, useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import './Tabs.scss';

/** Larghezza della barra (Figma: Layout): schede a sinistra, o divise su tutta la larghezza. */
export type TabsLayout = 'start' | 'fill';

/** Una scheda (Figma: Tab). */
export interface TabsItem {
  /** Identificativo della scheda (per `value`, `defaultValue` e `onChange`). */
  value: string;
  /** Testo della scheda (Figma: Label text). */
  label: string;
  /** Icona Lucide prima del testo (Figma: Show Icon + Icon). */
  icon?: LucideIcon;
  /** Scheda disabilitata (Figma: State = disabled): non si seleziona e la tastiera la salta. */
  disabled?: boolean;
  /** Contenuto mostrato quando la scheda è attiva. */
  content?: ReactNode;
}

export interface TabsProps extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue' | 'children'> {
  /** Schede (Figma: Show Tab 1–5 e le proprietà di ogni Tab). */
  items: TabsItem[];
  /** Larghezza della barra (Figma: Layout). */
  layout?: TabsLayout;
  /** Nome della barra per gli screen reader, es. "Dati dipendente". */
  label?: string;
  /** Scheda attiva, quando è la pagina a gestirla (insieme a `onChange`). */
  value?: string;
  /** Scheda attiva all'inizio (predefinita: la prima non disabilitata). */
  defaultValue?: string;
  /** Chiamata quando si apre un'altra scheda, con il suo `value`. */
  onChange?: (value: string) => void;
}

/**
 * Schede (Figma: Tabs, Style = pills): barra di schede a pillola e il contenuto della scheda attiva.
 * Modello WAI-ARIA "Tabs": Tab entra sulla scheda attiva, le frecce ← → (e Home / End) passano alle altre e le aprono,
 * le schede disabilitate si saltano. La pillola della scheda attiva scorre da una scheda all'altra (senza animazione
 * con "riduci movimento" e alla prima comparsa). I contenuti delle schede non attive restano montati (nascosti),
 * così un form compilato non si perde cambiando scheda.
 */
export function Tabs({ items, layout = 'start', label, value, defaultValue, onChange, id, className, ...rest }: TabsProps) {
  const autoId = useId();
  const baseId = id ?? `kp-tabs-${autoId}`;
  const firstEnabled = items.find(item => !item.disabled)?.value;
  const [innerValue, setInnerValue] = useState(defaultValue ?? firstEnabled);
  const active = value ?? innerValue;
  // La scheda raggiungibile con Tab: quella attiva, o la prima non disabilitata se nessuna è attiva
  const tabStop = items.some(item => item.value === active && !item.disabled) ? active : firstEnabled;
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());

  // Pillola che scorre: posizione e larghezza della scheda attiva dentro la barra (che è il suo riferimento, anche quando scorre)
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number; top: number; height: number } | null>(null);
  const [animated, setAnimated] = useState(false);
  const measure = useCallback(() => {
    const tab = active !== undefined ? tabRefs.current.get(active) : undefined;
    const list = listRef.current;
    let next: { left: number; width: number; top: number; height: number } | null = null;
    if (tab && list && !tab.disabled) {
      // Misure con decimali (le schede hanno larghezze frazionarie): rispetto alla barra, scorrimento compreso
      const t = tab.getBoundingClientRect();
      const l = list.getBoundingClientRect();
      next = { left: t.left - l.left + list.scrollLeft, width: t.width, top: t.top - l.top + list.scrollTop, height: t.height };
    }
    setPill(prev => (prev && next && prev.left === next.left && prev.width === next.width && prev.top === next.top && prev.height === next.height ? prev : next));
  }, [active]);
  useLayoutEffect(measure, [measure, items]);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    tabRefs.current.forEach(tab => observer.observe(tab));
    return () => observer.disconnect();
  }, [measure, items]);
  // L'animazione si accende dopo la prima misura: alla comparsa la pillola sta già al suo posto
  useLayoutEffect(() => {
    if (pill && !animated) {
      const frame = requestAnimationFrame(() => setAnimated(true));
      return () => cancelAnimationFrame(frame);
    }
  }, [pill, animated]);

  const tabId = (v: string) => `${baseId}-tab-${v}`;
  const panelId = (v: string) => `${baseId}-panel-${v}`;

  const select = (next: string) => {
    if (next === active) return;
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const enabled = items.filter(item => !item.disabled);
    const current = enabled.findIndex(item => item.value === (event.target as HTMLElement).dataset.value);
    if (current < 0) return;
    const last = enabled.length - 1;
    const target =
      event.key === 'ArrowRight' ? (current === last ? 0 : current + 1)
      : event.key === 'ArrowLeft' ? (current === 0 ? last : current - 1)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : undefined;
    if (target === undefined) return;
    event.preventDefault();
    const next = enabled[target].value;
    const button = tabRefs.current.get(next);
    button?.focus();
    button?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    select(next);
  };

  return (
    <div {...rest} id={baseId} className={['kp-tabs', className].filter(Boolean).join(' ')}>
      <div
        role="tablist"
        aria-label={label}
        aria-orientation="horizontal"
        ref={listRef}
        className={['kp-tabs__list', `kp-tabs__list-${layout}`, pill && 'has-pill', pill && animated && 'is-animated'].filter(Boolean).join(' ')}
        onKeyDown={handleKeyDown}
      >
        {pill && (
          <span
            aria-hidden="true"
            className="kp-tabs__pill"
            style={{ width: pill.width, height: pill.height, transform: `translate(${pill.left}px, ${pill.top}px)` }}
          />
        )}
        {items.map(({ value: v, label: text, icon: Icon, disabled, content }) => {
          const selected = v === active;
          return (
            <button
              key={v}
              ref={node => {
                if (node) tabRefs.current.set(v, node);
                else tabRefs.current.delete(v);
              }}
              type="button"
              role="tab"
              id={tabId(v)}
              data-value={v}
              aria-selected={selected}
              aria-controls={content !== undefined ? panelId(v) : undefined}
              tabIndex={v === tabStop ? 0 : -1}
              disabled={disabled}
              className={['kp-tabs__tab', selected && 'kp-tabs__tab-active'].filter(Boolean).join(' ')}
              onClick={() => select(v)}
            >
              {Icon && <Icon size={16} aria-hidden="true" />}
              <span>{text}</span>
            </button>
          );
        })}
      </div>
      {items.map(({ value: v, content }) =>
        content === undefined ? null : (
          <div key={v} role="tabpanel" id={panelId(v)} aria-labelledby={tabId(v)} tabIndex={0} hidden={v !== active} className="kp-tabs__panel">
            {content}
          </div>
        ),
      )}
    </div>
  );
}
