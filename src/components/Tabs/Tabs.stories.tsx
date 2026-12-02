import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { CalendarDays, FileText, FolderOpen, StickyNote, User } from 'lucide-react';
import { Tabs, type TabsItem, type TabsLayout } from './Tabs';
import { devDocs } from '../../storybook/devDocs';

const LAYOUTS: TabsLayout[] = ['start', 'fill'];

/** Le 5 schede di Figma (Tab 4 disabilitata, Tab 5 spenta di default), con testi e icone d'esempio. */
const ALL: TabsItem[] = [
  { value: 'anagrafica', label: 'Anagrafica', icon: User, content: <p className="m-0">Nome, cognome, codice fiscale e recapiti.</p> },
  { value: 'contratto', label: 'Contratto', icon: FileText, content: <p className="m-0">Tipo di contratto, livello e data di assunzione.</p> },
  { value: 'presenze', label: 'Presenze', icon: CalendarDays, content: <p className="m-0">Presenze e assenze del mese.</p> },
  { value: 'documenti', label: 'Documenti', icon: FolderOpen, disabled: true, content: <p className="m-0">Documenti del dipendente.</p> },
  { value: 'note', label: 'Note', icon: StickyNote, content: <p className="m-0">Note interne.</p> },
];

interface Args {
  layout: TabsLayout;
  showTab1: boolean;
  showTab2: boolean;
  showTab3: boolean;
  showTab4: boolean;
  showTab5: boolean;
  showIcon: boolean;
  onChange: (value: string) => void;
}

const itemsFrom = (a: Args) =>
  ALL.filter((_, i) => [a.showTab1, a.showTab2, a.showTab3, a.showTab4, a.showTab5][i]).map(item => ({ ...item, icon: a.showIcon ? item.icon : undefined }));

const tab = { category: 'Tab' };

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma.
// Style non c'è: per ora il DS usa solo le pills (l'underline resta in Figma).
const meta = {
  title: 'Componenti/Navigazione/Tabs',
  args: { layout: 'start', showTab1: true, showTab2: true, showTab3: true, showTab4: true, showTab5: false, showIcon: false, onChange: fn() },
  argTypes: {
    layout: { name: 'Layout', description: 'Schede a sinistra (start) o divise su tutta la larghezza (fill).', control: { type: 'inline-radio' }, options: LAYOUTS },
    showTab1: { name: 'Show Tab 1', control: 'boolean' },
    showTab2: { name: 'Show Tab 2', control: 'boolean' },
    showTab3: { name: 'Show Tab 3', control: 'boolean' },
    showTab4: { name: 'Show Tab 4', description: 'Nell\'esempio è disabilitata (State = disabled).', control: 'boolean' },
    showTab5: { name: 'Show Tab 5', control: 'boolean' },
    showIcon: { name: 'Show Icon', description: 'Icona prima del testo di ogni scheda.', control: 'boolean', table: tab },
    onChange: { table: { disable: true } },
  },
  decorators: [Story => <div style={{ width: 560, maxWidth: '100%' }}><Story /></div>],
  render: args => <Tabs label="Dati dipendente" items={itemsFrom(args)} layout={args.layout} onChange={args.onChange} />,
  parameters: {
    devDocs: devDocs(
      [
        ['items', 'Le schede: `{ value, label, icon?, disabled?, content? }`. `content` è il contenuto mostrato quando la scheda è attiva.'],
        ['label', 'Nome della barra per gli screen reader (es. "Dati dipendente"). Consigliato.'],
        ['value', 'Scheda attiva, quando è la pagina a gestirla (insieme a `onChange`). Per la scheda iniziale basta `defaultValue` (predefinita: la prima non disabilitata).'],
        ['onChange', 'Chiamata con il `value` della scheda aperta (click o frecce della tastiera).'],
        ['id', 'id della barra; se manca viene generato. Serve a collegare schede e contenuti.'],
        ['className, ...', 'Classe CSS in più e gli altri attributi del contenitore `<div>`.'],
      ],
      `<Tabs
  label="Dati dipendente"
  layout="fill"
  items={[
    { value: 'anagrafica', label: 'Anagrafica', content: <Anagrafica /> },
    { value: 'contratto', label: 'Contratto', icon: FileText, content: <Contratto /> },
    { value: 'documenti', label: 'Documenti', disabled: true },
  ]}
/>`,
    ),
    docs: {
      description: {
        component:
          'Schede per dividere i contenuti di una pagina o di un riquadro (Figma: **Tabs** e **Tab**, Style = pills). ' +
          'Tastiera come da modello WAI-ARIA: Tab entra sulla scheda attiva, le frecce ← → passano alle altre e le aprono, Home ed End vanno alla prima e all\'ultima; le schede disabilitate si saltano. ' +
          'Il contenuto delle schede non attive resta caricato ma nascosto (un form compilato non si perde). ' +
          'Se le schede non entrano, per esempio su mobile, la barra scorre in orizzontale. ' +
          'Per ora c\'è solo lo stile pills: l\'underline di Figma e le schede nella Card (Show Tabs) arriveranno più avanti. ' +
          'Proprietà allineate al componente Figma (Layout, Show Tab 1–5, e per ogni Tab Label text, Show Icon, Icon, State).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Layout = fill: le schede si dividono tutta la larghezza. */
export const Fill: Story = {
  tags: ['!dev'],
  args: { layout: 'fill' },
};

export const ConIcone: Story = {
  tags: ['!dev'],
  name: 'Con icone',
  args: { showIcon: true },
};

/** Stati della singola scheda, come le varianti State del componente Figma Tab. Hover e focus forzati con storybook-addon-pseudo-states. */
export const Stati: Story = {
  tags: ['!dev'],
  parameters: { pseudo: { hover: ['.is-hover .kp-tabs__tab'], focusVisible: ['.is-focus .kp-tabs__tab'] } },
  render: () => (
    <div className="d-flex flex-wrap gap-4">
      {(['default', 'hover', 'active', 'disabled', 'focus'] as const).map(state => (
        <div key={state} className="d-flex flex-column gap-2">
          <code>{state}</code>
          <Tabs
            label={state}
            className={state === 'hover' ? 'is-hover' : state === 'focus' ? 'is-focus' : undefined}
            value={state === 'active' ? 'x' : undefined}
            defaultValue="-"
            items={[{ value: 'x', label: 'Label', disabled: state === 'disabled' }]}
          />
        </div>
      ))}
    </div>
  ),
};

/** Su mobile, se le schede non entrano, la barra scorre in orizzontale. */
export const Mobile: Story = {
  tags: ['!dev'],
  args: { showTab5: true, showIcon: true },
  decorators: [Story => <div style={{ width: 343 }}><Story /></div>],
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

export const TestTastiera: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · tastiera e contenuto',
  args: { showTab5: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('tablist', { name: 'Dati dipendente' })).toBeVisible();
    const tab = (name: string) => canvas.getByRole('tab', { name });
    await expect(tab('Anagrafica')).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel', { name: 'Anagrafica' })).toHaveTextContent('Nome, cognome');
    await userEvent.tab();
    await expect(tab('Anagrafica')).toHaveFocus(); // Tab entra sulla scheda attiva
    await userEvent.keyboard('{ArrowRight}');
    await expect(tab('Contratto')).toHaveFocus();
    await expect(tab('Contratto')).toHaveAttribute('aria-selected', 'true');
    await expect(args.onChange).toHaveBeenLastCalledWith('contratto');
    await expect(canvas.getByRole('tabpanel', { name: 'Contratto' })).toBeVisible();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(tab('Note')).toHaveFocus(); // Documenti (disabilitata) si salta
    await userEvent.keyboard('{ArrowRight}');
    await expect(tab('Anagrafica')).toHaveFocus(); // dall'ultima si torna alla prima
    await userEvent.keyboard('{End}');
    await expect(tab('Note')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(tab('Anagrafica')).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('tabpanel', { name: 'Anagrafica' })).toHaveFocus(); // dopo la barra, il contenuto
  },
};

export const TestClick: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · click e scheda disabilitata',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: 'Presenze' }));
    await expect(canvas.getByRole('tab', { name: 'Presenze' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel', { name: 'Presenze' })).toBeVisible();
    await expect(canvas.queryByText('Nome, cognome, codice fiscale e recapiti.')).not.toBeVisible();
    await expect(canvas.getByRole('tab', { name: 'Documenti' })).toBeDisabled();
    await expect(args.onChange).toHaveBeenCalledWith('presenze');
  },
};
