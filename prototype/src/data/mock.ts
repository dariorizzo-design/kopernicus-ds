// Dati finti del prototipo: si modificano a mano. Il prototipo li legge da qui (nessun server).
import type { Absence } from '@ds/components/EmployeeCalendar/EmployeeCalendar';

/** Giorno "di oggi" del prototipo: fisso, così le schermate sono sempre uguali. */
export const TODAY = '2026-11-26';

export const ABSENCES: Absence[] = [
  // fine ottobre: si vedono nei giorni grigi del mese dopo
  { date: '2026-10-26', type: 'sede' },
  { date: '2026-10-27', type: 'smart' },
  { date: '2026-10-28', type: 'sede' },
  { date: '2026-10-29', type: 'permesso', hours: '10–12' },
  { date: '2026-10-29', type: 'sede' },
  { date: '2026-10-30', type: 'ferie' },
  { date: '2026-11-02', type: 'sede' },
  { date: '2026-11-03', type: 'sede' },
  { date: '2026-11-04', type: 'smart' },
  { date: '2026-11-09', type: 'ferie', status: 'rejected' },
  { date: '2026-11-10', type: 'sede' },
  { date: '2026-11-10', type: 'permesso', hours: '14–16' },
  { date: '2026-11-12', type: 'malattia' },
  { date: '2026-11-13', type: 'malattia' },
  { date: '2026-11-16', type: 'daGiustificare' },
  { date: '2026-11-18', type: 'trasferta' },
  { date: '2026-11-19', type: 'sede' },
  { date: '2026-11-23', type: 'ferie' },
  { date: '2026-11-24', type: 'daGiustificare' },
  { date: '2026-11-25', type: 'smart' },
  { date: '2026-11-25', type: 'permesso', hours: '15–18', status: 'pending' },
  { date: '2026-11-26', type: 'sede' },
];

export const HOLIDAYS = [
  { date: '2026-11-01', name: 'Ognissanti' },
  { date: '2026-12-08', name: 'Immacolata' },
  { date: '2026-12-25', name: 'Natale' },
];

/** Giorni di ferie residui. */
export const VACATION_DAYS_LEFT = 14;

/** Numeri dei riepiloghi, calcolati dai dati. */
export function summary(absences: Absence[]) {
  return {
    toJustify: new Set(absences.filter(a => a.type === 'daGiustificare').map(a => a.date)).size,
    pending: absences.filter(a => a.status === 'pending').length,
    vacationLeft: VACATION_DAYS_LEFT,
  };
}

/** Commesse su cui si possono imputare le ore (dati finti). */
export const PROJECTS = [
  { value: 'PRJ-0142', label: 'PRJ-0142 · Portale clienti' },
  { value: 'PRJ-0187', label: 'PRJ-0187 · App mobile' },
  { value: 'INT-0001', label: 'INT-0001 · Formazione interna' },
];

/** Commesse a cui il dipendente è assegnato. Con più di una, nella giustifica di un giorno le ore si dividono tra tutte. */
export const ASSIGNED_PROJECTS = PROJECTS.slice(0, 2);

/** Giorni scoperti da giustificare: passati, con "da giustificare" o con la richiesta rifiutata (e nessuna presenza valida). */
export function uncoveredDays(absences: Absence[], today: string): string[] {
  const covered = new Set(absences.filter(a => a.type !== 'daGiustificare' && a.status !== 'rejected').map(a => a.date));
  const candidates = new Set(absences.filter(a => a.type === 'daGiustificare' || a.status === 'rejected').map(a => a.date));
  return [...candidates].filter(d => !covered.has(d) && d <= today).sort();
}
