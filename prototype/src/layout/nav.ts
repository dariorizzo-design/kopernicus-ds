import { CalendarDays, FileText, UserCircle, type LucideIcon } from 'lucide-react';

/** Voci di navigazione: stesso elenco per il menu laterale e per la Tab Bar. */
export interface NavEntry {
  path: string;
  label: string;
  icon: LucideIcon;
  /** Numero nel badge (solo menu laterale). */
  badge?: number;
}

export const NAV: NavEntry[] = [
  { path: '/cartellino', label: 'Il mio cartellino', icon: CalendarDays },
  { path: '/richieste', label: 'Richieste', icon: FileText, badge: 1 },
  { path: '/profilo', label: 'Profilo', icon: UserCircle },
];
