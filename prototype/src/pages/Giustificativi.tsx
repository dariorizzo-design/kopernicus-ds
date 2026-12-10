import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@ds/components/Button/Button';
import { SearchBar } from '@ds/components/SearchBar/SearchBar';
import { Select } from '@ds/components/Select/Select';
import { Table, type TableColumn } from '@ds/components/Table/Table';
import { Tabs } from '@ds/components/Tabs/Tabs';
import { useToast } from '@ds/components/Toast/useToast';
import { TODAY, type RequestItem, type RequestStatus } from '../data/mock';
import { BalanceWidget } from '../layout/BalanceWidget';
import { JustifyModal, type JustifyRequest } from '../features/JustifyModal';
import { RequestDetailModal } from '../features/RequestDetailModal';
import { addRequests, toRanges, useRequests } from '../data/requests';
import { PageHeader } from '../layout/PageHeader';
import { emptyMessage, matchesQuery } from '../features/search';

const STATUS_LABEL: Record<RequestStatus, string> = { pending: 'In attesa', approved: 'Approvato', rejected: 'Rifiutato' };
const STATUS_COLOR = { pending: 'warning', approved: 'success', rejected: 'danger' } as const;

const fmt = (iso: string, withYear = false) =>
  new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) }).format(new Date(`${iso}T12:00:00`)).replace('.', '');

/** "9 nov 2026" per un giorno solo, "12 – 13 nov 2026" per un periodo nello stesso mese, "30 ott – 2 nov 2026" altrimenti. */
function period(r: RequestItem): string {
  if (r.from === r.to) return fmt(r.from, true);
  const a = new Date(`${r.from}T12:00:00`), b = new Date(`${r.to}T12:00:00`);
  return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
    ? `${a.getDate()} – ${fmt(r.to, true)}`
    : `${fmt(r.from)} – ${fmt(r.to, true)}`;
}

/** Elenco di tutte le richieste: ferie, ROL, permessi e le altre causali. Prima versione: filtro per stato, ricerca e tabella. */
export function Giustificativi() {
  const toast = useToast();
  const [tab, setTab] = useState<'all' | RequestStatus>('all');
  const [query, setQuery] = useState('');
  // Anno a monte di tutto: widget, schede dello stato e tabella. Una richiesta conta nell'anno in cui inizia (prova: poi si potrà spezzare per anno).
  const requests = useRequests();
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState<RequestItem>();
  // Anni con richieste, dal più recente
  const YEARS = useMemo(() => [...new Set(requests.map(r => Number(r.from.slice(0, 4))))].sort((a, b) => b - a), [requests]);
  const [year, setYear] = useState(YEARS[0]);
  const inYear = useMemo(() => requests.filter(r => Number(r.from.slice(0, 4)) === year), [requests, year]);

  const count = (s: 'all' | RequestStatus) => (s === 'all' ? inYear.length : inYear.filter(r => r.status === s).length);
  const rows = useMemo(() => {
    // La ricerca guarda tutte le colonne, con i testi come li legge l'utente in tabella
    return inYear.filter(r => (tab === 'all' || r.status === tab) && matchesQuery(query, [r.causale, period(r), r.hours, fmt(r.sentOn, true), STATUS_LABEL[r.status]]));
  }, [inYear, tab, query]);

  const submitNew = (r: JustifyRequest) => {
    addRequests(toRanges(r.days).map(([from, to]) => ({ causale: r.causale, from, to, hours: r.hours, sentOn: TODAY })));
    setCreating(false);
    setYear(Number(r.days[0].slice(0, 4)));
    setTab('all');
    setQuery('');
    toast({ color: 'success', title: 'Richiesta inviata', message: 'La tua richiesta è in attesa di approvazione.' });
  };

  const columns: TableColumn<RequestItem>[] = [
    { key: 'causale', header: 'Causale', sortable: true },
    { key: 'from', header: 'Periodo', sortable: true, render: period },
    { key: 'hours', header: 'Ore', value: r => r.hours ?? '—' },
    { key: 'sentOn', header: 'Inviato il', sortable: true, render: r => fmt(r.sentOn, true) },
    { key: 'status', header: 'Stato', type: 'status', value: r => STATUS_LABEL[r.status], badgeColor: r => STATUS_COLOR[r.status] },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Giustificativi"
        description="Ferie, ROL, permessi e le altre richieste."
        action={<div className="requests__year"><Select label="Anno" size="sm" showLabel={false} value={String(year)} onChange={v => setYear(Number(v))} options={YEARS.map(y => ({ value: String(y), label: String(y) }))} /></div>}
      />
      <section className="row gy-3 gy-lg-4" aria-label="Residui">
        <div className="col-auto"><BalanceWidget kind="rol" year={year} /></div>
        <div className="col-auto"><BalanceWidget kind="ferie" year={year} /></div>
      </section>
      {/* Sulla stessa linea: schede dello stato a sinistra; a destra la ricerca e l'azione principale */}
      <div className="requests__bar">
        <Tabs
          label="Stato della richiesta"
          value={tab}
          onChange={v => setTab(v as 'all' | RequestStatus)}
          items={[
            { value: 'all', label: `Tutti (${count('all')})` },
            { value: 'pending', label: `In attesa (${count('pending')})` },
            { value: 'approved', label: `Approvati (${count('approved')})` },
            { value: 'rejected', label: `Rifiutati (${count('rejected')})` },
          ]}
        />
        <div className="requests__tools">
          <div className="requests__search">
            <SearchBar label="Cerca nella tabella" placeholder="Cerca…" value={query} onValueChange={setQuery} />
          </div>
          <Button iconLeft={Plus} onClick={() => setCreating(true)}>Nuovo giustificativo</Button>
        </div>
      </div>
      <Table stickyHeader stickyTop="64px" caption="Richieste" columns={columns} rows={rows} defaultSort={{ key: 'sentOn', direction: 'descending' }} defaultPageSize={10} showPagination={rows.length > 0} onRowClick={setDetail} emptyText={emptyMessage({
        query, year, yearEmpty: inYear.length === 0, tab: tab === 'all' ? undefined : tab, none: 'Nessuna richiesta',
        perTab: { pending: 'Nessuna richiesta in attesa', approved: 'Nessuna richiesta approvata', rejected: 'Nessuna richiesta rifiutata' },
        within: { pending: 'tra le richieste in attesa', approved: 'tra le richieste approvate', rejected: 'tra le richieste rifiutate' },
      })} />
      {detail && <RequestDetailModal request={detail} onClose={() => setDetail(undefined)} />}
      {creating && <JustifyModal days={[]} pickDates presences={false} title="Nuovo giustificativo" open onClose={() => setCreating(false)} onSubmit={submitNew} />}
    </div>
  );
}
