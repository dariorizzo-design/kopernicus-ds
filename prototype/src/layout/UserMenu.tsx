import { useEffect, useRef, useState } from 'react';
import { ChevronsUpDown, LogOut, UserCircle } from 'lucide-react';
import { Avatar } from '@ds/components/Avatar/Avatar';
import { DropdownItem, DropdownMenu } from '@ds/components/Dropdown/Dropdown';
import { useSideMenu } from '@ds/components/SideMenu/context';
import { useToast } from '@ds/components/Toast/useToast';

/** Persona che ha fatto l'accesso (dati finti). */
const USER = { name: 'Mario Rossi', role: 'Sviluppatore' };

interface UserMenuProps {
  onProfile: () => void;
}

/**
 * Persona in fondo al menu laterale: avatar e nome (solo con il menu esteso); il ruolo si legge nel menu che si apre. Il click apre un piccolo menu
 * con "Profilo" e "Esci"; si chiude con Esc o con un click fuori. Con il menu compresso si vede solo l'avatar e il menu si apre a destra.
 */
export function UserMenu({ onProfile }: UserMenuProps) {
  const { collapsed } = useSideMenu();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  const choose = (action: () => void) => () => { setOpen(false); action(); };
  const item = (text: string, icon: typeof UserCircle, action: () => void) => (
    <DropdownItem role="menuitem" aria-selected={undefined} tabIndex={0} text={text} icon={icon} onClick={choose(action)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(action)(); } }} />
  );

  return (
    <div ref={ref} className={`user-menu${collapsed ? ' user-menu-collapsed' : ''}`}>
      <button type="button" className="user-menu__button" aria-haspopup="menu" aria-expanded={open} aria-label={collapsed ? `${USER.name}, ${USER.role}` : undefined} onClick={() => setOpen(o => !o)}>
        <Avatar name={USER.name} size="sm" color="blue" />
        {!collapsed && (
          <>
            <span className="user-menu__name">{USER.name}</span>
            <ChevronsUpDown size={16} aria-hidden="true" className="user-menu__chevron" />
          </>
        )}
      </button>
      {open && (
        <DropdownMenu role="menu" aria-label="Account" className="user-menu__popover">
          <div className="user-menu__who" role="presentation">
            <span className="user-menu__name">{USER.name}</span>
            <span className="user-menu__role">{USER.role}</span>
          </div>
          {item('Profilo', UserCircle, onProfile)}
          {item('Esci', LogOut, () => toast({ color: 'info', title: 'Uscita non disponibile', message: 'È un prototipo: non c’è un accesso vero.' }))}
        </DropdownMenu>
      )}
    </div>
  );
}
