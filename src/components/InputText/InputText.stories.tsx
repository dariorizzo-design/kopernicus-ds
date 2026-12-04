import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { InputText } from './InputText';
import type { InputFieldSize, InputFieldValidation } from '../InputField/InputField';
import { devDocs, hideFromControls } from '../../storybook/devDocs';
import { FIELD_STATE_DEV_ROWS, FIELD_STATES, fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const SIZES: InputFieldSize[] = ['sm', 'md', 'lg'];
const STATES = ['default', 'focus', 'disabled', 'readonly', 'valid', 'invalid'] as const;
type State = (typeof STATES)[number];

/** Input Text con il controllo State di Figma (un solo select al posto di disabled / readOnly / validation). */
type Args = ComponentProps<typeof InputText> & { state?: FieldState };
function View({ state, ...props }: Args) {
  return <InputText {...fieldStateProps(state)} {...props} />;
}
View.displayName = 'InputText';

// Il pannello Controls mostra solo le proprietà di Figma, con i nomi comuni a tutto il DS e nell'ordine di Figma
// (Show Label in cima: accende o spegne la label).
// (Niente `component`: così l'ordine è quello scritto qui e il controllo State può raccogliere più prop.)
const meta = {
  title: 'Componenti/Form/Input Text',
  args: {
    showLabel: true,
    label: 'Nome',
    helpText: 'Come compare sul documento',
    feedback: 'Inserisci un nome valido.',
    size: 'md',
    state: 'default',
    placeholder: 'Es. Mario Rossi',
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
    defaultValue: { name: 'Value', description: 'Valore iniziale del campo.', control: 'text' },
    ...hideFromControls('onChange'),
  },
  decorators: [Story => <div style={{ width: 320 }}><Story /></div>],
  // Cambiando "Value" il campo si ricrea, così il valore iniziale si aggiorna
  render: args => <View key={String(args.defaultValue)} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ...FIELD_STATE_DEV_ROWS,
        ['type', 'Tipo HTML dell\'input: `text` (predefinito), `email`, `password`, `tel`, `number`, `url`, `search`.'],
        ['icon, iconColor', 'Icona Lucide a sinistra, dentro il campo, e suo colore. Per un simbolo che descrive il campo (€, un orologio, una lente). Un addon attaccato al campo (Input Group) è invece per le azioni, come aprire un calendario o scaricare un file.'],
        ['value', 'Valore, quando è la pagina a gestirlo (insieme a `onChange`). Per un valore iniziale basta `defaultValue` (Value).'],
        ['onChange', 'Evento React dell\'input: il nuovo valore è in `event.target.value`.'],
        ['name', 'Nome del campo nel form.'],
        ['id', 'id del campo; se manca viene generato. La label punta a questo id.'],
        ['required', 'Campo obbligatorio (attributo HTML). Il messaggio d\'errore si mostra con `validation="invalid"` e `feedback`.'],
        ['className', 'Classe CSS in più sul contenitore del componente.'],
        ['aria-describedby', 'id di altri testi che descrivono il campo, oltre alla riga d\'aiuto.'],
        ['ref', 'Riferimento all\'elemento `<input>`.'],
        ['…', 'Gli altri attributi dell\'input (`autoComplete`, `maxLength`, `inputMode`, `onBlur`...) passano all\'`<input>`.'],
      ],
      `const [nome, setNome] = useState('');

<InputText
  label="Nome"
  name="nome"
  autoComplete="given-name"
  value={nome}
  onChange={e => setNome(e.target.value)}
/>`,
    ),
    docs: {
      description: {
        component:
          'Campo di testo con label e riga d\'aiuto, costruito su `.form-label`, `.form-control` e `.form-text` di Bootstrap 5.3. Proprietà allineate al componente Figma **Input Text** ' +
          '(Show Label, Label, Help text, Feedback text, Size, State, Placeholder, Value). Hover e focus li gestisce il browser. ' +
          'Con State = valid / invalid il Feedback text prende il posto dell\'aiuto; la riga d\'aiuto c\'è solo quando ha un testo. Più campi insieme vanno nella griglia dei form (`kp-form-grid`, 16 px tra i campi).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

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
  args: { defaultValue: 'Mario Rossi' },
  render: args => (
    <div className="d-flex flex-column gap-3">
      {(['valid', 'invalid'] as InputFieldValidation[]).map(validation => (
        <View
          key={validation}
          {...args}
          validation={validation}
          label={validation === 'valid' ? 'Nome (valido)' : 'Nome (non valido)'}
          feedback={validation === 'valid' ? 'Va bene.' : 'Inserisci un nome valido.'}
        />
      ))}
    </div>
  ),
};

export const SenzaLabel: Story = {
  tags: ['!dev'],
  name: 'Senza label visibile',
  args: { showLabel: false, label: 'Cerca dipendente', placeholder: 'Cerca dipendente', helpText: undefined, type: 'search' },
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
              <View
                {...args}
                {...stateProps(state)}
                label={state}
                defaultValue={content === 'filled' ? 'Mario Rossi' : ''}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

export const TestLabel: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · label e digitazione',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Nome' });
    await userEvent.click(canvas.getByText('Nome'));
    await expect(field).toHaveFocus(); // il click sulla label porta nel campo
    await userEvent.type(field, 'Anna');
    await expect(field).toHaveValue('Anna');
    await expect(args.onChange).toHaveBeenCalled();
    await expect(field).toHaveAccessibleDescription('Come compare sul documento');
  },
};

export const TestNonValido: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · non valido',
  args: { validation: 'invalid', defaultValue: 'x' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Nome' });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    // Il feedback prende il posto dell'aiuto ed è la descrizione del campo
    await expect(field).toHaveAccessibleDescription('Inserisci un nome valido.');
    await expect(canvas.queryByText('Come compare sul documento')).toBeNull();
  },
};

export const TestSenzaLabel: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · senza label visibile',
  args: { showLabel: false, helpText: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // La label non si vede ma dà comunque il nome al campo; senza aiuto non c'è descrizione
    const field = canvas.getByRole('textbox', { name: 'Nome' });
    await expect(canvas.getByText('Nome')).toHaveClass('visually-hidden');
    await expect(field).not.toHaveAttribute('aria-describedby');
  },
};

export const TestDisabilitato: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · disabilitato',
  args: { disabled: true, defaultValue: 'Mario Rossi' },
  play: async ({ canvasElement, args }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Nome' });
    await expect(field).toBeDisabled();
    await userEvent.type(field, 'x');
    await expect(field).toHaveValue('Mario Rossi');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};
