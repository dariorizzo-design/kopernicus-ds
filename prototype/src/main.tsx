import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from '@ds/components/Toast/ToastProvider';
import '@ds/styles';
import './prototype.scss';
import { App } from './App';
import { applyTheme, getTheme } from './features/theme';

applyTheme(getTheme()); // tema scelto in Preferenze (provvisorio, per provare la dark mode)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
);
