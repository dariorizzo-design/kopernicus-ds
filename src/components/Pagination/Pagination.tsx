import { useEffect, useRef, useState, type ComponentPropsWithRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Select } from '../Select/Select';
import { IconButton } from '../Button/IconButton';
import './Pagination.scss';

export interface PaginationProps extends Omit<ComponentPropsWithRef<'nav'>, 'children' | 'onChange'> {
  /** Numero totale di righe (Figma: Total, "di 4585"). */
  total: number;
  /** Pagina mostrata, da 1 (controllata). Con `page` e `pageSize` si calcola Range (Figma: "1-25"). */
  page?: number;
  /** Pagina iniziale (non controllata). */
  defaultPage?: number;
  /** Righe per pagina (controllata). */
  pageSize?: number;
  /** Righe per pagina all'inizio (non controllata, predefinito 25). */
  defaultPageSize?: number;
  /** Scelte del menu "per pagina" (Figma: Page size). Predefinite 10, 25, 50, 100. */
  pageSizeOptions?: number[];
  /** Chiamata con la nuova pagina (frecce, o cambio delle righe per pagina). */
  onPageChange?: (page: number) => void;
  /** Chiamata con le nuove righe per pagina. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Lingua per scrivere i numeri (predefinita italiano). */
  locale?: string;
  /** Nome della paginazione per gli screen reader (predefinito "Paginazione"). */
  label?: string;
}

const DEFAULT_OPTIONS = [10, 25, 50, 100];

/**
 * Pagination del DS (Figma: Pagination Compact): menu delle righe per pagina (Select sm), intervallo mostrato
 * ("1-25 di 4585") e frecce pagina precedente / successiva (Icon Button senza tooltip). L'intervallo è annunciato dagli
 * screen reader quando cambia.
 */
export function Pagination({
  total,
  page: pageProp,
  defaultPage = 1,
  pageSize: pageSizeProp,
  defaultPageSize = 25,
  pageSizeOptions = DEFAULT_OPTIONS,
  onPageChange,
  onPageSizeChange,
  locale = 'it-IT',
  label = 'Paginazione',
  className,
  ...rest
}: PaginationProps) {
  const [innerPage, setInnerPage] = useState(defaultPage);
  const [innerSize, setInnerSize] = useState(defaultPageSize);
  const pageSize = pageSizeProp ?? innerSize;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, pageProp ?? innerPage), pageCount);

  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const fmt = new Intl.NumberFormat(locale);

  const goTo = (next: number) => {
    if (pageProp === undefined) setInnerPage(next);
    onPageChange?.(next);
  };

  // Le frecce non hanno il tooltip (decisione del DS): il nome resta per gli screen reader.
  // Arrivati alla prima o all'ultima pagina la freccia usata si disabilita: il focus passa all'altra freccia,
  // così chi usa la tastiera non lo perde
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const usedArrow = useRef<'prev' | 'next' | null>(null);
  useEffect(() => {
    const used = usedArrow.current === 'prev' ? prevRef.current : usedArrow.current === 'next' ? nextRef.current : null;
    const other = usedArrow.current === 'prev' ? nextRef.current : prevRef.current;
    if (used?.disabled && !other?.disabled && (document.activeElement === document.body || document.activeElement === used)) other?.focus();
    usedArrow.current = null;
  }, [page]);

  const changeSize = (value: string) => {
    const nextSize = Number(value);
    // Resta visibile la prima riga che si stava guardando
    const nextPage = total === 0 ? 1 : Math.floor((start - 1) / nextSize) + 1;
    if (pageSizeProp === undefined) setInnerSize(nextSize);
    onPageSizeChange?.(nextSize);
    if (nextPage !== page) goTo(nextPage);
  };

  return (
    <nav aria-label={label} className={['kp-pagination', className].filter(Boolean).join(' ')} {...rest}>
      <Select
        className="kp-pagination__size"
        label="Righe per pagina"
        showLabel={false}
        size="sm"
        value={String(pageSize)}
        onChange={changeSize}
        options={pageSizeOptions.map(n => ({ value: String(n), label: `${fmt.format(n)} per pagina` }))}
      />
      {/* Intervallo mostrato: annunciato quando cambia pagina */}
      <div className="kp-pagination__range" aria-live="polite">
        <span className="kp-pagination__current">
          {fmt.format(start)}-{fmt.format(end)}
        </span>
        <span className="kp-pagination__total">di {fmt.format(total)}</span>
      </div>
      <div className="kp-pagination__nav">
        <IconButton
          icon={ChevronLeft}
          label="Pagina precedente"
          tooltip={false}
          color="secondary"
          variant="outline"
          size="sm"
          ref={prevRef}
          disabled={page <= 1}
          onClick={() => {
            usedArrow.current = 'prev';
            goTo(page - 1);
          }}
        />
        <IconButton
          icon={ChevronRight}
          label="Pagina successiva"
          tooltip={false}
          color="secondary"
          variant="outline"
          size="sm"
          ref={nextRef}
          disabled={page >= pageCount}
          onClick={() => {
            usedArrow.current = 'next';
            goTo(page + 1);
          }}
        />
      </div>
    </nav>
  );
}
