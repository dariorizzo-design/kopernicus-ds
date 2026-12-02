import { createContext, useContext } from 'react';

/** Stato che il Side Menu passa alle sue voci e sezioni: menu compresso (solo icone) o esteso. */
export const SideMenuContext = createContext<{ collapsed: boolean }>({ collapsed: false });
export const useSideMenu = () => useContext(SideMenuContext);
