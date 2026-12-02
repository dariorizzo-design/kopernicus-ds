import { useId, useRef, useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from 'react';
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
 * le schede disabilitate si saltano. I contenuti delle schede non attive restano montati (nascosti),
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
        className={['kp-tabs__list', `kp-tabs__list-${layout}`].join(' ')}
        onKeyDown={handleKeyDown}
      >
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
