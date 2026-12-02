// Calcoli del calendario: orari in minuti e disposizione degli eventi che si sovrappongono nella griglia oraria.
import type { CalendarEvent } from './Calendar';

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};

export interface PlacedEvent {
  event: CalendarEvent;
  top: number; // minuti dall'inizio del giorno
  height: number; // minuti
  column: number;
  columns: number;
}

/** Eventi con orario di un giorno, affiancati in colonne quando si sovrappongono (durata minima `minMinutes`, predefinita 30). */
export function placeEvents(events: CalendarEvent[], minMinutes = 30): PlacedEvent[] {
  const timed = events
    .filter(e => !e.allDay && e.start)
    .map(e => {
      const top = toMinutes(e.start!);
      const end = e.end ? toMinutes(e.end) : top + 60;
      return { event: e, top, height: Math.max(minMinutes, end - top), column: 0, columns: 1 };
    })
    .sort((a, b) => a.top - b.top || b.height - a.height);

  let group: typeof timed = [];
  let groupEnd = -1;
  const flush = () => {
    const cols = Math.max(1, ...group.map(g => g.column + 1));
    group.forEach(g => (g.columns = cols));
    group = [];
  };
  for (const item of timed) {
    if (item.top >= groupEnd) {
      flush();
      groupEnd = -1;
    }
    const taken = new Set(group.filter(g => g.top + g.height > item.top).map(g => g.column));
    let column = 0;
    while (taken.has(column)) column++;
    item.column = column;
    group.push(item);
    groupEnd = Math.max(groupEnd, item.top + item.height);
  }
  flush();
  return timed;
}
