import { useSyncExternalStore } from 'react';
import { REQUESTS, type RequestItem } from './mock';

/** Archivio condiviso delle richieste: le inviate dal calendario e dalla pagina Giustificativi finiscono nello stesso elenco. */
let list: RequestItem[] = [...REQUESTS];
const listeners = new Set<() => void>();
let nextId = 1043;

export function addRequests(items: Omit<RequestItem, 'id' | 'status'>[]) {
  list = [...items.map(item => ({ ...item, id: `R-${nextId++}`, status: 'pending' as const })), ...list];
  listeners.forEach(l => l());
}

export function useRequests() {
  return useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, () => list);
}

/** Raggruppa giorni ("AAAA-MM-GG") in periodi di giorni consecutivi: [da, a]. */
export function toRanges(days: string[]): [string, string][] {
  const sorted = [...days].sort();
  const ranges: [string, string][] = [];
  for (const d of sorted) {
    const last = ranges[ranges.length - 1];
    if (last) {
      const next = new Date(`${last[1]}T12:00:00`);
      next.setDate(next.getDate() + 1);
      if (next.toISOString().slice(0, 10) === d) { last[1] = d; continue; }
    }
    ranges.push([d, d]);
  }
  return ranges;
}
