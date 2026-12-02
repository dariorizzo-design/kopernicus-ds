import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Textarea } from './Textarea';
import type { InputFieldSize, InputFieldValidation } from '../InputField/InputField';
import { devDocs, hideFromControls } from '../../storybook/devDocs';
import { FIELD_STATE_DEV_ROWS, FIELD_STATES, fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const SIZES: InputFieldSize[] = ['sm', 'md', 'lg'];
const STATES = ['default', 'focus', 'disabled', 'readonly', 'valid', 'invalid'] as const;
type State = (typeof STATES)[number];

/** Textarea con il controllo State di Figma (un solo select al posto di disabled / readOnly / validation). */
type Args = ComponentProps<typeof Textarea> & { state?: FieldState };
function View({ state, ...props }: Args) {
  return <Textarea {...fieldStateProps(state)} {...props} />;
}
View.displayName = 'Textarea';

// Il pannello Controls mostra solo le proprietà di Figma, con i nomi comuni a tutto il DS e nell'ordine di Figma
// (Show Label in cima). Niente `component`: così l'ordine è quello scritto qui e State raccoglie più prop.
const meta = {
  title: 'Componenti/Form/Textarea',
  args: {
    showLabel: true,
    label: 'Note',
    helpText: 'Facoltative',
    feedback: 'Scrivi almeno una riga.',
    size: 'md',
    state: 'default',
    placeholder: 'Placeholder',
    defaultValue: '',
    onChange: fn(),
  },
  argTypes: {
    showLabel: { name: 'Show Label', description: 'Label visibile. Se spenta resta per gli screen reader.', control: 'boolean' },
    label: { name: 'Label', description: 'Testo della label. Obbligatorio: è il nome accessibile del campo.', control: 'text' },
    helpText: { name: 'Help text', description: 'Testo d\'aiuto sotto il campo.', control: 'text' },
    feedback: { name: 'Feedback text', description: 'Messaggio mostrato con State = valid / invalid, al posto dell\'aiuto.', control: 'text' },
    size: { name: 'Size', description: 'Taglia del campo.', control: { type: 'select' }, options: SIZES },
    state: stateControl(FIELD_STATES, 'Stato del campo. Hover e focus li gestisce il browser (si provano con il mouse e con Tab).'),
    placeholder: { name: 'Placeholder', description: 'Testo mostrato quando il campo è vuoto.', control: 'text' },
    defaultValue: { name: 'Value', description: 'Testo iniziale del campo.', control: 'text' },
    ...hideFromControls('onChange'),
  },
  decorators: [Story => <div style={{ width: 320 }}><Story /></div>],
  // Cambiando "Value" il campo si ricrea, così il valore iniziale si aggiorna
  render: args => <View key={String(args.defaultValue)} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ...FIELD_STATE_DEV_ROWS,
        ['rows', 'Righe visibili (predefinito 3, come in Figma). Il campo si allunga solo in verticale, trascinando la maniglia.'],
        ['value', 'Testo, quando è la pagina a gestirlo (insieme a `onChange`). Per un testo iniziale basta `defaultValue` (Value).'],
        ['onChange', 'Evento React della textarea: il nuovo testo è in `event.target.value`.'],
        ['name', 'Nome del campo nel form.'],
        ['id', 'id del campo; se manca viene generato. La label punta a questo id.'],
        ['required', 'Campo obbligatorio (attributo HTML). Il messaggio d\'errore si mostra con `validation="invalid"` e `feedback`.'],
        ['className', 'Classe CSS in più sul contenitore del componente.'],
        ['aria-describedby', 'id di altri testi che descrivono il campo, oltre alla riga d\'aiuto.'],
        ['ref', 'Riferimento all\'elemento `<textarea>`.'],
        ['…', 'Gli altri attributi della textarea (`maxLength`, `onBlur`...) passano alla `<textarea>`.'],
      ],
      `const [note, setNote] = useState('');

<Textarea
  label="Note"
  name="note"
  maxLength={500}
  value={note}
  onChange={e => setNote(e.target.value)}
/>`,
    ),
    docs: {
      description: {
        component:
          'Area di testo con label e riga d\'aiuto, costruita su `.form-label`, `.form-control` e `.form-text` di Bootstrap 5.3. Proprietà allineate al componente Figma **Textarea** ' +
          '(Show Label, Label, Help text, Feedback text, Size, State, Placeholder, Value). Hover e focus li gestisce il browser. ' +
          'È alta 3 righe e si allunga solo in verticale (in sola lettura non si ridimensiona). Con State = valid / invalid il Feedback text prende il posto dell\'aiuto; ' +
          'la riga d\'aiuto c\'è solo quando ha un testo. Più campi insieme vanno nella griglia dei form (`kp-form-grid`, 16 px tra i campi).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    label: "Label",
    helpText: "Help text"
  }
};

export const Taglie: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-column gap-3">
      {SIZES.map(size => <View key={size} {...args} size={size} label={`Taglia ${size}`} />)}
    </div>
  ),
};

export const Validazione: Story = {
  tags: ['!dev'],
  args: { defaultValue: 'Value' },
  render: args => (
    <div className="d-flex flex-column gap-3">
      {(['valid', 'invalid'] as InputFieldValidation[]).map(validation => (
        <View
          key={validation}
          {...args}
          validation={validation}
          label={validation === 'valid' ? 'Note (valide)' : 'Note (non valide)'}
          feedback={validation === 'valid' ? 'Va bene.' : 'Scrivi almeno una riga.'}
        />
      ))}
    </div>
  ),
};

export const SenzaLabel: Story = {
  tags: ['!dev'],
  name: 'Senza label visibile',
  args: { showLabel: false, label: 'Messaggio', placeholder: 'Scrivi un messaggio', helpText: undefined },
};

const stateProps = (state: State) => ({
  className: state === 'focus' ? 'is-focus' : undefined,
  disabled: state === 'disabled',
  readOnly: state === 'readonly',
  validation: state === 'valid' || state === 'invalid' ? state : undefined,
});

/** Tutti gli stati affiancati, per confrontarli con le varianti State × Content di Figma.
 *  Il focus è forzato con storybook-addon-pseudo-states. */
export const Stati: Story = {
  tags: ['!dev'],
  decorators: [Story => <div style={{ width: 'max-content' }}><Story /></div>],
  parameters: { layout: 'padded', pseudo: { focus: ['.is-focus .kp-field__control'] } },
  render: args => (
    <div className="d-flex flex-column gap-4">
      {(['empty', 'filled'] as const).map(content => (
        <div key={content} className="d-flex align-items-start gap-3">
          <code style={{ width: 56 }}>{content}</code>
          {STATES.map(state => (
            <div key={state} style={{ width: 200 }}>
              <View {...args} {...stateProps(state)} label={state} defaultValue={content === 'filled' ? 'Value' : ''} />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

export const TestDigitazione: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · label e digitazione su più righe',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Note' });
    await userEvent.click(canvas.getByText('Note'));
    await expect(field).toHaveFocus(); // il click sulla label porta nel campo
    await userEvent.type(field, 'Prima riga{Enter}Seconda riga');
    await expect(field).toHaveValue('Prima riga\nSeconda riga'); // Invio va a capo, non invia il form
    await expect(args.onChange).toHaveBeenCalled();
    await expect(field).toHaveAccessibleDescription('Facoltative');
    await expect(field).toHaveAttribute('rows', '3');
  },
};

export const TestNonValido: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · non valido',
  args: { state: 'invalid', defaultValue: 'x' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Note' });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    // Il feedback prende il posto dell'aiuto ed è la descrizione del campo
    await expect(field).toHaveAccessibleDescription('Scrivi almeno una riga.');
  },
};

export const TestDisabilitato: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · disabilitato',
  args: { state: 'disabled', defaultValue: 'Value' },
  play: async ({ canvasElement, args }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Note' });
    await expect(field).toBeDisabled();
    await userEvent.type(field, 'x');
    await expect(field).toHaveValue('Value');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const TestSolaLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · sola lettura',
  args: { state: 'readonly', defaultValue: 'Value' },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Note' });
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.tab();
    await expect(field).toHaveFocus(); // readonly resta raggiungibile con la tastiera
    await userEvent.keyboard('x');
    await expect(field).toHaveValue('Value');
  },
};
