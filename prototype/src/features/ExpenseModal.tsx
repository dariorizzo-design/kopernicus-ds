import { useState, type FormEvent } from 'react';
import { Banknote, DollarSign, Euro, JapaneseYen, PoundSterling, SwissFranc } from 'lucide-react';
import { Button } from '@ds/components/Button/Button';
import { DatePicker } from '@ds/components/DatePicker/DatePicker';
import { FileUpload } from '@ds/components/FileUpload/FileUpload';
import { InputText } from '@ds/components/InputText/InputText';
import { Modal } from '@ds/components/Modal/Modal';
import { Select } from '@ds/components/Select/Select';
import { EXPENSE_CATEGORIES, PROJECTS, TODAY, type Expense } from '../data/mock';

export type NewExpense = Pick<Expense, 'date' | 'description' | 'category' | 'project' | 'amount' | 'currency' | 'file'>;

const CURRENCIES = ['USD', 'GBP', 'CHF', 'JPY', 'Altra valuta'].map(c => ({ value: c, label: c }));
/** Icona della valuta dentro il campo importo: simbolo se c'è, altrimenti le banconote. */
export const CURRENCY_ICON = { EUR: Euro, USD: DollarSign, GBP: PoundSterling, CHF: SwissFranc, JPY: JapaneseYen } as const;
export const currencyIcon = (code?: string) => CURRENCY_ICON[(code ?? 'EUR') as keyof typeof CURRENCY_ICON] ?? Banknote;
const NO_PROJECT = '';
const PROJECT_OPTIONS = [{ value: NO_PROJECT, label: 'Nessuna commessa' }, ...PROJECTS];

/**
 * Modale "Nuova nota spesa": ricevuta, data, categoria, descrizione, importo e commessa (facoltativa).
 * "Invia" chiede tutti i campi e la ricevuta; "Salva bozza" (solo in una nota nuova) lascia a metà (basta la descrizione).
 * La bozza si riapre da qui per completarla e inviarla, oppure per eliminarla.
 * Un link sotto l'importo apre i campi per una spesa fatta all'estero (valuta diversa dall'euro).
 * In produzione i dati si leggono dalla ricevuta; nel prototipo la lettura è simulata con dei valori di esempio.
 */
export function ExpenseModal({ open, onClose, onSubmit, initial, onDelete }: { open: boolean; onClose: () => void; onSubmit: (expense: NewExpense, status: 'draft' | 'pending') => void; initial?: Expense; onDelete?: () => void }) {
  const [file, setFile] = useState<File | null>(initial?.file ?? null);
  const [read, setRead] = useState(false);
  const [date, setDate] = useState<string | undefined>(initial?.date ?? TODAY);
  const [category, setCategory] = useState<string | undefined>(initial?.category || undefined);
  const [description, setDescription] = useState(initial?.description ?? '');
  // L'importo si scrive come testo ("42,50" o "42.50") e si legge come numero all'invio
  const [amountText, setAmountText] = useState(initial?.amount !== undefined ? String(initial.amount).replace('.', ',') : '');
  const amount = Number(amountText.trim().replace(',', '.'));
  const [abroad, setAbroad] = useState(Boolean(initial?.currency));
  const [currency, setCurrency] = useState(initial?.currency ?? 'USD');
  const [project, setProject] = useState(initial?.project ?? NO_PROJECT);
  const [errors, setErrors] = useState<{ file?: string; date?: string; category?: string; description?: string; amount?: string }>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const formId = 'expense-form';

  // Lettura della ricevuta (simulata): compila i campi ancora vuoti
  const onFile = (f: File | null) => {
    setFile(f);
    setRead(Boolean(f));
    if (!f) return;
    setCategory(c => c ?? 'pasti');
    setDescription(d => d || 'Pranzo, Trattoria Da Mario');
    setAmountText(a => a || '42,50');
    setErrors(x => ({ ...x, file: undefined }));
  };

  const draft = (): NewExpense => ({
    date: date ?? TODAY,
    description: description.trim(),
    category: category ?? '',
    project: project || undefined,
    amount: amountText.trim() && !Number.isNaN(amount) && amount > 0 ? amount : undefined,
    currency: abroad ? currency : undefined,
    file: file ?? undefined,
  });

  // Invia: tutti i campi e la ricevuta
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!file) next.file = 'Allega la ricevuta.';
    if (!date) next.date = 'Scegli la data.';
    if (!category) next.category = 'Scegli la categoria.';
    if (!description.trim()) next.description = 'Scrivi una descrizione.';
    if (!amountText.trim() || Number.isNaN(amount) || amount <= 0) next.amount = "Inserisci l'importo.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit(draft(), 'pending');
  };

  // Salva bozza: basta la descrizione, per riconoscerla nell'elenco
  const saveDraft = () => {
    if (!description.trim()) {
      setErrors({ description: 'Scrivi almeno la descrizione per salvare la bozza.' });
      return;
    }
    onSubmit(draft(), 'draft');
  };

  return (
    <>
    <Modal
      open={open}
      title={initial ? 'Modifica bozza' : 'Nuova nota spesa'}
      size="md"
      onClose={onClose}
      footer={
        <>
          {/* Una bozza già salvata si può eliminare (a sinistra, dopo una conferma) */}
          {initial && onDelete && <Button color="danger" className="me-auto" onClick={() => setConfirmDelete(true)}>Elimina</Button>}
          <Button variant="subtle" color="secondary" onClick={onClose}>Annulla</Button>
          {/* "Salva bozza" c'è solo in una nota nuova: una bozza già salvata si completa e si invia, oppure si elimina */}
          {!initial && <Button variant="subtle" color="secondary" onClick={saveDraft}>Salva bozza</Button>}
          <Button type="submit" form={formId}>Invia nota spesa</Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="d-flex flex-column gap-3">
        <FileUpload
          type="dropzone"
          label="Ricevuta"
          helpText={read ? 'Abbiamo letto la ricevuta: controlla i dati qui sotto.' : 'Obbligatoria. PDF o JPG fino a 10 MB: dalla ricevuta si compilano i dati.'}
          accept=".pdf,.jpg,.jpeg,.png"
          value={file}
          onChange={onFile}
          validation={errors.file ? 'invalid' : undefined}
          feedback={errors.file}
        />
        <div className="row g-3">
          <div className="col-auto">
            <DatePicker label="Data" value={date} onChange={d => { setDate(d); setErrors(x => ({ ...x, date: undefined })); }} today={TODAY} validation={errors.date ? 'invalid' : undefined} feedback={errors.date} />
          </div>
          <div className="col" style={{ minWidth: 0 }}>
            <Select
              label="Categoria"
              placeholder="Scegli la categoria"
              options={EXPENSE_CATEGORIES}
              icon={EXPENSE_CATEGORIES.find(c => c.value === category)?.icon}
              iconColor={EXPENSE_CATEGORIES.find(c => c.value === category)?.iconColor}
              value={category}
              onChange={v => { setCategory(v); setErrors(x => ({ ...x, category: undefined })); }}
              validation={errors.category ? 'invalid' : undefined}
              feedback={errors.category}
            />
          </div>
        </div>
        <InputText
          label="Descrizione"
          placeholder="Per esempio: pranzo con il cliente"
          value={description}
          onChange={e => { setDescription(e.target.value); setErrors(x => ({ ...x, description: undefined })); }}
          validation={errors.description ? 'invalid' : undefined}
          feedback={errors.description}
        />
        <div>
          <div className="row g-3">
            <div className="col-6">
              <InputText
                label="Importo"
                icon={currencyIcon(abroad ? currency : undefined)}
                inputMode="decimal"
                placeholder="0,00"
                value={amountText}
                onChange={e => { setAmountText(e.target.value); setErrors(x => ({ ...x, amount: undefined })); }}
                validation={errors.amount ? 'invalid' : undefined}
                feedback={errors.amount}
              />
            </div>
            {abroad && (
              <div className="col-6">
                <Select label="Valuta" options={CURRENCIES} value={currency} onChange={setCurrency} />
              </div>
            )}
          </div>
          <div className="mt-1 d-flex flex-column align-items-start gap-1">
            <Button variant="link" size="sm" onClick={() => setAbroad(a => !a)}>{abroad ? 'Spesa in euro' : "Spesa fatta all'estero?"}</Button>
            {abroad && <div className="small text-secondary">Il rimborso in euro lo calcola l'amministrazione.</div>}
          </div>
        </div>
        <Select label="Commessa (facoltativa)" placeholder="Nessuna commessa" options={PROJECT_OPTIONS} value={project} onChange={setProject} />
      </form>
    </Modal>
    {confirmDelete && (
      <Modal open type="delete" size="sm" title="Eliminare la bozza?" confirmLabel="Elimina" onClose={() => setConfirmDelete(false)} onConfirm={() => onDelete?.()}>
        La bozza "{initial?.description}" verrà eliminata e non potrai recuperarla.
      </Modal>
    )}
    </>
  );
}
