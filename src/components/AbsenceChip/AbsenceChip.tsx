import { Hourglass, TriangleAlert } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';
import { ABSENCE_TYPES, type AbsenceType } from './absences';
import './AbsenceChip.scss';

/** Stato della richiesta (Figma: State): approvata, in attesa di approvazione o rifiutata. */
export type AbsenceStatus = 'approved' | 'pending' | 'rejected';
/** Tipo di chip: `chip` = riga compatta (mese), `block` = versione espansa per le griglie orarie (settimana). */
export type AbsenceChipKind = 'chip' | 'block';

export interface AbsenceChipProps extends Omit<ComponentPropsWithRef<'button'>, 'type' | 'children' | 'title' | 'color'> {
  /** Tipo di presenza o assenza (Figma: Type): decide icona, colore e testo. */
  type: AbsenceType;
  /** Versione del chip (Figma: Kind): `chip` (predefinito) o `block`, la versione espansa che prende l'altezza del contenitore. */
  kind?: AbsenceChipKind;
  /** Chip: testo a destra, es. le ore di un permesso "14–16" (Figma: Hours). */
  hours?: string;
  /**
   * Stato della richiesta (Figma: State). `pending`: bordo tratteggiato, testo secondario e clessidra.
   * `rejected`: titolo barrato, icona di avviso rossa e sotto la riga "Richiesta rifiutata".
   */
  status?: AbsenceStatus;
  /** Testo della seconda riga con `status="rejected"` (predefinito "Richiesta rifiutata"). */
  reason?: string;
  /** Block: ora di inizio e di fine "HH:mm"; con entrambe compare la riga "09:00 – 13:00". */
  start?: string;
  end?: string;
  /** Block: mostra la riga dell'orario (Figma: showTime). */
  showTime?: boolean;
  /** Block: mostra la riga di stato ("In attesa", "Richiesta rifiutata", "Nessuna presenza registrata" per Da giustificare). */
  showStatus?: boolean;
}

/**
 * Presenza o assenza (Figma: Absence Chip), in due versioni: `chip`, riga compatta per il mese, e `block`, la versione
 * espansa per le griglie orarie (vista settimanale), con orario e stato su righe sotto il titolo. Il tipo decide icona e
 * colore (in sede, smart working, malattia, permesso, ferie, trasferta, da giustificare). "Da giustificare" è giallo e
 * senza sfondo: sta sulla cella o sulla colonna gialla del giorno non giustificato. Non ha hover: il click è del giorno.
 */
export function AbsenceChip({ type, kind = 'chip', hours, status = 'approved', reason = 'Richiesta rifiutata', start, end, showTime = true, showStatus = true, className, ...rest }: AbsenceChipProps) {
  const t = ABSENCE_TYPES[type];
  const pending = status === 'pending';
  const rejected = status === 'rejected';
  const Icon = pending ? Hourglass : rejected ? TriangleAlert : t.icon;
  const look = pending ? 'dashed' : rejected ? 'rejected' : type === 'daGiustificare' ? 'ghost' : 'subtle';
  const classes = ['kp-absence-chip', `kp-absence-chip-${t.color}`, `kp-absence-chip-${look}`, kind === 'block' && 'kp-absence-chip-block', className].filter(Boolean).join(' ');

  if (kind === 'block') {
    const time = showTime && start && end ? `${start} – ${end}` : undefined;
    const detail = !showStatus ? undefined : pending ? 'In attesa' : rejected ? reason : type === 'daGiustificare' ? 'Nessuna presenza registrata' : undefined;
    return (
      <button type="button" className={classes} {...rest}>
        <span className="kp-absence-chip__row">
          <Icon size={14} aria-hidden="true" className="kp-absence-chip__icon" />
          <span className="kp-absence-chip__title">{t.label}</span>
        </span>
        {time && <span className="kp-absence-chip__line">{time}</span>}
        {detail && <span className="kp-absence-chip__line">{detail}</span>}
      </button>
    );
  }
  // Il nome intero compare al passaggio del mouse: serve quando il testo è tagliato o nascosto (solo icona)
  return (
    <button type="button" title={[t.label, hours, rejected ? reason : undefined].filter(Boolean).join(' · ')} className={classes} {...rest}>
      <span className="kp-absence-chip__row">
        <Icon size={16} aria-hidden="true" className="kp-absence-chip__icon" />
        <span className="kp-absence-chip__title">{t.label}</span>
        {hours && <span className="kp-absence-chip__trailing">{hours}</span>}
      </span>
      {rejected && <span className="kp-absence-chip__detail">{reason}</span>}
    </button>
  );
}
