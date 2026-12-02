import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Checkbox } from './Checkbox';
import { devDocs, hideFromControls } from '../../storybook/devDocs';
import { FIELD_STATES, fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const CHECKED = ['unchecked', 'checked', 'indeterminate'] as const;
type Checked = (typeof CHECKED)[number];

/** Checkbox con i controlli Checked e State di Figma (un solo select ciascuno). */
type Args = ComponentProps<typeof Checkbox> & { checkedState?: Checked; state?: FieldState };
function View({ checkedState = 'unchecked', state, ...props }: Args) {
  return (
    <Checkbox
      {...fieldStateProps(state)}
      defaultChecked={checkedState === 'checked'}
      indeterminate={checkedState === 'indeterminate'}
      {...props}
    />
  );
}
View.displayName = 'Checkbox';

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma (Label, Checked, State).
// Niente `component`: così l'ordine è quello scritto qui e Checked / State raccolgono più prop.
const meta = {
  title: 'Componenti/Form/Checkbox',
  args: {
    label: 'Label',
    checkedState: 'unchecked',
    state: 'default',
    onChange: fn(),
  },
  argTypes: {
    label: { name: 'Label', description: 'Testo accanto alla casella. Obbligatorio: è il nome accessibile.', control: 'text' },
    checkedState: { name: 'Checked', description: 'Casella vuota, spuntata o indeterminata (né l\'una né l\'altra).', control: { type: 'select' }, options: CHECKED },
    state: stateControl(FIELD_STATES, 'Stato della checkbox. Il focus si prova con Tab.'),
    ...hideFromControls('onChange'),
  },
  // Cambiando "Checked" la checkbox si ricrea, così lo stato iniziale si aggiorna
  render: args => <View key={args.checkedState} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['checked', 'Spuntata, quando è la pagina a gestirla (insieme a `onChange`). Per lo stato iniziale basta `defaultChecked` (Checked = checked).'],
        ['indeterminate', 'Né spuntata né vuota (Checked = indeterminate), per esempio "Seleziona tutto" quando solo alcune voci sono scelte. Gli screen reader la leggono come "parzialmente selezionata".'],
        ['onChange', 'Evento React della checkbox: lo stato nuovo è in `event.target.checked`. Non arriva se la checkbox è disabled o readonly.'],
        ['disabled', 'Disabilitata (State = disabled): casella e label al 50%.'],
        ['readOnly', 'Sola lettura (State = readonly). In HTML una checkbox non può essere readonly: con `readOnly` resta raggiungibile con Tab, ha `aria-readonly` e click e Spazio non la cambiano.'],
        ['validation', '`"valid"` o `"invalid"` (State = valid / invalid): colora casella e label; `invalid` imposta anche `aria-invalid`.'],
        ['name, value', 'Nome e valore inviati nel form quando è spuntata.'],
        ['id, className, ref', 'id della casella (se manca viene generato), classe CSS in più sul contenitore, riferimento all\'`<input>`.'],
      ],
      `const [accetto, setAccetto] = useState(false);

<Checkbox
  label="Accetto le condizioni"
  name="condizioni"
  checked={accetto}
  onChange={e => setAccetto(e.target.checked)}
/>`,
    ),
    docs: {
      description: {
        component:
          'Checkbox del DS, costruita su `.form-check` di Bootstrap 5.3 con un vero `<input type="checkbox">`. Proprietà allineate al componente Figma **Checkbox** (Label, Checked, State). ' +
          'Il focus lo gestisce il browser e si prova con Tab. Cliccando la label la casella si spunta.',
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
      <div className="d-flex gap-3" style={{ paddingLeft: 112 }}>
        {STATES.map(s => <code key={s} style={{ width: 96 }}>{s}</code>)}
      </div>
      {CHECKED.map(checked => (
        <div key={checked} className="d-flex align-items-center gap-3">
          <code style={{ width: 96 }}>{checked}</code>
          {STATES.map(state => (
            <div key={state} style={{ width: 96 }}>
              <View
                {...args}
                checkedState={checked}
                state={state === 'focus' ? 'default' : state}
                className={state === 'focus' ? 'is-focus' : undefined}
                label="Label"
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

const ITEMS = ['Value 1', 'Value 2', 'Value 3'];
function IndeterminateDemo() {
  const [checked, setChecked] = useState<string[]>(['Value 2']);
  const all = checked.length === ITEMS.length;
  return (
    <div className="d-flex flex-column gap-1">
      <Checkbox
        label="Seleziona tutto"
        checked={all}
        indeterminate={checked.length > 0 && !all}
        onChange={() => setChecked(all ? [] : ITEMS)}
      />
      <div className="d-flex flex-column gap-1 ps-4">
        {ITEMS.map(item => (
          <Checkbox
            key={item}
            label={item}
            checked={checked.includes(item)}
            onChange={e => setChecked(c => (e.target.checked ? [...c, item] : c.filter(x => x !== item)))}
          />
        ))}
      </div>
    </div>
  );
}

/** Indeterminata: "Seleziona tutto" quando solo alcune voci sono spuntate. */
export const Indeterminata: Story = {
  tags: ['!dev'],
  render: () => <IndeterminateDemo />,
};

export const LabelLunga: Story = {
  tags: ['!dev'],
  name: 'Label su più righe',
  args: { label: 'Dichiaro che le informazioni inserite sono corrette e complete, e che i giustificativi sono disponibili per eventuali controlli.' },
  decorators: [Story => <div style={{ width: 320 }}><Story /></div>],
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

export const TestClick: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · click, label e Spazio',
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole('checkbox', { name: 'Label' });
    await step('Il click spunta e toglie la spunta', async () => {
      await userEvent.click(box);
      await expect(box).toBeChecked();
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
    await step('Il click sulla label cambia la casella', async () => {
      await userEvent.click(canvas.getByText('Label'));
      await expect(box).not.toBeChecked();
    });
    await step('Con Tab ci si arriva e Spazio la spunta', async () => {
      (document.activeElement as HTMLElement | null)?.blur();
      await userEvent.tab();
      await expect(box).toHaveFocus();
      await userEvent.keyboard(' ');
      await expect(box).toBeChecked();
      await expect(args.onChange).toHaveBeenCalledTimes(3);
    });
  },
};

export const TestIndeterminata: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · indeterminata',
  args: { checkedState: 'indeterminate' },
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: 'Label' });
    await expect(box).toBePartiallyChecked(); // letta come "parzialmente selezionata"
  },
};

export const TestSolaLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · sola lettura',
  args: { state: 'readonly', checkedState: 'checked' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole('checkbox', { name: 'Label' });
    await expect(box).toHaveAttribute('aria-readonly', 'true');
    await userEvent.click(box);
    await userEvent.click(canvas.getByText('Label'));
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.tab();
    await expect(box).toHaveFocus(); // resta raggiungibile con Tab
    await userEvent.keyboard(' ');
    await expect(box).toBeChecked(); // non è cambiata
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const TestDisabilitata: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · disabilitata',
  args: { state: 'disabled' },
  play: async ({ canvasElement, args }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: 'Label' });
    await expect(box).toBeDisabled();
    box.click(); // il click su una checkbox disabilitata non fa nulla
    await expect(box).not.toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const TestNonValida: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · non valida',
  args: { state: 'invalid' },
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: 'Label' });
    await expect(box).toHaveAttribute('aria-invalid', 'true');
  },
};
