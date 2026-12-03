import { ABSENCE_TYPES } from '@ds/components/AbsenceChip/absences';
import type { AbsenceType } from '@ds/components/AbsenceChip/absences';

/** Tipi di giustificativo (quelli di Figma): "Da giustificare" non è un tipo che si sceglie. */
export const TYPES: Exclude<AbsenceType, 'daGiustificare'>[] = ['sede', 'smart', 'ferie', 'permesso', 'malattia', 'trasferta'];
/** Colore dell'icona di un tipo: il colore acceso (`solid`) delle presenze, non quello scuro del testo sul fondo tenue. La malattia è grigia. */
export const typeColor = (t: AbsenceType) => (ABSENCE_TYPES[t].color === 'gray' ? 'var(--bs-secondary)' : `var(--kp-event-${ABSENCE_TYPES[t].color}-solid)`);
export const TYPE_OPTIONS = TYPES.map(t => ({ value: t, label: ABSENCE_TYPES[t].label, icon: ABSENCE_TYPES[t].icon, iconColor: typeColor(t) }));
/** Con commessa (sede, smart working). Gli altri tipi no. */
export const WITH_PROJECT: AbsenceType[] = ['sede', 'smart'];
/** L'orario si sceglie solo per permesso, trasferta e malattia. */
export const WITH_TIME: AbsenceType[] = ['permesso', 'trasferta', 'malattia'];
/** Orario di lavoro: per sede, smart working e ferie non c'è un campo orario (le ore di lavoro sono quelle del campo "Ore" della commessa). */
export const WORK_HOURS = { from: '09:00', to: '18:00', hours: 8 };

/** Divide le ore di lavoro tra `n` commesse a mezz'ore: il resto va alla prima (3 commesse su 8 ore: 3, 2,5 e 2,5). */
export function splitHours(n: number): number[] {
  const each = Math.floor((WORK_HOURS.hours / n) * 2) / 2;
  const hours = Array<number>(n).fill(each);
  hours[0] += WORK_HOURS.hours - each * n;
  return hours;
}
