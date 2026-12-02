import { Briefcase, Building2, CircleAlert, Clock, Home, Palmtree, Stethoscope, type LucideIcon } from 'lucide-react';
/** Colori delle presenze: quelli degli eventi più arancione, rosa e il grigio della malattia. */
export type AbsenceColor = 'blue' | 'yellow' | 'purple' | 'teal' | 'orange' | 'pink' | 'gray';

/** Tipi di presenza e assenza (Figma: Absence Chip, Type). */
export type AbsenceType = 'sede' | 'smart' | 'malattia' | 'permesso' | 'ferie' | 'trasferta' | 'daGiustificare';

/** Testo, icona e colore di ogni tipo. I colori sono quelli del calendario presenze di Figma; le icone sono Lucide. */
export const ABSENCE_TYPES: Record<AbsenceType, { label: string; icon: LucideIcon; color: AbsenceColor }> = {
  sede: { label: 'In sede', icon: Building2, color: 'teal' },
  smart: { label: 'Smart working', icon: Home, color: 'blue' },
  malattia: { label: 'Malattia', icon: Stethoscope, color: 'gray' },
  permesso: { label: 'Permesso', icon: Clock, color: 'purple' },
  ferie: { label: 'Ferie', icon: Palmtree, color: 'pink' },
  trasferta: { label: 'Trasferta', icon: Briefcase, color: 'orange' },
  daGiustificare: { label: 'Da giustificare', icon: CircleAlert, color: 'yellow' },
};
