import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';
import { devDocs } from '../../storybook/devDocs';
import { demoLink } from '../../storybook/demoLink';

/** Voci anonime: Home, Value 1, Value 2, …, Pagina corrente. */
function makeItems(count: number): BreadcrumbItem[] {
  return Array.from({ length: count }, (_, i) => {
    const label = i === 0 ? 'Home' : i === count - 1 ? 'Pagina corrente' : `Value ${i}`;
    return i === count - 1 ? { label } : { label, ...demoLink(label) };
  });
}

interface Args {
  items: number;
  collapsed: boolean;
}

// Pannello Controls: Collapsed (Figma) e il numero di voci (Items).
const meta = {
  title: 'Componenti/Navigazione/Breadcrumbs',
  args: {
    items: 4,
    collapsed: false,
  },
  argTypes: {
    items: { name: 'Items', description: 'Numero di voci del percorso (l\'ultima è la pagina corrente).', control: { type: 'number', min: 2, max: 8 } },
    collapsed: { name: 'Collapsed', description: 'Percorso compresso: la prima voce, "…" e la pagina corrente. "…" mostra tutto il percorso.', control: 'boolean' },
  },
  render: ({ items, collapsed }) => <Breadcrumbs key={`${items}-${collapsed}`} items={makeItems(items)} collapsed={collapsed} />,
  parameters: {
    devDocs: devDocs(
      [
        ['items', 'Voci `{ label, href?, onClick? }` dalla prima alla pagina corrente. L\'ultima non è un link e ha `aria-current="page"`.'],
        ['onClick', 'Per la navigazione con il router: chiama `event.preventDefault()` e cambia pagina.'],
        ['label', 'Nome del percorso per gli screen reader (predefinito "Percorso").'],
        ['className, ...', 'Classe CSS in più e gli altri attributi di `<nav>`.'],
      ],
      `<Breadcrumbs
  items={[
    { label: 'Home', href: '/' },
    { label: 'Dipendenti', href: '/dipendenti' },
    { label: 'Anna Bianchi' },
  ]}
/>`,
    ),
    docs: {
      description: {
        component:
          'Percorso della pagina (Figma: **Breadcrumbs**), costruito su `.breadcrumb` di Bootstrap 5.3. Le voci sono link; l\'ultima è la pagina corrente. ' +
          'Con **Collapsed** il percorso lungo mostra solo la prima voce e la pagina corrente: "…" è un bottone che mostra le voci nascoste. ' +
          'Proprietà allineate al componente Figma (Collapsed; voci con Breadcrumb Item).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Compresso: Story = {
  tags: ['!dev'],
  args: { items: 6, collapsed: true },
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestStruttura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · struttura e pagina corrente',
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Percorso' });
    const items = nav.querySelectorAll('li');
    await expect(items).toHaveLength(4);
    await expect(canvas.getAllByRole('link')).toHaveLength(3);
    const current = canvas.getByText('Pagina corrente');
    await expect(current).toHaveAttribute('aria-current', 'page');
    await expect(current.querySelector('a')).toBeNull();
  },
};

export const TestCompresso: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · compresso e "…"',
  args: { items: 6, collapsed: true },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('link').map(a => a.textContent)).toEqual(['Home']);
    const more = canvas.getByRole('button', { name: 'Mostra tutto il percorso (4 voci nascoste)' });
    await userEvent.tab();
    await userEvent.tab();
    await expect(more).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getAllByRole('link').map(a => a.textContent)).toEqual(['Home', 'Value 1', 'Value 2', 'Value 3', 'Value 4']);
  },
};
