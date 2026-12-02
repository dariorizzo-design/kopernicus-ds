import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Tooltip, type TooltipPlacement } from './Tooltip';
import { Button } from '../Button/Button';
import { IconButton } from '../Button/IconButton';
import { devDocs } from '../../storybook/devDocs';

const PLACEMENTS: TooltipPlacement[] = ['top', 'right', 'bottom', 'left'];

interface Args {
  text: string;
  placement: TooltipPlacement;
  open?: boolean;
}

// Pannello Controls: proprietà di Figma (Text, Placement). Nel Playground il tooltip resta aperto.
const meta = {
  title: 'Componenti/Feedback/Tooltip',
  args: {
    text: 'Tooltip',
    placement: 'top',
    open: true,
  },
  argTypes: {
    text: { name: 'Text', description: 'Testo del tooltip. Breve: oltre 200 px va a capo.', control: 'text' },
    placement: { name: 'Placement', description: 'Lato dell\'elemento su cui compare. Se non c\'è spazio passa al lato opposto.', control: { type: 'select' }, options: PLACEMENTS },
    open: { table: { disable: true } },
  },
  render: ({ text, placement, open }) => (
    <Tooltip text={text} placement={placement} open={open}>
      <Button>Button</Button>
    </Tooltip>
  ),
  // Spazio attorno all'elemento per il tooltip aperto
  decorators: [Story => <div style={{ padding: '56px 120px' }}><Story /></div>],
  parameters: {
    devDocs: devDocs(
      [
        ['children', 'L\'elemento che apre il tooltip: uno solo, che riceve il focus e un `ref` (es. Button, Icon Button, un link). Il Tooltip non aggiunge contenitori attorno.'],
        ['open', 'Tooltip sempre aperto (`true`) o sempre chiuso (`false`). Se manca lo aprono il mouse e il focus da tastiera.'],
        ['describe', 'Predefinito `true`: il testo diventa la descrizione dell\'elemento per gli screen reader (`aria-describedby`). `false` quando il testo è già il nome dell\'elemento (lo fa l\'Icon Button).'],
        ['id, className', 'Id e classe CSS in più del tooltip.'],
      ],
      `<Tooltip text="Salva le modifiche">
  <Button onClick={salva}>Salva</Button>
</Tooltip>

// Icon Button: il tooltip con la label c'è già
<IconButton icon={Trash2} label="Elimina" />`,
    ),
    docs: {
      description: {
        component:
          'Testo breve che descrive un elemento (Figma: **Tooltip**). Si apre con il mouse sopra l\'elemento e con il focus da tastiera (Tab); ' +
          'resta aperto se il mouse passa sul tooltip e si chiude con Esc. Non va usato per informazioni indispensabili né per contenuti con link o bottoni. ' +
          'L\'elemento disabilitato non mostra il tooltip. Proprietà allineate al componente Figma (Text, Placement).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** I quattro lati, come le varianti Placement di Figma. */
export const Lati: Story = {
  tags: ['!dev'],
  render: ({ text }) => (
    <div className="d-flex align-items-center" style={{ gap: 96 }}>
      {PLACEMENTS.map(placement => (
        <Tooltip key={placement} text={text} placement={placement} open>
          <Button variant="outline" color="secondary">{placement}</Button>
        </Tooltip>
      ))}
    </div>
  ),
};

export const TestoLungo: Story = {
  tags: ['!dev'],
  name: 'Testo lungo',
  args: { text: 'Le modifiche vengono salvate e inviate al responsabile per l\'approvazione' },
};

/** L'Icon Button ha già il tooltip con la sua label: passa con il mouse o usa Tab. */
export const SuIconButton: Story = {
  tags: ['!dev'],
  name: 'Su Icon Button',
  render: () => (
    <div className="d-flex gap-2">
      <IconButton icon={Plus} label="Aggiungi" />
      <IconButton icon={Pencil} label="Modifica" variant="outline" color="secondary" />
      <IconButton icon={Trash2} label="Elimina" variant="text" color="danger" />
    </div>
  ),
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestMouse: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · mouse ed Esc',
  args: { text: 'Salva le modifiche', open: undefined },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    await expect(screen.queryByRole('tooltip')).toBeNull();
    await userEvent.hover(button);
    const tooltip = await screen.findByRole('tooltip');
    await expect(tooltip).toHaveTextContent('Salva le modifiche');
    await expect(button).toHaveAccessibleDescription('Salva le modifiche');
    await userEvent.keyboard('{Escape}');
    await expect(screen.queryByRole('tooltip')).toBeNull();
    await userEvent.unhover(button);
    await userEvent.hover(button);
    await waitFor(() => expect(screen.getByRole('tooltip')).toBeVisible()); // torna con il mouse (dopo la dissolvenza)
    await userEvent.unhover(button);
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  },
};

export const TestTastiera: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · tastiera',
  args: { text: 'Salva le modifiche', open: undefined },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(await screen.findByRole('tooltip')).toHaveTextContent('Salva le modifiche');
    await userEvent.keyboard('{Escape}');
    await expect(screen.queryByRole('tooltip')).toBeNull();
    await userEvent.tab();
    await expect(screen.queryByRole('tooltip')).toBeNull();
  },
};

export const TestIconButton: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · Icon Button',
  render: () => <IconButton icon={Plus} label="Aggiungi" notification={3} />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Aggiungi, 3 nuove' });
    await expect(button).not.toHaveAttribute('title'); // niente tooltip nativo del browser
    await userEvent.hover(button);
    const tooltip = await screen.findByRole('tooltip', { hidden: true });
    await expect(tooltip).toHaveTextContent('Aggiungi');
    await expect(tooltip).toHaveAttribute('aria-hidden', 'true'); // il testo è già il nome: non si legge due volte
    await expect(button).not.toHaveAttribute('aria-describedby');
    await userEvent.unhover(button);
  },
};
