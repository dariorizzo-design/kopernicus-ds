import { useState } from 'react';
import { Toggle } from '@ds/components/Toggle/Toggle';
import { applyTheme, getTheme } from '../features/theme';
import { PageHeader } from '../layout/PageHeader';

/** Preferenze: per ora solo l'interruttore del tema scuro, per provare il prototipo in dark mode. */
export function Preferenze() {
  const [dark, setDark] = useState(getTheme() === 'dark');
  return (
    <div className="page">
      <PageHeader title="Preferenze" />
      <Toggle
        label="Tema scuro"
        checked={dark}
        onChange={e => {
          setDark(e.target.checked);
          applyTheme(e.target.checked ? 'dark' : 'light');
        }}
      />
    </div>
  );
}
