import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

interface FloatingBarProps {
  /** Giorno ("AAAA-MM-GG") vicino al quale compare la barra; senza giorno (o se non è visibile) sta in basso al centro. */
  anchor?: string;
  children: ReactNode;
}

const GAP = 8; // spazio tra la tessera e la barra
const SIDE = 16; // distanza minima dai bordi dell'area dei contenuti

/**
 * Posiziona il contenuto (la Selection Bar) vicino a una tessera del calendario: sotto di essa, o sopra se sotto non c'è
 * posto. Resta dentro l'area dei contenuti e segue la tessera quando la pagina scorre o la finestra cambia.
 */
export function FloatingBar({ anchor, children }: FloatingBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  const place = useCallback(() => {
    const bar = ref.current;
    const area = document.querySelector('.app__main')?.getBoundingClientRect();
    if (!bar || !area) return;
    const { width, height } = bar.getBoundingClientRect();
    // Sotto i 768 px in basso c'è la Tab Bar (56 px)
    const bottom = window.innerHeight - (window.matchMedia('(max-width: 767.98px)').matches ? 56 + GAP : GAP);
    const tile = anchor ? document.querySelector(`[data-date="${anchor}"]`) : null;
    if (!tile) {
      setPos({ left: area.left + (area.width - width) / 2, top: bottom - 16 - height });
      return;
    }
    const r = tile.getBoundingClientRect();
    const left = Math.min(Math.max(r.left + (r.width - width) / 2, area.left + SIDE), Math.max(area.right - SIDE - width, area.left + SIDE));
    let top = r.bottom + GAP;
    if (top + height > bottom) top = r.top - height - GAP;
    setPos({ left, top: Math.max(GAP, top) });
  }, [anchor]);

  useLayoutEffect(() => {
    place();
    const bar = ref.current;
    const observer = new ResizeObserver(place); // cambia la larghezza quando cambia il conteggio
    if (bar) observer.observe(bar);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [place]);

  return (
    <div ref={ref} className="floating-bar" style={pos ? { left: pos.left, top: pos.top } : { visibility: 'hidden' }}>
      {children}
    </div>
  );
}
