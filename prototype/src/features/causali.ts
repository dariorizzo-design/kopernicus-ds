import type { LucideIcon } from 'lucide-react';
import { ABSENCE_TYPES } from '@ds/components/AbsenceChip/absences';
import type { AbsenceType } from '@ds/components/AbsenceChip/absences';

/** Tipi che il calendario sa disegnare. */
export type CalendarType = Exclude<AbsenceType, 'daGiustificare'>;

/**
 * Una causale (elenco della piattaforma attuale). `time`: si chiede a ore (Dalle / Alle), le altre a giorni interi.
 * `attachment`: allegato obbligatorio (certificato o documento). Tutto provvisorio, da confermare causale per causale.
 */
export interface Causale {
  value: string;
  label: string;
  /** `true`: si chiede a ore (Dalle / Alle; per una giornata intera basta 9:00–18:00); `false`: a giorni interi. */
  time: boolean;
  attachment?: boolean;
}

/** Tipo scelto nella modale. Con `causali` si sceglie poi la causale; senza, il tipo è già la causale. */
export interface Category {
  value: string;
  label: string;
  icon: LucideIcon;
  /** Colore dell'icona nella lista (il colore acceso delle presenze). */
  color: string;
  /** Come si disegna nel calendario. */
  calendarType: CalendarType;
  /** Presenza (dove ho lavorato): sede, smart working, trasferta. Non è una richiesta da approvare e non va nell'elenco Giustificativi. */
  presence?: boolean;
  /** Nome del secondo campo, che compare scegliendo il tipo (es. "Tipo di permesso"). */
  subLabel?: string;
  causali?: Causale[];
  /** Causale scelta all'inizio (predefinita: la prima dell'elenco). */
  defaultCausale?: string;
}

const color = (t: CalendarType) => (ABSENCE_TYPES[t].color === 'gray' ? 'var(--bs-secondary)' : `var(--kp-event-${ABSENCE_TYPES[t].color}-solid)`);
const fromAbsence = (t: CalendarType, extra: Partial<Category> = {}): Category => ({
  value: t,
  label: ABSENCE_TYPES[t].label,
  icon: ABSENCE_TYPES[t].icon,
  color: color(t),
  calendarType: t,
  ...extra,
});

/** In ordine alfabetico (italiano, senza distinguere maiuscole e minuscole). */
const sortByLabel = (list: Causale[]) => [...list].sort((a, b) => a.label.localeCompare(b.label, 'it', { sensitivity: 'base' }));

export const CATEGORIES: Category[] = [
  fromAbsence('sede', { presence: true }),
  fromAbsence('smart', { presence: true }),
  fromAbsence('trasferta', { presence: true }),
  fromAbsence('ferie'),
  // Il Permesso raccoglie tutte le altre causali: permessi veri e propri, ROL, congedi, straordinari e banca ore, sciopero
  fromAbsence('permesso', {
    subLabel: 'Tipo di permesso',
    defaultCausale: 'rol',
    causali: sortByLabel([
      { value: 'permesso-non-retribuito', label: 'Permesso non retribuito', time: true },
      { value: 'legge-104', label: 'Permesso Legge 104/1992', time: false },
      { value: 'allattamento', label: 'Allattamento', time: true },
      { value: 'art-7', label: 'Permesso Art. 7', time: true },
      { value: 'lutto', label: 'Permesso per lutto', time: false, attachment: true },
      { value: 'donazione-sangue', label: 'Donazione sangue', time: false, attachment: true },
      { value: 'studio', label: 'Permesso studio / diritto allo studio', time: true, attachment: true },
      { value: 'rol', label: 'ROL — Riduzione Orario di Lavoro', time: true },
      { value: 'ex-festivita', label: 'Ex festività', time: true },
      { value: 'congedo-parentale', label: 'Congedo parentale', time: false },
      { value: 'congedo-matrimoniale', label: 'Congedo matrimoniale', time: false, attachment: true },
      { value: 'straordinario', label: 'Straordinario', time: true },
      { value: 'straordinario-banca-ore', label: 'Straordinario a banca ore', time: true },
      { value: 'recupero-banca-ore', label: 'Recupero banca ore', time: true },
      { value: 'sciopero', label: 'Sciopero', time: false },
    ]),
  }),
  fromAbsence('malattia'),
];

/** Causale scelta all'inizio per un tipo (undefined se il tipo non ha causali). */
export const defaultCausaleOf = (c: Category) => c.defaultCausale ?? c.causali?.[0].value;

export const categoryOf = (value: string) => CATEGORIES.find(c => c.value === value)!;
