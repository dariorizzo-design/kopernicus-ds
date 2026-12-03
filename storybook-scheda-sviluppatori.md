# Storybook per il Kopernicus Design System — scheda per gli sviluppatori

## In breve
Proponiamo di usare **Storybook** come catalogo vivo dei componenti del Kopernicus Design System. Ogni componente disegnato in Figma ha la sua *storia* in Storybook: lo si vede funzionante, in tutte le varianti e gli stati, in tema chiaro e scuro, con il codice per usarlo.

## Il punto di partenza
- **Design in Figma**: il file *Kopernicus Design system* contiene i token e circa 60 componenti (compreso il calendario con le sue viste desktop e mobile), costruiti su **Bootstrap 5.3** (con alcune novità della 6.0), font Roboto, tema chiaro e scuro.
- **Token**: 309 variabili su 3 livelli, **Primitives** (valori grezzi), **Semantic** (ruoli del tema, Light/Dark) e **Components** (token dei singoli componenti). Con la colonna *Equivalente Bootstrap* già mappata.
- **Documentazione già pronta**: mappa dei token, mappa degli stili di testo e report dei token non usati, in Markdown e CSV (aggiornata ai 309 token e ai 36 stili di testo attuali).

## Cosa c'è già da portare in codice
| Area | Componenti |
|---|---|
| Azioni | Button, Icon Button (stili solid, subtle, text/link; taglie xs, sm, md e lg; stati default, hover, active, focus e disabled) |
| Form | Input Text, Number Field (campo numerico con frecce o − e +), Select, Textarea, Input Group, OTP Field, Checkbox, Radio, Toggle, Date Picker (con Calendar e Day Cell) |
| Navigazione | Tabs, Breadcrumbs, Pagination compatta, Stepper (orizzontale e verticale), Dropdown (Item e Menu) |
| Contenuti | Card, List Group, Table (con colonne per tipo), Avatar, Badge, Notification Badge |
| Feedback | Alert, Toast, Tooltip, Modal (default e di eliminazione) |
| Navigazione dell'app | Side Menu (con Menu Item e Menu Section), Tab Bar (con Tab Bar Item) |
| Calendario e presenze | Calendar (giorno, settimana, mese, anno, agenda mobile), Event Chip, Absence Chip, Agenda Item, Calendar Day Cell, Employee Calendar, Selection Bar, Widget, FAB |

I componenti **di Bootstrap** si usano com'è (classi `.btn`, `.card`, `.modal`, ecc.); quelli **custom** (Stepper, Date Picker, OTP, Tooltip, Toast con header separato, Table a colonne, Dropdown) vanno scritti sopra le stesse variabili.

## Cosa dà Storybook agli sviluppatori
- **Sviluppo in isolamento**: si costruisce e si prova un componente da solo, in ogni stato, senza raggiungerlo nell'applicazione.
- **Catalogo da consultare**: si vedono i componenti esistenti, con varianti e proprietà, e si riusano.
- **Documentazione che non si disallinea**: è generata dal codice dei componenti.
- **Controlli interattivi**: cambiando le proprietà (colore, taglia, testo, stato) si vede subito il risultato.
- **Test**: accessibilità, interazioni e test visivi che segnalano quando un componente cambia per errore.
- **Confronto con il design**: la storia si affianca alla pagina di Figma e si verifica che coincidano.

## Come si collega a Figma
1. I **token** vengono esportati come variabili CSS o Sass (`--bs-primary`, `--bs-border-radius`, …). Il tema chiaro e scuro corrisponde a `data-bs-theme="light|dark"`.
2. Ogni **componente Figma** ha una storia con lo stesso nome e le stesse proprietà (per esempio `Color`, `Size`, `State`).
3. La **mappa dei token** indica per ogni token il valore, l'equivalente Bootstrap e i componenti che lo usano: è la base per scrivere il file del tema.

## Cosa ci serve da voi
- **Stack**: HTML puro con Bootstrap, oppure React, Vue o Angular. Cambia come si scrivono le storie e i componenti custom.
- **Repository**: dove installare Storybook (nel frontend esistente o in un progetto dedicato al design system).
- **Bootstrap**: usare Sass personalizzato (consigliato) o il CSS standard con le variabili sovrascritte.
- **Versione di Bootstrap**: 5.3 (stabile) o 6.0 (ancora in alpha, con nuovi componenti come l'OTP).

## Piano proposto
1. **Tema**: file di variabili con i valori dei token, chiaro e scuro (a partire dalla mappa).
2. **Base**: progetto Storybook con tema e switch chiaro/scuro.
3. **Prime storie**: Button e Icon Button, poi Input, Select, Checkbox e Radio.
4. **Componenti compositi**: Card, Modal, Table, Tabs, Alert e Toast.
5. **Componenti custom**: Stepper, Date Picker, OTP, Tooltip e Dropdown.
6. **Qualità**: controlli di accessibilità e test visivi, e confronto con Figma.

## Cose da tenere presenti
- **Manutenzione**: il catalogo è utile solo se resta aggiornato insieme al codice; conviene definire chi lo cura e quando.
- **Dimensioni**: nel Figma sono in pixel, in Bootstrap in `rem` (1rem = 16 px).
- **Interlinee**: sono in percentuale (120% per titoli, 150% per il corpo), non sono variabili in Figma.
- **Token custom**: quelli senza equivalente Bootstrap (per esempio i raggi dei singoli componenti e gli avatar) vanno aggiunti come variabili CSS dedicate.

## Documenti allegati
- `token-map.md` / `token-map.csv`: mappa di tutti i token.
- `text-styles-map.md` / `text-styles-map.csv`: mappa degli stili di testo.
- `unused-tokens-report.md`: token non usati e consigli.
