/** Testo senza maiuscole né accenti, per confrontare quello che si cerca con quello che c'è in tabella. */
const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Ricerca in tabella: vero se ogni parola cercata compare in almeno uno dei testi (quelli che l'utente vede nelle colonne).
 * Maiuscole e accenti non contano; con più parole ("ferie approvato") devono esserci tutte, anche in colonne diverse.
 */
export function matchesQuery(query: string, texts: Array<string | number | undefined>): boolean {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = plain(texts.filter(t => t !== undefined).join(' | '));
  return words.every(w => haystack.includes(w));
}

/**
 * Testo della tabella vuota, secondo il motivo:
 * A. niente nell'anno; B. la scheda dello stato è vuota; C. la ricerca non trova nulla; D. la ricerca non trova nulla dentro una scheda.
 * `tab` è la scheda scelta (undefined = "Tutti"); `perTab` dice cosa manca per ogni scheda, `within` come si chiama la scheda dopo "tra".
 */
export function emptyMessage(o: {
  query: string;
  yearEmpty: boolean;
  year: number;
  tab?: string;
  none: string;
  perTab: Record<string, string>;
  within: Record<string, string>;
}): string {
  const q = o.query.trim();
  if (q) return o.tab ? `Nessun risultato per «${q}» ${o.within[o.tab]}` : `Nessun risultato per «${q}»`;
  if (o.yearEmpty) return `${o.none} nel ${o.year}`;
  return o.tab ? o.perTab[o.tab] : o.none;
}
