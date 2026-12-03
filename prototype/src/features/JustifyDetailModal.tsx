import { Clock, Download, FileText } from 'lucide-react';
import { Button } from '@ds/components/Button/Button';
import { ABSENCE_TYPES } from '@ds/components/AbsenceChip/absences';
import { DatePicker } from '@ds/components/DatePicker/DatePicker';
import { InputGroup } from '@ds/components/InputGroup/InputGroup';
import { InputText } from '@ds/components/InputText/InputText';
import { Modal } from '@ds/components/Modal/Modal';
import { NumberField } from '@ds/components/NumberField/NumberField';
import { Select } from '@ds/components/Select/Select';
import { Textarea } from '@ds/components/Textarea/Textarea';
import type { Absence } from '@ds/components/EmployeeCalendar/EmployeeCalendar';
import { ASSIGNED_PROJECTS, PROJECTS } from '../data/mock';
import { TYPE_OPTIONS, WITH_PROJECT, WITH_TIME, WORK_HOURS, splitHours, typeColor } from './justify';

interface JustifyDetailModalProps {
  /** Giorno già giustificato ("AAAA-MM-GG"). */
  day: string;
  /** Le giustificazioni di quel giorno (a volte più di una: per esempio sede e permesso). */
  items: Absence[];
  onClose: () => void;
}

/** Certificato di esempio (nel prototipo non c'è un file vero): "Scarica" ne genera uno al volo. */
const CERTIFICATE = { name: 'certificato-medico.pdf' };
function downloadCertificate() {
  const url = URL.createObjectURL(new Blob(['Certificato medico (esempio)'], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = CERTIFICATE.name;
  a.click();
  URL.revokeObjectURL(url);
}

/** Orario di un'assenza: "15–18" diventa 15:00 – 18:00; senza ore, l'orario di lavoro. */
function timeOf(item: Absence) {
  const m = item.hours?.match(/(\d{1,2})\D+(\d{1,2})/);
  const pad = (n: string) => `${n.padStart(2, '0')}:00`;
  return m ? { from: pad(m[1]), to: pad(m[2]) } : { from: WORK_HOURS.from, to: WORK_HOURS.to };
}

/**
 * Dettaglio di un giorno già giustificato: la stessa modale di "Giustifica", con tutti i campi in sola lettura
 * e solo il bottone "Chiudi". Se il giorno ha più giustificazioni, il modulo si ripete, una sotto l'altra.
 */
export function JustifyDetailModal({ day, items, onClose }: JustifyDetailModalProps) {
  const split = splitHours(ASSIGNED_PROJECTS.length);
  return (
    <Modal
      open
      title="Dettaglio giornata"
      size="md"
      onClose={onClose}
      footer={<Button variant="subtle" color="secondary" onClick={onClose}>Chiudi</Button>}
    >
      <div className="d-flex flex-column gap-4">
        {items.map((item, n) => {
          const type = item.type === 'daGiustificare' ? 'sede' : item.type;
          const { from, to } = timeOf(item);
          return (
            <form key={`${item.type}-${item.hours ?? ''}`} className={`d-flex flex-column gap-3 ${n > 0 ? 'border-top pt-4' : ''}`} onSubmit={e => e.preventDefault()}>
              <div className="row g-3">
                <div className="col-7">
                  <Select label="Tipo di giustificativo" options={TYPE_OPTIONS} defaultValue={type} icon={ABSENCE_TYPES[type].icon} iconColor={typeColor(type)} readOnly />
                </div>
                <div className="col-5">
                  <DatePicker label="Data" value={day} readOnly />
                </div>
              </div>
              {WITH_TIME.includes(type) && (
                <div className="row g-3">
                  <div className="col-6">
                    <div className="justify-time">
                      <InputText label="Dalle" type="time" defaultValue={from} readOnly />
                      <Clock className="justify-time__icon" size={16} aria-hidden="true" />
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="justify-time">
                      <InputText label="Alle" type="time" defaultValue={to} readOnly />
                      <Clock className="justify-time__icon" size={16} aria-hidden="true" />
                    </div>
                  </div>
                </div>
              )}
              {WITH_PROJECT.includes(type) && (
                <div className="d-flex flex-column gap-2">
                  {ASSIGNED_PROJECTS.map((project, i) => (
                    <div className="row g-3" key={project.value}>
                      <div className="col-9">
                        <Select label="Commessa" showLabel={i === 0} options={PROJECTS} defaultValue={project.value} readOnly />
                      </div>
                      <div className="col-3">
                        <NumberField label={i === 0 ? 'Ore' : `Ore ${project.value}`} showLabel={i === 0} defaultValue={split[i]} readOnly />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {type === 'malattia' && (
                <>
                  <div className="justify-time">
                    <InputGroup label="Certificato medico" layout="addon-right" addon="icon-button" addonIcon={Download} addonLabel="Scarica il certificato" addonProps={{ tooltip: false }} onAddonClick={downloadCertificate} defaultValue={CERTIFICATE.name} readOnly keepAddonButton />
                    <FileText className="justify-time__icon" size={16} aria-hidden="true" />
                  </div>
                  <InputText label="Numero di protocollo del certificato" defaultValue="2026A1234567" readOnly />
                </>
              )}
              <Textarea label="Note" placeholder="Nessuna nota" rows={3} readOnly />
            </form>
          );
        })}
      </div>
    </Modal>
  );
}
