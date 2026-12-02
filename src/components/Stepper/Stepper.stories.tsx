import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Stepper, type StepperOrientation, type StepperStep } from './Stepper';
import { Button } from '../Button/Button';
import { devDocs } from '../../storybook/devDocs';

const ORIENTATIONS: StepperOrientation[] = ['horizontal', 'vertical'];

/** I passi dell'esempio di Figma. */
const STEPS: StepperStep[] = [
  { title: 'Account', description: 'Dati personali' },
  { title: 'Indirizzo', description: 'Dove spedire' },
  { title: 'Pagamento', description: 'Metodo di pagamento' },
  { title: 'Conferma', description: 'Riepilogo' },
];

interface Args {
  orientation: StepperOrientation;
  current: number;
  showDescription: boolean;
  errorStep: number;
  disabledStep: number;
  onStepClick: (index: number) => void;
}

const stepsFrom = (a: Args) =>
  STEPS.map((s, i) => ({
    ...s,
    description: a.showDescription ? s.description : undefined,
    error: i === a.errorStep - 1,
    disabled: i === a.disabledStep - 1,
  }));

const step = { category: 'Step' };

// Pannello Controls: proprietà di Figma con i nomi comuni del DS (Orientation, Show Description e State del singolo Step).
const meta = {
  title: 'Componenti/Navigazione/Stepper',
  args: { orientation: 'horizontal', current: 1, showDescription: true, errorStep: 0, disabledStep: 0, onStepClick: fn() },
  argTypes: {
    orientation: { name: 'Orientation', description: 'Passi in riga (horizontal) o in colonna (vertical).', control: { type: 'inline-radio' }, options: ORIENTATIONS },
    current: { name: 'Passo corrente', description: 'Indice (da 0) del passo corrente: prima completed, dopo upcoming.', control: { type: 'range', min: 0, max: 4, step: 1 } },
    showDescription: { name: 'Show Description', control: 'boolean', table: step },
    errorStep: { name: 'State = error', description: 'Numero del passo con l\'errore (0 = nessuno).', control: { type: 'range', min: 0, max: 4, step: 1 }, table: step },
    disabledStep: { name: 'State = disabled', description: 'Numero del passo disabilitato (0 = nessuno).', control: { type: 'range', min: 0, max: 4, step: 1 }, table: step },
    onStepClick: { table: { disable: true } },
  },
  render: args => (
    <div style={{ width: args.orientation === 'horizontal' ? 720 : 280, maxWidth: '100%' }}>
      <Stepper label="Nuova richiesta" steps={stepsFrom(args)} current={args.current} orientation={args.orientation} onStepClick={args.onStepClick} />
    </div>
  ),
  parameters: {
    devDocs: devDocs(
      [
        ['steps', 'I passi: `{ title, description?, error?, disabled? }`.'],
        ['current', 'Indice (da 0) del passo corrente. I passi prima sono completati, quelli dopo da fare; `steps.length` = tutti completati.'],
        ['onStepClick', 'Con questa funzione i passi già fatti (completati o con errore) diventano bottoni: si cliccano e si raggiungono con Tab, per tornarci.'],
        ['label', 'Nome per gli screen reader, es. "Nuova richiesta". Ogni passo si legge come "Passo 2 di 4: Indirizzo, corrente".'],
        ['className, ...', 'Classe CSS in più e gli altri attributi della lista `<ol>`.'],
      ],
      `const [passo, setPasso] = useState(0);

<Stepper
  label="Nuova richiesta"
  current={passo}
  steps={[
    { title: 'Account', description: 'Dati personali' },
    { title: 'Indirizzo', description: 'Dove spedire' },
    { title: 'Pagamento', description: 'Metodo di pagamento', error: !pagamentoValido },
    { title: 'Conferma', description: 'Riepilogo' },
  ]}
  onStepClick={setPasso}
/>`,
    ),
    docs: {
      description: {
        component:
          'Avanzamento di una procedura in più passi (Figma: **Stepper** e **Step**), in riga o in colonna. ' +
          'Lo stato di ogni passo si ricava dal passo corrente (prima completed, dopo upcoming), con error e disabled sul singolo passo; le linee sono blu fino al passo corrente. ' +
          'Con `onStepClick` i passi già fatti si cliccano per tornarci (hover e focus come in Figma). ' +
          'Su mobile, con 3 o più passi, conviene la versione verticale (in orizzontale i testi vanno a capo). ' +
          'Proprietà allineate al componente Figma (Orientation; per ogni Step Title, Description, Show Description, State).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Verticale: Story = {
  tags: ['!dev'],
  args: { orientation: 'vertical' },
};

/** Gli stati del passo, come le varianti State di Figma (focus forzato con storybook-addon-pseudo-states). */
export const Stati: Story = {
  tags: ['!dev'],
  parameters: { pseudo: { focusVisible: ['.is-focus .kp-stepper__button'] } },
  render: () => (
    <div className="d-flex flex-column gap-4">
      {ORIENTATIONS.map(orientation => (
        <div key={orientation} className="d-flex flex-wrap gap-3">
          {(
            [
              ['completed', 1, {}],
              ['current', 0, {}],
              ['upcoming', -1, {}],
              ['error', 1, { error: true }],
              ['disabled', -1, { disabled: true }],
              ['focus', 1, {}],
            ] as const
          ).map(([name, current, extra]) => (
            <div key={name} style={{ width: 160 }} className={name === 'focus' ? 'is-focus' : undefined}>
              <Stepper
                label={name}
                orientation={orientation}
                current={current === -1 ? -1 : current === 0 ? 0 : 1}
                steps={[{ title: name, description: 'Descrizione', ...extra }]}
                onStepClick={name === 'focus' ? () => {} : undefined}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

function Procedura({ orientation }: { orientation: StepperOrientation }) {
  const [passo, setPasso] = useState(0);
  return (
    <div className="d-flex flex-column gap-4" style={{ width: orientation === 'horizontal' ? 720 : 280, maxWidth: '100%' }}>
      <Stepper label="Nuova richiesta" steps={STEPS} current={passo} orientation={orientation} onStepClick={setPasso} />
      <div className="d-flex gap-2">
        <Button variant="outline" disabled={passo === 0} onClick={() => setPasso(p => p - 1)}>Indietro</Button>
        <Button disabled={passo === STEPS.length} onClick={() => setPasso(p => p + 1)}>{passo >= STEPS.length - 1 ? 'Concludi' : 'Avanti'}</Button>
      </div>
    </div>
  );
}

/** Prova dal vivo: Avanti e Indietro, e click sui passi già fatti per tornarci. */
export const Prova: Story = {
  tags: ['!dev'],
  render: args => <Procedura orientation={args.orientation} />,
};

// ——— Test di interazione (non compaiono nell'elenco né nella pagina Docs) ———

export const TestLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · lettura e passi cliccabili',
  args: { current: 2, errorStep: 2 },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole('list', { name: 'Nuova richiesta' });
    const items = within(list).getAllByRole('listitem');
    await expect(items[0]).toHaveTextContent('Passo 1 di 4: AccountDati personali, completato');
    await expect(items[2]).toHaveAttribute('aria-current', 'step');
    await expect(items[2]).toHaveTextContent('corrente');
    // Bottoni solo sui passi fatti: 1 (completato) e 2 (errore)
    const buttons = canvas.getAllByRole('button');
    await expect(buttons).toHaveLength(2);
    await expect(buttons[1]).toHaveAccessibleName('Passo 2 di 4: Indirizzo Dove spedire , errore');
    await userEvent.tab();
    await expect(buttons[0]).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onStepClick).toHaveBeenCalledWith(0);
  },
};

export const TestProva: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · avanti e indietro',
  render: () => <Procedura orientation="horizontal" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const current = () => canvasElement.querySelector('[aria-current="step"] .kp-stepper__title')?.textContent;
    await expect(current()).toBe('Account');
    await userEvent.click(canvas.getByRole('button', { name: 'Avanti' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Avanti' }));
    await expect(current()).toBe('Pagamento');
    await userEvent.click(canvas.getByRole('button', { name: /Passo 1 di 4/ }));
    await expect(current()).toBe('Account');
  },
};
