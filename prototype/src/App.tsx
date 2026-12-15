import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './layout/AppShell';
import { Cartellino } from './pages/Cartellino';
import { Profilo } from './pages/Profilo';
import { Preferenze } from './pages/Preferenze';
import { Calendar, Chat } from './pages/Segnaposto';
import { CentroAssistenza } from './pages/CentroAssistenza';
import { Dotazioni } from './pages/Dotazioni';
import { Dashboard } from './pages/Dashboard';
import { Giustificativi } from './pages/Giustificativi';
import { NoteSpese } from './pages/NoteSpese';

/** Pagine del prototipo: ognuna ha il suo indirizzo. */
export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/cartellino" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/dotazioni" element={<Dotazioni />} />
        <Route path="/centro-assistenza" element={<CentroAssistenza />} />
        <Route path="/cartellino" element={<Cartellino />} />
        <Route path="/giustificativi" element={<Giustificativi />} />
        <Route path="/note-spese" element={<NoteSpese />} />
        <Route path="/profilo" element={<Profilo />} />
        <Route path="/preferenze" element={<Preferenze />} />
        <Route path="*" element={<Navigate to="/cartellino" replace />} />
      </Route>
    </Routes>
  );
}
