import { useState, type FormEvent } from 'react';
import { CircleAlert, CircleCheck, Clock } from 'lucide-react';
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
import { ASSIGNED_PROJECTS, PROJECTS } from '../data/mock';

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

/** Divide le ore di lavoro tra `n` commesse a mezz'ore: il resto va alla prima (3 commesse su 8 ore: 3, 2,5 e 2,5). */
function splitHours(n: number): number[] {
  const each = Math.floor((WORK_HOURS.hours / n) * 2) / 2;
  const hours = Array<number>(n).fill(each);
  hours[0] += WORK_HOURS.hours - each * n;
  return hours;
}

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

/**
 * I giorni scelti raggruppati per mese, in ordine: ogni mese ha la sua riga, con il nome in grassetto e i giorni (giorno della
 * settimana e numero) separati da virgole. L'anno si aggiunge al mese solo se i giorni sono di anni diversi.
 */
function daysByMonth(days: string[]) {
  const years = new Set(days.map(d => d.slice(0, 4)));
  const groups = new Map<string, string[]>();
  for (const d of days) {
    const key = d.slice(0, 7);
    groups.set(key, [...(groups.get(key) ?? []), d]);
  }
  return [...groups.entries()].map(([key, list]) => {
    const first = new Date(`${list[0]}T12:00:00`);
    const month = new Intl.DateTimeFormat('it-IT', { month: 'long', ...(years.size > 1 ? { year: 'numeric' } : {}) }).format(first);
    return { key, month: month.replace(/^./, c => c.toUpperCase()), days: list.map(d => dayLabel(d)).join(', ') };
  });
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
  const [errors, setErrors] = useState<{ file?: string; protocol?: string; time?: string; total?: string }>({});
  // La commessa non si sceglie: si mostrano quelle assegnate al dipendente. Se sono più di una, le ore si dividono tra loro e sono modificabili
  const splitMode = ASSIGNED_PROJECTS.length > 1;
  const [hours, setHours] = useState<(number | undefined)[]>(() => splitHours(ASSIGNED_PROJECTS.length));
  const total = hours.reduce<number>((sum, h) => sum + (h ?? 0), 0);
  const totalOk = Math.abs(total - WORK_HOURS.hours) < 1e-9;
  const fmt = (n: number) => n.toLocaleString('it-IT');
  const difference = Math.abs(total - WORK_HOURS.hours);
  const totalText = totalOk
    ? 'Tutte le ore sono state assegnate'
    : total < WORK_HOURS.hours
      ? `Mancano ${fmt(difference)} h da assegnare`
      : `${fmt(difference)} h in più del previsto`;
  const defaults = type === 'permesso' ? { from: '15:00', to: '18:00' } : { from: WORK_HOURS.from, to: WORK_HOURS.to };
  const withTime = WITH_TIME.includes(type);
  const formId = 'justify-form';

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const from = withTime ? String(data.get('from') ?? '') : WORK_HOURS.from;
    const to = withTime ? String(data.get('to') ?? '') : WORK_HOURS.to;
    const protocol = String(data.get('protocol') ?? '').trim();
    const next: typeof errors = {};
    if (WITH_PROJECT.includes(type) && splitMode && !totalOk) next.total = totalText;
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
          <div className="justify-info">
            <div className="small">{days.length} giorni selezionati</div>
            {daysByMonth(days).map(group => (
              <div key={group.key} className="small fw-medium">
                {group.month} {group.days}
              </div>
            ))}
            <div className="small mt-1">
              La richiesta vale per tutti i giorni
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
        {WITH_PROJECT.includes(type) &&
          (splitMode ? (
            <div className="d-flex flex-column gap-2">
              {ASSIGNED_PROJECTS.map((project, i) => (
                <div className="row g-3" key={project.value}>
                  <div className="col-9">
                    <Select label="Commessa" showLabel={i === 0} name="project" options={PROJECTS} defaultValue={project.value} readOnly />
                  </div>
                  <div className="col-3">
                    <NumberField
                      label={i === 0 ? 'Ore' : `Ore ${project.value}`}
                      showLabel={i === 0}
                      name={`hours-${project.value}`}
                      value={hours[i]}
                      onChange={h => { setHours(list => list.map((x, k) => (k === i ? h : x))); setErrors(x => ({ ...x, total: undefined })); }}
                      min={0}
                      max={WORK_HOURS.hours}
                      step={0.5}
                      validation={errors.total ? 'invalid' : undefined}
                    />
                  </div>
                </div>
              ))}
              {/* Totale delle ore: una sola riga che dice cosa fare. Verde se torna con le ore di lavoro, rosso se mancano o avanzano ore */}
              <div className={`small d-flex align-items-center gap-1 ${totalOk ? 'text-success' : 'text-danger'}`} role="status">
                {totalOk ? <CircleCheck size={14} aria-hidden="true" /> : <CircleAlert size={14} aria-hidden="true" />}
                {totalText}
              </div>
            </div>
          ) : (
            <div className="row g-3">
              <div className="col-9"><Select label="Commessa" name="project" options={PROJECTS} defaultValue={ASSIGNED_PROJECTS[0].value} readOnly /></div>
              {/* Ore sulla commessa: con una sola commessa sono sempre quelle di lavoro e il campo è disabilitato */}
              <div className="col-3"><NumberField label="Ore" name="hours" defaultValue={WORK_HOURS.hours} min={0} max={24} step={0.5} disabled /></div>
            </div>
          ))}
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
