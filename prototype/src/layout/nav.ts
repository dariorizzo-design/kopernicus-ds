import { Calendar, CircleHelp, CalendarDays, Laptop, LayoutDashboard, MessageSquare, FileText, Receipt, UserCircle, type LucideIcon } from 'lucide-react';

/** Voci di navigazione: stesso elenco per il menu laterale e per la Tab Bar. */
export interface NavEntry {
  path: string;
  label: string;
  icon: LucideIcon;
  /** Numero nel badge (solo menu laterale). */
  badge?: number;
}

/** Sottovoci del gruppo "Il mio cartellino" (menu laterale: livello 2). */
export const CARTELLINO_GROUP: NavEntry[] = [
  { path: '/cartellino', label: 'Presenze', icon: CalendarDays },
  { path: '/giustificativi', label: 'Giustificativi', icon: FileText, badge: 1 },
  { path: '/note-spese', label: 'Note spese', icon: Receipt },
];

/** Voci della Tab Bar (telefono): niente gruppi, quindi le sottovoci sono tutte al primo livello. */
/** Prima voce, fuori dal gruppo. */
export const DASHBOARD: NavEntry = { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard };

/** Voci fuori dal gruppo, solo nel menu laterale: Chat e Calendario prima del cartellino, Dotazioni dopo. */
export const BEFORE_GROUP: NavEntry[] = [
  { path: '/chat', label: 'Chat', icon: MessageSquare },
  { path: '/calendar', label: 'Calendario', icon: Calendar },
];
export const AFTER_GROUP: NavEntry[] = [{ path: '/dotazioni', label: 'Dotazioni', icon: Laptop }];

/** Ultima voce dell'elenco, in fondo (sopra la linea del footer). */
export const HELP: NavEntry = { path: '/centro-assistenza', label: 'Centro assistenza', icon: CircleHelp };

export const NAV: NavEntry[] = [
  DASHBOARD,
  ...CARTELLINO_GROUP,
  { path: '/profilo', label: 'Profilo', icon: UserCircle },
];
