import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { devDocs } from '../../storybook/devDocs';
import { SearchBar, type SearchBarSize } from './SearchBar';

const SIZES: SearchBarSize[] = ['sm', 'md', 'lg'];

interface Args { size: SearchBarSize; placeholder: string; disabled: boolean; onSearch: (v: string) => void }

const meta = {
  title: 'Componenti/Form/Search Bar',
  args: { size: 'md', placeholder: 'Cerca…', disabled: false, onSearch: fn() },
  argTypes: {
    size: { name: 'Size', control: { type: 'inline-radio' }, options: SIZES },
    placeholder: { name: 'Placeholder text', control: 'text' },
    disabled: { name: 'State = disabled', control: 'boolean' },
    onSearch: { table: { disable: true } },
  },
  decorators: [Story => <div style={{ width: 320 }}><Story /></div>],
  parameters: {
    devDocs: devDocs(
      [
        ['value, defaultValue, onValueChange', 'Testo (controllato o iniziale) e funzione chiamata a ogni modifica, anche quando si svuota.'],
        ['onSearch', 'Chiamata con Invio, con il testo cercato. Se vuoi cercare mentre scrivi usa `onValueChange`.'],
        ['label', 'Nome della ricerca per gli screen reader (predefinito "Cerca").'],
        ['clearLabel', 'Nome della crocetta che svuota il campo (predefinito "Svuota la ricerca").'],
        ['placeholder, disabled, ...', 'Gli altri attributi dell\'`<input>` (`name`, `autoFocus`…) arrivano al campo.'],
      ],
      `<SearchBar
  placeholder="Cerca un cliente"
  onValueChange={setQuery}
  onSearch={runSearch}
/>`,
    ),
    docs: { description: { component: 'Campo di ricerca a **pillola**: la lente a sinistra e, quando c\'è del testo, la crocetta a destra per svuotarlo. **Invio** cerca, **Esc** svuota. La zona è `role="search"` e il campo è `type="search"`, così lettori di schermo e tastiere dei telefoni lo riconoscono. Ha le stesse altezze di Input Field e Button (31, 38 e 48 px), quindi si allinea ai bottoni. **Non è ancora nel Figma**: è una proposta del DS.' } },
  },
  render: a => <SearchBar key={a.size} size={a.size} placeholder={a.placeholder} disabled={a.disabled} onSearch={a.onSearch} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Le tre taglie, con e senza testo, e disabilitata. */
export const Taglie: Story = {
  tags: ['!dev'],
  decorators: [Story => <div style={{ width: 360 }}><Story /></div>],
  render: () => (
    <div className="d-flex flex-column gap-3">
      {SIZES.map(s => <SearchBar key={s} size={s} label={`Cerca (${s})`} />)}
      {SIZES.map(s => <SearchBar key={`v${s}`} size={s} defaultValue="Mario Rossi" label={`Cerca con testo (${s})`} />)}
      <SearchBar disabled defaultValue="Mario Rossi" label="Cerca (disabilitata)" />
    </div>
  ),
};

function Demo() {
  const [q, setQ] = useState('');
  const [done, setDone] = useState('');
  return (
    <div className="d-flex flex-column gap-2">
      <SearchBar placeholder="Cerca un cliente" value={q} onValueChange={setQ} onSearch={setDone} />
      <p className="small text-secondary mb-0">Scritto: <strong>{q || '—'}</strong> · Cercato con Invio: <strong>{done || '—'}</strong></p>
    </div>
  );
}

/** Invio cerca, Esc svuota: prova a scrivere. */
export const Interattiva: Story = {
  tags: ['!dev'],
  render: () => <Demo />,
};
