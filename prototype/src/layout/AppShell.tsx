import type { MouseEvent } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { MenuItem } from '@ds/components/MenuItem/MenuItem';
import { MenuSection } from '@ds/components/MenuSection/MenuSection';
import { SideMenu } from '@ds/components/SideMenu/SideMenu';
import { TabBar } from '@ds/components/TabBar/TabBar';
import { TabBarItem } from '@ds/components/TabBarItem/TabBarItem';
import { NAV } from './nav';
import { useShell } from './useShell';

/**
 * Struttura comune a tutte le pagine: menu laterale (desktop e tablet) oppure Tab Bar (telefono), più la zona principale.
 * Le voci sono link veri (`href`) e il click cambia pagina senza ricaricare.
 */
export function AppShell() {
  const shell = useShell();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const go = (path: string) => (e: MouseEvent<HTMLElement>) => {
    // Con Cmd/Ctrl/Maiusc il browser apre il link a modo suo (nuova scheda)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };
  const isActive = (path: string) => pathname === path;

  return (
    <div className="app">
      {shell !== 'mobile' && (
        <div className="app__menu">
          {/* key: al cambio di assetto il menu riparte esteso o compresso secondo la larghezza */}
          <SideMenu key={shell} defaultCollapsed={shell === 'compact'}>
            <MenuSection label="Area personale" />
            {NAV.map(n => (
              <MenuItem key={n.path} icon={n.icon} label={n.label} badge={n.badge} href={n.path} active={isActive(n.path)} onClick={go(n.path)} />
            ))}
          </SideMenu>
        </div>
      )}

      <main className="app__main">
        <Outlet context={{ shell }} />
      </main>

      {shell === 'mobile' && (
        <div className="app__tabbar">
          <TabBar>
            {NAV.map(n => (
              <TabBarItem key={n.path} icon={n.icon} label={n.path === '/cartellino' ? 'Cartellino' : n.label} href={n.path} active={isActive(n.path)} onClick={go(n.path)} />
            ))}
          </TabBar>
        </div>
      )}
    </div>
  );
}
