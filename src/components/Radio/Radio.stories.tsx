import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Radio } from './Radio';
import { devDocs, hideFromControls } from '../../storybook/devDocs';
import { FIELD_STATES, fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const CHECKED = ['off', 'on'] as const;
type Checked = (typeof CHECKED)[number];

/** Radio con i controlli Checked e State di Figma (un solo select ciascuno). */
type Args = ComponentProps<typeof Radio> & { checkedState?: Checked; state?: FieldState };
function View({ checkedState = 'off', state, ...props }: Args) {
  return <Radio {...fieldStateProps(state)} defaultChecked={checkedState === 'on'} {...props} />;
}
View.displayName = 'Radio';

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma (Label, Checked, State).
const meta = {
  title: 'Componenti/Form/Radio',
  args: { label: 'Label', checkedState: 'off', state: 'default', name: 'esempio', onChange: fn() },
  argTypes: {
    label: { name: 'Label', description: 'Testo accanto al cerchio. Obbligatorio: è il nome accessibile.', control: 'text' },
    checkedState: { name: 'Checked', description: 'Radio scelto (on) o no (off).', control: { type: 'select' }, options: CHECKED },
    state: stateControl(FIELD_STATES, 'Stato del radio. Il focus si prova con Tab.'),
    ...hideFromControls('onChange', 'name'),
  },
  render: args => <View key={args.checkedState} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['value', 'Valore dell\'opzione: nel `RadioGroup` identifica la scelta, nel form è il valore inviato.'],
        ['checked, defaultChecked, onChange', 'Solo per un radio fuori da un gruppo. Dentro un `RadioGroup` la scelta la tiene il gruppo.'],
        ['disabled', 'Disabilitato (State = disabled): cerchio e label al 50%.'],
        ['readOnly', 'Sola lettura (State = readonly): resta raggiungibile con Tab, click e frecce non cambiano la scelta. Per gli screen reader `aria-readonly` lo mette il `RadioGroup` (sul singolo radio non è previsto).'],
        ['validation', '`"valid"` o `"invalid"` (State = valid / invalid): colora cerchio e label; `invalid` imposta anche `aria-invalid`.'],
        ['name, id, className, ref', 'Nome nel form (nel gruppo lo mette il gruppo), id (se manca viene generato), classe CSS in più, riferimento all\'`<input>`.'],
      ],
      `<RadioGroup label="Fascia oraria" name="fascia" defaultValue="mattina">
  <Radio value="mattina" label="Mattina" />
  <Radio value="pomeriggio" label="Pomeriggio" />
</RadioGroup>`,
    ),
    docs: {
      description: {
        component:
          'Radio del DS, costruito su `.form-check` di Bootstrap 5.3 con un vero `<input type="radio">`. Proprietà allineate al componente Figma **Radio** (Label, Checked, State). ' +
          'Si usa dentro un **Radio Group**, che tiene la scelta. Il focus si prova con Tab.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const STATES = ['default', 'focus', 'disabled', 'readonly', 'valid', 'invalid'] as const;

/** Tutti gli stati affiancati, come le varianti Checked × State di Figma. Il focus è forzato con storybook-addon-pseudo-states. */
export const Stati: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded', pseudo: { focusVisible: ['.is-focus .kp-check__input'] } },
  render: args => (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex gap-3" style={{ paddingLeft: 64 }}>
        {STATES.map(s => <code key={s} style={{ width: 96 }}>{s}</code>)}
      </div>
      {CHECKED.map(checked => (
        <div key={checked} className="d-flex align-items-center gap-3">
          <code style={{ width: 48 }}>{checked}</code>
          {STATES.map(state => (
            <div key={state} style={{ width: 96 }}>
              <View
                {...args}
                name={`stati-${checked}-${state}`}
                checkedState={checked}
                state={state === 'focus' ? 'default' : state}
                className={state === 'focus' ? 'is-focus' : undefined}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestClick: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · click e label',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const radio = canvas.getByRole('radio', { name: 'Label' });
    await userEvent.click(canvas.getByText('Label'));
    await expect(radio).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

export const TestSolaLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · sola lettura',
  args: { state: 'readonly' },
  play: async ({ canvasElement, args }) => {
    const radio = within(canvasElement).getByRole('radio', { name: 'Label' });
    await userEvent.click(radio);
    await expect(radio).not.toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const TestNonValido: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · non valido e disabilitato',
  args: { state: 'invalid' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('radio', { name: 'Label' })).toHaveAttribute('aria-invalid', 'true');
  },
};
