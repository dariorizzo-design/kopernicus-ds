import { Download, Upload, Banknote, Building2, Clock, FileSignature, GraduationCap, Landmark, Layers, Receipt } from 'lucide-react';
import { Badge } from '@ds/components/Badge/Badge';
import { Button } from '@ds/components/Button/Button';
import { IconButton } from '@ds/components/Button/IconButton';
import { Card } from '@ds/components/Card/Card';
import { FileUpload } from '@ds/components/FileUpload/FileUpload';
import { Modal } from '@ds/components/Modal/Modal';
import { Select } from '@ds/components/Select/Select';
import { Table, type TableColumn } from '@ds/components/Table/Table';
import { useToast } from '@ds/components/Toast/useToast';
import { useState } from 'react';
import { CERTIFICATIONS, type Certification, DOCUMENT_TYPES, DOCUMENTS, EMPLOYMENT, ORGANIZATION, TODAY, type EmployeeDocument } from '../data/mock';
import { EditRow, maskIban, ReadRow } from './ProfileRows';

const DAYS = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];

/** Scheda "Rapporto di lavoro": date, contratto, inquadramento e orario. Tutto in sola lettura. */
export function RapportoDiLavoro() {
  const e = EMPLOYMENT;
  const total = e.schedule.week.reduce((a, b) => a + b, 0);
  return (
    <div className="profile__sections">
      <Card title="Contratto" icon={FileSignature}>
        <dl className="profile__rows">
          <ReadRow label="Tipo di contratto" value={e.contract.tipo} />
          <ReadRow label="Data di assunzione" value={e.steps[0].date} />
          <ReadRow label="Fine apprendistato" value={e.steps[1].date} />
          <ReadRow label="Stato"><Badge color="success">{e.contract.stato}</Badge></ReadRow>
          <ReadRow label="Matricola" value={e.contract.matricola} />
          <ReadRow label="Giorni di preavviso" value={e.contract.preavviso} />
        </dl>
      </Card>
      <Card title="Inquadramento" icon={Layers}>
        <dl className="profile__rows">
          <ReadRow label="CCNL" value={e.grading.ccnl} />
          <ReadRow label="Livello" value={e.grading.livello} />
          <ReadRow label="Qualifica" value={e.grading.qualifica} />
          <ReadRow label="Mansione" value={e.grading.mansione} />
          <ReadRow label="Famiglia professionale" value={e.grading.famiglia} />
          <ReadRow label="Seniority" value={e.grading.seniority} />
          <ReadRow label="Service line" value={e.grading.serviceLine} />
          <ReadRow label="Offering" value={e.grading.offering} />
        </dl>
      </Card>
      <Card title="Orario di lavoro" icon={Clock}>
        <dl className="profile__rows">
          <ReadRow label="Tipo di rapporto" value={e.schedule.rapporto} />
          <ReadRow label="Schema orario" value={e.schedule.schema} />
          <ReadRow label="Smart working (giorni/sett.)" value={e.schedule.smartDays} />
          <ReadRow label="Accordo smart working" value={e.schedule.smartAgreement} />
          <ReadRow label="Settimana tipo">
            <div>
              <ul className="profile__week" aria-label="Ore per giorno della settimana">
                {e.schedule.week.map((h, i) => (
                  <li key={i} className={h > 0 ? 'is-work' : undefined}>
                    <span>{DAYS[i]}</span>
                    <strong>{h > 0 ? h : '—'}</strong>
                  </li>
                ))}
              </ul>
              <p className="profile__week-total">{total} ore a settimana</p>
            </div>
          </ReadRow>
        </dl>
      </Card>
    </div>
  );
}

/** Scheda "Retribuzione": tutto in sola lettura tranne l'IBAN, che il dipendente può modificare (ultime 4 cifre nascoste). */
export function Retribuzione() {
  const e = EMPLOYMENT;
  const [iban, setIban] = useState(e.payment.iban);
  return (
    <div className="profile__sections">
      <Card title="Retribuzione" icon={Banknote}>
        <dl className="profile__rows">
          <ReadRow label="RAL" value={e.pay.ral} />
          <ReadRow label="Variabile / bonus (annuo)" value={e.pay.variabile} />
          <ReadRow label="Minimo tabellare mensile del livello" value={e.pay.minimo} />
        </dl>
      </Card>
      <Card title="Rimborsi e buoni pasto" icon={Receipt}>
        <dl className="profile__rows">
          <ReadRow label="Trasferta e rimborsi (mensile)" value={e.refunds.trasferta} />
          <ReadRow label="Rimborso telefonico (mensile)" value={e.refunds.telefono} />
          <ReadRow label="Altri rimborsi (mensile)" value={e.refunds.altri} />
          <ReadRow label="Valore buono pasto" value={e.refunds.buonoPasto} />
          <ReadRow label="Carta buoni pasto" value={e.refunds.cartaBuoni} />
        </dl>
      </Card>
      <Card title="Pagamento e previdenza" icon={Landmark}>
        <dl className="profile__rows">
          <EditRow label="IBAN" value={iban} addLabel="Aggiungi IBAN" display={maskIban} onSave={setIban} />
          <ReadRow label="Codice paghe" value={e.payment.codicePaghe} />
          <ReadRow label="TFR" value={e.payment.tfr} />
          <ReadRow label="Cessione del quinto" value={e.payment.quinto} />
        </dl>
      </Card>
    </div>
  );
}

/** Card "Formazione e competenze" (sta in Anagrafica): titolo e ambito di studio. */
export function FormazioneCard() {
  const e = EMPLOYMENT;
  return (
    <Card title="Formazione e competenze" icon={GraduationCap}>
      <dl className="profile__rows">
        <ReadRow label="Titolo di studio" value={e.education.titolo} />
        <ReadRow label="Ambito di studio" value={e.education.ambito} />
      </dl>
    </Card>
  );
}

/** Card "Organizzazione": dove si colloca il dipendente in azienda. Sola lettura. */
export function OrganizzazioneCard() {
  const o = ORGANIZATION;
  return (
    <div className="profile__sections">
      <Card title="Organizzazione" icon={Building2}>
        <dl className="profile__rows">
          <ReadRow label="Dipartimento" value={o.dipartimento} />
          <ReadRow label="Divisione" value={o.divisione} />
          <ReadRow label="Ufficio" value={o.ufficio} />
          <ReadRow label="Team" value={o.team} />
          <ReadRow label="Responsabile" value={o.responsabile} />
        </dl>
      </Card>
    </div>
  );
}

/** Scheda "Documenti": tabella dei documenti dell'azienda e di quelli caricati dal dipendente, con carica e scarica. */
export function Documenti() {
  const toast = useToast();
  const [docs, setDocs] = useState<EmployeeDocument[]>(DOCUMENTS);
  const [open, setOpen] = useState(false);
  const [docType, setDocType] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ type?: string; file?: string }>({});

  const close = () => { setOpen(false); setDocType(''); setFile(null); setErrors({}); };
  const upload = () => {
    const next = { type: docType ? undefined : 'Scegli il tipo di documento.', file: file ? undefined : 'Scegli il file da caricare.' };
    setErrors(next);
    if (next.type || next.file || !file) return;
    setDocs(d => [...d, { id: `u${d.length + 1}`, name: file.name, type: docType, by: 'Tu', date: TODAY }]);
    toast({ color: 'success', title: 'Documento caricato', message: file.name });
    close();
  };

  const columns: TableColumn<EmployeeDocument>[] = [
    { key: 'name', header: 'Nome', sortable: true },
    { key: 'type', header: 'Tipo', sortable: true },
    { key: 'date', header: 'Data', type: 'date', sortable: true },
    {
      key: 'actions',
      header: 'Azioni',
      type: 'actions',
      render: d => <IconButton icon={Download} label={`Scarica ${d.name}`} variant="text" color="secondary" size="sm" onClick={() => toast({ color: 'info', title: 'Download da progettare', message: d.name })} />,
    },
  ];

  return (
    <div className="profile__sections">
      <div className="profile__toolbar">
        <Button iconLeft={Upload} onClick={() => setOpen(true)}>Carica documento</Button>
      </div>
      <Table caption="Documenti" columns={columns} rows={docs} defaultSort={{ key: 'date', direction: 'descending' }} defaultPageSize={10} showPagination={docs.length > 10} />
      <Modal open={open} title="Carica documento" size="md" confirmLabel="Carica" onClose={close} onConfirm={upload}>
        <div className="d-flex flex-column gap-3">
          <Select label="Tipo documento" placeholder="Scegli il tipo" options={DOCUMENT_TYPES.map(t => ({ value: t, label: t }))} value={docType} onChange={v => { setDocType(v); setErrors(x => ({ ...x, type: undefined })); }} validation={errors.type ? 'invalid' : undefined} feedback={errors.type} />
          <FileUpload type="dropzone" label="File" helpText="PDF, JPG o PNG fino a 10 MB." accept=".pdf,.jpg,.jpeg,.png" value={file} onChange={f => { setFile(f); setErrors(x => ({ ...x, file: undefined })); }} validation={errors.file ? 'invalid' : undefined} feedback={errors.file} />
        </div>
      </Modal>
    </div>
  );
}

const DAY_MS = 86_400_000;
const EXPIRING_DAYS = 60;
/** Stato di una certificazione: scaduta, in scadenza (entro 60 giorni) o valida. */
const certStatus = (c: Certification) => {
  const days = Math.round((new Date(`${c.expires}T12:00:00`).getTime() - new Date(`${TODAY}T12:00:00`).getTime()) / DAY_MS);
  return days < 0 ? 'Scaduta' : days <= EXPIRING_DAYS ? 'In scadenza' : 'Valida';
};

/** Scheda "Certificazioni": tabella in sola lettura con scadenza e stato (valida, in scadenza, scaduta). */
export function Certificazioni() {
  const columns: TableColumn<Certification>[] = [
    { key: 'name', header: 'Certificazione', sortable: true },
    { key: 'issuer', header: 'Rilasciato da', sortable: true, render: c => c.issuer || '—' },
    { key: 'expires', header: 'Scadenza', type: 'date', sortable: true },
    { key: 'status', header: 'Stato', type: 'status', value: certStatus, badgeColor: c => ({ Valida: 'success', 'In scadenza': 'warning', Scaduta: 'danger' } as const)[certStatus(c)] },
  ];
  return <Table caption="Certificazioni" columns={columns} rows={CERTIFICATIONS} defaultSort={{ key: 'expires', direction: 'ascending' }} defaultPageSize={10} showPagination={CERTIFICATIONS.length > 10} />;
}
