import { Download, FileText } from 'lucide-react';
import { Badge } from '@ds/components/Badge/Badge';
import { Button } from '@ds/components/Button/Button';
import { DatePicker } from '@ds/components/DatePicker/DatePicker';
import { InputGroup } from '@ds/components/InputGroup/InputGroup';
import { InputText } from '@ds/components/InputText/InputText';
import { Modal } from '@ds/components/Modal/Modal';
import { Select } from '@ds/components/Select/Select';
import { currencyIcon } from './ExpenseModal';
import { EXPENSE_CATEGORIES, PROJECTS, type Expense, type ExpenseStatus } from '../data/mock';

export const EXPENSE_STATUS = {
  draft: { label: 'Bozza', color: 'secondary' },
  pending: { label: 'In attesa', color: 'warning' },
  approved: { label: 'Approvata', color: 'primary' },
  reimbursed: { label: 'Rimborsata', color: 'success' },
  rejected: { label: 'Rifiutata', color: 'danger' },
} as const satisfies Record<ExpenseStatus, { label: string; color: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' }>;

const fmt = (iso: string) => new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${iso}T12:00:00`));

/** Ricevuta di esempio (nel prototipo non c'è un file vero): "Scarica" ne genera una al volo. */
const RECEIPT = 'ricevuta.pdf';
function download() {
  const url = URL.createObjectURL(new Blob(['Ricevuta (esempio)'], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = RECEIPT;
  a.click();
  URL.revokeObjectURL(url);
}

/** Dettaglio di una nota spesa: gli stessi campi del modulo, in sola lettura, con lo stato in cima. */
export function ExpenseDetailModal({ expense, onClose }: { expense: Expense; onClose: () => void }) {
  const status = EXPENSE_STATUS[expense.status];
  const abroad = Boolean(expense.currency);
  return (
    <Modal open title="Dettaglio nota spesa" size="md" onClose={onClose} footer={<Button variant="subtle" color="secondary" onClick={onClose}>Chiudi</Button>}>
      <form className="d-flex flex-column gap-3" onSubmit={e => e.preventDefault()}>
        {/* Come nel dettaglio dei giustificativi: giorno di invio a sinistra (non c'è per una bozza), stato a destra */}
        <div className="d-flex align-items-center justify-content-between gap-3">
          {expense.sentOn ? <div className="small text-secondary">Inviata il {fmt(expense.sentOn)}</div> : <span />}
          <Badge color={status.color}>{status.label}</Badge>
        </div>
        <div className="justify-time">
          <InputGroup label="Ricevuta" layout="addon-right" addon="icon-button" addonIcon={Download} addonLabel="Scarica la ricevuta" addonProps={{ tooltip: false }} onAddonClick={download} defaultValue={RECEIPT} readOnly keepAddonButton />
          <FileText className="justify-time__icon" size={16} aria-hidden="true" />
        </div>
        <div className="row g-3">
          <div className="col-auto"><DatePicker label="Data" value={expense.date} readOnly /></div>
          <div className="col" style={{ minWidth: 0 }}><Select label="Categoria" options={EXPENSE_CATEGORIES} value={expense.category} icon={EXPENSE_CATEGORIES.find(c => c.value === expense.category)?.icon} iconColor={EXPENSE_CATEGORIES.find(c => c.value === expense.category)?.iconColor} readOnly /></div>
        </div>
        <InputText label="Descrizione" defaultValue={expense.description} readOnly />
        <div className="row g-3">
          <div className="col-6"><InputText label="Importo" icon={currencyIcon(expense.currency)} defaultValue={(expense.amount ?? 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} readOnly /></div>
          {abroad && <div className="col-6"><InputText label="Valuta" defaultValue={expense.currency} readOnly /></div>}
        </div>
        {/* Il rimborso è sempre in euro: per una spesa in valuta lo calcola l'amministrazione */}
        {abroad && (
          <InputText
            label="Rimborso in euro"
            icon={currencyIcon()}
            placeholder="Da calcolare"
            helpText={expense.refund === undefined ? "Lo calcola l'amministrazione." : undefined}
            defaultValue={expense.refund === undefined ? '' : expense.refund.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            readOnly
          />
        )}
        <Select label="Commessa" placeholder="Nessuna commessa" options={[{ value: '', label: 'Nessuna commessa' }, ...PROJECTS]} value={expense.project ?? ''} readOnly />
      </form>
    </Modal>
  );
}
