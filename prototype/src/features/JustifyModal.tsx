import { useState, type FormEvent } from 'react';
import { Clock } from 'lucide-react';
import { Button } from '@ds/components/Button/Button';
import { ABSENCE_TYPES } from '@ds/components/AbsenceChip/absences';
import type { AbsenceType } from '@ds/components/AbsenceChip/absences';
import { DatePicker } from '@ds/components/DatePicker/DatePicker';
import { FileUpload } from '@ds/components/FileUpload/FileUpload';
import { InputText } from '@ds/components/InputText/InputText';
import { Modal } from '@ds/components/Modal/Modal';
import { NumberField } from '@ds/components/NumberField/NumberField';
import { Select } from '@ds/components/Select/Select';
import { Textarea } from '@ds/components/Textarea/Textarea';
import { PROJECTS } from '../data/mock';

/** Tipi di giustificativo (quelli di Figma): "Da giustificare" non è un tipo che si sceglie. */
const TYPES: Exclude<AbsenceType, 'daGiustificare'>[] = ['sede', 'smart', 'ferie', 'permesso', 'malattia', 'trasferta'];
/** Colore dell'icona di un tipo: il colore acceso (`solid`) delle presenze, non quello scuro del testo sul fondo tenue. La malattia è grigia. */
const typeColor = (t: AbsenceType) => (ABSENCE_TYPES[t].color === 'gray' ? 'var(--bs-secondary)' : `var(--kp-event-${ABSENCE_TYPES[t].color}-solid)`);
const TYPE_OPTIONS = TYPES.map(t => ({ value: t, label: ABSENCE_TYPES[t].label, icon: ABSENCE_TYPES[t].icon, iconColor: typeColor(t) }));
/** Con commessa (sede, smart working). Gli altri tipi no. */
const WITH_PROJECT: AbsenceType[] = ['sede', 'smart'];
/** L'orario si sceglie solo per permesso, trasferta e malattia. */
const WITH_TIME: AbsenceType[] = ['permesso', 'trasferta', 'malattia'];
/** Orario di lavoro: per sede, smart working e ferie non c'è un campo orario (le ore di lavoro sono quelle del campo "Ore" della commessa). */
const WORK_HOURS = { from: '09:00', to: '18:00', hours: 8 };

export interface JustifyRequest {
  days: string[];
  type: Exclude<AbsenceType, 'daGiustificare'>;
  from: string;
  to: string;
  hours?: string;
  note: string;
}

interface JustifyModalProps {
  /** Giorni scelti ("AAAA-MM-GG"): uno solo = modulo del giorno, più di uno = modulo multiplo. */
  days: string[];
  open: boolean;
  onClose: () => void;
  onSubmit: (request: JustifyRequest) => void;
}

const dayLabel = (iso: string, withMonth = false) =>
  new Intl.DateTimeFormat('it-IT', { weekday: 'short', day: 'numeric', ...(withMonth ? { month: 'short' } : {}) }).format(new Date(`${iso}T12:00:00`)).replace('.', '');

/** "Ven 9 e ven 16 ottobre": se i giorni sono dello stesso mese il mese va una volta sola, in fondo. */
function daysText(days: string[]) {
  const sameMonth = days.every(d => d.slice(0, 7) === days[0].slice(0, 7));
  const parts = days.map(d => dayLabel(d, !sameMonth));
  const joined = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}`;
  const month = sameMonth ? ` ${new Intl.DateTimeFormat('it-IT', { month: 'long' }).format(new Date(`${days[0]}T12:00:00`))}` : '';
  return (joined + month).replace(/^./, c => c.toUpperCase());
}

/**
 * Modale "Giustifica" (Figma: Justify Modal, Selection = single / multiple). Il modulo cambia con il tipo:
 * sede e smart working hanno la commessa con le ore, permesso e trasferta l'orario,
 * la malattia orario, certificato e numero di protocollo, le ferie solo le note.
 */
export function JustifyModal({ days, open, onClose, onSubmit }: JustifyModalProps) {
  const multiple = days.length > 1;
  const [type, setType] = useState<JustifyRequest['type']>('sede');
  const [date, setDate] = useState<string | undefined>(days[0]);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ file?: string; protocol?: string; time?: string }>({});
  const defaults = type === 'permesso' ? { from: '15:00', to: '18:00' } : { from: WORK_HOURS.from, to: WORK_HOURS.to };
  const withTime = WITH_TIME.includes(type);
  const projectCount = 1; // una sola commessa per ora; la ripartizione tra più commesse è il passo successivo
  const formId = 'justify-form';

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const from = withTime ? String(data.get('from') ?? '') : WORK_HOURS.from;
    const to = withTime ? String(data.get('to') ?? '') : WORK_HOURS.to;
    const protocol = String(data.get('protocol') ?? '').trim();
    const next: typeof errors = {};
    if (withTime && from >= to) next.time = "L'orario di fine deve essere dopo quello di inizio.";
    if (type === 'malattia') {
      if (!file) next.file = 'Il certificato medico è obbligatorio.';
      if (!protocol) next.protocol = 'Inserisci il numero di protocollo.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({
      days: multiple ? days : [date ?? days[0]],
      type,
      from,
      to,
      note: String(data.get('note') ?? ''),
    });
  };

  const shared = ['tipo', withTime ? 'orario' : undefined, WITH_PROJECT.includes(type) ? 'commessa' : undefined].filter(Boolean) as string[];
  const sharedText =
    shared.length === 1
      ? 'Il tipo vale per tutte le giornate selezionate'
      : `${shared.slice(0, -1).join(', ').replace(/^./, c => c.toUpperCase())} e ${shared[shared.length - 1]} valgono per tutte le giornate selezionate`;
  const count = multiple ? days.length : 1;
  return (
    <Modal
      key={days.join()}
      open={open}
      title="Giustifica"
      size="md"
      onClose={onClose}
      footer={
        <>
          <Button variant="subtle" color="secondary" onClick={onClose}>Annulla</Button>
          <Button type="submit" form={formId}>{count === 1 ? 'Invia richiesta' : `Invia ${count} richieste`}</Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="d-flex flex-column gap-3">
        {multiple && (
          <div className="p-3 rounded-2 bg-body-tertiary">
            <div className="small text-body-secondary">{days.length} giornate selezionate</div>
            <div className="fw-medium">{daysText(days)}</div>
            <div className="small text-body-secondary mt-1">
              {sharedText}
            </div>
          </div>
        )}
        <div className="row g-3">
          <div className={multiple ? 'col-12' : 'col-7'}>
            <Select label="Tipo di giustificativo" name="type" options={TYPE_OPTIONS} value={type} onChange={v => { setType(v as JustifyRequest['type']); setErrors({}); }} icon={ABSENCE_TYPES[type].icon} iconColor={typeColor(type)} />
          </div>
          {!multiple && (
            <div className="col-5">
              <DatePicker label="Data" value={date} onChange={setDate} name="date" />
            </div>
          )}
        </div>
        {/* Sede e smart working: solo un testo con l'orario di lavoro. Permesso, trasferta e malattia: orario modificabile. Ferie: niente. */}
        {withTime && (
          <div className="row g-3" key={type}>
            <div className="col-6">
              <div className="justify-time">
                <InputText label="Dalle" name="from" type="time" defaultValue={defaults.from} validation={errors.time ? 'invalid' : undefined} />
                <Clock className="justify-time__icon" size={16} aria-hidden="true" />
              </div>
            </div>
            <div className="col-6">
              <div className="justify-time">
                <InputText label="Alle" name="to" type="time" defaultValue={defaults.to} validation={errors.time ? 'invalid' : undefined} feedback={errors.time} />
                <Clock className="justify-time__icon" size={16} aria-hidden="true" />
              </div>
            </div>
          </div>
        )}
        {WITH_PROJECT.includes(type) && (
          <div className="row g-3">
            <div className="col-9"><Select label="Commessa" name="project" options={PROJECTS} defaultValue={PROJECTS[0].value} /></div>
            {/* Ore sulla commessa: con una sola commessa sono sempre quelle di lavoro e il campo è disabilitato (si modifica con più commesse) */}
            <div className="col-3"><NumberField label="Ore" name="hours" defaultValue={WORK_HOURS.hours} min={0} max={24} step={0.5} disabled={projectCount === 1} /></div>
          </div>
        )}
        {type === 'malattia' && (
          <>
            <FileUpload
              type="dropzone"
              label="Certificato medico"
              helpText="Obbligatorio. PDF o JPG fino a 10 MB."
              accept=".pdf,.jpg,.jpeg"
              value={file}
              onChange={f => { setFile(f); setErrors(x => ({ ...x, file: undefined })); }}
              validation={errors.file ? 'invalid' : undefined}
              feedback={errors.file}
            />
            <InputText label="Numero di protocollo del certificato" name="protocol" placeholder="Es. 2026A1234567" validation={errors.protocol ? 'invalid' : undefined} feedback={errors.protocol} />
          </>
        )}
        <Textarea label="Note" name="note" placeholder="Aggiungi una nota (facoltativa)" rows={3} />
      </form>
    </Modal>
  );
}
