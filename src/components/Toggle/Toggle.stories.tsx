import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Toggle } from './Toggle';
import { devDocs, hideFromControls } from '../../storybook/devDocs';
import { fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const CHECKED = ['off', 'on'] as const;
type Checked = (typeof CHECKED)[number];
/** Stati del Toggle in Figma: niente valid / invalid. */
const TOGGLE_STATES = ['default', 'disabled', 'readonly'] as const;

type Args = ComponentProps<typeof Toggle> & { checkedState?: Checked; state?: FieldState };
function View({ checkedState = 'off', state, ...props }: Args) {
  return <Toggle {...fieldStateProps(state)} defaultChecked={checkedState === 'on'} {...props} />;
}
View.displayName = 'Toggle';

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma (Label, Checked, State).
const meta = {
  title: 'Componenti/Form/Toggle',
  args: { label: 'Label', checkedState: 'off', state: 'default', onChange: fn() },
  argTypes: {
    label: { name: 'Label', description: 'Testo accanto all\'interruttore. Obbligatorio: è il nome accessibile.', control: 'text' },
    checkedState: { name: 'Checked', description: 'Interruttore acceso (on) o spento (off).', control: { type: 'select' }, options: CHECKED },
    state: stateControl(TOGGLE_STATES, 'Stato dell\'interruttore. Il focus si prova con Tab.'),
    ...hideFromControls('onChange'),
  },
  render: args => <View key={args.checkedState} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['checked', 'Acceso, quando è la pagina a gestirlo (insieme a `onChange`). Per lo stato iniziale basta `defaultChecked` (Checked = on).'],
        ['onChange', 'Evento React: lo stato nuovo è in `event.target.checked`. Non arriva se è disabled o readonly.'],
        ['disabled', 'Disabilitato (State = disabled): interruttore e label al 50%.'],
        ['readOnly', 'Sola lettura (State = readonly): resta raggiungibile con Tab, ha `aria-readonly`, click e Spazio non lo cambiano.'],
        ['name, value, id, className, ref', 'Come per la checkbox: nome e valore nel form, id (se manca viene generato), classe CSS in più, riferimento all\'`<input>`.'],
      ],
      `const [notifiche, setNotifiche] = useState(true);

<Toggle label="Notifiche via email" checked={notifiche} onChange={e => setNotifiche(e.target.checked)} />`,
    ),
    docs: {
      description: {
        component:
          'Interruttore del DS, costruito su `.form-switch` di Bootstrap 5.3 con `<input type="checkbox" role="switch">`: gli screen reader lo leggono come interruttore attivo / disattivo. ' +
          'Proprietà allineate al componente Figma **Toggle** (Label, Checked, State). Il pallino scorre con un\'animazione breve, spenta per chi ha chiesto meno movimento.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const STATES = ['default', 'focus', 'disabled', 'readonly'] as const;

/** Tutti gli stati affiancati, come le varianti Checked × State di Figma. Il focus è forzato con storybook-addon-pseudo-states. */
export const Stati: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded', pseudo: { focusVisible: ['.is-focus .kp-check__input'] } },
  render: args => (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex gap-3" style={{ paddingLeft: 64 }}>
        {STATES.map(s => <code key={s} style={{ width: 112 }}>{s}</code>)}
      </div>
      {CHECKED.map(checked => (
        <div key={checked} className="d-flex align-items-center gap-3">
          <code style={{ width: 48 }}>{checked}</code>
          {STATES.map(state => (
            <div key={state} style={{ width: 112 }}>
              <View
                {...args}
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

export const TestInterruttore: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · click, label e Spazio',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('switch', { name: 'Label' });
    await expect(toggle).not.toBeChecked();
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await userEvent.click(canvas.getByText('Label'));
    await expect(toggle).not.toBeChecked();
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(toggle).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(3);
  },
};

export const TestSolaLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · sola lettura e disabilitato',
  args: { state: 'readonly', checkedState: 'on' },
  play: async ({ canvasElement, args }) => {
    const toggle = within(canvasElement).getByRole('switch', { name: 'Label' });
    await expect(toggle).toHaveAttribute('aria-readonly', 'true');
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};
