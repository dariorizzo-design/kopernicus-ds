import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ListGroup, ListGroupItem } from './ListGroup';
import { AlertTriangle, CalendarX, Receipt } from 'lucide-react';
import { Avatar } from '../Avatar/Avatar';
import { devDocs } from '../../storybook/devDocs';

const STATES = ['default', 'active', 'disabled'] as const;
type State = (typeof STATES)[number];

interface Args {
  flush: boolean;
  title: string;
  description: string;
  time: string;
  showAvatar: boolean;
  showDescription: boolean;
  showTime: boolean;
  showBadge: boolean;
  state: State;
  onClick: () => void;
}

const item = { category: 'List Group Item' };

/** Un elemento con i controlli di Figma (Show … e State). */
function Item({ a, index = 0 }: { a: Args; index?: number }) {
  return (
    <ListGroupItem
      title={a.title}
      description={a.showDescription ? a.description : undefined}
      time={a.showTime ? a.time : undefined}
      avatar={a.showAvatar ? <Avatar size="md" initials="AB" /> : undefined}
      badge={a.showBadge ? 4 : undefined}
      active={index === 0 && a.state === 'active'}
      disabled={index === 0 && a.state === 'disabled'}
      onClick={a.onClick}
    />
  );
}

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma.
// Le proprietà di List Group Item sono nel gruppo con il suo nome.
const meta = {
  title: 'Componenti/Dati e contenuti/List Group',
  args: {
    flush: false,
    title: 'List group item',
    description: 'Secondary text',
    time: '12:30',
    showAvatar: true,
    showDescription: true,
    showTime: true,
    showBadge: false,
    state: 'default',
    onClick: fn(),
  },
  argTypes: {
    flush: { name: 'Flush', description: 'Senza bordo esterno né angoli arrotondati, per stare a tutta larghezza.', control: 'boolean' },
    title: { name: 'Title', description: 'Titolo.', control: 'text', table: item },
    description: { name: 'Description', description: 'Testo secondario.', control: 'text', table: item },
    time: { name: 'Time', description: 'Ora o data a destra.', control: 'text', table: item },
    showAvatar: { name: 'Show Avatar', control: 'boolean', table: item },
    showDescription: { name: 'Show Description', control: 'boolean', table: item },
    showTime: { name: 'Show Time', control: 'boolean', table: item },
    showBadge: { name: 'Show Badge', description: 'Badge con il numero (es. messaggi non letti).', control: 'boolean', table: item },
    state: {
      name: 'State',
      description: 'Stato del primo elemento. Hover e focus li fa il browser (si provano con il mouse e con Tab).',
      control: { type: 'select' },
      options: STATES,
      table: item,
    },
    onClick: { table: { disable: true } },
  },
  decorators: [Story => <div style={{ width: 360, maxWidth: '100%' }}><Story /></div>],
  render: args => (
    <ListGroup flush={args.flush} label="Elenco d'esempio">
      {[0, 1, 2].map(i => <Item key={i} a={args} index={i} />)}
    </ListGroup>
  ),
  parameters: {
    devDocs: devDocs(
      [
        ['ListGroup label', 'Nome della lista per gli screen reader, es. "Conversazioni".'],
        ['avatar', 'Di solito `<Avatar size="md" initials="GB" />` (taglia md, 40 px); con `status` mostra il pallino dello stato.'],
        ['icon, iconTone, chevron', 'Riga d\'azione: icona Lucide su riquadro 32 px (neutral, warning, success, danger) al posto dell\'avatar, e chevron a destra.'],
        ['unread', 'Pallino blu "da leggere" a sinistra (comunicazioni); con `false` lascia lo spazio, così i titoli restano allineati.'],
        ['badge, badgeLabel', 'Numero nel badge (con 0 non si mostra) e testo letto dopo il numero (predefinito "non letti").'],
        ['onClick', 'L\'elemento diventa un bottone: si raggiunge con Tab e ha hover e focus.'],
        ['href', 'L\'elemento diventa un link. Senza `onClick` né `href` è una riga di testo, senza hover né focus.'],
        ['active', 'Elemento selezionato (State = active): `aria-current`, letto come "corrente".'],
        ['disabled', 'State = disabled: non si clicca e non si raggiunge con Tab.'],
        ['className, ...', 'Sulla `ListGroup`: classe CSS in più e gli altri attributi di `<ul>`. Sull\'elemento: `className`.'],
      ],
      `<ListGroup label="Conversazioni">
  {chat.map(c => (
    <ListGroupItem
      key={c.id}
      avatar={<Avatar size="md" name={c.nome} status={c.stato} />}
      title={c.nome}
      description={c.ultimoMessaggio}
      time={c.ora}
      badge={c.nonLetti}
      active={c.id === aperta}
      onClick={() => apri(c.id)}
    />
  ))}
</ListGroup>`,
    ),
    docs: {
      description: {
        component:
          'Lista di elementi con avatar, titolo, descrizione, ora e badge (Figma: **List Group** e **List Group Item**), costruita su `.list-group` di Bootstrap 5.3. ' +
          'Con `onClick` o `href` gli elementi si cliccano e si raggiungono con Tab; l\'elemento selezionato (active) è blu. ' +
          'Titolo e descrizione restano su una riga e finiscono con "…" se troppo lunghi. ' +
          'La lista è larga quanto il suo contenitore (in Figma 360 px). ' +
          'Proprietà allineate al componente Figma (Flush; Title, Description, Time, Show Avatar, Show Description, Show Time, Show Badge, State).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Flush: Story = {
  tags: ['!dev'],
  args: { flush: true },
};

/** Gli stati di un elemento, come le varianti State di Figma (hover forzato con storybook-addon-pseudo-states). */
export const Stati: Story = {
  tags: ['!dev'],
  parameters: { pseudo: { hover: ['.is-hover .list-group-item-action'] } },
  render: args => (
    <div className="d-flex flex-column gap-4">
      {(['default', 'hover', 'active', 'disabled'] as const).map(state => (
        <ListGroup key={state} label={state} className={state === 'hover' ? 'is-hover' : undefined}>
          <Item a={{ ...args, state: state === 'hover' ? 'default' : state, title: state }} />
        </ListGroup>
      ))}
    </div>
  ),
};

/** L'esempio di Figma: elenco di chat con stato, conversazione aperta e messaggi non letti. */
export const Chat: Story = {
  tags: ['!dev'],
  render: () => (
    <ListGroup label="Conversazioni">
      <ListGroupItem avatar={<Avatar size="md" initials="GB" status="online" />} title="Giulia Bianchi" description="Perfetto, ci sentiamo domani!" time="12:30" badge={3} onClick={() => {}} />
      <ListGroupItem avatar={<Avatar size="md" initials="MR" color="green" />} title="Marco Rossi" description="Ti ho inviato il file aggiornato" time="11:05" active onClick={() => {}} />
      <ListGroupItem avatar={<Avatar size="md" initials="TD" color="purple" />} title="Team Design" description="Laura: la review è confermata" time="Ieri" badge={12} onClick={() => {}} />
    </ListGroup>
  ),
};

/** Riga d'azione: icona su riquadro colorato e chevron, per elenchi come "Cosa devi fare". */
export const RigheDAzione: Story = {
  tags: ['!dev'],
  name: 'Righe d\'azione',
  parameters: { pseudo: { hover: ['.is-hover .kp-list-group__row:nth-child(2) .list-group-item-action'] } },
  render: () => (
    <ListGroup flush label="Cosa devi fare">
      <ListGroupItem icon={CalendarX} iconTone="warning" title="2 giorni da giustificare" description="16 e 24 entro il 25 novembre" chevron onClick={() => {}} />
      <ListGroupItem icon={AlertTriangle} iconTone="danger" title="1 richiesta rifiutata" description="Leggi il motivo e rimandala" chevron onClick={() => {}} />
      <ListGroupItem icon={Receipt} title="1 nota spese in bozza" description="Completa e invia" chevron onClick={() => {}} />
    </ListGroup>
  ),
};

/** Comunicazioni: pallino blu sulle righe da leggere, spazio vuoto sulle altre. */
export const Comunicazioni: Story = {
  tags: ['!dev'],
  render: () => (
    <ListGroup flush label="Comunicazioni">
      <ListGroupItem unread title="Chiusura aziendale per le feste" description="Risorse umane · 25 nov" chevron onClick={() => {}} />
      <ListGroupItem unread title="Nuova polizza sanitaria dal 2027" description="Risorse umane · 20 nov" chevron onClick={() => {}} />
      <ListGroupItem unread={false} title="Cena di Natale, 18 dicembre" description="Risorse umane · 12 nov" chevron onClick={() => {}} />
    </ListGroup>
  ),
};

/** Titoli e descrizioni lunghi restano su una riga e finiscono con "…". */
export const TestiLunghi: Story = {
  tags: ['!dev'],
  name: 'Testi lunghi',
  render: () => (
    <ListGroup label="Testi lunghi">
      <ListGroupItem
        avatar={<Avatar size="md" initials="AL" />}
        title="Amministrazione del personale e relazioni sindacali"
        description="Richiesta di chiarimenti sul conguaglio fiscale di fine anno e sui rimborsi"
        time="Ieri"
        badge={120}
        onClick={() => {}}
      />
    </ListGroup>
  ),
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

export const TestTastiera: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · Tab, click, attivo e disabilitato',
  args: { state: 'active', showBadge: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('list', { name: 'Elenco d\'esempio' })).toBeVisible();
    const buttons = canvas.getAllByRole('button');
    await expect(buttons[0]).toHaveAttribute('aria-current', 'true');
    await expect(buttons[0]).toHaveAccessibleName(/List group item.*4 non letti/);
    await userEvent.tab();
    await expect(buttons[0]).toHaveFocus();
    await userEvent.tab();
    await expect(buttons[1]).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const TestDisabilitato: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · disabilitato',
  args: { state: 'disabled' },
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button');
    await expect(buttons[0]).toBeDisabled();
    await userEvent.tab();
    await expect(buttons[1]).toHaveFocus(); // il disabilitato si salta
  },
};
