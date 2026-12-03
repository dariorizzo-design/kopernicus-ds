import { PageHeader } from '../layout/PageHeader';

/** Segnaposto: le pagine verranno progettate dopo. */
function Segnaposto({ title, description }: { title: string; description: string }) {
  return (
    <div className="page">
      <PageHeader title={title} description={description} />
      <p className="page__placeholder">Pagina da progettare.</p>
    </div>
  );
}

export const Chat = () => <Segnaposto title="Chat" description="Le conversazioni con i colleghi." />;
export const Calendar = () => <Segnaposto title="Calendario" description="Il calendario degli appuntamenti." />;
export const Dotazioni = () => <Segnaposto title="Dotazioni" description="Le attrezzature che ti sono state assegnate." />;
export const CentroAssistenza = () => <Segnaposto title="Centro assistenza" description="Le risposte alle domande più frequenti e come contattarci." />;
