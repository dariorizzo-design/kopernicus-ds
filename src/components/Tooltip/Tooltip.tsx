import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type ReactElement,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import { arrow, autoUpdate, flip, offset, shift, useFloating, type Placement } from '@floating-ui/react-dom';
import './Tooltip.scss';

export type TooltipPlacement = 'top' | 'right' | 'bottom' | 'left';

/** Props dell'elemento che apre il tooltip: il Tooltip le unisce alle sue. */
interface TriggerProps {
  ref?: Ref<HTMLElement>;
  onMouseEnter?: (e: MouseEvent<HTMLElement>) => void;
  onMouseLeave?: (e: MouseEvent<HTMLElement>) => void;
  onFocus?: (e: FocusEvent<HTMLElement>) => void;
  onBlur?: (e: FocusEvent<HTMLElement>) => void;
  'aria-describedby'?: string;
}

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface TooltipProps {
  /** Testo del tooltip (Figma: Text). Breve: oltre 200 px va a capo. */
  text: string;
  /** Lato dell'elemento su cui compare (Figma: Placement). Se non c'è spazio passa al lato opposto. */
  placement?: TooltipPlacement;
  /** Elemento che apre il tooltip (un solo elemento, che riceve focus e ref: es. un Button). */
  children: ReactElement<TriggerProps>;
  /** Tooltip sempre aperto (true) o sempre chiuso (false). Se manca lo apre il mouse o il focus da tastiera. */
  open?: boolean;
  /**
   * Il testo diventa la descrizione dell'elemento per gli screen reader (`aria-describedby`, predefinito).
   * `false` quando il testo è già il nome dell'elemento (es. Icon Button): così non viene letto due volte.
   */
  describe?: boolean;
  id?: string;
  className?: string;
}

// La punta della freccia (4 px) sta a 4 px dall'elemento, come in Figma: il corpo è a 8 px.
const ARROW_SIZE = 4;
const GAP = 4;
// Tempo per passare con il mouse dall'elemento al tooltip senza che si chiuda
const CLOSE_DELAY = 100;

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}

/**
 * Tooltip del DS (Figma: Tooltip): testo breve che descrive l'elemento. Si apre con il mouse sopra l'elemento
 * e con il focus da tastiera; resta aperto se il mouse passa sul tooltip; si chiude con Esc (WCAG 1.4.13).
 * Il tooltip va in fondo al body (portal) e si posiziona con Floating UI.
 */
export function Tooltip({ text, placement = 'top', children, open: forcedOpen, describe = true, id, className }: TooltipProps) {
  const autoId = useId();
  const tooltipId = id ?? `kp-tooltip-${autoId}`;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Esc chiude il tooltip finché il mouse o il focus non tornano sull'elemento
  const [dismissed, setDismissed] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  // La freccia in uno state (non in un ref): Floating UI la misura quando c'è
  const [arrowEl, setArrowEl] = useState<HTMLSpanElement | null>(null);

  const open = forcedOpen ?? ((hovered || focused) && !dismissed);

  const { refs, floatingStyles, placement: finalPlacement, middlewareData } = useFloating({
    open,
    placement: placement as Placement,
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(ARROW_SIZE + GAP),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      arrow({ element: arrowEl, padding: 6 }),
    ],
  });

  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const startHover = () => {
    cancelClose();
    setDismissed(false);
    setHovered(true);
  };
  const endHover = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setHovered(false), CLOSE_DELAY);
  };
  useEffect(() => cancelClose, []);

  // Esc chiude il tooltip aperto (anche se il focus è altrove e il mouse è sopra)
  useEffect(() => {
    if (!open || forcedOpen !== undefined) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDismissed(true);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, forcedOpen]);

  const childProps = children.props;
  const childRef = childProps.ref;
  const mergedRef = useCallback(
    (el: HTMLElement | null) => {
      refs.setReference(el);
      setRef(childRef, el);
    },
    [refs, childRef],
  );

  const trigger = cloneElement(children, {
    ref: mergedRef,
    onMouseEnter: e => {
      childProps.onMouseEnter?.(e);
      startHover();
    },
    onMouseLeave: e => {
      childProps.onMouseLeave?.(e);
      endHover();
    },
    onFocus: e => {
      childProps.onFocus?.(e);
      // Solo il focus da tastiera: dopo un click il tooltip si chiude quando il mouse esce
      if (e.currentTarget.matches(':focus-visible')) {
        setDismissed(false);
        setFocused(true);
      }
    },
    onBlur: e => {
      childProps.onBlur?.(e);
      setFocused(false);
    },
    'aria-describedby': describe
      ? [childProps['aria-describedby'], tooltipId].filter(Boolean).join(' ')
      : childProps['aria-describedby'],
  });

  const side = finalPlacement.split('-')[0] as TooltipPlacement;
  const arrowX = middlewareData.arrow?.x;
  const arrowY = middlewareData.arrow?.y;

  return (
    <>
      {trigger}
      {open &&
        createPortal(
          <div
            ref={refs.setFloating}
            id={tooltipId}
            role="tooltip"
            // Con describe = false il testo è già il nome dell'elemento: gli screen reader non lo leggono di nuovo
            aria-hidden={describe ? undefined : true}
            className={['kp-tooltip', `kp-tooltip-${side}`, className].filter(Boolean).join(' ')}
            style={floatingStyles}
            onMouseEnter={startHover}
            onMouseLeave={endHover}
          >
            <span
              ref={setArrowEl}
              className="kp-tooltip__arrow"
              style={{ left: arrowX != null ? `${arrowX}px` : undefined, top: arrowY != null ? `${arrowY}px` : undefined }}
            />
            <div className="kp-tooltip__body">{text}</div>
          </div>,
          document.body,
        )}
    </>
  );
}
