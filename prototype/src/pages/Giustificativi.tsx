import { useMemo, useState } from 'react';
import { Palmtree, Plus, Timer } from 'lucide-react';
import { Button } from '@ds/components/Button/Button';
import { SearchBar } from '@ds/components/SearchBar/SearchBar';
import { Widget } from '@ds/components/Widget/Widget';
import { Select } from '@ds/components/Select/Select';
import { Tooltip } from '@ds/components/Tooltip/Tooltip';
import { Table, type TableColumn } from '@ds/components/Table/Table';
import { Tabs } from '@ds/components/Tabs/Tabs';
import { useToast } from '@ds/components/Toast/useToast';
import { BALANCES, REQUESTS, balanceLeft, type RequestItem, type RequestStatus, type YearBalance } from '../data/mock';
import { PageHeader } from '../layout/PageHeader';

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

/** Anni con richieste, dal più recente. */
const YEARS = [...new Set(REQUESTS.map(r => Number(r.from.slice(0, 4))))].sort((a, b) => b - a);

/** Riga del tooltip dei widget: come si arriva al residuo (riporto + maturati − goduti). */
const breakdown = (b: YearBalance, unit: string) => `Riporto ${b.carry} ${unit} + maturati ${b.accrued} ${unit} − goduti ${b.used} ${unit} = ${balanceLeft(b)} ${unit}`;

/** Elenco di tutte le richieste: ferie, ROL, permessi e le altre causali. Prima versione: filtro per stato, ricerca e tabella. */
export function Giustificativi() {
  const toast = useToast();
  const [tab, setTab] = useState<'all' | RequestStatus>('all');
  const [query, setQuery] = useState('');
  // Anno a monte di tutto: widget, schede dello stato e tabella. Una richiesta conta nell'anno in cui inizia (prova: poi si potrà spezzare per anno).
  const [year, setYear] = useState(YEARS[0]);
  const inYear = useMemo(() => REQUESTS.filter(r => Number(r.from.slice(0, 4)) === year), [year]);
  const balance = BALANCES[year];
  const isCurrent = year === YEARS[0];

  const count = (s: 'all' | RequestStatus) => (s === 'all' ? inYear.length : inYear.filter(r => r.status === s).length);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inYear.filter(r => (tab === 'all' || r.status === tab) && (!q || r.causale.toLowerCase().includes(q)));
  }, [inYear, tab, query]);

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
        description="Tutte le tue richieste: ferie, ROL, permessi e le altre causali."
        action={<div className="requests__year"><Select label="Anno" size="sm" showLabel={false} value={String(year)} onChange={v => setYear(Number(v))} options={YEARS.map(y => ({ value: String(y), label: String(y) }))} /></div>}
      />
      <section className="page__widgets" aria-label="Residui">
        <Tooltip text={breakdown(balance.rol, 'h')}>
          <Widget tabIndex={0} tone="purple" icon={Timer} value={balanceLeft(balance.rol)} unit="h" title={isCurrent ? 'ROL residui' : `ROL residui (${year})`} description={`${balance.rol.accrued} h maturati nel ${year}`} />
        </Tooltip>
        <Tooltip text={breakdown(balance.ferie, 'gg')}>
          <Widget tabIndex={0} tone="pink" icon={Palmtree} value={balanceLeft(balance.ferie)} unit="gg" title={isCurrent ? 'Ferie residue' : `Ferie residue (${year})`} description={`${balance.ferie.accrued} gg maturati nel ${year}`} />
        </Tooltip>
      </section>
      {/* Sulla stessa linea: schede dello stato a sinistra, azione principale a destra */}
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
        <Button iconLeft={Plus} onClick={() => toast({ color: 'info', title: 'Modulo da progettare', message: 'Il modulo del nuovo giustificativo verrà progettato dopo.' })}>Nuovo giustificativo</Button>
      </div>
      {/* La ricerca è larga 2 colonne su 12; sotto i 768 px tutta la riga */}
      <div className="requests__search">
        <SearchBar label="Cerca per causale" placeholder="Cerca per causale…" value={query} onValueChange={setQuery} />
      </div>
      <Table caption="Richieste" columns={columns} rows={rows} defaultSort={{ key: 'sentOn', direction: 'descending' }} defaultPageSize={10} emptyText="Nessuna richiesta" />
    </div>
  );
}
