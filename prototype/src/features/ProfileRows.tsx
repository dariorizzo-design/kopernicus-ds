import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Button } from '@ds/components/Button/Button';
import { IconButton } from '@ds/components/Button/IconButton';
import { InputText } from '@ds/components/InputText/InputText';
import { Select } from '@ds/components/Select/Select';
import { useToast } from '@ds/components/Toast/useToast';

/** Riga di sola lettura: etichetta | valore ("—" se il campo è vuoto). */
export function ReadRow({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="profile__row">
      <dt>{label}</dt>
      <dd>{children ?? (value || '—')}</dd>
    </div>
  );
}

const PHONE_PREFIXES = [
  { value: '+39', label: '🇮🇹 +39' },
  { value: '+33', label: '🇫🇷 +33' },
  { value: '+34', label: '🇪🇸 +34' },
  { value: '+41', label: '🇨🇭 +41' },
  { value: '+44', label: '🇬🇧 +44' },
  { value: '+49', label: '🇩🇪 +49' },
  { value: '+1', label: '🇺🇸 +1' },
];
/** Divide "+39 333 000 0000" in prefisso e numero (senza prefisso riconosciuto, usa +39). */
function splitPhone(v: string) {
  const prefix = PHONE_PREFIXES.map(p => p.value).sort((a, b) => b.length - a.length).find(p => v.startsWith(`${p} `));
  return prefix ? { prefix, number: v.slice(prefix.length + 1) } : { prefix: '+39', number: v };
}

/** IBAN a gruppi di 4 con le ultime 4 cifre nascoste: "IT60 X054 2811 1010 0000 012 ••••". */
export const maskIban = (v: string) => `${v.slice(0, -4).replace(/(.{4})/g, '$1 ').trim()} ••••`;

/**
 * Riga modificabile: etichetta | valore, con la matita a 24 px dal valore. Se il dato manca, al posto del valore c'è "Aggiungi".
 * In modifica il valore diventa un campo con Annulla e Salva accanto; le altre righe non si muovono. Invio salva, Esc annulla.
 * `phone` aggiunge la scelta del prefisso; `display` cambia come si vede il valore in lettura (es. IBAN con le ultime cifre nascoste).
 */
export function EditRow({ label, value, addLabel, type, phone, display, onSave }: { label: string; value: string; addLabel: string; type?: string; phone?: boolean; display?: (v: string) => string; onSave: (v: string) => void }) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [prefix, setPrefix] = useState('+39');
  const start = () => {
    if (phone) { const p = splitPhone(value); setPrefix(p.prefix); setDraft(p.number); } else setDraft(value);
    setEditing(true);
  };
  const save = () => {
    const text = draft.trim();
    onSave(phone && text ? `${prefix} ${text}` : text);
    setEditing(false);
    toast({ color: 'success', title: 'Dato aggiornato', message: label });
  };
  const cancel = () => setEditing(false);

  return (
    <div className="profile__row">
      <dt>{label}</dt>
      <dd
        className="profile__value"
        onKeyDown={e => {
          if (!editing) return;
          if (e.key === 'Escape') cancel();
          if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); save(); }
        }}
      >
        {editing ? (
          <>
            {phone && <Select className="profile__prefix" label="Prefisso" showLabel={false} options={PHONE_PREFIXES} value={prefix} onChange={setPrefix} />}
            <InputText className="profile__input" label={label} showLabel={false} type={type} placeholder={phone ? '333 000 0000' : undefined} value={draft} onChange={e => setDraft(e.target.value)} autoFocus />
            <span className="profile__row-actions">
              <Button variant="subtle" color="secondary" size="sm" onClick={cancel}>Annulla</Button>
              <Button size="sm" onClick={save}>Salva</Button>
            </span>
          </>
        ) : value ? (
          <>
            <span>{display ? display(value) : value}</span>
            <IconButton icon={Pencil} label={`Modifica ${label.toLowerCase()}`} variant="text" color="secondary" size="sm" onClick={start} />
          </>
        ) : (
          <Button className="profile__add" variant="text" color="secondary" size="sm" iconLeft={Plus} onClick={start}>{addLabel}</Button>
        )}
      </dd>
    </div>
  );
}
