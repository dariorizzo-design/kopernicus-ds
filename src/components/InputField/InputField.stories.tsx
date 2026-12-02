import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Briefcase, Calendar, Clock, FileText, MapPin, User } from 'lucide-react';
import { InputField, type InputFieldSize, type InputFieldType, type InputFieldValidation } from './InputField';
import { devDocs, hideFromControls } from '../../storybook/devDocs';
import { FIELD_STATE_DEV_ROWS, FIELD_STATES, fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const icons = { Nessuna: undefined, Calendar, Briefcase, Clock, FileText, MapPin, User };

const TYPES: InputFieldType[] = ['text', 'select', 'textarea'];
const SIZES: InputFieldSize[] = ['sm', 'md', 'lg'];
const VALIDATIONS: (InputFieldValidation | undefined)[] = [undefined, 'valid', 'invalid'];

/** Opzioni anonime del select: il valore è uguale al testo, così "Value" funziona per tutti i tipi. */
const options = ['Value 1', 'Value 2', 'Value 3'].map(v => ({ value: v, label: v }));
const sampleValue = { text: 'Value', select: 'Value 1', textarea: 'Value' } as const;

/** Input Field con il controllo State di Figma (un solo select al posto di disabled / readOnly / validation). */
type Args = ComponentProps<typeof InputField> & { state?: FieldState };
function View({ state, ...props }: Args) {
  return <InputField {...fieldStateProps(state)} {...props} />;
}
View.displayName = 'InputField';

// Componente base: serve a costruire Input Text, Select e Textarea e non si usa da solo (non è esportato).
// Si mostra in Storybook per confrontarlo con la pagina Input Field di Figma.
// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma (niente `component`).
const meta = {
  title: 'Componenti/Form/Base/Input Field',
  args: {
    placeholder: 'Placeholder',
    defaultValue: '',
    icon: undefined,
    type: 'text',
    size: 'md',
    state: 'default',
    'aria-label': 'Campo di esempio',
    options,
    onChange: fn(),
  },
  argTypes: {
    placeholder: { name: 'Placeholder', description: 'Testo mostrato quando il campo è vuoto.', control: 'text' },
    defaultValue: { name: 'Value', description: 'Valore iniziale (per il select: Value 1, Value 2, Value 3).', control: 'text' },
    icon: { name: 'Icon', description: 'Icona a sinistra, solo con Type = select (Show Icon + Icon in Figma).', options: Object.keys(icons), mapping: icons, control: { type: 'select' } },
    type: { name: 'Type', description: 'Tipo di controllo: testo, select o area di testo.', control: { type: 'select' }, options: TYPES },
    size: { name: 'Size', description: 'Taglia del campo.', control: { type: 'select' }, options: SIZES },
    state: stateControl(FIELD_STATES, 'Stato del campo. Hover e focus li gestisce il browser (si provano con il mouse e con Tab).'),
    ...hideFromControls('aria-label', 'options', 'onChange'),
  },
  decorators: [Story => <div style={{ width: 320 }}><Story /></div>],
  // Cambiando "Value" o il tipo il campo si ricrea, così il valore iniziale si aggiorna
  render: args => <View key={`${args.type}-${String(args.defaultValue)}`} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['type', '`text`, `select` o `textarea` (Type).'],
        ...FIELD_STATE_DEV_ROWS,
        ['icon', 'Icona a sinistra, solo per `type="select"` (Show Icon + Icon).'],
        ['options', 'Per `type="select"`: le opzioni `{ value, label }`, servono a mostrare il testo dell\'opzione scelta. La lista aperta è del Select.'],
        ['inputType', 'Tipo HTML dell\'input quando `type="text"` (`email`, `password`...).'],
        ['rows', 'Righe della textarea (predefinito 3, come in Figma).'],
        ['aria-*, id, name, ...', 'Gli altri attributi passano al controllo. Da solo il campo non ha label: Input Text, Select e Textarea la collegano con `id`.'],
      ],
      `// Non si usa da solo: è dentro questi componenti
<InputText label="Nome" />
<Select label="Tipo" options={[{ value: '1', label: 'Value 1' }]} />`,
    ),
    docs: {
      description: {
        component:
          '**Componente base: serve a costruire Input Text, Select e Textarea e non va usato da solo** (non è esportato dalla libreria: da solo non ha label, testo d\'aiuto né messaggio di validazione). ' +
          'È il campo dei form costruito su `.form-control` / `.form-select` di Bootstrap 5.3, con le proprietà del componente Figma **Input Field** (Placeholder, Value, Icon, Type, Size, State). ' +
          'Hover e focus li gestisce il browser.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Tipi: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-column gap-3">
      {TYPES.map(type => (
        <View key={type} {...args} type={type} aria-label={`Campo ${type}`} />
      ))}
    </div>
  ),
};

export const Taglie: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-column gap-3">
      {SIZES.map(size => (
        <View key={size} {...args} size={size} placeholder={`Taglia ${size}`} aria-label={`Taglia ${size}`} />
      ))}
    </div>
  ),
};

export const SelectConIcona: Story = {
  tags: ['!dev'],
  name: 'Select con icona',
  args: { type: 'select', icon: Briefcase, placeholder: 'Tipo di giustificativo', 'aria-label': 'Tipo di giustificativo' },
  render: args => (
    <div className="d-flex flex-column gap-3">
      {SIZES.map(size => (
        <View key={size} {...args} size={size} aria-label={`${args['aria-label']} ${size}`} />
      ))}
    </div>
  ),
};

const STATES = ['default', 'focus', 'disabled', 'readonly', 'valid', 'invalid'] as const;
type State = (typeof STATES)[number];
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
    <div className="d-flex flex-column gap-3">
      <div className="d-flex gap-3" style={{ paddingLeft: 112 }}>
        {STATES.map(s => <code key={s} style={{ width: 180 }}>{s}</code>)}
      </div>
      {TYPES.flatMap(type =>
        (['empty', 'filled'] as const).map(content => (
          <div key={type + content} className="d-flex align-items-start gap-3">
            <code style={{ width: 96 }}>{type} · {content}</code>
            {STATES.map(state => {
              const { className, ...props } = stateProps(state);
              return (
                <div key={state} style={{ width: 180 }}>
                  <View
                    {...args}
                    {...props}
                    className={className}
                    type={type}
                    defaultValue={content === 'filled' ? sampleValue[type] : ''}
                    aria-label={`${type} ${content} ${state}`}
                  />
                </div>
              );
            })}
          </div>
        )),
      )}
    </div>
  ),
};

export const Validazione: Story = {
  tags: ['!dev'],
  args: { defaultValue: 'Value' },
  render: args => (
    <div className="d-flex flex-column gap-3">
      {VALIDATIONS.map(validation => (
        <View key={validation ?? 'none'} {...args} validation={validation} aria-label={`Validazione ${validation ?? 'nessuna'}`} />
      ))}
    </div>
  ),
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

export const TestDigitazione: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · digitazione',
  play: async ({ canvasElement, args }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Campo di esempio' });
    await userEvent.type(field, 'Ciao');
    await expect(field).toHaveValue('Ciao');
    await expect(args.onChange).toHaveBeenCalled();
  },
};

export const TestDisabilitato: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · disabilitato',
  args: { disabled: true, defaultValue: 'Value' },
  play: async ({ canvasElement, args }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Campo di esempio' });
    await expect(field).toBeDisabled();
    await userEvent.type(field, 'x');
    await expect(field).toHaveValue('Value');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const TestSolaLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · sola lettura',
  args: { readOnly: true, defaultValue: 'Value' },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Campo di esempio' });
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.tab();
    await expect(field).toHaveFocus(); // readonly resta raggiungibile con la tastiera
    await userEvent.keyboard('x');
    await expect(field).toHaveValue('Value');
  },
};

export const TestNonValido: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · non valido',
  args: { validation: 'invalid' },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Campo di esempio' });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
  },
};

export const TestSelect: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · select',
  args: { type: 'select', icon: Calendar, name: 'giustificativo' },
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole('combobox', { name: 'Campo di esempio' });
    const hidden = canvasElement.querySelector('input[type="hidden"][name="giustificativo"]');
    await step('Senza valore mostra il placeholder', async () => {
      await expect(select).toHaveTextContent('Placeholder');
      await expect(select).toHaveAttribute('aria-expanded', 'false');
      await expect(hidden).toHaveValue('');
    });
    // La lista e la tastiera sono del Select: qui si verifica solo il campo
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const TestSelectValore: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · select con valore',
  args: { type: 'select', defaultValue: 'Value 2', name: 'giustificativo' },
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox', { name: 'Campo di esempio' });
    await expect(select).toHaveTextContent('Value 2');
    await expect(canvasElement.querySelector('input[type="hidden"][name="giustificativo"]')).toHaveValue('Value 2');
  },
};

export const TestSelectSolaLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · select in sola lettura',
  args: { type: 'select', readOnly: true, defaultValue: 'Value 3', name: 'giustificativo' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Mostra il testo dell'opzione scelta, senza freccia, e invia il valore con un campo nascosto
    const field = canvas.getByRole('textbox', { name: 'Campo di esempio' });
    await expect(field).toHaveValue('Value 3');
    await expect(field).toHaveAttribute('readonly');
    await expect(canvas.queryByRole('combobox')).toBeNull();
    const hidden = canvasElement.querySelector('input[type="hidden"][name="giustificativo"]');
    await expect(hidden).toHaveValue('Value 3');
  },
};
