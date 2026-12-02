import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Pagination } from './Pagination';
import { devDocs } from '../../storybook/devDocs';

interface Args {
  total: number;
  pageSize: number;
  page: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

// Pannello Controls: Total (Figma: Total) e, al posto del testo Range di Figma, la pagina e le righe per pagina
// da cui l'intervallo si calcola.
const meta = {
  title: 'Componenti/Navigazione/Pagination',
  args: {
    total: 4585,
    pageSize: 25,
    page: 1,
    onPageChange: fn(),
    onPageSizeChange: fn(),
  },
  argTypes: {
    total: { name: 'Total', description: 'Numero totale di righe ("di 4585").', control: { type: 'number', min: 0 } },
    pageSize: { name: 'Page size', description: 'Righe per pagina all\'inizio.', control: { type: 'select' }, options: [10, 25, 50, 100] },
    page: { name: 'Page', description: 'Pagina all\'inizio. Range ("1-25") si calcola da Page e Page size.', control: { type: 'number', min: 1 } },
    onPageChange: { table: { disable: true } },
    onPageSizeChange: { table: { disable: true } },
  },
  render: ({ total, pageSize, page, ...handlers }) => (
    <Pagination key={`${total}-${pageSize}-${page}`} total={total} defaultPageSize={pageSize} defaultPage={page} {...handlers} />
  ),
  parameters: {
    devDocs: devDocs(
      [
        ['page, onPageChange', 'Pagina mostrata (da 1) e funzione chiamata con la nuova pagina. Senza `page` il componente la tiene da sé (`defaultPage`).'],
        ['pageSize, onPageSizeChange', 'Righe per pagina e funzione chiamata quando si cambia. Cambiando le righe per pagina resta visibile la prima riga che si stava guardando (e arriva anche `onPageChange`).'],
        ['pageSizeOptions', 'Scelte del menu "per pagina" (predefinite 10, 25, 50, 100).'],
        ['locale', 'Lingua per scrivere i numeri (predefinita `it-IT`).'],
        ['label', 'Nome della paginazione per gli screen reader (predefinito "Paginazione").'],
      ],
      `const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(25);

<Pagination total={righe.length} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />`,
    ),
    docs: {
      description: {
        component:
          'Paginazione compatta delle tabelle (Figma: **Pagination Compact**): righe per pagina (Select), intervallo mostrato e frecce. ' +
          'Alla prima e all\'ultima pagina la freccia si disabilita. Il cambio di intervallo viene annunciato dagli screen reader. ' +
          'Proprietà allineate al componente Figma (Range, Total).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const UltimaPagina: Story = {
  tags: ['!dev'],
  name: 'Ultima pagina',
  args: { page: 184 },
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestFrecce: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · frecce e intervallo',
  args: { total: 60 },
  play: async ({ canvas, args }) => {
    const nav = canvas.getByRole('navigation', { name: 'Paginazione' });
    const prev = within(nav).getByRole('button', { name: 'Pagina precedente' });
    const next = within(nav).getByRole('button', { name: 'Pagina successiva' });
    const range = nav.querySelector('.kp-pagination__range')!;
    await expect(range).toHaveTextContent('1-25di 60');
    await expect(prev).toBeDisabled();
    await userEvent.click(next);
    await expect(args.onPageChange).toHaveBeenLastCalledWith(2);
    await expect(range).toHaveTextContent('26-50');
    await userEvent.click(next);
    await expect(range).toHaveTextContent('51-60');
    await expect(next).toBeDisabled();
    await expect(prev).toHaveFocus(); // il focus non si perde quando la freccia si disabilita
    await expect(document.querySelector('[role="tooltip"]')).toBeNull(); // le frecce non hanno il tooltip
  },
};

export const TestRighePerPagina: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · righe per pagina',
  args: { page: 3 },
  play: async ({ canvas, args }) => {
    const range = canvasElementRange(canvas.getByRole('navigation'));
    await expect(range).toHaveTextContent('51-75');
    await userEvent.click(canvas.getByRole('combobox', { name: 'Righe per pagina' }));
    await userEvent.click(await canvas.findByRole('option', { name: '10 per pagina' }));
    await expect(args.onPageSizeChange).toHaveBeenLastCalledWith(10);
    await expect(args.onPageChange).toHaveBeenLastCalledWith(6); // resta visibile la riga 51
    await expect(range).toHaveTextContent('51-60');
  },
};

function canvasElementRange(nav: HTMLElement) {
  return nav.querySelector('.kp-pagination__range')!;
}
