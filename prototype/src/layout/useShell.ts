import { useEffect, useState } from 'react';

/**
 * Assetto della pagina secondo la larghezza della finestra (opzione A, decisa con te):
 *  - wide    da 992 px: menu laterale esteso (260 px)
 *  - compact 768–991 px: menu laterale compresso (64 px)
 *  - mobile  sotto 768 px: niente menu laterale, Tab Bar in basso
 */
export type Shell = 'wide' | 'compact' | 'mobile';

export const COMPACT_FROM = 768;
export const WIDE_FROM = 992;

const read = (): Shell => (window.innerWidth >= WIDE_FROM ? 'wide' : window.innerWidth >= COMPACT_FROM ? 'compact' : 'mobile');

export function useShell(): Shell {
  const [shell, setShell] = useState<Shell>(read);
  useEffect(() => {
    const on = () => setShell(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return shell;
}
