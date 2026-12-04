import { Clock, Download, FileText } from 'lucide-react';
import { Badge } from '@ds/components/Badge/Badge';
import { Button } from '@ds/components/Button/Button';
import { DatePicker } from '@ds/components/DatePicker/DatePicker';
import { InputGroup } from '@ds/components/InputGroup/InputGroup';
import { InputText } from '@ds/components/InputText/InputText';
import { Modal } from '@ds/components/Modal/Modal';
import { Select } from '@ds/components/Select/Select';
import { Textarea } from '@ds/components/Textarea/Textarea';
import type { RequestItem, RequestStatus } from '../data/mock';
import { CATEGORIES, type Category } from './causali';

const STATUS = { pending: { label: 'In attesa', color: 'warning' }, approved: { label: 'Approvato', color: 'success' }, rejected: { label: 'Rifiutato', color: 'danger' } } as const satisfies Record<RequestStatus, { label: string; color: 'warning' | 'success' | 'danger' }>;

const fmt = (iso: string) => new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${iso}T12:00:00`));

/** Tipo e causale di una richiesta, dal nome della causale ("Permesso Legge 104/1992" è un Permesso; "Ferie" è il tipo Ferie). */
function classify(causale: string): { category: Category; label?: string } {
  const own = CATEGORIES.find(c => !c.causali && c.label === causale);
  if (own) return { category: own };
  const category = CATEGORIES.find(c => c.causali?.some(x => x.label === causale));
  if (category) return { category, label: causale };
  return { category: CATEGORIES.find(c => c.value === 'permesso')!, label: causale };
}

/** Certificato di esempio (nel prototipo non c'è un file vero): "Scarica" ne genera uno al volo. */
const ATTACHMENT = 'allegato.pdf';
function download() {
  const url = URL.createObjectURL(new Blob(['Allegato (esempio)'], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = ATTACHMENT;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Dettaglio di una richiesta dell'elenco Giustificativi: la stessa modale di "Giustifica" con tutti i campi in sola lettura,
 * più lo stato in cima e solo il bottone "Chiudi".
 */
export function RequestDetailModal({ request, onClose }: { request: RequestItem; onClose: () => void }) {
  const { category, label } = classify(request.causale);
  const causale = category.causali?.find(c => c.label === label);
  const time = request.hours?.match(/(\d{1,2})\D+(\d{1,2})/);
  const pad = (n: string) => `${n.padStart(2, '0')}:00`;
  const status = STATUS[request.status];
  return (
    <Modal open title="Dettaglio richiesta" size="md" onClose={onClose} footer={<Button variant="subtle" color="secondary" onClick={onClose}>Chiudi</Button>}>
      <form className="d-flex flex-column gap-3" onSubmit={e => e.preventDefault()}>
        <div className="d-flex align-items-center justify-content-between gap-3">
          <div className="small text-secondary">Inviata il {fmt(request.sentOn)}</div>
          <Badge color={status.color}>{status.label}</Badge>
        </div>
        <div className="row g-3">
          <div className="col" style={{ minWidth: 0 }}>
            <Select label="Tipo di giustificativo" options={[{ value: category.value, label: category.label, icon: category.icon, iconColor: category.color }]} value={category.value} icon={category.icon} iconColor={category.color} readOnly />
          </div>
          <div className="col-auto">
            <DatePicker label="Date" type="range" value={{ start: request.from, end: request.to === request.from ? undefined : request.to }} readOnly />
          </div>
        </div>
        {category.causali && label && (
          <Select label={category.subLabel ?? 'Causale'} options={[{ value: label, label }]} value={label} readOnly />
        )}
        {time && (
          <div className="row g-3">
            <div className="col-6">
              <InputText label="Dalle" type="time" defaultValue={pad(time[1])} readOnly icon={Clock} />
            </div>
            <div className="col-6">
              <InputText label="Alle" type="time" defaultValue={pad(time[2])} readOnly icon={Clock} />
            </div>
          </div>
        )}
        {(causale?.attachment || category.value === 'malattia') && (
          <div className="justify-time">
            <InputGroup label={category.value === 'malattia' ? 'Certificato medico' : 'Allegato'} layout="addon-right" addon="icon-button" addonIcon={Download} addonLabel="Scarica l'allegato" addonProps={{ tooltip: false }} onAddonClick={download} defaultValue={ATTACHMENT} readOnly keepAddonButton />
            <FileText className="justify-time__icon" size={16} aria-hidden="true" />
          </div>
        )}
        <Textarea label="Note" placeholder="Nessuna nota" rows={3} readOnly />
      </form>
    </Modal>
  );
}
