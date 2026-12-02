import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { OtpField, type OtpFieldLength } from './OtpField';
import { devDocs, hideFromControls } from '../../storybook/devDocs';
import { fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const LENGTHS: OtpFieldLength[] = [4, 6];
const OTP_STATES = ['default', 'disabled', 'valid', 'invalid'] as const satisfies readonly FieldState[];
const FIGMA_STATES = ['default', 'focus', 'disabled', 'valid', 'invalid'] as const;
/** Cifre d'esempio di Figma: 4 8 2 1 9 3. */
const SAMPLE = '482193';

/** OTP Field con il controllo State di Figma (un solo select al posto di disabled / validation). */
type Args = ComponentProps<typeof OtpField> & { state?: FieldState };
function View({ state, ...props }: Args) {
  return <OtpField {...fieldStateProps(state)} {...props} />;
}
View.displayName = 'OtpField';

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma.
const meta = {
  title: 'Componenti/Form/OTP Field',
  args: {
    showLabel: true,
    label: 'Codice di verifica',
    helpText: 'Inserisci il codice che hai ricevuto.',
    feedback: 'Messaggio di feedback sul codice.',
    length: 4,
    state: 'default',
    defaultValue: '',
    onChange: fn(),
    onComplete: fn(),
  },
  argTypes: {
    showLabel: { name: 'Show Label', description: 'Label visibile. Se spenta resta per gli screen reader.', control: 'boolean' },
    label: { name: 'Label', description: 'Testo della label. Obbligatorio: è il nome accessibile del campo.', control: 'text' },
    helpText: { name: 'Help text', description: 'Testo d\'aiuto sotto le caselle (vuoto = Show Help text spento).', control: 'text' },
    feedback: { name: 'Feedback text', description: 'Messaggio mostrato con State = valid / invalid, al posto dell\'aiuto.', control: 'text' },
    length: { name: 'Length', description: 'Numero di cifre.', control: { type: 'inline-radio' }, options: LENGTHS },
    state: stateControl(OTP_STATES, 'Stato del campo. Il focus lo gestisce il browser (si prova cliccando o con Tab).'),
    defaultValue: { name: 'Value', description: 'Codice iniziale (solo cifre).', control: 'text' },
    ...hideFromControls('onChange', 'onComplete'),
  },
  // Cambiando "Value" o "Length" il campo si ricrea, così il valore iniziale si aggiorna
  render: args => <View key={`${args.length}-${args.defaultValue}`} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['disabled', 'Campo disabilitato (State = disabled).'],
        ['validation', '`"valid"` o `"invalid"` (State = valid / invalid); `invalid` imposta anche `aria-invalid`. Il testo va in `feedback`.'],
        ['value', 'Codice, quando è la pagina a gestirlo (insieme a `onChange`). Per un codice iniziale basta `defaultValue` (Value).'],
        ['onChange', 'Chiamata a ogni modifica con il codice come stringa di sole cifre (es. `"482"`), non con l\'evento.'],
        ['onComplete', 'Chiamata quando sono state inserite tutte le cifre: per esempio per inviare il codice senza un bottone.'],
        ['name', 'Nome del campo nel form: il codice si invia come un normale campo di testo.'],
        ['id', 'id del campo; se manca viene generato. La label punta a questo id.'],
        ['autoComplete', 'Predefinito `one-time-code`: iPhone e Android propongono il codice ricevuto via SMS sopra la tastiera.'],
        ['autoFocus', 'Focus appena la pagina si apre (es. nella schermata di verifica).'],
        ['className', 'Classe CSS in più sul contenitore del componente.'],
        ['ref', 'Riferimento all\'elemento `<input>`.'],
      ],
      `const [codice, setCodice] = useState('');

<OtpField
  label="Codice di verifica"
  helpText="Inserisci il codice che ti abbiamo inviato via SMS."
  length={6}
  value={codice}
  onChange={setCodice}
  onComplete={verifica}
/>`,
    ),
    docs: {
      description: {
        component:
          'Campo per il codice di verifica (Figma: **OTP Field**): label, una casella per cifra e riga d\'aiuto. ' +
          'È un unico campo di testo con le caselle disegnate sopra: si scrive e si cancella dall\'ultima cifra, si può incollare tutto il codice ' +
          'e su mobile si apre la tastiera numerica con il codice dell\'SMS proposto sopra. Accetta solo cifre. ' +
          'Con il focus si evidenzia la casella da riempire. ' +
          'Proprietà allineate al componente Figma (Show Label, Label text, Help text, Feedback text, Length, State).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** 4 e 6 cifre. */
export const Lunghezze: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-column gap-3">
      {LENGTHS.map(length => <View key={length} {...args} length={length} label={`${length} cifre`} />)}
    </div>
  ),
};

/** Tutti gli stati affiancati, come le varianti State di Figma. Il focus è forzato con storybook-addon-pseudo-states. */
export const Stati: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded', pseudo: { focus: ['.is-focus .kp-otp-field__input'] } },
  render: args => (
    <div className="d-flex flex-column gap-4">
      {LENGTHS.map(length => (
        <div key={length} className="d-flex flex-wrap align-items-start gap-4">
          {FIGMA_STATES.map(state => (
            <View
              key={state}
              {...args}
              length={length}
              label={state}
              className={state === 'focus' ? 'is-focus' : undefined}
              disabled={state === 'disabled'}
              validation={state === 'valid' || state === 'invalid' ? state : undefined}
              defaultValue={state === 'focus' ? SAMPLE.slice(0, 3) : state === 'valid' || state === 'invalid' ? SAMPLE : ''}
            />
          ))}
        </div>
      ))}
    </div>
  ),
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

export const TestDigitazione: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · digitazione, cancellazione e codice completo',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Codice di verifica' });
    await expect(field).toHaveAccessibleDescription('Inserisci il codice che hai ricevuto.');
    await expect(field).toHaveAttribute('autocomplete', 'one-time-code');
    await expect(field).toHaveAttribute('inputmode', 'numeric');
    await userEvent.click(canvas.getByText('Codice di verifica'));
    await expect(field).toHaveFocus(); // il click sulla label porta nel campo
    await userEvent.keyboard('4a8 2'); // lettere e spazi si ignorano
    await expect(field).toHaveValue('482');
    await expect(args.onChange).toHaveBeenLastCalledWith('482');
    await userEvent.keyboard('{Backspace}');
    await expect(field).toHaveValue('48');
    await userEvent.keyboard('219');
    await expect(field).toHaveValue('4821'); // oltre la lunghezza non scrive
    await expect(args.onComplete).toHaveBeenCalledTimes(1);
    await expect(args.onComplete).toHaveBeenCalledWith('4821');
    await expect([...canvasElement.querySelectorAll('.kp-otp-field__slot')].map(s => s.textContent)).toEqual(['4', '8', '2', '1']);
  },
};

export const TestIncolla: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · incolla il codice',
  args: { length: 6 },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Codice di verifica' });
    await userEvent.click(field);
    await userEvent.paste('482 193'); // es. copiato dall'SMS con uno spazio
    await expect(field).toHaveValue(SAMPLE);
    await expect(args.onComplete).toHaveBeenCalledWith(SAMPLE);
  },
};

export const TestNonValido: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · non valido',
  args: { state: 'invalid', defaultValue: '4821' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Codice di verifica' });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription('Messaggio di feedback sul codice.');
  },
};
