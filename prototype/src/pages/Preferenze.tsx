import { useState } from 'react';
import { Bell, Mail, Palette, Smartphone, Trash2 } from 'lucide-react';
import { IconButton } from '@ds/components/Button/IconButton';
import { Card } from '@ds/components/Card/Card';
import { Modal } from '@ds/components/Modal/Modal';
import { Select } from '@ds/components/Select/Select';
import { Table, type TableColumn } from '@ds/components/Table/Table';
import { Toggle } from '@ds/components/Toggle/Toggle';
import { useToast } from '@ds/components/Toast/useToast';
import { applyTheme, getTheme, type Theme } from '../features/theme';
import { PageHeader } from '../layout/PageHeader';

const LANGUAGES = [
  { value: 'it', label: '🇮🇹 Italiano' },
  { value: 'en', label: '🇬🇧 English' },
];

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Chiaro' },
  { value: 'dark', label: 'Scuro' },
  { value: 'system', label: 'Come il dispositivo' },
];
const MOCK = {
  light: { bg: '#ffffff', side: '#f1f3f5', block: '#f1f3f5', bar: '#dee2e6' },
  dark: { bg: '#212529', side: '#2b3035', block: '#2b3035', bar: '#495057' },
};
/** Miniatura di una finestra con menu laterale e riquadri, disegnata nei colori del tema. */
function Mock({ c }: { c: typeof MOCK.light }) {
  return (
    <g>
      <rect width="268" height="166" fill={c.bg} />
      <rect width="64" height="166" fill={c.side} />
      <rect x="76" y="12" width="52" height="8" rx="4" fill={c.bar} />
      <rect x="134" y="12" width="52" height="8" rx="4" fill={c.bar} />
      <rect x="76" y="30" width="88" height="14" rx="4" fill={c.block} />
      <rect x="76" y="54" width="52" height="40" rx="6" fill={c.block} />
      <rect x="136" y="54" width="120" height="40" rx="6" fill={c.block} />
      <rect x="76" y="102" width="52" height="40" rx="6" fill={c.block} />
      <rect x="136" y="102" width="120" height="40" rx="6" fill={c.block} />
    </g>
  );
}
function ThemePreview({ theme }: { theme: Theme }) {
  const id = `half-${theme}`;
  return (
    <svg className="theme-card__preview" viewBox="0 0 268 166" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      {theme === 'system' ? (
        <>
          <Mock c={MOCK.light} />
          <clipPath id={id}><rect x="134" width="134" height="166" /></clipPath>
          <g clipPath={`url(#${id})`}><Mock c={MOCK.dark} /></g>
        </>
      ) : <Mock c={MOCK[theme]} />}
    </svg>
  );
}

interface Device { id: string; name: string; added: string }
// Dispositivi inventati
const DEVICES: Device[] = [
  { id: 'd1', name: 'Portatile · Chrome', added: '2026-09-14' },
  { id: 'd2', name: 'Telefono · Safari', added: '2026-10-02' },
];

/** Riga di un canale di notifica: icona e nome con la spiegazione a sinistra, interruttore a destra. */
function Channel({ icon: Icon, name, children, checked, onChange }: { icon: typeof Bell; name: string; children: React.ReactNode; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="prefs__channel">
      <div>
        <div className="prefs__channel-name"><Icon size={16} aria-hidden="true" />{name}</div>
        <p className="prefs__channel-desc">{children}</p>
      </div>
      <Toggle label={<span className="visually-hidden">{name}</span>} checked={checked} onChange={e => onChange(e.target.checked)} />
    </div>
  );
}

/** Preferenze: card "Aspetto" (tema chiaro, scuro o come il dispositivo, lingua) e card "Notifiche" (canali con interruttori ed elenco dei dispositivi). Ogni scelta si salva subito, con un avviso. */
export function Preferenze() {
  const toast = useToast();
  const [theme, setTheme] = useState<Theme>(getTheme());
  const [lang, setLang] = useState('it');
  const [email, setEmail] = useState(false);
  const [device, setDevice] = useState(true);
  const [devices, setDevices] = useState(DEVICES);
  const [toRemove, setToRemove] = useState<Device | null>(null);
  const remove = () => {
    if (!toRemove) return;
    setDevices(list => list.filter(x => x.id !== toRemove.id));
    toast({ color: 'success', title: 'Dispositivo rimosso', message: toRemove.name });
    setToRemove(null);
  };
  const saved = () => toast({ color: 'success', title: 'Preferenza aggiornata' });

  const columns: TableColumn<Device>[] = [
    { key: 'name', header: 'Dispositivo' },
    { key: 'added', header: 'Aggiunto il', type: 'date' },
    {
      key: 'actions',
      header: 'Azioni',
      type: 'actions',
      render: d => <IconButton icon={Trash2} label={`Rimuovi ${d.name}`} variant="text" color="danger" size="sm" onClick={() => setToRemove(d)} />,
    },
  ];

  return (
    <div className="page">
      <PageHeader title="Preferenze" />
      <div className="profile__sections">
        <Card title="Aspetto" icon={Palette}>
          <dl className="profile__rows">
            <div className="profile__row prefs__theme-row">
              <dt>Tema</dt>
              <dd>
                <div className="theme-cards" role="radiogroup" aria-label="Tema">
                  {THEME_OPTIONS.map(o => (
                    <label key={o.value} className={`theme-card${theme === o.value ? ' theme-card--on' : ''}`}>
                      <ThemePreview theme={o.value} />
                      <span className="theme-card__foot">
                        <input
                          type="radio"
                          className="form-check-input"
                          name="theme"
                          value={o.value}
                          checked={theme === o.value}
                          onChange={() => { setTheme(o.value); applyTheme(o.value); toast({ color: 'success', title: 'Tema aggiornato' }); }}
                        />
                        {o.label}
                      </span>
                    </label>
                  ))}
                </div>
              </dd>
            </div>
            <div className="profile__row prefs__field-row">
              <dt>Lingua</dt>
              <dd>
                <div className="prefs__select">
                  <Select label="Lingua" showLabel={false} value={lang} options={LANGUAGES} onChange={v => { setLang(v); toast({ color: 'success', title: 'Lingua aggiornata' }); }} />
                </div>
              </dd>
            </div>
          </dl>
        </Card>
        <Card title="Notifiche" icon={Bell}>
          <div className="prefs__channels">
            <Channel icon={Mail} name="Notifiche email" checked={email} onChange={on => { setEmail(on); saved(); }}>
              Ricevi un'email per ogni notifica. Le email di servizio (password, invito, codice di firma) le ricevi comunque.
            </Channel>
            <Channel icon={Smartphone} name="Notifiche sul dispositivo" checked={device} onChange={on => { setDevice(on); saved(); }}>
              Arrivano anche a portale chiuso, sui dispositivi su cui dai il consenso.
            </Channel>
          </div>
          {device && (
            <div className="prefs__devices">
              {devices.length > 0 ? <Table caption="Dispositivi" columns={columns} rows={devices} showPagination={false} /> : <p className="prefs__channel-desc">Nessun dispositivo: attiva le notifiche dal telefono o dal portatile per aggiungerlo.</p>}
            </div>
          )}
        </Card>
      </div>
      <Modal open={toRemove !== null} type="delete" title="Rimuovere il dispositivo?" size="md" confirmLabel="Rimuovi" onClose={() => setToRemove(null)} onConfirm={remove}>
        «{toRemove?.name}» non riceverà più le notifiche. Potrai aggiungerlo di nuovo quando vuoi.
      </Modal>
    </div>
  );
}
