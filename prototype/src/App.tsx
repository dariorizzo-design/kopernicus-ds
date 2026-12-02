import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './layout/AppShell';
import { Cartellino } from './pages/Cartellino';
import { Profilo } from './pages/Profilo';
import { Richieste } from './pages/Richieste';

/** Pagine del prototipo: ognuna ha il suo indirizzo. */
export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/cartellino" replace />} />
        <Route path="/cartellino" element={<Cartellino />} />
        <Route path="/richieste" element={<Richieste />} />
        <Route path="/profilo" element={<Profilo />} />
        <Route path="*" element={<Navigate to="/cartellino" replace />} />
      </Route>
    </Routes>
  );
}
