import { useMemo, useState } from 'react';
import { CircleCheck, Plus, Wallet } from 'lucide-react';
import { Button } from '@ds/components/Button/Button';
import { Select } from '@ds/components/Select/Select';
import { SearchBar } from '@ds/components/SearchBar/SearchBar';
import { Table, type TableColumn } from '@ds/components/Table/Table';
import { Tabs } from '@ds/components/Tabs/Tabs';
import { useToast } from '@ds/components/Toast/useToast';
import { Widget } from '@ds/components/Widget/Widget';
import { EXPENSES, EXPENSE_CATEGORIES, PROJECTS, TODAY, type Expense, type ExpenseStatus } from '../data/mock';
import { ExpenseDetailModal, EXPENSE_STATUS } from '../features/ExpenseDetailModal';
import { ExpenseModal, type NewExpense } from '../features/ExpenseModal';
import { PageHeader } from '../layout/PageHeader';
import { emptyMessage, matchesQuery } from '../features/search';

const categoryOf = (value: string) => EXPENSE_CATEGORIES.find(c => c.value === value);
const fmtDate = (iso: string) => new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${iso}T12:00:00`)).replace('.', '');
const euro = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Importo in euro da rimborsare: quello della spesa, o per una spesa in valuta il rimborso calcolato (0 finché non c'è). */
const euros = (e: Expense) => (e.currency ? e.refund ?? 0 : e.amount ?? 0);
/** L'importo come si legge in tabella (per la ricerca). */
const amountText = (e: Expense) => (e.currency ? (e.refund === undefined ? 'Da calcolare' : `€ ${euro(e.refund)}`) : e.amount === undefined ? '—' : `€ ${euro(e.amount)}`);
const sum = (list: Expense[]) => list.reduce((total, e) => total + euros(e), 0);

/** Note spese: elenco delle spese con la loro ricevuta, riepiloghi, schede per stato, ricerca e modulo per aggiungerne una. */
export function NoteSpese() {
  const toast = useToast();
  const [expenses, setExpenses] = useState<Expense[]>(EXPENSES);
  const [tab, setTab] = useState<'all' | ExpenseStatus>('all');
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState<Expense>();
  // Una bozza si riapre nel modulo per completarla; le altre note si leggono nel dettaglio
  const [editing, setEditing] = useState<Expense>();
  const open = (e: Expense) => (e.status === 'draft' ? setEditing(e) : setDetail(e));

  // Anno a monte di tutto: widget, schede e tabella (una nota conta nell'anno della sua data)
  const years = useMemo(() => [...new Set(expenses.map(e => Number(e.date.slice(0, 4))))].sort((a, b) => b - a), [expenses]);
  const currentYear = Number(TODAY.slice(0, 4));
  const [year, setYear] = useState(currentYear);
  // Come negli altri widget: l'anno sta nel titolo, tra parentesi, solo per gli anni passati
  const titled = (name: string) => (year === currentYear ? name : `${name} (${year})`);
  const inYear = useMemo(() => expenses.filter(e => Number(e.date.slice(0, 4)) === year), [expenses, year]);

  const count = (s: 'all' | ExpenseStatus) => (s === 'all' ? inYear.length : inYear.filter(e => e.status === s).length);
  const rows = useMemo(() => {
    // La ricerca guarda tutte le colonne, con i testi come li legge l'utente in tabella
    return inYear.filter(e => (tab === 'all' || e.status === tab) && matchesQuery(query, [fmtDate(e.date), e.description, categoryOf(e.category)?.label ?? e.category, e.project, amountText(e), EXPENSE_STATUS[e.status].label]));
  }, [inYear, tab, query]);

  const toReimburse = sum(inYear.filter(e => e.status === 'approved'));
  const reimbursedList = inYear.filter(e => e.status === 'reimbursed');
  const reimbursed = sum(reimbursedList);

  const save = (n: NewExpense, status: 'draft' | 'pending') => {
    if (editing) setExpenses(list => list.map(e => (e.id === editing.id ? { ...e, ...n, status, sentOn: status === 'pending' ? TODAY : e.sentOn } : e)));
    else setExpenses(list => [{ ...n, id: `N-${313 + list.length - EXPENSES.length}`, status, sentOn: status === 'pending' ? TODAY : undefined }, ...list]);
    setCreating(false);
    setEditing(undefined);
    setYear(Number(n.date.slice(0, 4)));
    setTab('all');
    setQuery('');
    toast(status === 'draft'
      ? { color: 'info', title: 'Bozza salvata', message: 'Puoi completarla e inviarla quando vuoi.' }
      : { color: 'success', title: 'Nota spesa inviata', message: 'La tua nota spesa è in attesa di approvazione.' });
  };

  const remove = (e: Expense) => {
    setExpenses(list => list.filter(x => x.id !== e.id));
    setEditing(undefined);
    toast({ color: 'info', title: 'Bozza eliminata' });
  };

  const columns: TableColumn<Expense>[] = [
    { key: 'date', header: 'Data', sortable: true, render: e => fmtDate(e.date) },
    { key: 'description', header: 'Descrizione', sortable: true },
    {
      key: 'category',
      header: 'Categoria',
      value: e => categoryOf(e.category)?.label ?? e.category,
      render: e => {
        const c = categoryOf(e.category);
        if (!c) return e.category;
        const Icon = c.icon;
        return (
          <span className="d-inline-flex align-items-center gap-2">
            <Icon size={16} color={c.iconColor} aria-hidden="true" />
            {c.label}
          </span>
        );
      },
    },
    { key: 'project', header: 'Commessa', value: e => (e.project ? PROJECTS.find(p => p.value === e.project)?.value : '—') },
    {
      key: 'amount',
      header: 'Importo',
      sortable: true,
      align: 'right',
      value: e => (e.currency ? e.refund ?? -1 : e.amount ?? -1),
      // Sempre in euro: per una spesa in valuta il rimborso lo calcola l'amministrazione, quindi prima dice "Da calcolare"
      render: e => {
        if (e.currency) return e.refund === undefined ? <span className="text-secondary">Da calcolare</span> : `€ ${euro(e.refund)}`;
        return e.amount === undefined ? '—' : `€ ${euro(e.amount)}`;
      },
    },
    { key: 'status', header: 'Stato', type: 'status', value: e => EXPENSE_STATUS[e.status].label, badgeColor: e => EXPENSE_STATUS[e.status].color },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Note spese"
        description="Le spese da rimborsare e le ricevute."
        action={<div className="requests__year"><Select label="Anno" size="sm" showLabel={false} value={String(year)} onChange={v => setYear(Number(v))} options={years.map(y => ({ value: String(y), label: String(y) }))} /></div>}
      />
      <section className="row gy-3 gy-lg-4" aria-label="Riepilogo">
        <div className="col-auto"><Widget tone="info" icon={Wallet} title={titled('Da rimborsare')} description="note approvate" value={euro(toReimburse)} unit="€" /></div>
        <div className="col-auto"><Widget tone="success" icon={CircleCheck} title={titled('Rimborsate')} description={`${reimbursedList.length} ${reimbursedList.length === 1 ? 'nota' : 'note'}`} value={euro(reimbursed)} unit="€" /></div>
      </section>
      <div className="requests__bar">
        <Tabs
          label="Stato della nota spesa"
          value={tab}
          onChange={v => setTab(v as 'all' | ExpenseStatus)}
          items={[
            { value: 'all', label: `Tutte (${count('all')})` },
            { value: 'draft', label: `Bozze (${count('draft')})` },
            { value: 'pending', label: `In attesa (${count('pending')})` },
            { value: 'approved', label: `Approvate (${count('approved')})` },
            { value: 'reimbursed', label: `Rimborsate (${count('reimbursed')})` },
            { value: 'rejected', label: `Rifiutate (${count('rejected')})` },
          ]}
        />
        <div className="requests__tools">
          <div className="requests__search">
            <SearchBar label="Cerca nella tabella" placeholder="Cerca…" value={query} onValueChange={setQuery} />
          </div>
          <Button iconLeft={Plus} onClick={() => setCreating(true)}>Nuova nota spesa</Button>
        </div>
      </div>
      <Table stickyHeader stickyTop="64px" caption="Note spese" columns={columns} rows={rows} defaultSort={{ key: 'date', direction: 'descending' }} defaultPageSize={10} showPagination={rows.length > 0} onRowClick={open} emptyText={emptyMessage({
        query, year, yearEmpty: inYear.length === 0, tab: tab === 'all' ? undefined : tab, none: 'Nessuna nota spesa',
        perTab: { draft: 'Nessuna bozza', pending: 'Nessuna nota spesa in attesa', approved: 'Nessuna nota spesa approvata', reimbursed: 'Nessuna nota spesa rimborsata', rejected: 'Nessuna nota spesa rifiutata' },
        within: { draft: 'tra le bozze', pending: 'tra le note in attesa', approved: 'tra le note approvate', reimbursed: 'tra le note rimborsate', rejected: 'tra le note rifiutate' },
      })} />
      {(creating || editing) && <ExpenseModal key={editing?.id ?? 'new'} open initial={editing} onClose={() => { setCreating(false); setEditing(undefined); }} onSubmit={save} onDelete={editing ? () => remove(editing) : undefined} />}
      {detail && <ExpenseDetailModal expense={detail} onClose={() => setDetail(undefined)} />}
    </div>
  );
}
