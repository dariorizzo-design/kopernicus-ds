import { Table, type TableColumn } from '@ds/components/Table/Table';
import { ASSETS, type Asset } from '../data/mock';
import { PageHeader } from '../layout/PageHeader';

const dmy = (iso: string) => iso.split('-').reverse().join('/');

const columns: TableColumn<Asset>[] = [
  { key: 'name', header: 'Bene', sortable: true },
  { key: 'serial', header: 'Seriale', render: a => a.serial || '—' },
  { key: 'delivered', header: 'Consegnato il', type: 'date', sortable: true },
  { key: 'returned', header: 'Riconsegnato il', type: 'date', sortable: true, render: a => (a.returned ? dmy(a.returned) : '—') },
  { key: 'status', header: 'Stato', type: 'status', sortable: true, badgeColor: a => (a.status === 'Assegnata' ? 'success' : 'secondary') },
];

/** Dotazioni del dipendente: tabella in sola lettura dei beni aziendali consegnati e, se ci sono, riconsegnati. */
export function Dotazioni() {
  return (
    <div className="page">
      <PageHeader title="Dotazioni" />
      <Table caption="Dotazioni" columns={columns} rows={ASSETS} defaultSort={{ key: 'delivered', direction: 'descending' }} defaultPageSize={10} showPagination={ASSETS.length > 10} />
    </div>
  );
}
