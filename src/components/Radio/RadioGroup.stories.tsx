import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Radio } from './Radio';
import { RadioGroup, type RadioGroupLayout } from './RadioGroup';
import { devDocs, hideFromControls } from '../../storybook/devDocs';

const LAYOUTS: RadioGroupLayout[] = ['stack', 'inline'];

/** Radio Group con i radio di esempio generati da Items (Option 1, Option 2...). */
type Args = Omit<ComponentProps<typeof RadioGroup>, 'children'> & { items?: number };
function View({ items = 3, ...props }: Args) {
  return (
    <RadioGroup {...props}>
      {Array.from({ length: Math.max(1, items) }, (_, i) => (
        <Radio key={i} label={`Option ${i + 1}`} value={`option-${i + 1}`} />
      ))}
    </RadioGroup>
  );
}
View.displayName = 'RadioGroup';

const VALUES = ['', 'option-1', 'option-2', 'option-3', 'option-4'];

// Pannello Controls: proprietà di Figma con i nomi comuni del DS (Show Label in cima), più Items e Value per gli esempi.
const meta = {
  title: 'Componenti/Form/Radio Group',
  args: {
    showLabel: true,
    label: 'Group label',
    helpText: 'Help text',
    layout: 'stack',
    items: 3,
    defaultValue: '',
    onChange: fn(),
  },
  argTypes: {
    showLabel: { name: 'Show Label', description: 'Etichetta del gruppo visibile. Se spenta resta per gli screen reader.', control: 'boolean' },
    label: { name: 'Label', description: 'Etichetta del gruppo. Obbligatoria: è il nome del gruppo per gli screen reader.', control: 'text' },
    helpText: { name: 'Help text', description: 'Testo d\'aiuto sotto i radio. Se è vuoto non occupa spazio.', control: 'text' },
    layout: { name: 'Layout', description: 'Radio in colonna (stack) o in riga (inline).', control: { type: 'select' }, options: LAYOUTS },
    items: { name: 'Items', description: 'Numero di radio nell\'esempio (Option 1, Option 2...): al massimo 4.', control: { type: 'number', min: 1, max: 4 } },
    defaultValue: {
      name: 'Value',
      description: 'Opzione scelta all\'inizio.',
      control: { type: 'select', labels: { '': '(nessuna)', 'option-1': 'Option 1', 'option-2': 'Option 2', 'option-3': 'Option 3', 'option-4': 'Option 4' } },
      options: VALUES,
    },
    ...hideFromControls('onChange'),
  },
  // Larga almeno 320 px: in inline le opzioni restano su una riga e il gruppo si allarga quanto serve
  decorators: [Story => <div style={{ minWidth: 320 }}><Story /></div>],
  render: args => <View key={`${args.defaultValue}-${args.items}`} {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['children', 'I `Radio` del gruppo, ognuno con il suo `value`. **Al massimo 4**, sia in stack sia in inline: con più opzioni usa un Select. Oltre 4, durante lo sviluppo compare un avviso in console.'],
        ['layout', 'In `inline` le opzioni restano sempre su una riga (anche il testo di ognuna non va a capo).'],
        ['value', 'Opzione scelta, quando è la pagina a gestirla (insieme a `onChange`). Per la scelta iniziale basta `defaultValue` (Value).'],
        ['onChange', 'Riceve il valore dell\'opzione appena scelta (stringa).'],
        ['name', 'Nome dei radio nel form; se manca viene generato.'],
        ['disabled, readOnly', 'Disabilita o mette in sola lettura tutti i radio del gruppo (`readOnly` imposta anche `aria-readonly` sul gruppo, che ha `role="radiogroup"`).'],
        ['…', 'Gli altri attributi passano al `<fieldset>` (`id`, `className`...).'],
      ],
      `const [fascia, setFascia] = useState('mattina');

<RadioGroup label="Fascia oraria" name="fascia" value={fascia} onChange={setFascia} layout="inline">
  <Radio value="mattina" label="Mattina" />
  <Radio value="pomeriggio" label="Pomeriggio" />
</RadioGroup>`,
    ),
    docs: {
      description: {
        component:
          'Gruppo di radio (Figma: **Radio Group**): etichetta del gruppo, i radio e il testo d\'aiuto, su `<fieldset>` e `<legend>`. Proprietà allineate al componente Figma ' +
          '(Show Label, Label, Help text, Layout). Il gruppo tiene la scelta: con Tab si entra nel gruppo, con le frecce si cambia opzione.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Layout: Story = {
  tags: ['!dev'],
  decorators: [Story => <div style={{ width: 'max-content' }}><Story /></div>],
  args: { defaultValue: 'option-2' },
  render: args => (
    <div className="d-flex gap-5">
      {LAYOUTS.map(layout => <View key={layout} {...args} layout={layout} label={`Layout ${layout}`} name={`layout-${layout}`} />)}
    </div>
  ),
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestScelta: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · click e frecce',
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('radiogroup', { name: 'Group label' });
    await expect(group).toHaveAccessibleDescription('Help text');
    const [r1, r2, r3] = within(group).getAllByRole('radio');
    await step('Il click sceglie un\'opzione', async () => {
      await userEvent.click(r1);
      await expect(r1).toBeChecked();
      await expect(args.onChange).toHaveBeenLastCalledWith('option-1');
    });
    await step('Le frecce cambiano scelta', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(r2).toBeChecked();
      await expect(r2).toHaveFocus();
      await expect(r1).not.toBeChecked();
      await expect(args.onChange).toHaveBeenLastCalledWith('option-2');
      await userEvent.keyboard('{ArrowDown}');
      await expect(r3).toBeChecked();
    });
    await step('Con Tab si esce dal gruppo con un solo tasto', async () => {
      await userEvent.tab({ shift: true });
      await expect(group.contains(document.activeElement)).toBe(false);
    });
  },
};

export const TestSolaLettura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · gruppo in sola lettura',
  args: { readOnly: true, defaultValue: 'option-2' },
  play: async ({ canvasElement, args }) => {
    await expect(within(canvasElement).getByRole('radiogroup')).toHaveAttribute('aria-readonly', 'true');
    const radios = within(canvasElement).getAllByRole('radio');
    await userEvent.click(radios[0]);
    await expect(radios[1]).toBeChecked();
    radios[1].focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(radios[1]).toBeChecked(); // le frecce spostano il focus ma la scelta non cambia
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};
