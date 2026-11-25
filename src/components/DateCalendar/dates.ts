// Date come stringhe ISO "AAAA-MM-GG" (senza ora): niente problemi di fuso orario e confronto con < e >.

export type ISODate = string;

const pad = (n: number) => String(n).padStart(2, '0');

export const toISO = (d: Date): ISODate => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function fromISO(iso: ISODate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const isISODate = (s: unknown): s is ISODate => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && toISO(fromISO(s)) === s;

export const todayISO = () => toISO(new Date());

export function addDays(iso: ISODate, days: number): ISODate {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

/** Aggiunge mesi tenendo il giorno, ma senza uscire dal mese (31 gennaio + 1 mese = 28/29 febbraio). */
export function addMonths(iso: ISODate, months: number): ISODate {
  const d = fromISO(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
}

/** Lunedì della settimana della data (la settimana inizia di lunedì). */
export function startOfWeek(iso: ISODate): ISODate {
  const d = fromISO(iso);
  const offset = (d.getDay() + 6) % 7; // lunedì = 0
  return addDays(iso, -offset);
}

export const monthKey = (iso: ISODate) => iso.slice(0, 7); // "AAAA-MM"
export const firstOfMonth = (iso: ISODate): ISODate => `${iso.slice(0, 7)}-01`;

/** Le 6 settimane (42 giorni) mostrate per il mese della data, da lunedì. */
export function monthGrid(iso: ISODate): ISODate[][] {
  const start = startOfWeek(firstOfMonth(iso));
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
}

export const clamp = (iso: ISODate, min?: ISODate, max?: ISODate) => (min && iso < min ? min : max && iso > max ? max : iso);

/** Prima lettera maiuscola ("ottobre 2026" → "Ottobre 2026"). */
export const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

/** Formato gg/mm/aaaa usato nei campi. */
export const formatDMY = (iso: ISODate) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

/** Legge gg/mm/aaaa (accetta anche - o . come separatori e l'anno a due cifre). Restituisce undefined se non è una data. */
export function parseDMY(text: string): ISODate | undefined {
  const m = text.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/);
  if (!m) return undefined;
  const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  const iso = `${year}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`;
  return isISODate(iso) ? iso : undefined;
}
