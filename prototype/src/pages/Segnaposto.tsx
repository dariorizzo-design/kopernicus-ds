import { PageHeader } from '../layout/PageHeader';

/** Segnaposto: le pagine verranno progettate dopo. */
function Segnaposto({ title }: { title: string }) {
  return (
    <div className="page">
      <PageHeader title={title} />
      <p className="page__placeholder">Pagina da progettare.</p>
    </div>
  );
}

export const Chat = () => <Segnaposto title="Chat" />;
export const Calendar = () => <Segnaposto title="Calendario" />;
export const Dotazioni = () => <Segnaposto title="Dotazioni" />;
export const CentroAssistenza = () => <Segnaposto title="Centro assistenza" />;
