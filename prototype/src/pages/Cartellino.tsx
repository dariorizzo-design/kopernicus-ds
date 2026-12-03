import { useState, type MouseEvent } from 'react';
import { CalendarCheck, CalendarClock, Hourglass, Palmtree } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@ds/components/Button/Button';
import { EmployeeCalendar } from '@ds/components/EmployeeCalendar/EmployeeCalendar';
import { SelectionBar } from '@ds/components/SelectionBar/SelectionBar';
import { useToast } from '@ds/components/Toast/useToast';
import { Widget } from '@ds/components/Widget/Widget';
import { ABSENCES, HOLIDAYS, TODAY, summary } from '../data/mock';
import { JustifyDetailModal } from '../features/JustifyDetailModal';
import { JustifyModal, type JustifyRequest } from '../features/JustifyModal';
import { FloatingBar } from '../layout/FloatingBar';
import { PageHeader } from '../layout/PageHeader';

/** Il mio cartellino: riepiloghi e calendario delle presenze del dipendente. */
export function Cartellino() {
  const navigate = useNavigate();
  // I widget sono link veri (href): il click cambia pagina senza ricaricare, salvo Cmd/Ctrl/Maiusc (nuova scheda)
  const go = (path: string) => (e: MouseEvent<HTMLElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };
  const toast = useToast();
  // Le assenze sono nello stato: inviando un giustificativo i giorni diventano richieste in attesa
  const [absences, setAbsences] = useState(ABSENCES);
  const s = summary(absences);
  const [selected, setSelected] = useState<string[]>([]);
  const [lastDay, setLastDay] = useState<string>();
  // Giorno già giustificato: se ne vede il dettaglio (modale Giustifica in sola lettura).
  const [detailDay, setDetailDay] = useState<string>();
  const detailItems = absences.filter(a => a.date === detailDay);
  // Modale Giustifica: si apre dalla Selection Bar con i giorni scelti
  const [justifyDays, setJustifyDays] = useState<string[]>();
  // Intestazione e widget "da giustificare": aprono la modale Giustifica con un selettore di più date, vuoto (nessun giorno scelto da solo)
  const [pickOpen, setPickOpen] = useState(false);
  const submitJustify = (r: JustifyRequest) => {
    const hours = r.type === 'permesso' ? `${r.from.slice(0, 2)}–${r.to.slice(0, 2)}` : undefined;
    setAbsences(list => [
      ...list.filter(a => !(r.days.includes(a.date) && (a.type === 'daGiustificare' || a.status === 'rejected'))),
      ...r.days.map(date => ({ date, type: r.type, hours, status: 'pending' as const })),
    ]);
    setJustifyDays(undefined);
    setPickOpen(false);
    setSelected([]);
    // Il toast parte dopo la chiusura della modale: se partisse prima, la pila finirebbe dentro la modale e sparirebbe con lei
    window.setTimeout(() => toast({ color: 'success', title: r.days.length === 1 ? 'Richiesta inviata' : `${r.days.length} richieste inviate`, message: 'La tua richiesta è in attesa di approvazione.' }), 100);
  };
  return (
    <>
    <div className="page">
      <PageHeader title="Il mio cartellino" description="Consulta le tue presenze e giustifica le giornate mancanti." />
      <section className="page__widgets" aria-label="Riepilogo">
        <Widget size="sm" tone="yellow" icon={CalendarClock} value={s.toJustify} label="da giustificare" onClick={() => setPickOpen(true)} />
        <Widget size="sm" tone="info" icon={Hourglass} value={s.pending} label="in attesa" href="/richieste" onClick={go('/richieste')} />
        <Widget size="sm" tone="pink" icon={Palmtree} value={s.vacationLeft} label="ferie residue" href="/richieste" onClick={go('/richieste')} />
      </section>
      <section className="page__calendar" aria-label="Calendario">
        <EmployeeCalendar absences={absences} holidays={HOLIDAYS} defaultDate={TODAY} today={TODAY} overflow="more" selectionMode="multiple" onDetailRequest={setDetailDay} selectedDates={selected} onSelectedDatesChange={setSelected} onDayClick={setLastDay} headerAction={<Button size="sm" iconLeft={CalendarCheck} onClick={() => setPickOpen(true)}>Giustifica</Button>} />
      </section>
    </div>
      {/* Barra della selezione: compare vicino all'ultimo giorno cliccato (sotto, o sopra se manca posto) */}
      {selected.length > 0 && (
        <FloatingBar anchor={lastDay}>
          <SelectionBar
            appearance="inverted"
            count={selected.length}
            label={selected.length === 1 ? '1 giorno selezionato' : `${selected.length} giorni selezionati`}
            actionLabel="Giustifica"
            actionIcon={CalendarCheck}
            onAction={() => setJustifyDays([...selected].sort())}
            onCancel={() => setSelected([])}
          />
        </FloatingBar>
      )}
      {pickOpen && <JustifyModal days={[]} pickDates absences={absences} open onClose={() => setPickOpen(false)} onSubmit={submitJustify} />}
      {justifyDays && <JustifyModal days={justifyDays} open onClose={() => setJustifyDays(undefined)} onSubmit={submitJustify} />}
      {detailDay && <JustifyDetailModal day={detailDay} items={detailItems} onClose={() => setDetailDay(undefined)} />}
    </>
  );
}
