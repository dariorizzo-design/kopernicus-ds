import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { FileUpload, type FileUploadType } from './FileUpload';
import { devDocs, hideFromControls } from '../../storybook/devDocs';

const TYPES: FileUploadType[] = ['input', 'dropzone'];
const STATES = ['default', 'disabled', 'invalid', 'uploaded'] as const;
type State = (typeof STATES)[number];
const FIGMA_STATES = ['default', 'active', 'disabled', 'invalid', 'uploaded'] as const;

/** File d'esempio (il contenuto è vuoto: conta solo la dimensione). */
const sampleFile = (name: string, kb: number) => new File([new Uint8Array(Math.round(kb * 1024))], name, { type: 'application/pdf' });

interface Args extends Omit<ComponentProps<typeof FileUpload>, 'defaultValue'> {
  state: State;
  fileName: string;
  fileSize: number;
}

/** File Upload con i controlli di Figma: State, File name e File size diventano disabled / validation / file scelto. */
function View({ state, fileName, fileSize, ...props }: Args) {
  const uploaded = state === 'uploaded';
  return (
    <FileUpload
      {...props}
      disabled={state === 'disabled'}
      validation={state === 'invalid' ? 'invalid' : uploaded && props.type !== 'dropzone' ? 'valid' : undefined}
      feedback={uploaded ? 'Caricamento completato' : props.feedback}
      defaultValue={uploaded ? sampleFile(fileName, fileSize) : null}
    />
  );
}
View.displayName = 'FileUpload';

/** Solo per la story Stati: simula un file trascinato sopra (Figma: Type = dropzone, State = active). */
function DragOver({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector('.kp-file-upload__control')?.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() }));
  }, []);
  return <div ref={ref}>{children}</div>;
}

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma.
const meta = {
  title: 'Componenti/Form/File Upload',
  args: {
    type: 'input',
    showLabel: true,
    label: 'Allegato',
    title: 'Trascina il file qui oppure',
    helpText: 'PDF, DOC o JPG fino a 10 MB',
    feedback: 'Il file non è nel formato corretto.',
    state: 'default',
    fileName: 'contratto-firmato.pdf',
    fileSize: 240,
    accept: '.pdf,.doc,.docx,.jpg,.jpeg',
    onChange: fn(),
  },
  argTypes: {
    type: { name: 'Type', description: 'Campo con il bottone "Scegli file" (input) o area dove trascinare il file (dropzone).', control: { type: 'inline-radio' }, options: TYPES },
    showLabel: { name: 'Show Label', description: 'Label visibile. Se spenta resta per gli screen reader.', control: 'boolean' },
    label: { name: 'Label', description: 'Testo della label. Obbligatorio: è il nome accessibile del campo.', control: 'text' },
    title: { name: 'Title', description: 'Invito nella dropzone, prima di "scegli file".', control: 'text', if: { arg: 'type', eq: 'dropzone' } },
    helpText: { name: 'Help text', description: 'Formati e dimensione accettati (vuoto = Show Help text spento).', control: 'text' },
    feedback: { name: 'Feedback text', description: 'Messaggio mostrato con State = invalid.', control: 'text' },
    state: {
      name: 'State',
      description: 'Stato. Active lo fa il browser: il focus (Type = input, si prova con Tab) o un file trascinato sopra (dropzone).',
      control: { type: 'select' },
      options: STATES,
    },
    fileName: { name: 'File name', description: 'Nome del file con State = uploaded.', control: 'text' },
    fileSize: { name: 'File size', description: 'Dimensione del file in KB con State = uploaded (si scrive da sola: "240 KB", "1,2 MB").', control: { type: 'number', min: 0 } },
    ...hideFromControls('onChange', 'accept', 'value', 'disabled', 'validation'),
  },
  decorators: [Story => <div style={{ width: 400, maxWidth: '100%' }}><Story /></div>],
  // Cambiando State o il file il campo si ricrea, così il file iniziale si aggiorna
  render: args => <View key={`${args.type}-${args.state}-${args.fileName}-${args.fileSize}`} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['disabled', 'Campo disabilitato (State = disabled).'],
        ['validation', '`"invalid"` con il messaggio in `feedback` (State = invalid); `"valid"` con es. "Caricamento completato" quando il caricamento è finito. Senza `validation`, con un file scelto il campo è verde (State = uploaded).'],
        ['value', 'File scelto, quando è la pagina a gestirlo (insieme a `onChange`); `null` = nessun file. Per un file iniziale basta `defaultValue`.'],
        ['onChange', 'Chiamata con il `File` scelto o trascinato, o con `null` quando si toglie (× nella dropzone). Annullare la finestra di scelta non toglie il file.'],
        ['accept', 'Formati accettati, es. `".pdf,.doc,.docx,.jpg"`: la finestra di scelta mostra solo quelli. Un file trascinato può essere di qualunque tipo: il formato e la dimensione li controlla la pagina (vedi l\'esempio).'],
        ['name', 'Nome del campo nel form: il file parte con il form come in un normale `<input type="file">`, anche se trascinato.'],
        ['required', 'Campo obbligatorio (attributo HTML).'],
        ['id', 'id del campo; se manca viene generato. La label punta a questo id.'],
        ['className', 'Classe CSS in più sul contenitore del componente.'],
        ['ref', 'Riferimento all\'elemento `<input type="file">`.'],
        ['formatFileSize', 'Funzione esportata: scrive la dimensione di un file in italiano (`formatFileSize(245760)` → `"240 KB"`).'],
      ],
      `const MAX = 10 * 1024 * 1024; // 10 MB
const [file, setFile] = useState<File | null>(null);
const errore = file && (file.size > MAX ? 'Il file supera i 10 MB.' : !/\\.(pdf|docx?|jpe?g)$/i.test(file.name) ? 'Il file non è nel formato corretto.' : undefined);

<FileUpload
  type="dropzone"
  label="Allegato"
  helpText="PDF, DOC o JPG fino a 10 MB"
  accept=".pdf,.doc,.docx,.jpg,.jpeg"
  name="allegato"
  value={file}
  onChange={setFile}
  validation={errore ? 'invalid' : undefined}
  feedback={errore}
/>`,
    ),
    docs: {
      description: {
        component:
          'Caricamento di un file (Figma: **File Upload**), come campo con il bottone "Scegli file" (Type = input) o come area dove trascinare il file (Type = dropzone). ' +
          'È un vero campo file del browser sotto il disegno: si apre con il click o con la tastiera (Spazio), il file si può anche trascinare, e parte con il form. Un file alla volta. ' +
          'Con un file scelto il campo diventa verde (State = uploaded); nella dropzone si vedono nome e dimensione e la × per toglierlo. ' +
          'Il controllo di formato e dimensione lo fa la pagina, che mostra l\'errore con `validation="invalid"` e `feedback`. ' +
          'Larghezza: quella del contenitore (in Figma 320 px per input e 400 px per la dropzone). ' +
          'Proprietà allineate al componente Figma (Type, Show Label, Label text, Title, Help text, Feedback text, State, File name, File size).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Dropzone: Story = {
  tags: ['!dev'],
  args: { type: 'dropzone' },
};

/** Tutti gli stati affiancati, come le varianti di Figma. Il focus è forzato con storybook-addon-pseudo-states. */
export const Stati: Story = {
  tags: ['!dev'],
  decorators: [Story => <div style={{ width: 'max-content', maxWidth: '100%' }}><Story /></div>],
  parameters: { layout: 'padded', pseudo: { focus: ['.is-focus .kp-file-upload__input'] } },
  render: args => (
    <div className="d-flex flex-column gap-4">
      {TYPES.map(type => (
        <div key={type} className="d-flex flex-wrap align-items-start gap-4">
          {FIGMA_STATES.map(state => {
            const view = (
              <div key={state} style={{ width: type === 'input' ? 320 : 400 }} className={state === 'active' && type === 'input' ? 'is-focus' : undefined}>
                <View {...args} type={type} label={state} state={state === 'active' ? 'default' : state} />
              </div>
            );
            return state === 'active' && type === 'dropzone' ? <DragOver key={state}>{view}</DragOver> : view;
          })}
        </div>
      ))}
    </div>
  ),
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

export const TestScelta: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · scelta del file (input)',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText<HTMLInputElement>('Allegato');
    await expect(input).toHaveAttribute('type', 'file');
    await expect(input).toHaveAccessibleDescription('PDF, DOC o JPG fino a 10 MB');
    await expect(canvas.getByText('Nessun file selezionato')).toBeVisible();
    const file = new File(['ciao'], 'busta-paga.pdf', { type: 'application/pdf' });
    await userEvent.upload(input, file);
    await expect(args.onChange).toHaveBeenCalledWith(file);
    await expect(canvas.getByText('busta-paga.pdf')).toBeVisible();
    await expect(canvas.getByText('Cambia file')).toBeVisible();
    await expect(input.files?.[0]).toBe(file);
  },
};

export const TestTrascina: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · trascina e togli il file (dropzone)',
  args: { type: 'dropzone' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText<HTMLInputElement>('Allegato');
    const zone = canvasElement.querySelector<HTMLElement>('.kp-file-upload__dropzone')!;
    const file = new File([new Uint8Array(240 * 1024)], 'contratto-firmato.pdf', { type: 'application/pdf' });
    // Eventi nativi con un DataTransfer vero (fireEvent di Testing Library ne crea uno vuoto)
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    const drag = (type: string) => zone.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
    drag('dragover');
    await waitFor(() => expect(zone).toHaveClass('kp-file-upload-dragging'));
    drag('drop');
    await waitFor(() => expect(zone).not.toHaveClass('kp-file-upload-dragging'));
    await expect(args.onChange).toHaveBeenCalledWith(file);
    await expect(input.files?.[0]).toBe(file); // parte con il form anche se trascinato
    await expect(canvas.getByText('contratto-firmato.pdf')).toBeVisible();
    await expect(canvas.getByText('240 KB')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Rimuovi contratto-firmato.pdf' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(null);
    await expect(input.files).toHaveLength(0);
    await expect(input).toHaveFocus(); // dopo aver tolto il file il focus torna al campo
  },
};

export const TestNonValido: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · non valido',
  args: { state: 'invalid' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Allegato');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Il file non è nel formato corretto.');
  },
};
