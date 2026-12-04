// Dati finti del prototipo: si modificano a mano. Il prototipo li legge da qui (nessun server).
import { BedDouble, Fuel, ParkingCircle, Receipt, Train, Utensils, type LucideIcon } from 'lucide-react';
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
/** Ferie maturate nell'anno, in giorni (dati finti). */
export const VACATION_DAYS_ACCRUED = 26;
/** ROL maturati nell'anno e ROL residui, in ore (dati finti). Il residuo può essere negativo se si sono usate più ore di quelle maturate. */
export const ROL_HOURS_ACCRUED = 56;
export const ROL_HOURS_LEFT = 32;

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

/** Stato di una richiesta nell'elenco dei giustificativi. */
export type RequestStatus = 'pending' | 'approved' | 'rejected';

/** Richiesta nell'elenco "Giustificativi": ferie, ROL, permessi e le altre causali (dati finti). */
export interface RequestItem {
  id: string;
  /** Causale, con il nome usato oggi nella piattaforma. */
  causale: string;
  /** Primo e ultimo giorno ("AAAA-MM-GG"); uguali se è un giorno solo. */
  from: string;
  to: string;
  /** Orario o ore ("15–18", "2 ore"), se la causale lo prevede. */
  hours?: string;
  /** Giorno in cui è stata inviata. */
  sentOn: string;
  status: RequestStatus;
}

export const REQUESTS: RequestItem[] = [
  { id: 'R-1042', causale: 'ROL — Riduzione Orario di Lavoro', from: '2026-11-25', to: '2026-11-25', hours: '15–18', sentOn: '2026-11-25', status: 'pending' },
  { id: 'R-1041', causale: 'Ferie', from: '2026-11-23', to: '2026-11-23', sentOn: '2026-11-12', status: 'approved' },
  { id: 'R-1038', causale: 'Straordinario a banca ore', from: '2026-11-19', to: '2026-11-19', hours: '2 ore', sentOn: '2026-11-20', status: 'pending' },
  { id: 'R-1035', causale: 'Malattia', from: '2026-11-12', to: '2026-11-13', sentOn: '2026-11-12', status: 'approved' },
  { id: 'R-1033', causale: 'Permesso non retribuito', from: '2026-11-10', to: '2026-11-10', hours: '14–16', sentOn: '2026-11-06', status: 'approved' },
  { id: 'R-1030', causale: 'Ferie', from: '2026-11-09', to: '2026-11-09', sentOn: '2026-11-03', status: 'rejected' },
  { id: 'R-1027', causale: 'Donazione sangue', from: '2026-11-05', to: '2026-11-05', sentOn: '2026-11-05', status: 'approved' },
  { id: 'R-1024', causale: 'Permesso Legge 104/1992', from: '2026-11-03', to: '2026-11-03', sentOn: '2026-10-28', status: 'approved' },
  { id: 'R-1019', causale: 'Ferie', from: '2026-10-30', to: '2026-10-30', sentOn: '2026-10-15', status: 'approved' },
  { id: 'R-1017', causale: 'Permesso', from: '2026-10-29', to: '2026-10-29', hours: '10–12', sentOn: '2026-10-22', status: 'approved' },
  { id: 'R-1012', causale: 'Sciopero', from: '2026-10-16', to: '2026-10-16', sentOn: '2026-10-16', status: 'approved' },
  { id: 'R-1006', causale: 'Congedo matrimoniale', from: '2026-10-05', to: '2026-10-16', sentOn: '2026-09-21', status: 'approved' },
  { id: 'R-0998', causale: 'Recupero banca ore', from: '2026-09-25', to: '2026-09-25', hours: '4 ore', sentOn: '2026-09-18', status: 'rejected' },
  { id: 'R-0991', causale: 'Ferie', from: '2026-09-07', to: '2026-09-11', sentOn: '2026-08-20', status: 'approved' },
  { id: 'R-0874', causale: 'Ferie', from: '2025-12-22', to: '2025-12-24', sentOn: '2025-11-28', status: 'approved' },
  { id: 'R-0861', causale: 'ROL — Riduzione Orario di Lavoro', from: '2025-11-14', to: '2025-11-14', hours: '14–18', sentOn: '2025-11-07', status: 'approved' },
  { id: 'R-0820', causale: 'Malattia', from: '2025-10-02', to: '2025-10-03', sentOn: '2025-10-02', status: 'approved' },
  { id: 'R-0763', causale: 'Ferie', from: '2025-08-11', to: '2025-08-22', sentOn: '2025-07-01', status: 'approved' },
  { id: 'R-0702', causale: 'Permesso', from: '2025-06-18', to: '2025-06-18', hours: '9–11', sentOn: '2025-06-12', status: 'rejected' },
  { id: 'R-0655', causale: 'Ferie', from: '2025-04-18', to: '2025-04-18', sentOn: '2025-04-02', status: 'approved' },
];

/** Saldo di ferie e ROL per anno (dati finti): residuo = riporto + maturati − goduti, e il residuo di un anno è il riporto del successivo. Ferie in giorni, ROL in ore. */
export interface YearBalance { carry: number; accrued: number; used: number }
export const BALANCES: Record<number, { ferie: YearBalance; rol: YearBalance }> = {
  2025: { ferie: { carry: 4, accrued: 26, used: 24 }, rol: { carry: 0, accrued: 56, used: 40 } },
  2026: { ferie: { carry: 6, accrued: 26, used: 18 }, rol: { carry: 16, accrued: 56, used: 40 } },
};
export const balanceLeft = (b: YearBalance) => b.carry + b.accrued - b.used;

/** Stato di una nota spesa. */
export type ExpenseStatus = 'draft' | 'pending' | 'approved' | 'reimbursed' | 'rejected';

/** Categorie di spesa (provvisorie, da confermare), con icona e colore (il colore acceso delle presenze). */
export interface ExpenseCategory { value: string; label: string; icon: LucideIcon; iconColor: string }
const solid = (color: string) => `var(--kp-event-${color}-solid)`;
export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { value: 'pasti', label: 'Pasti', icon: Utensils, iconColor: solid('orange') },
  { value: 'trasporti', label: 'Trasporti', icon: Train, iconColor: solid('blue') },
  { value: 'carburante', label: 'Carburante', icon: Fuel, iconColor: solid('purple') },
  { value: 'hotel', label: 'Hotel', icon: BedDouble, iconColor: solid('teal') },
  { value: 'parcheggio', label: 'Parcheggio', icon: ParkingCircle, iconColor: solid('pink') },
  { value: 'altro', label: 'Altro', icon: Receipt, iconColor: 'var(--bs-secondary)' },
];

/** Nota spesa: una spesa con la sua ricevuta (dati finti). */
export interface Expense {
  id: string;
  date: string;
  description: string;
  /** Vuota solo in una bozza. */
  category: string;
  /** Commessa, non obbligatoria. */
  project?: string;
  /** Importo in euro; per una spesa all'estero è quello in valuta e `currency` dice quale. Manca solo in una bozza. */
  amount?: number;
  currency?: string;
  /** Rimborso in euro di una spesa in valuta: lo calcola l'amministrazione, quindi manca finché non lo ha fatto. */
  refund?: number;
  /** Ricevuta (obbligatoria per inviare; una bozza può non averla ancora). */
  file?: File;
  status: ExpenseStatus;
}

export const EXPENSES: Expense[] = [
  { id: 'N-0312', date: '2026-11-24', description: 'Pranzo con il cliente, Trattoria Da Mario', category: 'pasti', project: 'PRJ-0142', amount: 42.5, status: 'pending' },
  { id: 'N-0309', date: '2026-11-19', description: 'Autostrada Milano–Bologna', category: 'trasporti', project: 'PRJ-0187', amount: 18.3, status: 'approved' },
  { id: 'N-0301', date: '2026-11-12', description: 'Hotel Centrale, 2 notti', category: 'hotel', project: 'PRJ-0142', amount: 210, status: 'reimbursed' },
  { id: 'N-0298', date: '2026-11-05', description: 'Parcheggio stazione', category: 'parcheggio', amount: 12, status: 'rejected' },
  { id: 'N-0295', date: '2026-11-02', description: 'Carburante', category: 'carburante', project: 'PRJ-0187', amount: 65, status: 'draft' },
  { id: 'N-0290', date: '2026-10-28', description: 'Taxi aeroporto', category: 'trasporti', amount: 38, status: 'reimbursed' },
  { id: 'N-0284', date: '2026-10-21', description: 'Cena di lavoro', category: 'pasti', project: 'INT-0001', amount: 54.8, status: 'reimbursed' },
  { id: 'N-0271', date: '2026-10-09', description: 'Treno Roma–Milano', category: 'trasporti', project: 'PRJ-0142', amount: 89, status: 'approved' },
  { id: 'N-0266', date: '2026-10-02', description: 'Taxi a Londra', category: 'trasporti', amount: 45, currency: 'GBP', status: 'pending' },
  { id: 'N-0240', date: '2026-09-05', description: 'Cena a New York', category: 'pasti', project: 'PRJ-0142', amount: 60, currency: 'USD', refund: 55.2, status: 'reimbursed' },
  { id: 'N-0188', date: '2025-12-11', description: 'Cena con il team', category: 'pasti', project: 'INT-0001', amount: 96.4, status: 'reimbursed' },
  { id: 'N-0171', date: '2025-10-23', description: 'Hotel a Torino, 1 notte', category: 'hotel', project: 'PRJ-0142', amount: 128, status: 'reimbursed' },
  { id: 'N-0150', date: '2025-07-08', description: 'Biglietto aereo Milano–Parigi', category: 'trasporti', amount: 142, status: 'reimbursed' },
  { id: 'N-0250', date: '2026-09-18', description: 'Materiale per workshop', category: 'altro', project: 'INT-0001', amount: 76.2, status: 'reimbursed' },
];
