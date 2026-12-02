import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Toast, type ToastColor } from './Toast';
import { ToastProvider } from './ToastProvider';
import { useToast } from './useToast';
import { Button } from '../Button/Button';
import { devDocs } from '../../storybook/devDocs';

const COLORS: ToastColor[] = ['info', 'success', 'warning', 'danger'];

interface Args {
  color: ToastColor;
  showHeader: boolean;
  showIcon: boolean;
  title: string;
  showTime: boolean;
  time: string;
  showClose: boolean;
  message: string;
  onClose: () => void;
}

/** Toast con i controlli di Figma (Show Header, Show Time, Show Close diventano title, time, onClose). */
function View(a: Args) {
  return (
    <Toast
      color={a.color}
      title={a.showHeader ? a.title : undefined}
      time={a.showHeader && a.showTime ? a.time : undefined}
      message={a.message}
      showIcon={a.showIcon}
      onClose={a.showClose ? a.onClose : undefined}
    />
  );
}

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma.
const meta = {
  title: 'Componenti/Feedback/Toast',
  args: {
    color: 'info',
    showHeader: true,
    showIcon: true,
    title: 'Titolo',
    showTime: true,
    time: 'adesso',
    showClose: true,
    message: 'Questo è un messaggio di notifica.',
    onClose: fn(),
  },
  argTypes: {
    color: { name: 'Color', description: 'Colore. `info` è grigio, come nell\'Alert.', control: { type: 'select' }, options: COLORS },
    showHeader: { name: 'Show Header', description: 'Intestazione con icona, titolo, ora e X.', control: 'boolean' },
    showIcon: { name: 'Show Icon', description: 'Icona del colore prima del titolo.', control: 'boolean' },
    title: { name: 'Title', description: 'Titolo.', control: 'text' },
    showTime: { name: 'Show Time', description: 'Quando è successo.', control: 'boolean' },
    time: { name: 'Time', description: 'Es. "adesso", "2 min fa".', control: 'text' },
    showClose: { name: 'Show Close', description: 'X per chiudere.', control: 'boolean' },
    message: { name: 'Message', description: 'Messaggio.', control: 'text' },
    onClose: { table: { disable: true } },
  },
  render: args => <View {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['ToastProvider', 'Va messo una volta attorno all\'app: mostra i toast in pila in alto a destra (su mobile in alto, larghi quanto lo schermo), sopra anche a una Modal aperta. `max` (predefinito 3) è quanti ne restano insieme.'],
        ['useToast()', 'Restituisce `toast(options)`, che mostra un toast e ne restituisce l\'id, e `toast.dismiss(id)` per chiuderlo.'],
        ['options', '`color`, `title`, `message`, `time`, `showIcon` come il componente; `duration` in ms (predefinito 5000 per info e success; `null`, cioè finché non si chiude, per warning e danger); `announcement` per il testo letto dagli screen reader se titolo e messaggio non sono testo.'],
        ['Toast', 'Il riquadro da solo, per mostrarlo in un punto fisso: `title`, `time`, `message`, `showIcon`, `color`; `onClose` mostra la X; `closeLabel` è il suo nome per gli screen reader (predefinito "Chiudi notifica").'],
        ['announce', 'Solo `Toast`: annuncio agli screen reader quando compare (`alert` per warning e danger, `status` per gli altri). `false` se lo annuncia già chi lo mostra.'],
      ],
      `// main.tsx
<ToastProvider>
  <App />
</ToastProvider>

// in una pagina
const toast = useToast();

async function salva() {
  await api.salva(dati);
  toast({ color: 'success', title: 'Salvato', time: 'adesso', message: 'Le modifiche sono state salvate.' });
}`,
    ),
    docs: {
      description: {
        component:
          'Notifica breve che compare sopra la pagina (Figma: **Toast**), nello stile tenue dell\'Alert con l\'ombra grande. ' +
          'Si mostra con `useToast()` dentro un `ToastProvider`: in pila in alto a destra, il più recente in cima, al massimo 3. ' +
          'Info e success si chiudono da soli dopo 5 secondi (il tempo si ferma con il mouse o il focus sopra); warning e danger restano finché non si chiudono con la X. ' +
          'Gli screen reader li leggono senza spostare il focus: info e success senza interrompere, warning e danger subito. ' +
          'La X è del colore del testo (in Figma era semitrasparente, con poco contrasto). ' +
          'Proprietà allineate al componente Figma (Color, Title, Time, Message, Show Icon, Show Header, Show Time, Show Close).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** I quattro colori, come le varianti Color di Figma. */
export const Colori: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-column gap-3">
      {COLORS.map(color => <View key={color} {...args} color={color} />)}
    </div>
  ),
};

/** Solo messaggio (Show Header spento): la X, se c'è, va accanto al messaggio. */
export const SoloMessaggio: Story = {
  tags: ['!dev'],
  name: 'Solo messaggio',
  args: { showHeader: false },
};

const ESEMPI: Record<ToastColor, { title: string; message: string }> = {
  info: { title: 'Promemoria', message: 'Domani scade la consegna dei giustificativi.' },
  success: { title: 'Salvato', message: 'Le modifiche sono state salvate.' },
  warning: { title: 'Attenzione', message: 'Alcuni dati del contratto sono incompleti.' },
  danger: { title: 'Errore', message: 'Non è stato possibile inviare la richiesta.' },
};

function Bottoni() {
  const toast = useToast();
  return (
    <div className="d-flex flex-wrap gap-2">
      {COLORS.map(color => (
        <Button key={color} variant="outline" color={color === 'info' ? 'secondary' : color === 'warning' ? 'secondary' : color} onClick={() => toast({ color, time: 'adesso', ...ESEMPI[color] })}>
          Mostra {color}
        </Button>
      ))}
    </div>
  );
}

/** Prova dal vivo: ogni bottone mostra un toast in alto a destra. Info e success si chiudono dopo 5 secondi. */
export const Prova: Story = {
  tags: ['!dev'],
  parameters: { docs: { story: { inline: false, height: '360px' } } },
  render: () => (
    <ToastProvider>
      <Bottoni />
    </ToastProvider>
  ),
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

export const TestChiusura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · X e annuncio',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('status')).toHaveTextContent('Questo è un messaggio di notifica.');
    await userEvent.click(canvas.getByRole('button', { name: 'Chiudi notifica' }));
    await expect(args.onClose).toHaveBeenCalled();
  },
};

export const TestNotifiche: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · pila, annunci e chiusura',
  render: () => (
    <ToastProvider>
      <Bottoni />
    </ToastProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Mostra success' }));
    const region = page.getByRole('region', { name: 'Notifiche' });
    await waitFor(() => expect(within(region).getByText('Salvato')).toBeVisible()); // dopo l'animazione di comparsa
    await waitFor(() => expect(page.getByRole('status', { hidden: true })).toHaveTextContent('Salvato. Le modifiche sono state salvate.'));
    await userEvent.click(canvas.getByRole('button', { name: 'Mostra danger' }));
    await waitFor(() => expect(page.getAllByRole('alert').some(a => a.textContent === 'Errore. Non è stato possibile inviare la richiesta.')).toBe(true));
    await userEvent.click(canvas.getByRole('button', { name: 'Mostra info' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Mostra warning' }));
    // al massimo 3: il più vecchio (success) si chiude; il più recente sta in cima
    const titles = () => [...region.querySelectorAll('.kp-toast__title')].map(t => t.textContent);
    await expect(titles()).toEqual(['Attenzione', 'Promemoria', 'Errore']);
    await userEvent.click(within(region).getAllByRole('button', { name: 'Chiudi notifica' })[0]);
    await expect(titles()).toEqual(['Promemoria', 'Errore']);
  },
};
