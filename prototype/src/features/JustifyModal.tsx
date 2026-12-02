import { useState, type FormEvent } from 'react';
import { Button } from '@ds/components/Button/Button';
import { ABSENCE_TYPES } from '@ds/components/AbsenceChip/absences';
import type { AbsenceType } from '@ds/components/AbsenceChip/absences';
import { DatePicker } from '@ds/components/DatePicker/DatePicker';
import { FileUpload } from '@ds/components/FileUpload/FileUpload';
import { InputText } from '@ds/components/InputText/InputText';
import { Modal } from '@ds/components/Modal/Modal';
import { Select } from '@ds/components/Select/Select';
import { Textarea } from '@ds/components/Textarea/Textarea';
import { PROJECTS } from '../data/mock';

/** Tipi di giustificativo (quelli di Figma): "Da giustificare" non è un tipo che si sceglie. */
const TYPES: Exclude<AbsenceType, 'daGiustificare'>[] = ['sede', 'smart', 'ferie', 'permesso', 'malattia', 'trasferta'];
const TYPE_OPTIONS = TYPES.map(t => ({ value: t, label: ABSENCE_TYPES[t].label, icon: ABSENCE_TYPES[t].icon }));
/** Con commessa e ore (sede, smart working). Gli altri tipi no. */
const WITH_PROJECT: AbsenceType[] = ['sede', 'smart'];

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
 * sede e smart working hanno commessa e ore, la malattia il certificato e il numero di protocollo, gli altri solo orario e note.
 */
export function JustifyModal({ days, open, onClose, onSubmit }: JustifyModalProps) {
  const multiple = days.length > 1;
  const [type, setType] = useState<JustifyRequest['type']>('sede');
  const [date, setDate] = useState<string | undefined>(days[0]);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ file?: string; protocol?: string; time?: string }>({});
  const defaults = type === 'permesso' ? { from: '15:00', to: '18:00' } : { from: '09:00', to: '18:00' };
  const formId = 'justify-form';

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const from = String(data.get('from') ?? '');
    const to = String(data.get('to') ?? '');
    const protocol = String(data.get('protocol') ?? '').trim();
    const next: typeof errors = {};
    if (from >= to) next.time = "L'orario di fine deve essere dopo quello di inizio.";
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
      hours: WITH_PROJECT.includes(type) ? String(data.get('hours') ?? '') : undefined,
      note: String(data.get('note') ?? ''),
    });
  };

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
              {WITH_PROJECT.includes(type) ? 'Tipo, orario e commessa valgono per tutte le giornate selezionate' : 'Tipo e orario valgono per tutte le giornate selezionate'}
            </div>
          </div>
        )}
        <div className="row g-3">
          <div className={multiple ? 'col-12' : 'col-7'}>
            <Select label="Tipo di giustificativo" name="type" options={TYPE_OPTIONS} value={type} onChange={v => { setType(v as JustifyRequest['type']); setErrors({}); }} icon={ABSENCE_TYPES[type].icon} />
          </div>
          {!multiple && (
            <div className="col-5">
              <DatePicker label="Data" value={date} onChange={setDate} name="date" />
            </div>
          )}
        </div>
        <div className="row g-3" key={type}>
          <div className="col-6"><InputText label="Dalle" name="from" type="time" defaultValue={defaults.from} validation={errors.time ? 'invalid' : undefined} /></div>
          <div className="col-6"><InputText label="Alle" name="to" type="time" defaultValue={defaults.to} validation={errors.time ? 'invalid' : undefined} feedback={errors.time} /></div>
        </div>
        {WITH_PROJECT.includes(type) && (
          <div className="row g-3">
            <div className="col-9"><Select label="Commessa" name="project" options={PROJECTS} defaultValue={PROJECTS[0].value} /></div>
            <div className="col-3"><InputText label="Ore" name="hours" type="number" defaultValue="8" /></div>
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
