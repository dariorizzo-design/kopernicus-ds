import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Briefcase, Calendar, Clock, FileText, HeartPulse, MapPin, User } from 'lucide-react';
import { Select, type SelectOption } from './Select';
import type { InputFieldSize, InputFieldValidation } from '../InputField/InputField';
import { devDocs, hideFromControls } from '../../storybook/devDocs';
import { FIELD_STATE_DEV_ROWS, FIELD_STATES, fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const icons = { Nessuna: undefined, Calendar, Briefcase, Clock, FileText, MapPin, User };
const SIZES: InputFieldSize[] = ['sm', 'md', 'lg'];
const STATES = ['default', 'focus', 'disabled', 'readonly', 'valid', 'invalid'] as const;
type State = (typeof STATES)[number];

/** Opzioni anonime, come nel menu del Select in Figma: Value 1, Value 2... */
const OPTIONS_WITH_ICONS: SelectOption[] = [
  { value: 'value-1', label: 'Value 1', icon: Briefcase },
  { value: 'value-2', label: 'Value 2', icon: Clock },
  { value: 'value-3', label: 'Value 3', icon: HeartPulse },
  { value: 'value-4', label: 'Value 4', icon: MapPin },
];
const OPTIONS: SelectOption[] = OPTIONS_WITH_ICONS.map(({ value, label }) => ({ value, label }));

/** Opzioni anonime Value 1 … Value N, con la stessa icona su ogni voce se indicata. */
const makeOptions = (count: number, icon?: SelectOption['icon']): SelectOption[] =>
  Array.from({ length: Math.max(1, count) }, (_, i) => ({ value: `value-${i + 1}`, label: `Value ${i + 1}`, icon }));

/**
 * Select con il controllo State di Figma (un solo select al posto di disabled / readOnly / validation)
 * e le proprietà del Dropdown della lista aperta (Items, Icon). Se la story passa `options`, valgono quelle.
 */
type Args = Omit<ComponentProps<typeof Select>, 'options' | 'multiple' | 'value' | 'defaultValue' | 'onChange'> & {
  options?: SelectOption[];
  state?: FieldState;
  /** Show Checkbox del Dropdown: rende il Select a scelta multipla (`multiple`). */
  dropdownShowCheckbox?: boolean;
  dropdownItems?: number;
  dropdownIcon?: SelectOption['icon'];
  multiple?: boolean;
  /** Value con la scelta singola. */
  defaultValue?: string;
  /** Value con la scelta multipla: le voci spuntate all'inizio. */
  defaultValues?: string[];
  onChange?: (value: string | string[]) => void;
};
function View({ state, dropdownShowCheckbox, dropdownItems = 4, dropdownIcon, options, multiple, defaultValue, defaultValues, onChange, ...props }: Args) {
  const common = { ...fieldStateProps(state), ...props, options: options ?? makeOptions(dropdownItems, dropdownIcon) };
  return (multiple ?? dropdownShowCheckbox) ? (
    <Select {...common} multiple defaultValue={defaultValues ?? (defaultValue ? [defaultValue] : [])} onChange={onChange} />
  ) : (
    <Select {...common} defaultValue={defaultValue} onChange={onChange} />
  );
}
View.displayName = 'Select';

// Il pannello Controls mostra solo le proprietà di Figma, con i nomi comuni a tutto il DS e nell'ordine di Figma
// (Show Label in cima: accende o spegne la label).
// (Niente `component`: così l'ordine è quello scritto qui e il controllo State può raccogliere più prop.)
const meta = {
  title: 'Componenti/Form/Select',
  args: {
    showLabel: true,
    label: 'Tipo di giustificativo',
    helpText: 'Scegli il motivo dell\'assenza',
    feedback: 'Scegli un giustificativo.',
    size: 'md',
    state: 'default',
    placeholder: 'Seleziona',
    defaultValue: '',
    defaultValues: [],
    icon: undefined,
    dropdownShowCheckbox: false,
    dropdownIcon: undefined,
    dropdownItems: 4,
    name: 'giustificativo',
    onChange: fn(),
  },
  argTypes: {
    showLabel: { name: 'Show Label', description: 'Label visibile. Se spenta resta per gli screen reader.', control: 'boolean' },
    label: { name: 'Label', description: 'Testo della label. Obbligatorio: è il nome accessibile del campo.', control: 'text' },
    helpText: { name: 'Help text', description: 'Testo d\'aiuto sotto il campo.', control: 'text' },
    feedback: { name: 'Feedback text', description: 'Messaggio mostrato con State = valid / invalid, al posto dell\'aiuto.', control: 'text' },
    size: { name: 'Size', description: 'Taglia del campo.', control: { type: 'select' }, options: SIZES },
    state: stateControl(FIELD_STATES, 'Stato del campo. Hover e focus li gestisce il browser (si provano con il mouse e con Tab).'),
    placeholder: { name: 'Placeholder', description: 'Testo mostrato finché non si sceglie un\'opzione.', control: 'text' },
    defaultValue: {
      name: 'Value',
      description: 'Opzione scelta all\'inizio.',
      control: { type: 'select', labels: { '': '(vuoto)', ...Object.fromEntries(OPTIONS.map(o => [o.value, o.label])) } },
      options: ['', ...OPTIONS.map(o => o.value)],
      if: { arg: 'dropdownShowCheckbox', truthy: false },
    },
    // Con Show Checkbox (scelta multipla) Value diventa la scelta delle voci spuntate all'inizio
    defaultValues: {
      name: 'Value',
      description: 'Voci spuntate all\'inizio (scelta multipla).',
      control: { type: 'multi-select', labels: Object.fromEntries(OPTIONS.map(o => [o.value, o.label])) },
      options: OPTIONS.map(o => o.value),
      if: { arg: 'dropdownShowCheckbox', truthy: true },
    },
    icon: { name: 'Icon', description: 'Icona a sinistra nel campo (Show Icon + Icon in Figma).', options: Object.keys(icons), mapping: icons, control: { type: 'select' } },
    // Proprietà del Dropdown (la lista aperta), raccolte in un gruppo in fondo al pannello
    dropdownShowCheckbox: { name: 'Show Checkbox', description: 'Checkbox nelle voci: il Select diventa a scelta multipla e la lista resta aperta mentre si spunta.', control: 'boolean', table: { category: 'Dropdown' } },
    dropdownIcon: { name: 'Icon', description: 'Icona accanto a ogni voce della lista (Show Icon + Icon del Dropdown Item).', options: Object.keys(icons), mapping: icons, control: { type: 'select' }, table: { category: 'Dropdown' } },
    dropdownItems: { name: 'Items', description: 'Numero di opzioni nella lista (Value 1, Value 2...). Oltre 6 la lista scorre.', control: { type: 'number', min: 1 }, table: { category: 'Dropdown' } },
    ...hideFromControls('options', 'name', 'onChange', 'multiple'),
  },
  decorators: [Story => <div style={{ width: 320 }}><Story /></div>],
  // Cambiando "Value" il campo si ricrea, così il valore iniziale si aggiorna
  render: args => <View key={`${args.dropdownShowCheckbox}-${String(args.defaultValue)}-${String(args.defaultValues)}`} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ...FIELD_STATE_DEV_ROWS,
        ['multiple', 'Scelta multipla (Show Checkbox del Dropdown): le voci hanno la checkbox, la lista resta aperta mentre si spunta e nel campo compaiono le voci scelte separate da virgola. `value`, `defaultValue` e `onChange` usano un elenco di valori.'],
        ['options', 'Le opzioni della lista: `{ value, label, icon?, iconColor? }` (l\'icona compare accanto alla voce nella lista aperta; `iconColor` la colora, di solito con un token come `var(--kp-event-teal-text)`).'],
        ['scrollToSelected', 'Predefinito `true`: aprendo la lista, scorre fino alla voce scelta. Con `false` si apre sempre dall\'inizio, in ordine, e la voce scelta resta evidenziata anche se non si vede (utile per liste lunghe in ordine alfabetico).'],
        ['icon, iconColor', 'Icona Lucide a sinistra nel campo e suo colore (valore CSS, di solito un token). Senza `iconColor` ha il colore del testo.'],
        ['value', 'Valore scelto, quando è la pagina a gestirlo (insieme a `onChange`). Per un valore iniziale basta `defaultValue` (Value).'],
        ['onChange', 'Riceve il nuovo valore (stringa) quando si sceglie un\'opzione diversa.'],
        ['name', 'Nome del campo nel form: il valore viene inviato con un campo nascosto.'],
        ['id', 'id del campo; se manca viene generato. La label punta a questo id.'],
        ['required', 'Dice agli screen reader che il campo è obbligatorio (`aria-required`). Il controllo del valore mancante si mostra con `validation="invalid"` e `feedback`.'],
        ['className', 'Classe CSS in più sul contenitore del componente.'],
        ['aria-describedby', 'id di altri testi che descrivono il campo, oltre alla riga d\'aiuto.'],
        ['ref', 'Riferimento al campo: il pulsante, oppure l\'input in sola lettura.'],
      ],
      `const [tipo, setTipo] = useState('');

<Select
  label="Tipo di giustificativo"
  name="giustificativo"
  options={[
    { value: 'value-1', label: 'Value 1' },
    { value: 'value-2', label: 'Value 2' },
  ]}
  value={tipo}
  onChange={setTipo}
/>`,
    ),
    docs: {
      description: {
        component:
          'Select del DS: label, campo (aspetto di `.form-select` di Bootstrap 5.3) e riga d\'aiuto, con la lista aperta disegnata dal **Dropdown**. Proprietà allineate al componente Figma **Select** ' +
          '(Show Label, Label, Help text, Feedback text, Size, State, Placeholder, Value, Icon). Hover e focus li gestisce il browser. ' +
          'Segue lo schema ARIA "select-only combobox": frecce, Home/End, ricerca digitando, Invio per scegliere, Esc per chiudere. ' +
          'La lista si apre sotto il campo, o sopra se sotto non c\'è spazio. Con `name` il valore viene inviato nel form.',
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

export const ConIcone: Story = {
  tags: ['!dev'],
  name: 'Con icone',
  args: { icon: Briefcase, options: OPTIONS_WITH_ICONS, defaultValue: 'value-2' },
};

export const Validazione: Story = {
  tags: ['!dev'],
  args: { defaultValue: 'value-1' },
  render: args => (
    <div className="d-flex flex-column gap-3">
      {(['valid', 'invalid'] as InputFieldValidation[]).map(validation => (
        <View
          key={validation}
          {...args}
          validation={validation}
          label={validation === 'valid' ? 'Giustificativo (valido)' : 'Giustificativo (non valido)'}
          feedback={validation === 'valid' ? 'Va bene.' : 'Scegli un giustificativo.'}
        />
      ))}
    </div>
  ),
};

export const SolaLettura: Story = {
  tags: ['!dev'],
  name: 'Sola lettura',
  args: { state: 'readonly', defaultValue: 'value-3', icon: HeartPulse },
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
              <View {...args} {...stateProps(state)} label={state} defaultValue={content === 'filled' ? 'value-1' : ''} />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** La lista aperta, per vederla nella pagina Docs (si apre da sola). */
export const ListaAperta: Story = {
  tags: ['!dev'],
  name: 'Lista aperta',
  args: { options: OPTIONS_WITH_ICONS, defaultValue: 'value-2' },
  decorators: [Story => <div style={{ width: 320, minHeight: 280 }}><Story /></div>],
  parameters: { layout: 'padded' },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('combobox'));
  },
};

/** Scelta multipla: Show Checkbox nel gruppo Dropdown. Le voci si spuntano e la lista resta aperta. */
export const SceltaMultipla: Story = {
  tags: ['!dev'],
  name: 'Scelta multipla',
  args: { dropdownShowCheckbox: true, defaultValues: ['value-1', 'value-3'] },
  decorators: [Story => <div style={{ width: 320, minHeight: 280 }}><Story /></div>],
  parameters: { layout: 'padded' },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('combobox'));
  },
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

const hiddenValue = (el: HTMLElement) => el.querySelector<HTMLInputElement>('input[type="hidden"][name="giustificativo"]')?.value;

export const TestMouse: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · scelta con il mouse',
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Tipo di giustificativo' });
    await expect(field).toHaveTextContent('Seleziona');
    await expect(field).toHaveAccessibleDescription('Scegli il motivo dell\'assenza');

    await step('Il click apre la lista', async () => {
      await userEvent.click(field);
      await expect(field).toHaveAttribute('aria-expanded', 'true');
      await expect(field).toHaveFocus();
      await expect(canvas.getByRole('listbox', { name: 'Tipo di giustificativo' })).toBeVisible();
    });

    await step('Il click su una voce la sceglie e chiude la lista', async () => {
      await userEvent.click(canvas.getByRole('option', { name: 'Value 3' }));
      await expect(canvas.queryByRole('listbox')).toBeNull();
      await expect(field).toHaveTextContent('Value 3');
      await expect(field).toHaveFocus();
      await expect(args.onChange).toHaveBeenCalledWith('value-3');
      await expect(hiddenValue(canvasElement)).toBe('value-3');
    });

    await step('Riaprendo, la voce scelta è selezionata', async () => {
      await userEvent.click(field);
      await expect(canvas.getByRole('option', { name: 'Value 3' })).toHaveAttribute('aria-selected', 'true');
      await userEvent.click(canvasElement); // click fuori: chiude
      await waitFor(() => expect(canvas.queryByRole('listbox')).toBeNull());
    });
  },
};

export const TestTastiera: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · tastiera',
  args: { defaultValue: 'value-2' },
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Tipo di giustificativo' });
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.tab();
    await expect(field).toHaveFocus();

    await step('Freccia giù apre la lista sulla voce scelta', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(field).toHaveAttribute('aria-expanded', 'true');
      await expect(field).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Value 2' }).id);
    });

    await step('Frecce, Home ed End spostano la voce evidenziata', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(field).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Value 3' }).id);
      await userEvent.keyboard('{End}');
      await expect(field).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Value 4' }).id);
      await userEvent.keyboard('{Home}');
      await expect(field).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Value 1' }).id);
    });

    await step('La voce raggiunta con la tastiera ha l\'anello; passando con il mouse sparisce', async () => {
      const value3 = canvas.getByRole('option', { name: 'Value 3' });
      const value1 = canvas.getByRole('option', { name: 'Value 1' });
      await expect(value1).toHaveClass('kp-dropdown-item-focused');
      await userEvent.hover(value3);
      await expect(value3).toHaveClass('kp-dropdown-item-active');
      await expect(value3).not.toHaveClass('kp-dropdown-item-focused');
      await userEvent.keyboard('{ArrowUp}'); // dalla voce sotto il mouse (Value 3) sale a Value 2
      await expect(canvas.getByRole('option', { name: 'Value 2' })).toHaveClass('kp-dropdown-item-focused');
      await userEvent.keyboard('{Home}');
    });

    await step('Esc chiude senza cambiare il valore', async () => {
      await userEvent.keyboard('{Escape}');
      await expect(canvas.queryByRole('listbox')).toBeNull();
      await expect(field).toHaveTextContent('Value 2');
      await expect(args.onChange).not.toHaveBeenCalled();
    });

    await step('Digitando "value 4" e Invio si sceglie Value 4', async () => {
      await userEvent.keyboard('value 4');
      await expect(field).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Value 4' }).id);
      await userEvent.keyboard('{Enter}');
      await expect(field).toHaveTextContent('Value 4');
      await expect(args.onChange).toHaveBeenCalledWith('value-4');
      await expect(hiddenValue(canvasElement)).toBe('value-4');
    });
  },
};

export const TestLabel: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · label',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Tipo di giustificativo' });
    await userEvent.click(canvas.getByText('Tipo di giustificativo'));
    await expect(field).toHaveFocus(); // il click sulla label porta nel campo...
    await expect(canvas.queryByRole('listbox')).toBeNull(); // ...senza aprire la lista
  },
};

export const TestNonValido: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · non valido',
  args: { validation: 'invalid' },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('combobox', { name: 'Tipo di giustificativo' });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription('Scegli un giustificativo.');
  },
};

export const TestDisabilitato: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · disabilitato',
  args: { disabled: true, defaultValue: 'value-1' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Tipo di giustificativo' });
    await expect(field).toBeDisabled();
    await userEvent.click(field);
    await expect(canvas.queryByRole('listbox')).toBeNull();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const TestSolaLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · sola lettura',
  args: { readOnly: true, defaultValue: 'value-3' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Campo di testo readonly con il nome dell'opzione: niente lista, valore inviato con il campo nascosto
    const field = canvas.getByRole('textbox', { name: 'Tipo di giustificativo' });
    await expect(field).toHaveValue('Value 3');
    await expect(field).toHaveAttribute('readonly');
    await expect(canvas.queryByRole('combobox')).toBeNull();
    await expect(hiddenValue(canvasElement)).toBe('value-3');
  },
};

const hiddenValues = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLInputElement>('input[type="hidden"][name="giustificativo"]')].map(i => i.value);

export const TestMultipla: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · scelta multipla',
  args: { dropdownShowCheckbox: true },
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Tipo di giustificativo' });

    await step('La lista è a scelta multipla e le voci hanno la checkbox', async () => {
      await userEvent.click(field);
      const list = canvas.getByRole('listbox', { name: 'Tipo di giustificativo' });
      await expect(list).toHaveAttribute('aria-multiselectable', 'true');
      await expect(list.querySelectorAll('.kp-dropdown-item__check')).toHaveLength(4);
    });

    await step('Il click spunta le voci e la lista resta aperta', async () => {
      await userEvent.click(canvas.getByRole('option', { name: 'Value 1' }));
      await userEvent.click(canvas.getByRole('option', { name: 'Value 3' }));
      await expect(canvas.getByRole('listbox')).toBeVisible();
      await expect(canvas.getByRole('option', { name: 'Value 1' })).toHaveAttribute('aria-selected', 'true');
      await expect(canvas.getByRole('option', { name: 'Value 3' })).toHaveAttribute('aria-selected', 'true');
      await expect(field).toHaveTextContent('Value 1, Value 3');
      await expect(args.onChange).toHaveBeenLastCalledWith(['value-1', 'value-3']);
      await expect(hiddenValues(canvasElement)).toEqual(['value-1', 'value-3']);
    });

    await step('Con la tastiera Spazio toglie la spunta; Esc chiude tenendo le voci', async () => {
      await userEvent.keyboard('{Home}');
      await userEvent.keyboard(' ');
      await expect(canvas.getByRole('option', { name: 'Value 1' })).toHaveAttribute('aria-selected', 'false');
      await expect(canvas.getByRole('listbox')).toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect(canvas.queryByRole('listbox')).toBeNull();
      await expect(field).toHaveTextContent('Value 3');
      await expect(args.onChange).toHaveBeenLastCalledWith(['value-3']);
    });
  },
};
