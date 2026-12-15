import { useRef, useState, type ChangeEvent } from 'react';
import { Camera, IdCard, BookUser, UserRound, Briefcase, Network, FileText, BadgeCheck, Wallet } from 'lucide-react';
import { Avatar } from '@ds/components/Avatar/Avatar';
import { Card } from '@ds/components/Card/Card';
import { Tabs } from '@ds/components/Tabs/Tabs';
import { useToast } from '@ds/components/Toast/useToast';
import { EMPLOYEE } from '../data/mock';
import { EditRow, ReadRow } from '../features/ProfileRows';
import { Certificazioni, Documenti, FormazioneCard, OrganizzazioneCard, RapportoDiLavoro, Retribuzione } from '../features/ProfileWork';
import { PageHeader } from '../layout/PageHeader';

/** Profilo del dipendente: testata minima (con cambio foto), schede e, in Anagrafica, due card a righe: Identità (sola lettura) e Recapiti e indirizzi (modificabili riga per riga). */
export function Profilo() {
  const e = EMPLOYEE;
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string>();
  const [contacts, setContacts] = useState(e.contacts);
  const [residenza, setResidenza] = useState(e.residenza);

  const pickPhoto = (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    setPhoto(URL.createObjectURL(file));
    toast({ color: 'success', title: 'Foto aggiornata' });
    ev.target.value = '';
  };

  return (
    <div className="page">
      <PageHeader title="Profilo" />
      <div className="profile__who">
        <span className="profile__avatar">
          {photo ? <Avatar type="image" src={photo} name={e.name} size="lg" /> : <Avatar name={e.name} size="lg" color="blue" />}
          <button type="button" className="profile__photo-btn" aria-label="Cambia foto" onClick={() => fileRef.current?.click()}>
            <Camera size={12} aria-hidden="true" />
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
        </span>
        <div>
          <h2 className="profile__name">{e.name}</h2>
          <p className="profile__role">{e.role} · {e.department}</p>
        </div>
      </div>
      <Tabs
        label="Sezioni del profilo"
        items={[
          {
            value: 'anagrafica', label: 'Anagrafica', icon: UserRound,
            content: (
              <div className="profile__sections">
                <Card title="Identità" icon={IdCard}>
                  <dl className="profile__rows">
                    <ReadRow label="Codice fiscale" value={e.identity.codiceFiscale} />
                    <ReadRow label="Data di nascita" value={e.identity.dataNascita} />
                    <ReadRow label="Luogo di nascita" value={e.identity.luogoNascita} />
                    <ReadRow label="Sesso" value={e.identity.sesso} />
                  </dl>
                </Card>
                <Card title="Recapiti e indirizzi" icon={BookUser}>
                  <dl className="profile__rows">
                    <ReadRow label="Email aziendale" value={contacts.emailAziendale} />
                    <EditRow label="Email personale" type="email" value={contacts.emailPersonale} addLabel="Aggiungi email personale" onSave={v => setContacts({ ...contacts, emailPersonale: v })} />
                    <EditRow label="Telefono" type="tel" phone value={contacts.telefono} addLabel="Aggiungi telefono" onSave={v => setContacts({ ...contacts, telefono: v })} />
                    <EditRow label="Indirizzo di residenza" value={residenza} addLabel="Aggiungi indirizzo" onSave={setResidenza} />
                  </dl>
                </Card>
                <FormazioneCard />
              </div>
            ),
          },
          { value: 'lavoro', label: 'Rapporto di lavoro', icon: Briefcase, content: <RapportoDiLavoro /> },
          { value: 'retribuzione', label: 'Retribuzione', icon: Wallet, content: <Retribuzione /> },
          { value: 'organizzazione', label: 'Organizzazione', icon: Network, content: <OrganizzazioneCard /> },
          { value: 'documenti', label: 'Documenti', icon: FileText, content: <Documenti /> },
          { value: 'certificazioni', label: 'Certificazioni', icon: BadgeCheck, content: <Certificazioni /> },
        ]}
      />
    </div>
  );
}
