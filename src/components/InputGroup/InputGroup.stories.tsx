import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ArrowRight, Calendar, Euro, Search, User } from 'lucide-react';
import { InputGroup, type InputGroupAddon, type InputGroupLayout } from './InputGroup';
import type { InputFieldSize } from '../InputField/InputField';
import { devDocs, hideFromControls } from '../../storybook/devDocs';
import { FIELD_STATE_DEV_ROWS, FIELD_STATES, fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const icons = { Search, ArrowRight, Calendar, Euro, User };
const SIZES: InputFieldSize[] = ['sm', 'md', 'lg'];
const LAYOUTS: InputGroupLayout[] = ['addon-left', 'addon-right'];
const ADDONS: InputGroupAddon[] = ['text', 'icon', 'icon-button', 'button'];

/** Input Group con il controllo State di Figma (un solo select al posto di disabled / readOnly / validation). */
type Args = ComponentProps<typeof InputGroup> & { state?: FieldState };
function View({ state, ...props }: Args) {
  return <InputGroup {...fieldStateProps(state)} {...props} />;
}
View.displayName = 'InputGroup';

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma (Show Label in cima).
// Niente `component`: così l'ordine è quello scritto qui e State raccoglie più prop.
const meta = {
  title: 'Componenti/Form/Input Group',
  args: {
    showLabel: true,
    label: 'Label',
    helpText: 'Help text',
    feedback: 'Please provide a valid value.',
    layout: 'addon-left',
    addon: 'text',
    addonText: 'text',
    addonIcon: Search,
    size: 'md',
    state: 'default',
    placeholder: 'Placeholder',
    defaultValue: '',
    addonLabel: 'Cerca',
    onAddonClick: fn(),
    onChange: fn(),
  },
  argTypes: {
    showLabel: { name: 'Show Label', description: 'Label visibile. Se spenta resta per gli screen reader.', control: 'boolean' },
    label: { name: 'Label', description: 'Testo della label. Obbligatorio: è il nome accessibile del campo.', control: 'text' },
    helpText: { name: 'Help text', description: 'Testo d\'aiuto sotto il campo.', control: 'text' },
    feedback: { name: 'Feedback text', description: 'Messaggio mostrato con State = valid / invalid, al posto dell\'aiuto.', control: 'text' },
    layout: { name: 'Layout', description: 'Addon a sinistra o a destra del campo.', control: { type: 'select' }, options: LAYOUTS },
    addon: { name: 'Addon', description: 'Tipo di addon: testo, icona, bottone con icona o bottone.', control: { type: 'select' }, options: ADDONS },
    addonText: { name: 'Addon text', description: 'Testo dell\'addon (text) o del bottone (button).', control: 'text' },
    addonIcon: { name: 'Addon icon', description: 'Icona dell\'addon (icon) o del bottone con icona (icon-button).', options: Object.keys(icons), mapping: icons, control: { type: 'select' } },
    size: { name: 'Size', description: 'Taglia del campo e dell\'addon.', control: { type: 'select' }, options: SIZES },
    state: stateControl(FIELD_STATES, 'Stato del campo. In readonly i bottoni dell\'addon non si mostrano. Hover e focus li gestisce il browser.'),
    placeholder: { name: 'Placeholder', description: 'Testo mostrato quando il campo è vuoto.', control: 'text' },
    defaultValue: { name: 'Value', description: 'Valore iniziale del campo.', control: 'text' },
    ...hideFromControls('addonLabel', 'onAddonClick', 'addonProps', 'onChange'),
  },
  decorators: [Story => <div style={{ width: 320 }}><Story /></div>],
  render: args => <View key={String(args.defaultValue)} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['addonLabel', 'Nome del bottone con icona per gli screen reader (e tooltip). Obbligatorio con `addon="icon-button"`.'],
        ['onAddonClick', 'Click sul bottone dell\'addon (`icon-button` o `button`).'],
        ['addonProps', 'Altri attributi del bottone dell\'addon (es. `aria-expanded`) e il suo `ref`: li usa il Date Picker.'],
        ...FIELD_STATE_DEV_ROWS,
        ['type', 'Tipo HTML dell\'input (`text`, `email`, `search`...).'],
        ['value, onChange, name, id, required, …', 'Come Input Text: passano all\'`<input>`. L\'addon di testo (es. "€") è letto come descrizione del campo.'],
      ],
      `<InputGroup label="Importo" addon="text" addonText="€" name="importo" />

<InputGroup
  label="Cerca dipendente"
  layout="addon-right"
  addon="icon-button"
  addonIcon={Search}
  addonLabel="Cerca"
  onAddonClick={cerca}
/>`,
    ),
    docs: {
      description: {
        component:
          'Campo con un addon attaccato (Figma: **Input Group**), costruito su `.input-group` di Bootstrap 5.3: testo, icona, bottone con icona o bottone, a sinistra o a destra. ' +
          'Label e riga d\'aiuto come Input Text. Proprietà allineate al componente Figma (Show Label, Label, Help text, Feedback text, Layout, Addon, Addon text, Addon icon, Size, State, Placeholder, Value).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Tutti gli addon, a sinistra e a destra. */
export const Addon: Story = {
  tags: ['!dev'],
  decorators: [Story => <div style={{ width: 'max-content' }}><Story /></div>],
  render: args => (
    <div className="d-flex flex-column gap-3">
      {ADDONS.map(addon => (
        <div key={addon} className="d-flex gap-4">
          {LAYOUTS.map(layout => (
            <div key={layout} style={{ width: 280 }}>
              <View
                {...args}
                addon={addon}
                layout={layout}
                addonText={addon === 'button' ? 'Button' : 'text'}
                addonIcon={addon === 'icon-button' ? ArrowRight : Search}
                label={`${addon} · ${layout}`}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Taglie: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-column gap-3">
      {SIZES.map(size => <View key={size} {...args} size={size} label={`Taglia ${size}`} addon="icon-button" layout="addon-right" addonIcon={Search} />)}
    </div>
  ),
};

const STATES = ['default', 'focus', 'disabled', 'readonly', 'valid', 'invalid'] as const;

/** Tutti gli stati affiancati, come le varianti State di Figma. Il focus è forzato con storybook-addon-pseudo-states. */
export const Stati: Story = {
  tags: ['!dev'],
  decorators: [Story => <div style={{ width: 'max-content' }}><Story /></div>],
  parameters: {
    layout: 'padded',
    pseudo: { focus: ['.is-focus .kp-field__control'], focusWithin: ['.is-focus .kp-field'] },
    // Il testo dell'addon disabilitato (form/disabled-color su body-tertiary-bg, 4,44:1) fa parte di un controllo
    // disabilitato: WCAG 1.4.3 lo esclude, come il testo del campo disabilitato che axe già salta.
    a11y: { context: { exclude: ['.kp-input-group-disabled .kp-input-group__addon'] } },
  },
  render: args => (
    <div className="d-flex flex-column gap-4">
      {(['text', 'icon-button'] as InputGroupAddon[]).map(addon => (
        <div key={addon} className="d-flex align-items-start gap-3">
          {STATES.map(state => (
            <div key={state} style={{ width: 200 }}>
              <View
                {...args}
                addon={addon}
                layout={addon === 'text' ? 'addon-left' : 'addon-right'}
                addonIcon={ArrowRight}
                state={state === 'focus' ? 'default' : state}
                className={state === 'focus' ? 'is-focus' : undefined}
                label={state}
                defaultValue="Value"
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestTesto: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · addon di testo',
  args: { label: 'Importo', addonText: '€' },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Importo' });
    await expect(field).toHaveAccessibleDescription('€ Help text'); // l'addon fa parte della descrizione
  },
};

export const TestBottone: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · bottone con icona',
  args: { addon: 'icon-button', layout: 'addon-right' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Cerca' }));
    await expect(args.onAddonClick).toHaveBeenCalledTimes(1);
    // con Tab si va prima nel campo e poi nel bottone
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.tab();
    await expect(canvas.getByRole('textbox', { name: 'Label' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Cerca' })).toHaveFocus();
  },
};

export const TestSolaLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · sola lettura senza bottoni',
  args: { addon: 'button', addonText: 'Button', state: 'readonly', defaultValue: 'Value' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button')).toBeNull();
    await expect(canvas.getByRole('textbox', { name: 'Label' })).toHaveAttribute('readonly');
  },
};

export const TestDisabilitato: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · disabilitato',
  args: { addon: 'button', addonText: 'Button', state: 'disabled' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('textbox', { name: 'Label' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Button' })).toBeDisabled();
  },
};
