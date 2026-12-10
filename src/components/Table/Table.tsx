import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronsUpDown, ChevronUp, type LucideIcon } from 'lucide-react';
import { Checkbox } from '../Checkbox/Checkbox';
import { Badge, type BadgeColor } from '../Badge/Badge';
import { IconButton } from '../Button/IconButton';
import { Pagination } from '../Pagination/Pagination';
import { formatDMY } from '../DateCalendar/dates';
import './Table.scss';

/** Tipo di colonna (Figma: Table Column → Type). La colonna checkbox si accende con `selectable`. */
export type TableColumnType = 'text' | 'amount' | 'date' | 'status' | 'actions';
export type SortDirection = 'ascending' | 'descending';
export interface TableSort {
  key: string;
  direction: SortDirection;
}

/** Azione di riga (Icon Button testo primary sm, con tooltip). Al massimo 3 per riga, come in Figma. */
export interface TableAction<T> {
  icon: LucideIcon;
  /** Nome del bottone (screen reader e tooltip): un testo o una funzione della riga (es. "Apri Mario Rossi"). */
  label: string | ((row: T) => string);
  onClick: (row: T) => void;
}

export interface TableColumn<T> {
  /** Chiave della colonna: per i tipi semplici è anche il campo della riga da mostrare. */
  key: string;
  /** Titolo della colonna (Figma: Table Cell header → Text). */
  header: string;
  /** Tipo (Figma: Table Column → Type). Predefinito `text`. */
  type?: TableColumnType;
  /** Valore della cella (per mostrarlo e per ordinare). Predefinito: `row[key]`. */
  value?: (row: T) => unknown;
  /** Contenuto personalizzato della cella (al posto di quello del tipo). */
  render?: (row: T) => ReactNode;
  /** Colonna ordinabile (Figma: Show Sort). */
  sortable?: boolean;
  /** Allineamento (Figma: Align). Predefinito: a destra per `amount`, al centro le azioni, altrimenti a sinistra. */
  align?: 'left' | 'right';
  /** Colore del Badge per le colonne `status`. Predefinito `primary`. */
  badgeColor?: (row: T) => BadgeColor;
  /** Azioni per le colonne `actions` (fino a 3). */
  actions?: TableAction<T>[];
  /**
   * Titolo visibile. Predefinito: sì, tranne per le colonne `actions`, dove le icone bastano.
   * Il titolo nascosto resta per gli screen reader (ogni colonna deve avere un nome).
   */
  showHeader?: boolean;
}

export interface TableProps<T> {
  /** Nome della tabella per gli screen reader (titolo nascosto). */
  caption: string;
  /** Colonne, nell'ordine in cui si vedono. */
  columns: TableColumn<T>[];
  /** Righe. Senza `total` sono tutte le righe: la tabella le ordina e le divide in pagine da sé. */
  rows: T[];
  /** Id della riga (per la selezione). Predefinito: `row.id`, altrimenti la posizione. */
  getRowId?: (row: T, index: number) => string;
  /** Nome della riga per gli screen reader (checkbox "Seleziona …"). Predefinito: il valore della prima colonna. */
  rowLabel?: (row: T) => string;
  /** Colonna di checkbox per scegliere le righe (Figma: Table Column Type = checkbox). */
  selectable?: boolean;
  /** Righe scelte (controllato) e righe scelte all'inizio. */
  selected?: string[];
  defaultSelected?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Ordinamento (controllato) e ordinamento iniziale. */
  sort?: TableSort | null;
  defaultSort?: TableSort | null;
  onSortChange?: (sort: TableSort) => void;
  /** Paginazione sotto la tabella, a destra (Figma: Show Pagination). */
  showPagination?: boolean;
  /**
   * Numero totale di righe sul server. Se c'è, `rows` è già la pagina da mostrare (ordinata dal server):
   * la tabella non ordina e non divide, segnala solo ordine e pagina con `onSortChange` e `onPageChange`.
   */
  total?: number;
  page?: number;
  defaultPage?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  /**
   * Click su una riga (per aprirne il dettaglio). La riga diventa cliccabile (cursore a mano, focus con la tastiera,
   * Invio o Spazio per aprirla); i click sui controlli dentro la riga (checkbox, azioni, link) non la aprono.
   */
  onRowClick?: (row: T) => void;
  /** Testo quando non ci sono righe. */
  emptyText?: string;
  /** Lingua per numeri, importi e confronti (predefinita italiano) e simbolo della valuta (predefinito €). */
  locale?: string;
  currency?: string;
  /**
   * Intestazione ferma: quando la pagina scorre in verticale i titoli restano in vista, agganciati in alto.
   * Con l'intestazione ferma la tabella non scorre in orizzontale: le colonne devono stare nello spazio.
   */
  stickyHeader?: boolean;
  /** Distanza dall'alto a cui si ferma l'intestazione (lunghezza CSS, predefinita 0): serve se sopra c'è una barra fissa, per esempio `64px`. */
  stickyTop?: string;
  className?: string;
}

const alignOf = <T,>(c: TableColumn<T>) => c.align ?? (c.type === 'amount' ? 'right' : 'left');
const valueOf = <T,>(c: TableColumn<T>, row: T) => (c.value ? c.value(row) : (row as Record<string, unknown>)[c.key]);
const defaultRowId = <T,>(row: T, index: number) => {
  const id = (row as { id?: unknown }).id;
  return id !== undefined ? String(id) : String(index);
};

/**
 * Table del DS (Figma: Table): tabella con righe alternate, hover, ordinamento, selezione con checkbox,
 * celle per testo, importi, date, stato (Badge) e azioni (Icon Button), e la Pagination Compact sotto a destra.
 */
export function Table<T>({
  caption,
  columns,
  rows,
  getRowId = defaultRowId,
  rowLabel,
  selectable = false,
  selected: selectedProp,
  defaultSelected = [],
  onSelectionChange,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  showPagination = true,
  total,
  page: pageProp,
  defaultPage = 1,
  pageSize: pageSizeProp,
  defaultPageSize = 25,
  onRowClick,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
  emptyText = 'Nessun risultato',
  locale = 'it-IT',
  currency = '€',
  stickyHeader = false,
  stickyTop,
  className,
}: TableProps<T>) {
  const serverMode = total !== undefined;
  const [innerSort, setInnerSort] = useState<TableSort | null>(defaultSort);
  const [innerPage, setInnerPage] = useState(defaultPage);
  const [innerSize, setInnerSize] = useState(defaultPageSize);
  const [innerSelected, setInnerSelected] = useState<string[]>(defaultSelected);
  const sort = sortProp !== undefined ? sortProp : innerSort;
  const page = pageProp ?? innerPage;
  const pageSize = pageSizeProp ?? innerSize;
  const selected = selectedProp ?? innerSelected;

  // useGrouping 'always': in italiano anche le migliaia hanno il punto ("€ 1.250,00"), come in Figma
  const amountFmt = useMemo(
    () => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions),
    [locale],
  );
  const collator = useMemo(() => new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }), [locale]);

  // Righe con il loro id, ordinate e divise in pagine (solo senza `total`)
  const indexed = useMemo(() => rows.map((row, i) => ({ row, id: getRowId(row, i) })), [rows, getRowId]);
  const sorted = useMemo(() => {
    if (serverMode || !sort) return indexed;
    const col = columns.find(c => c.key === sort.key);
    if (!col) return indexed;
    const dir = sort.direction === 'ascending' ? 1 : -1;
    return [...indexed].sort((a, b) => {
      const va = valueOf(col, a.row);
      const vb = valueOf(col, b.row);
      if (va == null || vb == null) return va == null ? (vb == null ? 0 : 1) : -1; // vuoti sempre in fondo
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
      return collator.compare(String(va), String(vb)) * dir;
    });
  }, [indexed, sort, columns, serverMode, collator]);
  const rowCount = serverMode ? total : rows.length;
  const pageCount = Math.max(1, Math.ceil(rowCount / pageSize));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  const visible = serverMode || !showPagination ? sorted : sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const changePage = (next: number) => {
    if (pageProp === undefined) setInnerPage(next);
    onPageChange?.(next);
  };
  const changeSort = (key: string) => {
    const next: TableSort = { key, direction: sort?.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending' };
    if (sortProp === undefined) setInnerSort(next);
    onSortChange?.(next);
    if (currentPage !== 1) changePage(1); // con un nuovo ordine si riparte dalla prima pagina
  };
  const changeSelection = (ids: string[]) => {
    if (selectedProp === undefined) setInnerSelected(ids);
    onSelectionChange?.(ids);
  };

  // Selezione delle righe della pagina mostrata
  const visibleIds = visible.map(r => r.id);
  const chosenVisible = visibleIds.filter(id => selected.includes(id));
  const allChosen = visibleIds.length > 0 && chosenVisible.length === visibleIds.length;
  const someChosen = chosenVisible.length > 0 && !allChosen;
  const toggleAll = () =>
    changeSelection(allChosen ? selected.filter(id => !visibleIds.includes(id)) : [...selected, ...visibleIds.filter(id => !selected.includes(id))]);
  const toggleRow = (id: string) => changeSelection(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);

  const firstColumn = columns.find(c => c.type !== 'actions');
  const nameOf = (row: T) => rowLabel?.(row) ?? (firstColumn ? String(valueOf(firstColumn, row) ?? '') : '');

  const cellContent = (c: TableColumn<T>, row: T): ReactNode => {
    if (c.render) return c.render(row);
    const v = valueOf(c, row);
    switch (c.type) {
      case 'amount':
        return typeof v === 'number' ? `${currency} ${amountFmt.format(v)}` : String(v ?? '');
      case 'date':
        return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? formatDMY(v) : String(v ?? '');
      case 'status':
        return v == null || v === '' ? null : <Badge color={c.badgeColor?.(row) ?? 'primary'}>{String(v)}</Badge>;
      case 'actions':
        return (
          <span className="kp-table__actions">
            {(c.actions ?? []).slice(0, 3).map((a, i) => (
              <IconButton
                key={i}
                icon={a.icon}
                label={typeof a.label === 'function' ? a.label(row) : a.label}
                color="primary"
                variant="text"
                size="sm"
                onClick={() => a.onClick(row)}
              />
            ))}
          </span>
        );
      default:
        return v == null ? '' : String(v);
    }
  };

  // Se la tabella è più larga dello spazio scorre in orizzontale: l'area si raggiunge con Tab per scorrerla
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const check = () => setScrollable(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      className={['kp-table', stickyHeader && 'kp-table-sticky', className].filter(Boolean).join(' ')}
      style={stickyHeader && stickyTop ? ({ '--kp-table-sticky-top': stickyTop } as React.CSSProperties) : undefined}
    >
      <div
        ref={scrollRef}
        className="kp-table__scroll"
        tabIndex={scrollable ? 0 : undefined}
        role={scrollable ? 'region' : undefined}
        aria-label={scrollable ? caption : undefined}
      >
        <table className="kp-table__table">
          <caption className="visually-hidden">{caption}</caption>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className="kp-table__check">
                  <Checkbox
                    label={<span className="visually-hidden">Seleziona tutte le righe</span>}
                    checked={allChosen}
                    indeterminate={someChosen}
                    disabled={visibleIds.length === 0}
                    onChange={toggleAll}
                  />
                </th>
              )}
              {columns.map(c => {
                const active = sort?.key === c.key;
                const SortIcon = !active ? ChevronsUpDown : sort.direction === 'ascending' ? ChevronUp : ChevronDown;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    className={`kp-table__th-${alignOf(c)}`}
                    aria-sort={c.sortable ? (active ? sort.direction : 'none') : undefined}
                  >
                    {c.sortable ? (
                      <button type="button" className="kp-table__sort" onClick={() => changeSort(c.key)}>
                        {c.header}
                        <SortIcon size={16} aria-hidden="true" />
                      </button>
                    ) : (c.showHeader ?? c.type !== 'actions') ? (
                      c.header
                    ) : (
                      <span className="visually-hidden">{c.header}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr className="kp-table__empty">
                <td colSpan={columns.length + (selectable ? 1 : 0)}>{emptyText}</td>
              </tr>
            ) : (
              visible.map(({ row, id }) => (
                <tr
                  key={id}
                  className={onRowClick ? 'kp-table__row-clickable' : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? e => { if (!(e.target as HTMLElement).closest('button, a, input, label')) onRowClick(row); } : undefined}
                  onKeyDown={onRowClick ? e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onRowClick(row); } } : undefined}
                >
                  {selectable && (
                    <td className="kp-table__check">
                      <Checkbox
                        label={<span className="visually-hidden">Seleziona {nameOf(row)}</span>}
                        checked={selected.includes(id)}
                        onChange={() => toggleRow(id)}
                      />
                    </td>
                  )}
                  {columns.map(c => (
                    <td key={c.key} className={c.type === 'actions' ? 'kp-table__td-actions' : `kp-table__td-${alignOf(c)}`}>
                      {cellContent(c, row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {showPagination && (
        <div className="kp-table__footer">
          <Pagination
            total={rowCount}
            page={currentPage}
            pageSize={pageSize}
            pageSizeOptions={pageSizeOptions}
            locale={locale}
            onPageChange={changePage}
            onPageSizeChange={size => {
              if (pageSizeProp === undefined) setInnerSize(size);
              onPageSizeChange?.(size);
            }}
          />
        </div>
      )}
    </div>
  );
}
