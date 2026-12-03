import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { DatePicker, type DatePickerType } from './DatePicker';
import { parseDMY } from '../DateCalendar/dates';
import type { InputFieldSize } from '../InputField/InputField';
import { devDocs } from '../../storybook/devDocs';
import { FIELD_STATES, fieldStateProps, stateControl, type FieldState } from '../../storybook/state';

const TODAY = '2026-10-22';
const SIZES: InputFieldSize[] = ['sm', 'md', 'lg'];

interface Args {
  showLabel: boolean;
  label: string;
  helpText: string;
  feedback: string;
  type: DatePickerType;
  size: InputFieldSize;
  state: FieldState;
  /** Value nel formato del campo: "gg/mm/aaaa" (intervallo: "gg/mm/aaaa – gg/mm/aaaa"). */
  value: string;
  name?: string;
  onChange: (value: unknown) => void;
  onInvalidDate: (text: string) => void;
}

/** Date Picker con i controlli di Figma: Value si scrive come nel campo e diventa il valore iniziale. */
function View({ type, state, value, ...props }: Args) {
  const common = { ...props, ...fieldStateProps(state), today: TODAY };
  if (type === 'range') {
    const [a, b] = value.split(/\s*[–-]\s*(?=\d{1,2}[/.-])/);
    const start = a ? parseDMY(a) : undefined;
    const end = b ? parseDMY(b) : undefined;
    return <DatePicker key={`r-${value}`} {...common} type="range" defaultValue={start ? { start, end } : undefined} />;
  }
  if (type === 'multiple') {
    const dates = value.split(/\s*[,;]\s*/).map(parseDMY).filter(Boolean) as string[];
    return <DatePicker key={`m-${value}`} {...common} type="multiple" defaultValue={dates} />;
  }
  return <DatePicker key={`s-${value}`} {...common} defaultValue={parseDMY(value)} />;
}

// Pannello Controls: proprietà di Figma con i nomi comuni del DS (Show Label in cima, Type e State come select).
const meta = {
  title: 'Componenti/Form/Date Picker/Date Picker',
  args: {
    showLabel: true,
    label: 'Data',
    helpText: 'Help text',
    feedback: 'Inserisci una data valida.',
    type: 'single',
    size: 'md',
    state: 'default',
    value: '15/10/2026',
    name: 'data',
    onChange: fn(),
    onInvalidDate: fn(),
  },
  argTypes: {
    showLabel: { name: 'Show Label', description: 'Label visibile. Se spenta resta per gli screen reader.', control: 'boolean' },
    label: { name: 'Label', description: 'Testo della label. Obbligatorio: è il nome accessibile del campo.', control: 'text' },
    helpText: { name: 'Help text', description: 'Testo d\'aiuto sotto il campo.', control: 'text' },
    feedback: { name: 'Feedback text', description: 'Messaggio mostrato con State = valid / invalid, al posto dell\'aiuto.', control: 'text' },
    type: { name: 'Type', description: 'Una data (single), un intervallo (range) o più date anche non consecutive (multiple).', control: { type: 'select' }, options: ['single', 'range', 'multiple'] },
    size: { name: 'Size', description: 'Taglia del campo.', control: { type: 'select' }, options: SIZES },
    state: stateControl(FIELD_STATES, 'Stato del campo. In readonly l\'icona calendario non si mostra. Il focus si prova con Tab.'),
    value: { name: 'Value', description: 'Valore iniziale come si scrive nel campo: gg/mm/aaaa (intervallo: gg/mm/aaaa – gg/mm/aaaa).', control: 'text' },
    name: { table: { disable: true } },
    onChange: { table: { disable: true } },
    onInvalidDate: { table: { disable: true } },
  },
  render: args => <View {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['value, defaultValue', 'Data come `"AAAA-MM-GG"` (es. `"2026-10-15"`); con `type="range"` un oggetto `{ start, end }`; con `type="multiple"` un elenco di date.'],
        ['type="multiple"', 'Più date, anche non consecutive: il calendario resta aperto e ogni click aggiunge o toglie un giorno; il campo le elenca separate da virgola (si possono anche scrivere così). `onChange` riceve l\'elenco ordinato.'],
        ['onChange', 'Riceve la data scelta o scritta (o `undefined` se il campo viene svuotato); con l\'intervallo `{ start, end }`.'],
        ['onInvalidDate', 'Riceve il testo scritto quando non è una data valida: il valore non cambia, la pagina mostra l\'errore con `validation="invalid"` e `feedback`.'],
        ['min, max, isDateDisabled', 'Limiti del calendario, come nel DateCalendar.'],
        ['name', 'Nome nel form: un campo nascosto `name` con la data ("AAAA-MM-GG"); con l\'intervallo `name-start` e `name-end`.'],
        ['placeholder', 'Testo nel campo vuoto (predefinito "gg/mm/aaaa").'],
        ['disabled, readOnly, validation', 'Come negli altri campi (State). In sola lettura l\'icona calendario resta, ma il calendario non si apre.'],
        ['locale, today, id, className', 'Lingua del calendario, data di oggi, id del campo, classe CSS in più.'],
      ],
      `const [giorno, setGiorno] = useState<string | undefined>();

<DatePicker label="Data" name="data" value={giorno} onChange={setGiorno} />

<DatePicker label="Periodo" type="range" min="2026-01-01" onChange={periodo => salva(periodo)} />`,
    ),
    docs: {
      description: {
        component:
          'Scelta di una data o di un intervallo (Figma: **Date Picker**): Input Group con l\'icona calendario e il **Calendar** in una finestra sotto il campo. ' +
          'La data si può anche scrivere (gg/mm/aaaa; con l\'intervallo gg/mm/aaaa – gg/mm/aaaa): uscendo dal campo diventa il valore. ' +
          'Il click sul campo o sull\'icona apre il calendario (il cursore resta nel campo, si può scrivere); Freccia giù lo apre e porta il focus sul giorno, Esc lo chiude. Per gli screen reader il campo è una combobox che apre un dialog. Proprietà allineate al componente Figma (Show Label, Label, Help text, Feedback text, Type, Size, State, Value).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Intervallo: Story = {
  tags: ['!dev'],
  args: { type: 'range', label: 'Intervallo di date', value: '12/10/2026 – 18/10/2026' },
};

const STATES = ['default', 'disabled', 'readonly', 'valid', 'invalid'] as const;

/** Gli stati, come le varianti State di Figma (il focus si prova con Tab). */
export const Stati: Story = {
  tags: ['!dev'],
  decorators: [Story => <div style={{ width: 'max-content' }}><Story /></div>],
  render: args => (
    <div className="d-flex flex-column gap-4">
      {(['single', 'range'] as DatePickerType[]).map(type => (
        <div key={type} className="d-flex gap-3 align-items-start">
          {STATES.map(state => (
            <div key={state} style={{ width: type === 'range' ? 280 : 180 }}>
              <View {...args} type={type} state={state} label={state} value={type === 'range' ? '12/10/2026 – 18/10/2026' : '15/10/2026'} />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  // Il testo del campo disabilitato (form/disabled-color) fa parte di un controllo disabilitato (WCAG 1.4.3)
  parameters: { a11y: { context: { exclude: ['.kp-input-group-disabled .kp-input-group__addon'] } } },
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestScrittura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · data scritta nel campo',
  args: { value: '' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Data' });
    await userEvent.type(field, '5.3.26');
    await userEvent.tab();
    await expect(args.onChange).toHaveBeenLastCalledWith('2026-03-05');
    await expect(field).toHaveValue('05/03/2026'); // riscritta nel formato del DS
    await expect(canvasElement.querySelector('input[type="hidden"][name="data"]')).toHaveValue('2026-03-05');
    await userEvent.clear(field);
    await userEvent.type(field, '31/02/2026');
    await userEvent.tab();
    await expect(args.onInvalidDate).toHaveBeenCalledWith('31/02/2026');
    await expect(canvas.queryByRole('dialog')).toBeNull(); // Tab esce dal campo e chiude il calendario aperto col click
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

export const TestCalendario: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · calendario con mouse e tastiera',
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Data' });
    await expect(field).toHaveAttribute('aria-haspopup', 'dialog');
    await step('Il click sul campo apre il calendario e il cursore resta nel campo', async () => {
      await userEvent.click(field);
      await expect(field).toHaveAttribute('aria-expanded', 'true');
      await expect(canvas.getByRole('dialog', { name: 'Scegli la data' })).toBeVisible();
      await expect(field).toHaveFocus();
    });
    await step('Scegliendo un giorno si chiude, la data va nel campo e il focus torna al campo', async () => {
      await userEvent.click(canvas.getByRole('gridcell', { name: '16 ottobre 2026' }));
      await expect(canvas.queryByRole('dialog')).toBeNull();
      await expect(args.onChange).toHaveBeenLastCalledWith('2026-10-16');
      await expect(field).toHaveValue('16/10/2026');
      await expect(field).toHaveFocus();
    });
    await step('Freccia giù apre e porta il focus sul giorno; Esc chiude senza cambiare', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() => expect(canvas.getByRole('gridcell', { name: '16 ottobre 2026' })).toHaveFocus());
      await userEvent.keyboard('{ArrowRight}{Escape}');
      await expect(canvas.queryByRole('dialog')).toBeNull();
      await expect(field).toHaveFocus();
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
    await step('Il click sull\'icona apre il calendario e porta il cursore nel campo', async () => {
      field.blur();
      await userEvent.click(canvasElement.querySelector<HTMLElement>('.kp-input-group__addon')!);
      await expect(canvas.getByRole('dialog')).toBeVisible();
      await expect(field).toHaveFocus();
    });
  },
};

export const TestIntervallo: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · intervallo',
  args: { type: 'range', label: 'Intervallo di date', value: '' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('combobox', { name: 'Intervallo di date' }));
    await userEvent.click(await canvas.findByRole('gridcell', { name: '12 ottobre 2026' }));
    await expect(canvas.getByRole('dialog')).toBeVisible(); // resta aperto finché non si sceglie la fine
    await userEvent.click(canvas.getByRole('gridcell', { name: '18 ottobre 2026' }));
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(args.onChange).toHaveBeenLastCalledWith({ start: '2026-10-12', end: '2026-10-18' });
    await expect(canvas.getByRole('combobox', { name: 'Intervallo di date' })).toHaveValue('12/10/2026 – 18/10/2026');
  },
};

export const TestSolaLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · sola lettura con icona',
  args: { state: 'readonly' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const addon = canvasElement.querySelector<HTMLElement>('.kp-input-group__addon');
    await expect(addon).not.toBeNull(); // l'icona calendario resta
    await userEvent.click(addon!);
    await userEvent.click(canvas.getByRole('combobox', { name: 'Data' }));
    await expect(canvas.queryByRole('dialog')).toBeNull(); // in sola lettura il calendario non si apre
    await expect(canvas.getByRole('combobox', { name: 'Data' })).toHaveValue('15/10/2026');
  },
};
