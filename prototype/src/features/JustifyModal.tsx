import { useState, type FormEvent } from 'react';
import { CircleAlert, CircleCheck, Clock } from 'lucide-react';
import { Button } from '@ds/components/Button/Button';
import type { DateRange } from '@ds/components/DateCalendar/DateCalendar';
import { DatePicker } from '@ds/components/DatePicker/DatePicker';
import { FileUpload } from '@ds/components/FileUpload/FileUpload';
import { InputText } from '@ds/components/InputText/InputText';
import { Modal } from '@ds/components/Modal/Modal';
import { NumberField } from '@ds/components/NumberField/NumberField';
import { Select } from '@ds/components/Select/Select';
import { Textarea } from '@ds/components/Textarea/Textarea';
import type { Absence } from '@ds/components/EmployeeCalendar/EmployeeCalendar';
import { ASSIGNED_PROJECTS, PROJECTS, TODAY } from '../data/mock';
import { WITH_PROJECT, WORK_HOURS, splitHours } from './justify';
import { CATEGORIES, categoryOf, defaultCausaleOf, type CalendarType } from './causali';

export interface JustifyRequest {
  days: string[];
  /** Come si disegna nel calendario. */
  type: CalendarType;
  /** Causale scelta (per esempio "Permesso Legge 104/1992"); per sede e smart working il nome del tipo. */
  causale: string;
  /** Presenza (sede, smart working, trasferta): non è una richiesta da approvare. */
  presence: boolean;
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
  /** Se c'è, nel riquadro dei giorni compare "Modifica", che riporta all'elenco "Da giustificare". */
  onEditDays?: () => void;
  /** I giorni si scelgono nella modale, con un intervallo di date (aperta dall'intestazione, senza giorni già scelti). */
  pickDates?: boolean;
  /** Titolo della modale (predefinito "Giustifica"). */
  title?: string;
  /** Con le presenze (sede, smart working, trasferta) tra i tipi: dal calendario sì, dalla pagina Giustificativi no. */
  presences?: boolean;
  /** Assenze, per sapere quali giorni sono già giustificati e non si possono scegliere (serve con `pickDates`). */
  absences?: Absence[];
}

/** Tutti i giorni da `start` a `end` compresi ("AAAA-MM-GG"); vuoto finché non c'è la fine. */
export function rangeDays(range?: DateRange): string[] {
  if (!range?.end) return [];
  const days: string[] = [];
  for (let d = new Date(`${range.start}T12:00:00`); d <= new Date(`${range.end}T12:00:00`); d.setDate(d.getDate() + 1)) {
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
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
export function JustifyModal({ days, open, onClose, onSubmit, onEditDays, pickDates = false, absences = [], title = 'Giustifica', presences = true }: JustifyModalProps) {
  const multiple = !pickDates && days.length > 1;
  const [range, setRange] = useState<DateRange | undefined>();
  const justified = new Set(absences.filter(a => a.type !== 'daGiustificare' && a.status !== 'rejected').map(a => a.date));
  // Giorni scelti: un giorno solo o tutti quelli dell'intervallo, tranne i già giustificati
  const dates = (range?.end ? rangeDays(range) : range ? [range.start] : []).filter(d => !justified.has(d));
  const categories = presences ? CATEGORIES : CATEGORIES.filter(c => !c.presence);
  const [categoryValue, setCategoryValue] = useState(categories[0].value);
  const category = categoryOf(categoryValue);
  const [causaleValue, setCausaleValue] = useState(defaultCausaleOf(category));
  const causale = category.causali?.find(c => c.value === causaleValue) ?? category.causali?.find(c => c.value === defaultCausaleOf(category));
  // Tipo del calendario (sede, permesso...) e campi che dipendono dalla scelta
  const type = category.calendarType;
  const [date, setDate] = useState<string | undefined>(days[0]);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ file?: string; protocol?: string; time?: string; total?: string; dates?: string }>({});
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
  const defaults = category.causali ? { from: '15:00', to: '18:00' } : { from: WORK_HOURS.from, to: WORK_HOURS.to };
  // Con le causali l'orario lo dice la causale; senza, solo trasferta e malattia hanno l'orario
  const withTime = category.causali ? Boolean(causale?.time) : type === 'trasferta' || type === 'malattia';
  const needsAttachment = Boolean(causale?.attachment);
  const formId = 'justify-form';

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const from = withTime ? String(data.get('from') ?? '') : WORK_HOURS.from;
    const to = withTime ? String(data.get('to') ?? '') : WORK_HOURS.to;
    const protocol = String(data.get('protocol') ?? '').trim();
    const next: typeof errors = {};
    if (pickDates && !range) next.dates = 'Scegli almeno una data.';
    else if (pickDates && dates.length === 0) next.dates = 'Tutti i giorni scelti sono già giustificati.';
    if (WITH_PROJECT.includes(type) && splitMode && !totalOk) next.total = totalText;
    if (withTime && from >= to) next.time = "L'orario di fine deve essere dopo quello di inizio.";
    if (type === 'malattia') {
      if (!file) next.file = 'Il certificato medico è obbligatorio.';
      if (!protocol) next.protocol = 'Inserisci il numero di protocollo.';
    } else if (needsAttachment && !file) next.file = 'Per questa causale serve un allegato.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({
      days: pickDates ? dates : multiple ? days : [date ?? days[0]],
      type,
      causale: causale?.label ?? category.label,
      presence: Boolean(category.presence),
      from,
      to,
      hours: withTime ? `${from.slice(0, 2)}–${to.slice(0, 2)}` : undefined,
      note: String(data.get('note') ?? ''),
    });
  };

  const count = pickDates ? Math.max(1, dates.length) : multiple ? days.length : 1;
  return (
    <Modal
      key={`${pickDates}-${days.join()}`}
      open={open}
      title={title}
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
          <div className="justify-info d-flex align-items-start justify-content-between gap-3">
            <div>
              <div className="small">{days.length} giorni selezionati</div>
              {daysByMonth(days).map(group => (
                <div key={group.key} className="small fw-medium">
                  {group.month} {group.days}
                </div>
              ))}
              <div className="small mt-1">La richiesta vale per tutti i giorni selezionati</div>
            </div>
            {onEditDays && <Button variant="link" size="sm" onClick={onEditDays}>Modifica</Button>}
          </div>
        )}
        <div className="row g-3">
          <div className={multiple ? 'col-12' : pickDates ? 'col' : 'col-7'}>
            <Select
              label="Tipo di giustificativo"
              name="type"
              options={categories.map(c => ({ value: c.value, label: c.label, icon: c.icon, iconColor: c.color }))}
              value={categoryValue}
              onChange={v => { setCategoryValue(v); setCausaleValue(defaultCausaleOf(categoryOf(v))); setFile(null); setErrors({}); }}
              icon={category.icon}
              iconColor={category.color}
            />
          </div>
          {pickDates && (
            <div className="col-auto">
              <DatePicker
                type="range"
                allowSingle
                label="Date"
                value={range}
                onChange={r => { setRange(r); setErrors(x => ({ ...x, dates: undefined })); }}
                today={TODAY}
                validation={errors.dates ? 'invalid' : undefined}
                feedback={errors.dates}
              />
            </div>
          )}
          {!multiple && !pickDates && (
            <div className="col-5">
              <DatePicker label="Data" value={date} onChange={setDate} name="date" />
            </div>
          )}
        </div>
        {/* Scelto un tipo con più causali (per esempio Permesso), compare l'elenco delle sue causali */}
        {category.causali && (
          <Select
            label={category.subLabel ?? 'Causale'}
            name="causale"
            scrollToSelected={false}
            options={category.causali.map(c => ({ value: c.value, label: c.label }))}
            value={causale?.value}
            onChange={v => { setCausaleValue(v); setFile(null); setErrors({}); }}
          />
        )}
        {/* Sede e smart working: solo un testo con l'orario di lavoro. Permesso, trasferta e malattia: orario modificabile. Ferie: niente. */}
        {withTime && (
          <div className="row g-3" key={`${categoryValue}-${causaleValue}`}>
            <div className="col-6">
              <InputText label="Dalle" name="from" type="time" defaultValue={defaults.from} validation={errors.time ? 'invalid' : undefined} icon={Clock} />
            </div>
            <div className="col-6">
              <InputText label="Alle" name="to" type="time" defaultValue={defaults.to} validation={errors.time ? 'invalid' : undefined} feedback={errors.time} icon={Clock} />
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
        {needsAttachment && type !== 'malattia' && (
          <FileUpload
            key={`file-${causale?.value}`}
            type="dropzone"
            label="Allegato"
            helpText="Obbligatorio. PDF o JPG fino a 10 MB."
            accept=".pdf,.jpg,.jpeg"
            value={file}
            onChange={f => { setFile(f); setErrors(x => ({ ...x, file: undefined })); }}
            validation={errors.file ? 'invalid' : undefined}
            feedback={errors.file}
          />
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
