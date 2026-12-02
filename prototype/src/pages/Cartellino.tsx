import { useState, type MouseEvent } from 'react';
import { CalendarCheck, CalendarClock, Hourglass, Palmtree } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@ds/components/Button/Button';
import { EmployeeCalendar } from '@ds/components/EmployeeCalendar/EmployeeCalendar';
import { SelectionBar } from '@ds/components/SelectionBar/SelectionBar';
import { Widget } from '@ds/components/Widget/Widget';
import { ABSENCES, HOLIDAYS, TODAY, summary } from '../data/mock';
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
  const s = summary(ABSENCES);
  const [selected, setSelected] = useState<string[]>([]);
  const [lastDay, setLastDay] = useState<string>();
  return (
    <>
    <div className="page">
      <PageHeader title="Il mio cartellino" description="Consulta le tue presenze e giustifica le giornate mancanti." />
      <section className="page__widgets" aria-label="Riepilogo">
        <Widget size="sm" tone="yellow" icon={CalendarClock} value={s.toJustify} label="da giustificare" href="/richieste" onClick={go('/richieste')} />
        <Widget size="sm" tone="info" icon={Hourglass} value={s.pending} label="in attesa" href="/richieste" onClick={go('/richieste')} />
        <Widget size="sm" tone="pink" icon={Palmtree} value={s.vacationLeft} label="ferie residue" href="/richieste" onClick={go('/richieste')} />
      </section>
      <section className="page__calendar" aria-label="Calendario">
        <EmployeeCalendar absences={ABSENCES} holidays={HOLIDAYS} defaultDate={TODAY} today={TODAY} overflow="more" selectionMode="multiple" selectedDates={selected} onSelectedDatesChange={setSelected} onDayClick={setLastDay} headerAction={<Button size="sm" iconLeft={CalendarCheck} onClick={() => navigate('/richieste')}>Giustifica</Button>} />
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
            onAction={() => navigate('/richieste')}
            onCancel={() => setSelected([])}
          />
        </FloatingBar>
      )}
    </>
  );
}
