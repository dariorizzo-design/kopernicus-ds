import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Briefcase, Calendar, Clock, FileText, MapPin, User } from 'lucide-react';
import { DropdownItem, DropdownMenu } from './Dropdown';
import { devDocs } from '../../storybook/devDocs';

const icons = { Nessuna: undefined, Calendar, Briefcase, Clock, FileText, MapPin, User };

interface PlaygroundArgs {
  showCheckbox: boolean;
  icon?: (typeof icons)[keyof typeof icons];
  /** State della voce 2: `selected` la mostra scelta (come nel Dropdown Menu di Figma). */
  state: 'default' | 'selected';
  /** Numero di voci (Value 1, Value 2...). */
  items: number;
}

const meta = {
  title: 'Componenti/Form/Dropdown',
  args: { showCheckbox: false, icon: undefined, state: 'selected', items: 4 },
  argTypes: {
    showCheckbox: { name: 'Show Checkbox', control: 'boolean' },
    icon: { name: 'Icon', options: Object.keys(icons), mapping: icons, control: { type: 'select' } },
    state: { name: 'State', description: 'Con selected la voce 2 è scelta. Hover e focus li gestisce il browser.', control: { type: 'select' }, options: ['default', 'selected'] },
    items: { name: 'Items', description: 'Numero di voci (4 come nel Dropdown Menu di Figma). Oltre 6 la lista scorre.', control: { type: 'number', min: 1 } },
  },
  render: ({ showCheckbox, icon, state, items }) => (
    // Il menu si adatta alla voce più lunga
    <DropdownMenu aria-label="Lista di esempio">
      {Array.from({ length: Math.max(1, items) }, (_, i) => (
        <DropdownItem
          key={i}
          text={`Value ${i + 1}`}
          icon={icon}
          showCheckbox={showCheckbox}
          selected={state === 'selected' && i === 1}
        />
      ))}
    </DropdownMenu>
  ),
  parameters: {
    devDocs: devDocs(
      [
        ['DropdownMenu', 'Il contenitore (`role="listbox"`). Da solo ha bisogno di un nome: `aria-label` o `aria-labelledby`.'],
        ['DropdownItem text', 'Testo della voce (Text in Figma).'],
        ['DropdownItem icon', 'Icona Lucide a sinistra (Show Icon + Icon).'],
        ['DropdownItem showCheckbox', 'Checkbox a sinistra, per le scelte multiple (Show Checkbox).'],
        ['DropdownItem selected', 'Voce scelta (State = selected): imposta anche `aria-selected`.'],
        ['DropdownItem active', 'Voce evidenziata (con il mouse o la tastiera): stesso aspetto di hover. La gestisce il componente che apre la lista, come il Select.'],
        ['DropdownItem focused', 'Voce raggiunta con la tastiera: mostra l\'anello di focus.'],
        ['DropdownItem id, onClick', 'id della voce (per `aria-activedescendant`) e funzione chiamata al click.'],
      ],
      `<DropdownMenu aria-label="Righe per pagina">
  <DropdownItem text="10 per pagina" />
  <DropdownItem text="25 per pagina" selected />
</DropdownMenu>`,
    ),
    docs: {
      description: {
        component:
          'Lista di scelte del DS (Figma: **Dropdown Menu** con le voci **Dropdown Item**: Text, Show Checkbox, Show Icon / Icon, State). ' +
          'È la lista aperta del Select. Lo stato hover lo gestisce il browser; la voce raggiunta con la tastiera ha in più l\'anello di focus. ' +
          'Mostra al massimo 6 voci, poi scorre. La checkbox è per le scelte multiple.',
      },
    },
  },
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Gli stati della voce, come le varianti State di Figma, più focus (voce raggiunta con la tastiera).
 *  Hover forzato con storybook-addon-pseudo-states. */
export const StatiDellaVoce: Story = {
  tags: ['!dev'],
  name: 'Stati della voce',
  parameters: { pseudo: { hover: ['.is-hover'] } },
  render: () => (
    <div className="d-flex gap-3 align-items-start">
      {(['default', 'hover', 'focus', 'selected'] as const).map(state => (
        <div key={state} className="d-flex flex-column gap-2">
          <code>{state}</code>
          <DropdownMenu aria-label={`Voce ${state}`}>
            <DropdownItem
              text="Dropdown item"
              showCheckbox
              selected={state === 'selected'}
              active={state === 'focus'}
              focused={state === 'focus'}
              className={state === 'hover' ? 'is-hover' : undefined}
            />
          </DropdownMenu>
        </div>
      ))}
    </div>
  ),
};

export const ConIcone: Story = {
  tags: ['!dev'],
  name: 'Con icone',
  render: () => (
    <DropdownMenu aria-label="Lista con icone">
      <DropdownItem text="Value 1" icon={Briefcase} selected />
      <DropdownItem text="Value 2" icon={Clock} />
      <DropdownItem text="Value 3" icon={MapPin} />
    </DropdownMenu>
  ),
};

export const MoltiElementi: Story = {
  tags: ['!dev'],
  name: 'Più di 6 voci (scorre)',
  args: { items: 8 },
  parameters: {
    // La lista non riceve il focus: nel Select la fa scorrere con la tastiera il campo che la apre
    // (aria-activedescendant). axe non può saperlo e chiede che l'area scorrevole sia focusabile.
    a11y: { config: { rules: [{ id: 'scrollable-region-focusable', enabled: false }] } },
  },
};

export const TestRuoli: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · ruoli e voce scelta',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole('listbox', { name: 'Lista di esempio' });
    const options = within(list).getAllByRole('option');
    await expect(options).toHaveLength(4);
    await expect(canvas.getByRole('option', { name: 'Value 2' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('option', { name: 'Value 1' })).toHaveAttribute('aria-selected', 'false');
  },
};
