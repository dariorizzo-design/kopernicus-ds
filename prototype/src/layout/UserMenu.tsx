import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Settings, UserCircle } from 'lucide-react';
import { Avatar } from '@ds/components/Avatar/Avatar';
import { DropdownItem, DropdownMenu } from '@ds/components/Dropdown/Dropdown';
import { Modal } from '@ds/components/Modal/Modal';
import { useToast } from '@ds/components/Toast/useToast';

/** Persona che ha fatto l'accesso (dati finti). */
const USER = { name: 'Mario Rossi', role: 'Sviluppatore' };

interface UserMenuProps {
  onProfile: () => void;
  onPreferences: () => void;
}

/**
 * Persona in alto a destra: avatar, nome e sotto il ruolo. Il click apre un piccolo menu
 * con "Profilo", "Preferenze" e "Esci", sotto il bottone e allineato a destra; si chiude con Esc o con un click fuori.
 */
export function UserMenu({ onProfile, onPreferences }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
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
    <div ref={ref} className="user-menu">
      <button type="button" className="user-menu__button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <Avatar name={USER.name} size="sm" color="blue" />
        <span className="user-menu__text">
          <span className="user-menu__name">{USER.name}</span>
          <span className="user-menu__role">{USER.role}</span>
        </span>
        <ChevronDown size={16} aria-hidden="true" className="user-menu__chevron" />
      </button>
      {open && (
        <DropdownMenu role="menu" aria-label="Account" className="user-menu__popover">
          {item('Profilo', UserCircle, onProfile)}
          {item('Preferenze', Settings, onPreferences)}
          {item('Esci', LogOut, () => setConfirmExit(true))}
        </DropdownMenu>
      )}
      <Modal
        open={confirmExit}
        type="delete"
        title="Vuoi uscire?"
        size="md"
        confirmLabel="Esci"
        onClose={() => setConfirmExit(false)}
        onConfirm={() => { setConfirmExit(false); toast({ color: 'info', title: 'Uscita non disponibile', message: 'È un prototipo: non c’è un accesso vero.' }); }}
      >
        Dovrai accedere di nuovo per usare Kopernicus.
      </Modal>
    </div>
  );
}
