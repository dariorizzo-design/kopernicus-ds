import { useState } from 'react';
import { AlertCircle, ArrowRight, CalendarDays, CheckCircle2, ChevronRight, CircleAlert, CircleCheck, CircleX, FilePen, ListChecks, Megaphone, type LucideIcon } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Badge } from '@ds/components/Badge/Badge';
import { Button } from '@ds/components/Button/Button';
import { ABSENCE_TYPES } from '@ds/components/AbsenceChip/absences';
import { Modal } from '@ds/components/Modal/Modal';
import { ABSENCES, COMMUNICATIONS, EXPENSES, HOLIDAYS, TODAY, type Communication } from '../data/mock';
import { useRequests } from '../data/requests';
import { PageHeader } from '../layout/PageHeader';

const date = (iso: string) => new Date(`${iso}T12:00:00`);
const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('it-IT', opts).format(date(iso));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Lunedì–domenica della settimana di oggi. */
function workWeek(today: string): string[] {
  const d = date(today);
  const monday = new Date(d);
  monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(monday);
    x.setDate(monday.getDate() + i);
    return x.toISOString().slice(0, 10);
  });
}

const isWeekend = (day: string) => [0, 6].includes(date(day).getDay());

type DayState = 'todo' | 'ok' | 'none';
const STATE_LABEL: Record<DayState, string> = { todo: 'Da giustificare', ok: 'Registrato', none: '' };

/**
 * Stato di un giorno nella striscia: "da giustificare" (anche una richiesta rifiutata, perché c'è qualcosa da fare) o "registrato" (anche una
 * richiesta in attesa: da parte tua non c'è altro da fare). Anche un giorno lavorativo passato senza nessuna voce è da giustificare; un giorno
 * futuro, oggi senza voci, il weekend e le festività non hanno stato.
 */
function dayState(day: string): DayState {
  if (day > TODAY) return 'none';
  const items = ABSENCES.filter(a => a.date === day);
  if (items.some(a => a.type === 'daGiustificare' || a.status === 'rejected')) return 'todo';
  if (items.length) return 'ok';
  const closed = isWeekend(day) || HOLIDAYS.some(h => h.date === day);
  return day < TODAY && !closed ? 'todo' : 'none';
}
/** Testo per chi usa uno screen reader. */
const dayLabel = (day: string, state: DayState) => (state !== 'none' ? STATE_LABEL[state].toLowerCase() : day > TODAY ? 'ancora da venire' : isWeekend(day) ? 'non lavorativo' : 'nessuna presenza registrata');

/** Icona dello stato: segno e colore insieme, così non conta solo il colore. */
function StateIcon({ state }: { state: Exclude<DayState, 'none'> }) {
  const Icon = state === 'todo' ? CircleAlert : CircleCheck;
  return <Icon size={16} className={`dash__state dash__state-${state}`} aria-hidden="true" />;
}

/** Dashboard: oggi (con accesso diretto al giustificativo), la settimana, le cose da fare e i riepiloghi. */
export function Dashboard() {
  const navigate = useNavigate();
  // Solo per il prototipo: /dashboard?vuoto mostra gli stati vuoti di "Cosa devi fare" e "Comunicazioni" senza toccare i dati
  const [params] = useSearchParams();
  const empty = params.has('vuoto');
  const requests = useRequests();
  // Comunicazione aperta in lettura; aprirla la segna come letta
  const [read, setRead] = useState<string[]>([]);
  const [opened, setOpened] = useState<Communication>();
  const isUnread = (c: Communication) => c.unread && !read.includes(c.id);
  const comms = empty ? [] : COMMUNICATIONS;
  const unread = comms.filter(isUnread).length;
  const open = (c: Communication) => { setOpened(c); setRead(r => [...r, c.id]); };
  const go = (path: string, justifyDays?: string[]) => () => navigate(path, justifyDays ? { state: { justifyDays } } : undefined);

  const todayToJustify = ABSENCES.some(a => a.date === TODAY && a.type === 'daGiustificare');
  const todayType = ABSENCES.find(a => a.date === TODAY)?.type;
  const week = workWeek(TODAY);

  // Cosa devi fare: solo le voci che hanno qualcosa da fare
  const pastToJustify = [...new Set(ABSENCES.filter(a => a.type === 'daGiustificare' && a.date < TODAY).map(a => a.date))].sort();
  const rejectedRequests = requests.filter(r => r.status === 'rejected').length;
  const draftExpenses = EXPENSES.filter(e => e.status === 'draft').length;
  const rejectedExpenses = EXPENSES.filter(e => e.status === 'rejected').length;
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  // Giorni da giustificare in chiaro: "16 e 24 entro il 25 novembre". Sono sempre dello stesso mese, che compare una volta sola, nella scadenza
  // (il 25 del mese: regola ancora da confermare)
  const dayNums = pastToJustify.map(d => fmt(d, { day: 'numeric' }));
  const dayText = dayNums.length > 1 ? `${dayNums.slice(0, -1).join(', ')} e ${dayNums[dayNums.length - 1]}` : dayNums[0];
  const deadline = pastToJustify.length ? fmt(`${pastToJustify[pastToJustify.length - 1].slice(0, 8)}25`, { day: 'numeric', month: 'long' }) : '';
  type Action = { icon: LucideIcon; tone: 'warning' | 'danger' | 'secondary'; title: string; detail: string; onClick: () => void };
  const actions: Action[] = empty ? [] : [
    ...(pastToJustify.length ? [{ icon: AlertCircle, tone: 'warning' as const, title: `${plural(pastToJustify.length, 'giorno', 'giorni')} da giustificare`, detail: `${dayText} entro il ${deadline}`, onClick: go('/cartellino', pastToJustify) }] : []),
    ...(rejectedRequests ? [{ icon: CircleX, tone: 'danger' as const, title: plural(rejectedRequests, 'richiesta rifiutata', 'richieste rifiutate'), detail: 'Leggi il motivo e rimandala', onClick: go('/giustificativi') }] : []),
    ...(rejectedExpenses ? [{ icon: CircleX, tone: 'danger' as const, title: plural(rejectedExpenses, 'nota spese rifiutata', 'note spese rifiutate'), detail: 'Leggi il motivo e correggila', onClick: go('/note-spese') }] : []),
    ...(draftExpenses ? [{ icon: FilePen, tone: 'secondary' as const, title: plural(draftExpenses, 'nota spese in bozza', 'note spese in bozza'), detail: 'Completa e invia', onClick: go('/note-spese') }] : []),
  ];

  const todayLabel = cap(fmt(TODAY, { weekday: 'long', day: 'numeric', month: 'long' }));
  const todayInner = (
    <>
      <span className="dash-tile__label"><CalendarDays size={16} aria-hidden="true" />Oggi</span>
      <span className="dash__today-date">{todayLabel}</span>
      {todayToJustify
        ? <span className="dash__today-state">Da giustificare</span>
        : <span className="dash__today-state">{todayType ? ABSENCE_TYPES[todayType].label : 'Nessuna presenza registrata'}</span>}
      {todayToJustify && <span className="dash__today-cta">Giustifica oggi<ArrowRight size={16} aria-hidden="true" /></span>}
    </>
  );

  return (
    <div className="page">
      <PageHeader title="Dashboard" description="Il riepilogo di quello che ti riguarda." />
      <div className="dash">
        {todayToJustify
          ? <button type="button" className="dash-tile dash__today dash__today-link" onClick={go('/cartellino', [TODAY])}>{todayInner}</button>
          : <div className="dash-tile dash__today">{todayInner}</div>}

        <section className="dash-tile dash__week" aria-label="Questa settimana">
          <div className="dash-tile__label dash__week-head">
            <span>Questa settimana</span>
            <span>{fmt(week[0], { day: 'numeric' })}–{fmt(week[6], { day: 'numeric', month: 'long' })}</span>
          </div>
          <ul className="dash__days">
            {week.map(d => {
              const state = dayState(d);
              const label = `${cap(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}: ${dayLabel(d, state)}`;
              const toJustify = state === 'todo';
              return (
                <li key={d}>
                  <button type="button" className={`dash__day${state === 'todo' ? ' is-todo' : ''}${d === TODAY ? ' is-today' : ''}${isWeekend(d) ? ' is-weekend' : ''}`} aria-label={label} aria-current={d === TODAY ? 'date' : undefined} onClick={toJustify ? go('/cartellino', [d]) : go('/cartellino')}>
                    <span className="dash__day-name">{fmt(d, { weekday: 'short' }).replace('.', '')}</span>
                    <span className="dash__day-num">{fmt(d, { day: 'numeric' })}</span>
                    <span className="dash__day-icon">{state !== 'none' && <StateIcon state={state} />}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <ul className="dash__legend" aria-hidden="true">
            <li><StateIcon state="todo" />Da giustificare</li>
            <li><StateIcon state="ok" />Registrato</li>
          </ul>
        </section>

        <div className="dash__pair">
        <section className="dash-tile dash__actions" aria-label="Cosa devi fare">
          <h2 className="dash__title"><ListChecks size={16} aria-hidden="true" />Cosa devi fare</h2>
          {actions.length === 0 ? (
            <div className="dash__empty">
              <span className="dash__empty-icon is-success" aria-hidden="true"><CheckCircle2 size={24} /></span>
              <p className="dash__empty-title">Tutto in ordine</p>
              <p className="dash__empty-detail">Non hai niente da fare.</p>
            </div>
          ) : (
            <ul className="dash__list">
              {actions.map(a => (
                <li key={a.title}>
                  <button type="button" className="dash__action" onClick={a.onClick}>
                    <span className={`dash__action-icon is-${a.tone}`} aria-hidden="true"><a.icon size={18} /></span>
                    <span className="dash__action-text">
                      <span className="dash__action-title">{a.title}</span>
                      <span className="dash__action-detail">{a.detail}</span>
                    </span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dash-tile dash__comms" aria-label="Comunicazioni">
          <div className="dash__comms-head">
            <h2 className="dash__title"><Megaphone size={16} aria-hidden="true" />Comunicazioni</h2>
            {unread > 0 && <Badge color="primary">{unread === 1 ? '1 nuova' : `${unread} nuove`}</Badge>}
          </div>
          {comms.length === 0 ? (
            <div className="dash__empty">
              <span className="dash__empty-icon" aria-hidden="true"><Megaphone size={24} /></span>
              <p className="dash__empty-title">Nessuna comunicazione</p>
              <p className="dash__empty-detail">Qui trovi gli avvisi di Risorse umane.</p>
            </div>
          ) : (
          <ul className="dash__list">
            {comms.map(c => (
              <li key={c.id}>
                <button type="button" className="dash__comm" onClick={() => open(c)}>
                  <span className={`dash__comm-dot${isUnread(c) ? ' is-unread' : ''}`} aria-hidden="true" />
                  <span className="dash__comm-text">
                    <span className="dash__comm-title">{isUnread(c) && <span className="visually-hidden">Da leggere: </span>}{c.title}</span>
                    <span className="dash__comm-meta">Risorse umane · {fmt(c.date, { day: 'numeric', month: 'short' })}</span>
                  </span>
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          )}
        </section>
        </div>

      </div>
      {opened && (
        <Modal open title={opened.title} size="md" onClose={() => setOpened(undefined)} footer={<Button variant="subtle" color="secondary" onClick={() => setOpened(undefined)}>Chiudi</Button>}>
          <p className="small text-secondary">Risorse umane · {fmt(opened.date, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <p className="mb-0">{opened.body}</p>
        </Modal>
      )}
    </div>
  );
}
