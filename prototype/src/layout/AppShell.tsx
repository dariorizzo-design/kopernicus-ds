import { useEffect, useState, type MouseEvent } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { MenuItem } from '@ds/components/MenuItem/MenuItem';
import { SideMenu } from '@ds/components/SideMenu/SideMenu';
import { TabBar } from '@ds/components/TabBar/TabBar';
import { TabBarItem } from '@ds/components/TabBarItem/TabBarItem';
import { IdCard } from 'lucide-react';
import { AFTER_GROUP, BEFORE_GROUP, CARTELLINO_GROUP, DASHBOARD, HELP, NAV, type NavEntry } from './nav';
import { UserMenu } from './UserMenu';
import { useShell } from './useShell';

/**
 * Struttura comune a tutte le pagine: menu laterale (desktop e tablet) oppure Tab Bar (telefono), più la zona principale. Su desktop e tablet in alto c'è una barra con la persona a destra.
 * Le voci sono link veri (`href`) e il click cambia pagina senza ricaricare.
 */
export function AppShell() {
  const shell = useShell();
  // Menu esteso o compresso: lo decide la pagina (serve a lasciare il posto giusto al contenuto); cambia anche con la larghezza della finestra
  const [collapsed, setCollapsed] = useState(shell === 'compact');
  useEffect(() => { setCollapsed(shell === 'compact'); }, [shell]);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const go = (path: string) => (e: MouseEvent<HTMLElement>) => {
    // Con Cmd/Ctrl/Maiusc il browser apre il link a modo suo (nuova scheda)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };
  const isActive = (path: string) => pathname === path;
  const entry = (n: NavEntry) => <MenuItem key={n.path} icon={n.icon} label={n.label} href={n.path} active={isActive(n.path)} onClick={go(n.path)} />;

  return (
    <div className={['app', shell !== 'mobile' && 'app-with-menu', shell !== 'mobile' && collapsed && 'app-menu-collapsed'].filter(Boolean).join(' ')}>
      {shell !== 'mobile' && (
        <div className="app__menu">
          <SideMenu collapsed={collapsed} onCollapsedChange={setCollapsed}>
            <MenuItem icon={DASHBOARD.icon} label={DASHBOARD.label} href={DASHBOARD.path} active={isActive(DASHBOARD.path)} onClick={go(DASHBOARD.path)} />
            {BEFORE_GROUP.map(entry)}
            <MenuItem
              icon={IdCard}
              label="Il mio cartellino"
              defaultExpanded
              // Con il menu compresso le sottovoci non si vedono: il click porta alla pagina principale del gruppo
              onClick={e => { if (collapsed) go('/cartellino')(e); }}
            >
              {CARTELLINO_GROUP.map(n => (
                <MenuItem key={n.path} level={2} icon={n.icon} label={n.label} badge={n.badge} href={n.path} active={isActive(n.path)} onClick={go(n.path)} />
              ))}
            </MenuItem>
            {AFTER_GROUP.map(entry)}
            {entry(HELP)}
          </SideMenu>
        </div>
      )}

      <div className="app__body">
        {shell !== 'mobile' && (
          <header className="app__topbar">
            <UserMenu onProfile={() => navigate('/profilo')} onPreferences={() => navigate('/preferenze')} />
          </header>
        )}
        <main className="app__main">
          <Outlet context={{ shell }} />
        </main>
      </div>

      {shell === 'mobile' && (
        <div className="app__tabbar">
          <TabBar>
            {NAV.map(n => (
              <TabBarItem key={n.path} icon={n.icon} label={n.label} href={n.path} active={isActive(n.path)} onClick={go(n.path)} />
            ))}
          </TabBar>
        </div>
      )}
    </div>
  );
}
