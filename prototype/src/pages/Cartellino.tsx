import { CalendarCheck, CalendarClock, Hourglass, Palmtree } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@ds/components/Button/Button';
import { EmployeeCalendar } from '@ds/components/EmployeeCalendar/EmployeeCalendar';
import { Widget } from '@ds/components/Widget/Widget';
import { ABSENCES, HOLIDAYS, TODAY, summary } from '../data/mock';
import { PageHeader } from '../layout/PageHeader';

/** Il mio cartellino: riepiloghi e calendario delle presenze del dipendente. */
export function Cartellino() {
  const navigate = useNavigate();
  const s = summary(ABSENCES);
  return (
    <div className="page">
      <PageHeader title="Il mio cartellino" description="Consulta le tue presenze e giustifica le giornate mancanti." />
      <section className="page__widgets" aria-label="Riepilogo">
        <Widget size="sm" tone="yellow" icon={CalendarClock} value={s.toJustify} label="da giustificare" onAction={() => navigate('/richieste')} />
        <Widget size="sm" tone="info" icon={Hourglass} value={s.pending} label="richieste in attesa" onAction={() => navigate('/richieste')} />
        <Widget size="sm" tone="pink" icon={Palmtree} value={s.vacationLeft} label="giorni di ferie residui" actionLabel="Vai alle ferie" onAction={() => navigate('/richieste')} />
      </section>
      <section className="page__calendar" aria-label="Calendario">
        <EmployeeCalendar absences={ABSENCES} holidays={HOLIDAYS} defaultDate={TODAY} today={TODAY} overflow="more" headerAction={<Button size="sm" iconLeft={CalendarCheck} onClick={() => navigate('/richieste')}>Giustifica</Button>} />
      </section>
    </div>
  );
}
