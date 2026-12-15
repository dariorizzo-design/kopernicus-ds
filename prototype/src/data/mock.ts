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
  { date: '2026-11-26', type: 'daGiustificare' },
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
  { id: 'R-0985', causale: 'Permesso', from: '2026-08-28', to: '2026-08-28', hours: '3 ore', sentOn: '2026-08-24', status: 'approved' },
  { id: 'R-0979', causale: 'Ferie', from: '2026-08-10', to: '2026-08-14', sentOn: '2026-07-20', status: 'approved' },
  { id: 'R-0972', causale: 'ROL — Riduzione Orario di Lavoro', from: '2026-07-31', to: '2026-07-31', hours: '14–18', sentOn: '2026-07-24', status: 'approved' },
  { id: 'R-0965', causale: 'Malattia', from: '2026-07-14', to: '2026-07-16', sentOn: '2026-07-14', status: 'approved' },
  { id: 'R-0958', causale: 'Straordinario a banca ore', from: '2026-07-08', to: '2026-07-08', hours: '3 ore', sentOn: '2026-07-09', status: 'approved' },
  { id: 'R-0951', causale: 'Permesso non retribuito', from: '2026-06-26', to: '2026-06-26', hours: '9–13', sentOn: '2026-06-19', status: 'rejected' },
  { id: 'R-0944', causale: 'Ferie', from: '2026-06-15', to: '2026-06-19', sentOn: '2026-05-28', status: 'approved' },
  { id: 'R-0937', causale: 'Donazione sangue', from: '2026-06-04', to: '2026-06-04', sentOn: '2026-06-04', status: 'approved' },
  { id: 'R-0930', causale: 'Recupero banca ore', from: '2026-05-22', to: '2026-05-22', hours: '2 ore', sentOn: '2026-05-18', status: 'approved' },
  { id: 'R-0923', causale: 'ROL — Riduzione Orario di Lavoro', from: '2026-05-12', to: '2026-05-12', hours: '15–18', sentOn: '2026-05-06', status: 'approved' },
  { id: 'R-0916', causale: 'Permesso Legge 104/1992', from: '2026-05-05', to: '2026-05-05', sentOn: '2026-04-29', status: 'approved' },
  { id: 'R-0909', causale: 'Ferie', from: '2026-04-27', to: '2026-04-30', sentOn: '2026-04-02', status: 'approved' },
  { id: 'R-0902', causale: 'Malattia', from: '2026-04-08', to: '2026-04-09', sentOn: '2026-04-08', status: 'approved' },
  { id: 'R-0895', causale: 'Permesso', from: '2026-03-20', to: '2026-03-20', hours: '10–12', sentOn: '2026-03-16', status: 'rejected' },
  { id: 'R-0888', causale: 'Ferie', from: '2026-03-02', to: '2026-03-06', sentOn: '2026-02-09', status: 'approved' },
  { id: 'R-0881', causale: 'Straordinario a banca ore', from: '2026-02-25', to: '2026-02-25', hours: '4 ore', sentOn: '2026-02-26', status: 'approved' },
  { id: 'R-0875', causale: 'ROL — Riduzione Orario di Lavoro', from: '2026-02-13', to: '2026-02-13', hours: '14–18', sentOn: '2026-02-06', status: 'approved' },
  { id: 'R-0869', causale: 'Sciopero', from: '2026-01-30', to: '2026-01-30', sentOn: '2026-01-30', status: 'approved' },
  { id: 'R-0863', causale: 'Congedo parentale', from: '2026-01-19', to: '2026-01-20', sentOn: '2026-01-09', status: 'approved' },
  { id: 'R-0857', causale: 'Ferie', from: '2026-01-02', to: '2026-01-02', sentOn: '2025-12-15', status: 'approved' },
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
export interface ExpenseCategory { value: string; label: string; icon: LucideIcon }
export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { value: 'pasti', label: 'Pasti', icon: Utensils },
  { value: 'trasporti', label: 'Trasporti', icon: Train },
  { value: 'carburante', label: 'Carburante', icon: Fuel },
  { value: 'hotel', label: 'Hotel', icon: BedDouble },
  { value: 'parcheggio', label: 'Parcheggio', icon: ParkingCircle },
  { value: 'altro', label: 'Altro', icon: Receipt },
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
  /** Giorno di invio; manca finché è una bozza. */
  sentOn?: string;
  status: ExpenseStatus;
}

export const EXPENSES: Expense[] = [
  { id: 'N-0312', date: '2026-11-24', description: 'Pranzo con il cliente, Trattoria Da Mario', category: 'pasti', project: 'PRJ-0142', amount: 42.5, sentOn: '2026-11-25', status: 'pending' },
  { id: 'N-0309', date: '2026-11-19', description: 'Autostrada Milano–Bologna', category: 'trasporti', project: 'PRJ-0187', amount: 18.3, sentOn: '2026-11-20', status: 'approved' },
  { id: 'N-0301', date: '2026-11-12', description: 'Hotel Centrale, 2 notti', category: 'hotel', project: 'PRJ-0142', amount: 210, sentOn: '2026-11-13', status: 'reimbursed' },
  { id: 'N-0298', date: '2026-11-05', description: 'Parcheggio stazione', category: 'parcheggio', amount: 12, sentOn: '2026-11-06', status: 'rejected' },
  { id: 'N-0295', date: '2026-11-02', description: 'Carburante', category: 'carburante', project: 'PRJ-0187', amount: 65, status: 'draft' },
  { id: 'N-0290', date: '2026-10-28', description: 'Taxi aeroporto', category: 'trasporti', amount: 38, sentOn: '2026-10-29', status: 'reimbursed' },
  { id: 'N-0284', date: '2026-10-21', description: 'Cena di lavoro', category: 'pasti', project: 'INT-0001', amount: 54.8, sentOn: '2026-10-22', status: 'reimbursed' },
  { id: 'N-0271', date: '2026-10-09', description: 'Treno Roma–Milano', category: 'trasporti', project: 'PRJ-0142', amount: 89, sentOn: '2026-10-12', status: 'approved' },
  { id: 'N-0266', date: '2026-10-02', description: 'Taxi a Londra', category: 'trasporti', amount: 45, currency: 'GBP', sentOn: '2026-10-03', status: 'pending' },
  { id: 'N-0240', date: '2026-09-05', description: 'Cena a New York', category: 'pasti', project: 'PRJ-0142', amount: 60, currency: 'USD', refund: 55.2, sentOn: '2026-09-07', status: 'reimbursed' },
  { id: 'N-0188', date: '2025-12-11', description: 'Cena con il team', category: 'pasti', project: 'INT-0001', amount: 96.4, sentOn: '2025-12-12', status: 'reimbursed' },
  { id: 'N-0171', date: '2025-10-23', description: 'Hotel a Torino, 1 notte', category: 'hotel', project: 'PRJ-0142', amount: 128, sentOn: '2025-10-24', status: 'reimbursed' },
  { id: 'N-0150', date: '2025-07-08', description: 'Biglietto aereo Milano–Parigi', category: 'trasporti', amount: 142, sentOn: '2025-07-09', status: 'reimbursed' },
  { id: 'N-0250', date: '2026-09-18', description: 'Materiale per workshop', category: 'altro', project: 'INT-0001', amount: 76.2, sentOn: '2026-09-21', status: 'reimbursed' },
];

/** Comunicazione dell'HR ai dipendenti (dati finti). */
export interface Communication { id: string; title: string; body: string; date: string; unread?: boolean }
export const COMMUNICATIONS: Communication[] = [
  { id: 'C-31', title: 'Chiusura aziendale per le feste', date: '2026-11-25', unread: true, body: "Gli uffici resteranno chiusi dal 24 dicembre al 1° gennaio. Per quei giorni non serve inviare nessuna richiesta di ferie: la chiusura è già nel calendario e viene scalata dal monte ore collettivo. Per qualsiasi dubbio scrivi alle Risorse umane." },
  { id: 'C-30', title: 'Nuova polizza sanitaria dal 2027', date: '2026-11-20', unread: true, body: "Dal 1° gennaio 2027 cambia il fornitore della polizza sanitaria integrativa. Le coperture restano le stesse e le nuove tessere arriveranno entro dicembre. Il riepilogo completo è disponibile nella sezione Documenti." },
  { id: 'C-28', title: 'Cena di Natale, 18 dicembre', date: '2026-11-12', body: "Ci vediamo giovedì 18 dicembre alle 20:00 per la cena di Natale aziendale. Conferma la tua presenza entro il 5 dicembre rispondendo a questa comunicazione." },
];

/** Posizione e meteo: dati finti, da sostituire con un servizio (geolocalizzazione e previsioni). */
export interface Weather { city: string; temperature: number; min: number; max: number; condition: 'sereno' | 'nuvoloso' | 'pioggia'; label: string }
export const WEATHER: Weather = { city: 'Roma', temperature: 14, min: 9, max: 16, condition: 'nuvoloso', label: 'Parzialmente nuvoloso' };

/** Il dipendente del prototipo (dati inventati: il prototipo è pubblico). */
export const EMPLOYEE = {
  name: 'Mario Rossi',
  role: 'Sviluppatore',
  department: 'Sviluppo prodotto',
  matricola: '0155',
  hireDate: '2023-03-10',
  contract: 'Tempo indeterminato',
  workload: 'Tempo pieno',
  site: 'Filiale Roma',
  identity: { cognome: 'Rossi', nome: 'Mario', codiceFiscale: 'RSSMRA85T10H501Z', dataNascita: '10/12/1985', luogoNascita: 'Roma', sesso: 'Maschile' },
  contacts: { emailAziendale: 'mario.rossi@esempio.it', telefono: '+39 333 000 0000', emailPersonale: '' },
  residenza: '',
};

/** Rapporto di lavoro e retribuzione del dipendente del prototipo (tutti dati inventati). Stringa vuota = campo non compilato. */
export const EMPLOYMENT = {
  steps: [
    { title: 'Assunzione', date: '10/03/2023' },
    { title: 'Fine apprendistato', date: '09/03/2026' },
  ],
  contract: { tipo: 'Tempo indeterminato', stato: 'In forza', matricola: '0155', preavviso: '' },
  grading: { ccnl: 'CCNL Commercio e Terziario (Confcommercio)', livello: '4 — Impiegato', qualifica: 'Impiegato', mansione: 'Sviluppatore', famiglia: '', seniority: '', serviceLine: '', offering: 'Prodotto digitale' },
  schedule: { rapporto: 'Tempo pieno', schema: 'Tempo pieno, 40 ore settimanali', smartDays: '2', smartAgreement: '', week: [8, 8, 8, 8, 8, 0, 0] },
  pay: { ral: '€ 28.000,00', variabile: '', minimo: '€ 1.700,00' },
  refunds: { trasferta: '', telefono: '', altri: '', buonoPasto: '€ 5,00', cartaBuoni: '00001234' },
  payment: { iban: 'IT60X0542811101000000123456', codicePaghe: '', tfr: 'In azienda', quinto: 'No' },
  education: { titolo: 'Laurea magistrale', ambito: 'Ingegneria informatica' },
};

/** Collocazione del dipendente in azienda (dati inventati). Stringa vuota = campo non compilato. */
export const ORGANIZATION = { dipartimento: 'Sviluppo prodotto', divisione: '', ufficio: '', team: '', responsabile: 'Giulia Bianchi' };

export interface EmployeeDocument { id: string; name: string; type: string; by: 'Azienda' | 'Tu'; date: string }
/** Documenti del dipendente (dati inventati): quelli dell'azienda e quelli caricati da lui. Date in formato ISO. */
export const DOCUMENTS: EmployeeDocument[] = [
  { id: 'd1', name: 'Contratto di assunzione.pdf', type: 'Contratto di assunzione', by: 'Azienda', date: '2023-03-10' },
  { id: 'd2', name: 'Lettera di assunzione.pdf', type: 'Proposta di assunzione', by: 'Azienda', date: '2023-03-10' },
  { id: 'd3', name: 'Carta d\'identità.pdf', type: 'Documento d\'identità', by: 'Tu', date: '2024-05-02' },
  { id: 'd4', name: 'Attestato sicurezza.pdf', type: 'Titolo di studio', by: 'Tu', date: '2025-09-18' },
];

/** Tipi di documento tra cui scegliere quando si carica un file dal profilo. */
export const DOCUMENT_TYPES = [
  'Contratto firmato',
  'Documento d\'identità',
  'Codice fiscale / tessera sanitaria',
  'Coordinate bancarie (IBAN)',
  'Titolo di studio',
  'Modulo detrazioni fiscali',
  'Verbale di consegna dotazione aziendale',
  'Informativa privacy e policy aziendali',
  'Contratto di assunzione',
  'Curriculum vitae',
  'Proposta di assunzione',
  'Ricevuta — nota spese',
  'Allegato — giustificativo di assenza',
  'Cedolino',
  'Certificazione Unica (CU)',
  'Altro documento del personale',
];

export interface Certification { id: string; name: string; issuer: string; expires: string }
/** Certificazioni del dipendente (dati inventati). `expires` in formato ISO; lo stato si ricava dalla data. */
export const CERTIFICATIONS: Certification[] = [
  { id: 'c1', name: 'Formazione sicurezza (D.Lgs. 81/08)', issuer: '', expires: '2028-12-31' },
  { id: 'c2', name: 'Primo soccorso', issuer: 'Croce Rossa Italiana', expires: '2027-01-15' },
  { id: 'c3', name: 'Idoneità alla mansione', issuer: 'Medico competente', expires: '2027-09-30' },
  { id: 'c4', name: 'Antincendio', issuer: 'Vigili del fuoco', expires: '2026-10-31' },
];

export interface Asset { id: string; name: string; serial: string; delivered: string; returned: string; status: 'Assegnata' | 'Riconsegnata' }
/** Dotazioni aziendali del dipendente (dati inventati). Date in formato ISO; stringa vuota = non compilato. */
export const ASSETS: Asset[] = [
  { id: 'a1', name: 'Portatile', serial: 'LT-48213', delivered: '2023-03-10', returned: '', status: 'Assegnata' },
  { id: 'a2', name: 'Monitor', serial: 'MN-90377', delivered: '2023-03-10', returned: '', status: 'Assegnata' },
  { id: 'a3', name: 'Credenziali ufficio', serial: '', delivered: '2026-10-12', returned: '', status: 'Assegnata' },
  { id: 'a4', name: 'Telefono aziendale', serial: 'PH-55120', delivered: '2023-03-10', returned: '2025-06-30', status: 'Riconsegnata' },
];

export interface FaqLink { label: string; to: string }
export interface FaqItem { id: string; question: string; answer: string; links?: FaqLink[] }
export interface FaqGroup { title: string; items: FaqItem[] }
/** Domande frequenti del Centro assistenza (testi inventati, da sostituire). */
export const FAQ: FaqGroup[] = [
  {
    title: 'Presenze e cartellino',
    items: [
      { id: 'f1', question: 'Come correggo una timbratura sbagliata?', answer: 'Apri la pagina Presenze, scegli il giorno e invia la correzione indicando l\'orario corretto. Il tuo responsabile la riceve e la approva.', links: [{ label: 'Vai a Presenze', to: '/cartellino' }] },
      { id: 'f2', question: 'Dove vedo le ore lavorate nel mese?', answer: 'Nella pagina Presenze trovi il riepilogo del mese con le ore lavorate, gli straordinari e le assenze.', links: [{ label: 'Vai a Presenze', to: '/cartellino' }] },
    ],
  },
  {
    title: 'Giustificativi',
    items: [
      { id: 'f3', question: 'Come chiedo ferie o permessi?', answer: 'Dalla pagina Giustificativi scegli "Nuovo giustificativo", indica la causale e il periodo e invia la richiesta. Vedrai subito lo stato: in attesa, approvata o rifiutata.', links: [{ label: 'Vai a Giustificativi', to: '/giustificativi' }] },
      { id: 'f4', question: 'Quante ferie e ROL mi restano?', answer: 'I residui sono in alto nella pagina Giustificativi, divisi per anno. Cambiando l\'anno vedi quelli maturati e già usati.', links: [{ label: 'Vai a Giustificativi', to: '/giustificativi' }] },
    ],
  },
  {
    title: 'Note spese',
    items: [
      { id: 'f5', question: 'Come faccio una nota spese?', answer: 'Dalla pagina Note spese scegli "Nuova nota spesa", carica la ricevuta e controlla i dati letti. Puoi salvarla come bozza o inviarla subito.', links: [{ label: 'Vai a Note spese', to: '/note-spese' }] },
      { id: 'f6', question: 'Quando vengo rimborsato?', answer: 'Le note approvate vengono rimborsate con la busta paga del mese successivo. Nella pagina Note spese vedi la somma ancora da rimborsare.' },
    ],
  },
  {
    title: 'Profilo e documenti',
    items: [
      { id: 'f7', question: 'Come aggiorno telefono, email o indirizzo?', answer: 'Dal tuo Profilo, nella scheda Anagrafica, usa la matita accanto al dato da cambiare. Il codice fiscale e gli altri dati anagrafici li modifica l\'azienda.', links: [{ label: 'Vai al Profilo', to: '/profilo' }] },
      { id: 'f8', question: 'Dove trovo il mio contratto e il cedolino?', answer: 'Nel Profilo, scheda Documenti, trovi i documenti che l\'azienda ha caricato e puoi scaricarli. Da lì puoi anche caricare i tuoi.', links: [{ label: 'Vai al Profilo', to: '/profilo' }] },
    ],
  },
];

