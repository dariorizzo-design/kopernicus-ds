import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ArrowRight, Pencil, Trash2 } from 'lucide-react';
import { Table, type TableColumn } from './Table';
import type { BadgeColor } from '../Badge/Badge';
import { devDocs } from '../../storybook/devDocs';

interface Row {
  id: string;
  code: string;
  name: string;
  status: string;
  amount: number;
  date: string;
  surname: string;
  city: string;
  email: string;
  phone: string;
}

const STATUS: { label: string; color: BadgeColor }[] = [
  { label: 'Value A', color: 'primary' },
  { label: 'Value B', color: 'success' },
  { label: 'Value C', color: 'warning' },
];

/** Righe anonime e sempre uguali (Value 1, Value 2, …). */
function makeRows(count: number): Row[] {
  return Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    code: String(i + 1).padStart(4, '0'),
    name: `Value ${i + 1}`,
    status: STATUS[i % 3].label,
    amount: ((i * 7919) % 3000) + ((i * 37) % 100) / 100,
    date: `2026-10-${String((i % 28) + 1).padStart(2, '0')}`,
    surname: `Value ${String.fromCharCode(65 + (i % 26))}`,
    city: `Value ${(i % 5) + 1}`,
    email: `value${i + 1}@esempio.it`,
    phone: `000 000 ${String(i + 1).padStart(4, '0')}`,
  }));
}

const openRow = fn();

const MIN_COLUMNS = 2;
const MAX_COLUMNS = 10;

/** Colonne d'esempio: le prime `count - 1` colonne di dati, più Azioni sempre in fondo. */
function columns(sortable: boolean, count = 6): TableColumn<Row>[] {
  const data: TableColumn<Row>[] = [
    { key: 'code', header: 'Codice', sortable },
    { key: 'name', header: 'Nome', sortable },
    { key: 'status', header: 'Stato', type: 'status', sortable, badgeColor: r => STATUS.find(s => s.label === r.status)?.color ?? 'primary' },
    { key: 'amount', header: 'Importo', type: 'amount', sortable },
    { key: 'date', header: 'Data', type: 'date', sortable },
    { key: 'surname', header: 'Cognome', sortable },
    { key: 'city', header: 'Città', sortable },
    { key: 'email', header: 'Email', sortable },
    { key: 'phone', header: 'Telefono', sortable },
  ];
  const n = Math.min(Math.max(count, MIN_COLUMNS), MAX_COLUMNS);
  return [
    ...data.slice(0, n - 1),
    { key: 'actions', header: 'Azioni', type: 'actions', actions: [{ icon: ArrowRight, label: r => `Apri ${r.name}`, onClick: openRow }] },
  ];
}

interface Args {
  showPagination: boolean;
  showCheckbox: boolean;
  showSort: boolean;
  stickyHeader: boolean;
  columns: number;
  rows: number;
}

// Pannello Controls: Show Pagination (Table), Show Checkbox (colonna checkbox), Show Sort (Table Cell),
// e il numero di colonne e di righe dei dati di esempio.
const meta = {
  title: 'Componenti/Dati e contenuti/Table',
  args: {
    showPagination: true,
    showCheckbox: true,
    showSort: true,
    stickyHeader: false,
    columns: 6,
    rows: 10,
  },
  argTypes: {
    showPagination: { name: 'Show Pagination', description: 'Paginazione sotto la tabella, a destra.', control: 'boolean' },
    showCheckbox: { name: 'Show Checkbox', description: 'Colonna di checkbox per scegliere le righe (Table Column Type = checkbox).', control: 'boolean' },
    showSort: { name: 'Show Sort', description: 'Titoli delle colonne ordinabili, con l\'icona di ordinamento.', control: 'boolean' },
    stickyHeader: { name: 'Sticky Header', description: 'Intestazione ferma: i titoli restano in alto quando la pagina scorre. Senza scroll orizzontale.', control: 'boolean' },
    columns: { name: 'Columns', description: `Numero di colonne dei dati di esempio (da ${MIN_COLUMNS} a ${MAX_COLUMNS}, Azioni sempre in fondo; la checkbox non conta). Con molte colonne la tabella scorre in orizzontale.`, control: { type: 'range', min: MIN_COLUMNS, max: MAX_COLUMNS, step: 1 } },
    rows: { name: 'Rows', description: 'Numero di righe dei dati di esempio.', control: { type: 'number', min: 0, max: 200 } },
  },
  render: ({ showPagination, showCheckbox, showSort, stickyHeader, columns: columnCount, rows }) => (
    <Table
      key={`${rows}-${showPagination}`}
      caption="Tabella di esempio"
      columns={columns(showSort, columnCount)}
      rows={makeRows(rows)}
      selectable={showCheckbox}
      showPagination={showPagination}
      stickyHeader={stickyHeader}
      defaultPageSize={10}
    />
  ),
  // Al centro dell'anteprima, con 48 px (spacer/5) di margine: la tabella si adatta allo spazio che resta.
  // Nella pagina Docs niente altezza a tutto schermo (ogni esempio è alto quanto la tabella).
  decorators: [
    (Story, { viewMode }) => (
      <div style={{ minHeight: viewMode === 'docs' ? undefined : '100vh', display: 'flex', alignItems: 'center', padding: 'var(--kp-spacer-5)' }}>
        <div style={{ width: '100%', minWidth: 0 }}>
          <Story />
        </div>
      </div>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    devDocs: devDocs(
      [
        ['caption', 'Obbligatorio: nome della tabella per gli screen reader (titolo nascosto).'],
        ['columns', '`{ key, header, type?, sortable?, value?, render?, align?, badgeColor?, actions?, showHeader? }`. Tipi: `text`, `amount` ("€ 1.250,00", a destra), `date` (da "AAAA-MM-GG" a "gg/mm/aaaa"), `status` (Badge), `actions` (fino a 3 Icon Button con tooltip). Il titolo delle colonne `actions` non si vede ma resta per gli screen reader; `showHeader: true` lo mostra.'],
        ['rows, getRowId, rowLabel', 'Righe, id di riga (predefinito `row.id`) e nome di riga per le checkbox ("Seleziona …", predefinito il valore della prima colonna).'],
        ['selectable, selected, onSelectionChange', 'Colonna di checkbox; la checkbox in alto sceglie tutte le righe della pagina (parziale se ne hai scelte solo alcune).'],
        ['sort, defaultSort, onSortChange', 'Ordinamento `{ key, direction: "ascending" | "descending" }`. Il click sul titolo ordina in modo crescente, il secondo decrescente.'],
        ['total', 'Dati dal server: con `total` le righe sono già la pagina da mostrare; la tabella segnala ordine e pagina con `onSortChange` e `onPageChange`.'],
        ['page, pageSize, pageSizeOptions, onPageChange, onPageSizeChange', 'Come nella Pagination.'],
        ['stickyHeader, stickyTop', 'Intestazione ferma quando la pagina scorre; `stickyTop` è la distanza dall\'alto (per esempio `64px` sotto una barra fissa). Senza scroll orizzontale.'],
        ['emptyText, locale, currency', 'Testo senza righe (predefinito "Nessun risultato"), lingua (it-IT) e simbolo della valuta (€).'],
      ],
      `<Table
  caption="Dipendenti"
  rows={dipendenti}
  selectable
  onSelectionChange={setScelti}
  columns={[
    { key: 'name', header: 'Nome', sortable: true },
    { key: 'status', header: 'Stato', type: 'status', badgeColor: d => (d.attivo ? 'success' : 'secondary') },
    { key: 'salary', header: 'Importo', type: 'amount', sortable: true },
    { key: 'actions', header: 'Azioni', type: 'actions', actions: [{ icon: ArrowRight, label: d => \`Apri \${d.name}\`, onClick: apri }] },
  ]}
/>`,
    ),
    docs: {
      description: {
        component:
          'Tabella dei dati (Figma: **Table**): righe alternate con hover, titoli ordinabili, checkbox per scegliere le righe, ' +
          'celle per testo, importi, date, stato (Badge) e azioni (Icon Button), e la **Pagination** sotto a destra. ' +
          'Se è più larga dello spazio scorre in orizzontale. Proprietà allineate al componente Figma (Show Pagination; Table Column Type; Table Cell Show Sort).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PiuAzioni: Story = {
  tags: ['!dev'],
  name: 'Più azioni',
  render: () => (
    <Table
      caption="Tabella con più azioni"
      rows={makeRows(4)}
      showPagination={false}
      columns={[
        { key: 'name', header: 'Nome' },
        { key: 'amount', header: 'Importo', type: 'amount' },
        {
          key: 'actions',
          header: 'Azioni',
          type: 'actions',
          actions: [
            { icon: Pencil, label: r => `Modifica ${r.name}`, onClick: fn() },
            { icon: Trash2, label: r => `Elimina ${r.name}`, onClick: fn() },
            { icon: ArrowRight, label: r => `Apri ${r.name}`, onClick: fn() },
          ],
        },
      ]}
    />
  ),
};

export const MolteColonne: Story = {
  tags: ['!dev'],
  name: 'Molte colonne',
  args: { columns: MAX_COLUMNS, rows: 5, showPagination: false },
};

export const IntestazioneFerma: Story = {
  tags: ['!dev'],
  name: 'Intestazione ferma',
  args: { stickyHeader: true, rows: 40, showPagination: false, columns: 4, showCheckbox: false },
};

export const Vuota: Story = {
  tags: ['!dev'],
  args: { rows: 0 },
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestColonne: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · numero di colonne',
  args: { columns: 3, rows: 2, showCheckbox: false, showPagination: false },
  play: async ({ canvas }) => {
    const headers = canvas.getAllByRole('columnheader').map(th => th.textContent);
    await expect(headers).toEqual(['Codice', 'Nome', 'Azioni']); // "Azioni" c'è per gli screen reader
    await expect(canvas.getByRole('columnheader', { name: 'Azioni' }).querySelector('.visually-hidden')).not.toBeNull(); // ma non si vede
  },
};

export const TestOrdinamento: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · ordinamento con mouse e tastiera',
  args: { rows: 12 },
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Tabella di esempio' });
    const header = within(table).getByRole('columnheader', { name: /Importo/ });
    await expect(header).toHaveAttribute('aria-sort', 'none');
    await userEvent.click(within(header).getByRole('button'));
    await expect(header).toHaveAttribute('aria-sort', 'ascending');
    const amounts = () => [...table.querySelectorAll('tbody tr')].map(tr => tr.children[4].textContent);
    const asc = amounts();
    within(header).getByRole('button').focus();
    await userEvent.keyboard('{Enter}');
    await expect(header).toHaveAttribute('aria-sort', 'descending');
    await expect(amounts()[0]).not.toBe(asc[0]);
  },
};

export const TestSelezione: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · selezione delle righe',
  args: { rows: 3, showPagination: false },
  play: async ({ canvas }) => {
    const all = canvas.getByRole('checkbox', { name: 'Seleziona tutte le righe' });
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Seleziona 0001' }));
    await expect(all).toBePartiallyChecked();
    await userEvent.click(all);
    await expect(all).toBeChecked();
    await expect(canvas.getByRole('checkbox', { name: 'Seleziona 0003' })).toBeChecked();
    await userEvent.click(all);
    await expect(canvas.getByRole('checkbox', { name: 'Seleziona 0001' })).not.toBeChecked();
  },
};

export const TestPaginazione: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · paginazione e azioni',
  args: { rows: 23 },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('row')).toHaveLength(11); // intestazione + 10 righe
    await userEvent.click(canvas.getByRole('button', { name: 'Pagina successiva' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Pagina successiva' }));
    await expect(canvas.getAllByRole('row')).toHaveLength(4); // ultime 3 righe
    await userEvent.click(canvas.getByRole('button', { name: 'Apri Value 21' }));
    await expect(openRow).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'Value 21' }));
  },
};
