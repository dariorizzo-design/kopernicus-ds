import { useEffect, useState } from 'react';
import { CalendarClock, Plus } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@ds/components/Button/Button';
import { EmployeeCalendar } from '@ds/components/EmployeeCalendar/EmployeeCalendar';
import { SelectionBar } from '@ds/components/SelectionBar/SelectionBar';
import { useToast } from '@ds/components/Toast/useToast';
import { Widget } from '@ds/components/Widget/Widget';
import { ABSENCES, HOLIDAYS, TODAY, summary } from '../data/mock';
import { JustifyDetailModal } from '../features/JustifyDetailModal';
import { JustifyModal, type JustifyRequest } from '../features/JustifyModal';
import { addRequests, toRanges } from '../data/requests';
import { BalanceWidget } from '../layout/BalanceWidget';
import { FloatingBar } from '../layout/FloatingBar';
import { PageHeader } from '../layout/PageHeader';

/** Mese di oggi, per esempio "novembre". */
const MONTH = new Intl.DateTimeFormat('it-IT', { month: 'long' }).format(new Date(`${TODAY}T12:00:00`));

/** Il mio cartellino: riepiloghi e calendario delle presenze del dipendente. */
export function Cartellino() {
  const toast = useToast();
  // Dalla Dashboard si arriva con i giorni da giustificare già scelti: la modale si apre subito (come dal widget "Da giustificare")
  const location = useLocation();
  const navigate = useNavigate();
  const incoming = (location.state as { justifyDays?: string[] } | null)?.justifyDays;
  // Le assenze sono nello stato: inviando un giustificativo i giorni diventano richieste in attesa
  const [absences, setAbsences] = useState(ABSENCES);
  // Oggi non è "da giustificare" nel calendario e nel riepilogo: lo diventa dopo la mezzanotte (nella Dashboard resta il bottone "Giustifica oggi")
  const pastAbsences = absences.filter(a => !(a.date === TODAY && a.type === 'daGiustificare'));
  const s = summary(pastAbsences);
  const [selected, setSelected] = useState<string[]>(incoming ?? []);
  // Giorni scelti dal widget "da giustificare": si vedono scelti nel calendario, ma senza Selection Bar, e la scelta finisce con la modale
  const [fromWidget, setFromWidget] = useState(Boolean(incoming));
  const [lastDay, setLastDay] = useState<string>();
  // Giorno già giustificato: se ne vede il dettaglio (modale Giustifica in sola lettura).
  const [detailDay, setDetailDay] = useState<string>();
  const detailItems = absences.filter(a => a.date === detailDay);
  // Modale Giustifica: si apre dalla Selection Bar con i giorni scelti
  const [justifyDays, setJustifyDays] = useState<string[] | undefined>(incoming);
  // Il messaggio della Dashboard si consuma: tornando indietro o ricaricando la modale non si riapre
  useEffect(() => { if (incoming) navigate(location.pathname, { replace: true, state: null }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Intestazione: apre la modale Giustifica con un selettore di più date, vuoto (nessun giorno scelto da solo)
  const [pickOpen, setPickOpen] = useState(false);
  // Widget "da giustificare": si apre la modale con tutti i giorni da giustificare già scelti (si vedono scelti anche nel calendario)
  const justifyToDo = () => {
    const days = [...new Set(pastAbsences.filter(a => a.type === 'daGiustificare').map(a => a.date))].sort();
    if (days.length === 0) { setPickOpen(true); return; }
    setSelected(days);
    setFromWidget(true);
    setJustifyDays(days);
  };
  const submitJustify = (r: JustifyRequest) => {
    const hours = r.type === 'permesso' ? r.hours : undefined;
    setAbsences(list => [
      ...list.filter(a => !(r.days.includes(a.date) && (a.type === 'daGiustificare' || a.status === 'rejected'))),
      ...r.days.map(date => ({ date, type: r.type, hours, status: 'pending' as const })),
    ]);
    // Le assenze e le richieste finiscono anche nell'elenco Giustificativi; le presenze (sede, smart working, trasferta) no
    if (!r.presence) addRequests(toRanges(r.days).map(([from, to]) => ({ causale: r.causale, from, to, hours: r.hours, sentOn: TODAY })));
    setJustifyDays(undefined);
    setPickOpen(false);
    setSelected([]);
    setFromWidget(false);
    // Il toast parte dopo la chiusura della modale: se partisse prima, la pila finirebbe dentro la modale e sparirebbe con lei
    window.setTimeout(() => toast({ color: 'success', title: r.days.length === 1 ? 'Richiesta inviata' : `${r.days.length} richieste inviate`, message: 'La tua richiesta è in attesa di approvazione.' }), 100);
  };
  return (
    <>
    <div className="page">
      <PageHeader title="Presenze" />
      <section className="row gy-3 gy-lg-4" aria-label="Riepilogo">
        <div className="col-auto"><Widget tone="yellow" icon={CalendarClock} title="Da giustificare" description={`nel mese di ${MONTH}`} value={s.toJustify} unit="gg" onClick={justifyToDo} /></div>
        <div className="col-auto"><BalanceWidget kind="rol" /></div>
        <div className="col-auto"><BalanceWidget kind="ferie" /></div>
      </section>
      <section className="page__calendar" aria-label="Calendario">
        <EmployeeCalendar absences={pastAbsences} holidays={HOLIDAYS} defaultDate={TODAY} today={TODAY} overflow="more" selectionMode="multiple" onDetailRequest={setDetailDay} selectedDates={selected} onSelectedDatesChange={setSelected} onDayClick={setLastDay} headerAction={<Button iconLeft={Plus} onClick={() => setPickOpen(true)}>Nuova richiesta</Button>} />
      </section>
    </div>
      {/* Barra della selezione: compare vicino all'ultimo giorno cliccato (sotto, o sopra se manca posto) */}
      {selected.length > 0 && !fromWidget && (
        <FloatingBar anchor={lastDay}>
          <SelectionBar
            appearance="inverted"
            count={selected.length}
            label={selected.length === 1 ? '1 giorno selezionato' : `${selected.length} giorni selezionati`}
            actionLabel="Nuova richiesta"
            actionIcon={Plus}
            onAction={() => setJustifyDays([...selected].sort())}
            onCancel={() => setSelected([])}
          />
        </FloatingBar>
      )}
      {pickOpen && <JustifyModal days={[]} pickDates title="Nuova richiesta" absences={absences} open onClose={() => setPickOpen(false)} onSubmit={submitJustify} />}
      {justifyDays && <JustifyModal days={justifyDays} title="Nuova richiesta" open onClose={() => { setJustifyDays(undefined); if (fromWidget) { setFromWidget(false); setSelected([]); } }} onSubmit={submitJustify} />}
      {detailDay && <JustifyDetailModal day={detailDay} items={detailItems} onClose={() => setDetailDay(undefined)} />}
    </>
  );
}
