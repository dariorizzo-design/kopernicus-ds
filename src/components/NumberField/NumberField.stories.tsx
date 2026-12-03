import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { NumberField, type NumberFieldLayout } from './NumberField';
import type { InputFieldSize } from '../InputField/InputField';
import { devDocs, hideFromControls } from '../../storybook/devDocs';
import { FIELD_STATE_DEV_ROWS, FIELD_STATES, fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const SIZES: InputFieldSize[] = ['sm', 'md', 'lg'];
const LAYOUTS: NumberFieldLayout[] = ['stacked', 'sides'];

/** Number Field con il controllo State (un solo select al posto di disabled / readOnly / validation). */
type Args = ComponentProps<typeof NumberField> & { state?: FieldState };
function View({ state, ...props }: Args) {
  return <NumberField {...fieldStateProps(state)} {...props} />;
}
View.displayName = 'NumberField';

const meta = {
  title: 'Componenti/Form/Number Field',
  args: { showLabel: true, label: 'Ore', helpText: 'Ore lavorate nella giornata', feedback: 'Inserisci un numero tra 0 e 24.', layout: 'stacked', size: 'md', state: 'default', defaultValue: 8, min: 0, max: 24, step: 1, onChange: fn() },
  argTypes: {
    showLabel: { name: 'Show Label', description: 'Label visibile. Se spenta resta per gli screen reader.', control: 'boolean' },
    label: { name: 'Label', description: 'Testo della label. Obbligatorio: è il nome accessibile del campo.', control: 'text' },
    helpText: { name: 'Help text', description: 'Testo d\'aiuto sotto il campo.', control: 'text' },
    feedback: { name: 'Feedback text', description: 'Messaggio mostrato con State = valid / invalid, al posto dell\'aiuto.', control: 'text' },
    layout: { name: 'Layout', description: 'Dove stanno i comandi: freccia su e giù impilate nel campo (stacked) oppure bottoni − e + ai lati (sides).', control: { type: 'select' }, options: LAYOUTS },
    size: { name: 'Size', description: 'Taglia del campo.', control: { type: 'select' }, options: SIZES },
    state: stateControl(FIELD_STATES, 'Stato del campo. Hover e focus li gestisce il browser (si provano con il mouse e con Tab).'),
    defaultValue: { name: 'Value', description: 'Valore iniziale.', control: 'number' },
    min: { name: 'Min', control: 'number' },
    max: { name: 'Max', control: 'number' },
    step: { name: 'Step', description: 'Di quanto cambia il numero a ogni click o freccia.', control: 'number' },
    ...hideFromControls('onChange'),
  },
  render: args => <View key={String(args.defaultValue)} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ...FIELD_STATE_DEV_ROWS,
        ['layout', '`stacked` (predefinito): freccia su e giù impilate dentro il campo, a destra. `sides`: bottoni − e + ai lati del numero.'],
        ['min, max, step', 'Limiti e passo. I comandi si fermano ai limiti (si disabilitano) e un numero scritto a mano fuori dai limiti si riporta dentro quando si esce dal campo. Il passo può essere decimale (`0.5`).'],
        ['value, defaultValue', 'Valore, quando è la pagina a gestirlo (insieme a `onChange`), oppure valore iniziale.'],
        ['onChange', 'Riceve il nuovo numero, oppure `undefined` se il campo è vuoto.'],
        ['incrementLabel, decrementLabel', 'Nomi accessibili dei comandi (predefiniti "Aumenta" e "Diminuisci").'],
        ['name, id, className', 'Nome nel form, id del campo (se manca viene generato) e classe CSS in più sul contenitore.'],
      ],
      `const [ore, setOre] = useState<number | undefined>(8);

<NumberField label="Ore" value={ore} onChange={setOre} min={0} max={24} step={0.5} />`,
    ),
    docs: {
      description: {
        component:
          'Campo numerico con comandi per aumentare e diminuire. È un vero `<input type="number">`: si scrive e Freccia su e giù cambiano il numero come nel browser. ' +
          'I comandi (freccia su e giù nel campo, oppure − e + ai lati) sono un aiuto per mouse e tocco: non si raggiungono con Tab, si fermano a `min` e `max` e con la sola lettura non compaiono.',
      },
    },
  },
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { decorators: [Story => <div style={{ width: 200 }}><Story /></div>] };

/** I due modi di mettere i comandi, nelle tre taglie. */
export const Layout: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  render: args => (
    <div className="d-flex flex-column gap-4">
      {LAYOUTS.map(layout => (
        <div key={layout} className="d-flex align-items-start gap-4">
          {SIZES.map(size => (
            <div key={size} style={{ width: 200 }}>
              <View {...args} layout={layout} size={size} label={`${layout} · ${size}`} helpText="" />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Stati: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  render: args => (
    <div className="d-flex align-items-start gap-4">
      {FIELD_STATES.map(state => (
        <div key={state} style={{ width: 200 }}>
          <View {...args} state={state} label={state} helpText="" />
        </div>
      ))}
    </div>
  ),
};

// ——— Test di interazione ———

export const TestComandi: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · comandi e limiti',
  args: { defaultValue: 23, max: 24 },
  decorators: [Story => <div style={{ width: 200 }}><Story /></div>],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('spinbutton', { name: 'Ore' });
    await userEvent.click(canvas.getByRole('button', { name: 'Aumenta' }));
    await expect(field).toHaveValue(24);
    await expect(canvas.getByRole('button', { name: 'Aumenta' })).toBeDisabled(); // al massimo
    await userEvent.click(canvas.getByRole('button', { name: 'Diminuisci' }));
    await expect(field).toHaveValue(23);
    await expect(args.onChange).toHaveBeenLastCalledWith(23);
  },
};
