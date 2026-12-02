import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Checkbox } from './Checkbox';
import { CheckboxGroup, type CheckboxGroupLayout } from './CheckboxGroup';
import { devDocs, hideFromControls } from '../../storybook/devDocs';

const LAYOUTS: CheckboxGroupLayout[] = ['stack', 'inline'];

/** Checkbox Group con le checkbox di esempio generate da Items (Option 1, Option 2...). */
type Args = Omit<ComponentProps<typeof CheckboxGroup>, 'children'> & { items?: number };
function View({ items = 3, ...props }: Args) {
  return (
    <CheckboxGroup {...props}>
      {Array.from({ length: Math.max(1, items) }, (_, i) => (
        <Checkbox key={i} label={`Option ${i + 1}`} name="opzioni" value={`option-${i + 1}`} />
      ))}
    </CheckboxGroup>
  );
}
View.displayName = 'CheckboxGroup';

// Pannello Controls: proprietà di Figma con i nomi comuni del DS (Show Label in cima), più Items per gli esempi.
const meta = {
  title: 'Componenti/Form/Checkbox Group',
  args: {
    showLabel: true,
    label: 'Group label',
    helpText: 'Help text',
    layout: 'stack',
    items: 3,
  },
  argTypes: {
    showLabel: { name: 'Show Label', description: 'Etichetta del gruppo visibile. Se spenta resta per gli screen reader.', control: 'boolean' },
    label: { name: 'Label', description: 'Etichetta del gruppo. Obbligatoria: è il nome del gruppo per gli screen reader.', control: 'text' },
    helpText: { name: 'Help text', description: 'Testo d\'aiuto sotto le checkbox. Se è vuoto non occupa spazio.', control: 'text' },
    layout: { name: 'Layout', description: 'Checkbox in colonna (stack) o in riga (inline).', control: { type: 'select' }, options: LAYOUTS },
    items: { name: 'Items', description: 'Numero di checkbox nell\'esempio (Option 1, Option 2...): al massimo 4.', control: { type: 'number', min: 1, max: 4 } },
    ...hideFromControls('children'),
  },
  // Larga almeno 320 px: in inline le opzioni restano su una riga e il gruppo si allarga quanto serve
  decorators: [Story => <div style={{ minWidth: 320 }}><Story /></div>],
  render: args => <View {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['children', 'Le `Checkbox` del gruppo, ognuna con la sua label (e di solito lo stesso `name`). **Al massimo 4**, sia in stack sia in inline: con più opzioni usa un Select a scelta multipla. Oltre 4, durante lo sviluppo compare un avviso in console.'],
        ['layout', 'In `inline` le opzioni restano sempre su una riga (anche il testo di ognuna non va a capo).'],
        ['…', 'Gli altri attributi passano al `<fieldset>` (`id`, `className`, `disabled` per disabilitare tutto il gruppo...).'],
      ],
      `<CheckboxGroup label="Giorni" helpText="Scegli uno o più giorni" layout="inline">
  <Checkbox label="Lunedì" name="giorni" value="lun" />
  <Checkbox label="Martedì" name="giorni" value="mar" />
</CheckboxGroup>`,
    ),
    docs: {
      description: {
        component:
          'Gruppo di checkbox (Figma: **Checkbox Group**): etichetta del gruppo, le checkbox e il testo d\'aiuto, su `<fieldset>` e `<legend>`. ' +
          'Proprietà allineate al componente Figma (Show Label, Label, Help text, Layout). Lo screen reader legge l\'etichetta del gruppo entrando nelle checkbox.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    label: "Label",
    helpText: ""
  }
};

export const Layout: Story = {
  tags: ['!dev'],
  decorators: [Story => <div style={{ width: 'max-content' }}><Story /></div>],
  render: args => (
    <div className="d-flex gap-5">
      {LAYOUTS.map(layout => <View key={layout} {...args} layout={layout} label={`Layout ${layout}`} />)}
    </div>
  ),
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestGruppo: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · nome e descrizione del gruppo',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('group', { name: 'Group label' });
    await expect(group).toHaveAccessibleDescription('Help text');
    await expect(within(group).getAllByRole('checkbox')).toHaveLength(3);
  },
};

export const TestSenzaLabel: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · etichetta nascosta e senza aiuto',
  args: { showLabel: false, helpText: '' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('group', { name: 'Group label' }); // l'etichetta nascosta dà comunque il nome
    await expect(group).not.toHaveAttribute('aria-describedby');
    await expect(canvasElement.querySelector('.kp-check-group__help')).toBeNull();
  },
};
