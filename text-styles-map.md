# Mappa degli stili di testo — Kopernicus Design System

Elenco dei **36 stili di testo** del file Figma, con carattere, dimensione, interlinea, token collegati, equivalente in Bootstrap e **componenti che li usano**. Font: Roboto (Roboto Mono per il codice). Non ci sono testi senza stile nei componenti.

## 1. Sintesi

- **27** stili in uso, **9** non usati nei componenti (`display-1`, `display-2`, `display-3`, `display-4`, `display-6`, `h1`, `h2`, `lead`, `code`): sono gli stili tipografici di Bootstrap (display, titoli grandi, codice) e le versioni hover dei link dei pulsanti, tenuti per le pagine e i contenuti.
- Tutti gli stili hanno **dimensione, famiglia e peso collegati ai token Primitives** (`font-size/*`, `font-family/*`, `font-weight/*`). L'**interlinea** è scritta a mano in percentuale, perché in Figma una variabile di interlinea vale pixel, non percentuale.
- Interlinea: 120% per titoli, display e `form-label` (Bootstrap `$headings-line-height`), 150% per il corpo e per il resto, 100% per `badge-count`.
- I pulsanti hanno il peso **Regular (400)** (`button/*`, `button-link/*`); `alert-link` e `badge-count` sono **Bold (700)**.

## 2. Stili per gruppo

### Display (6)

| Stile | Font | Dimensione | Interlinea | Token collegati | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|---|---|
| `display-1` | Roboto Light | 80 px (5rem) | 120% | `font-size/display-1`, `font-family/sans`, `font-weight/light` | .display-1 | — (non usato) |
| `display-2` | Roboto Light | 72 px (4.5rem) | 120% | `font-size/display-2`, `font-family/sans`, `font-weight/light` | .display-2 | — (non usato) |
| `display-3` | Roboto Light | 64 px (4rem) | 120% | `font-size/display-3`, `font-family/sans`, `font-weight/light` | .display-3 | — (non usato) |
| `display-4` | Roboto Light | 56 px (3.5rem) | 120% | `font-size/display-4`, `font-family/sans`, `font-weight/light` | .display-4 | — (non usato) |
| `display-5` | Roboto Light | 48 px (3rem) | 120% | `font-size/display-5`, `font-family/sans`, `font-weight/light` | .display-5 | Widget |
| `display-6` | Roboto Light | 40 px (2.5rem) | 120% | `font-size/display-6`, `font-family/sans`, `font-weight/light` | .display-6 | — (non usato) |

### Titoli (h1–h6) (6)

| Stile | Font | Dimensione | Interlinea | Token collegati | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|---|---|
| `h1` | Roboto Medium | 40 px (2.5rem) | 120% | `font-size/h1`, `font-family/sans`, `font-weight/medium` | h1 / .h1 | — (non usato) |
| `h2` | Roboto Medium | 32 px (2rem) | 120% | `font-size/h2`, `font-family/sans`, `font-weight/medium` | h2 / .h2 | — (non usato) |
| `h3` | Roboto Medium | 28 px (1.75rem) | 120% | `font-size/h3`, `font-family/sans`, `font-weight/medium` | h3 / .h3 | Widget |
| `h4` | Roboto Medium | 24 px (1.5rem) | 120% | `font-size/h4`, `font-family/sans`, `font-weight/medium` | h4 / .h4 | Card, Card Header |
| `h5` | Roboto Medium | 20 px (1.25rem) | 120% | `font-size/h5`, `font-family/sans`, `font-weight/medium` | h5 / .h5 | Avatar, Calendar Toolbar, Modal Header, Year View |
| `h6` | Roboto Medium | 16 px (1rem) | 120% | `font-size/h6`, `font-family/sans`, `font-weight/medium` | h6 / .h6 | Calendar, Calendar Toolbar, List Group Item, Mobile Agenda, Table Cell, Widget |

### Testo di corpo (5)

| Stile | Font | Dimensione | Interlinea | Token collegati | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|---|---|
| `lead` | Roboto Light | 20 px (1.25rem) | 150% | `font-size/lead`, `font-family/sans`, `font-weight/light` | .lead | — (non usato) |
| `body` | Roboto Regular | 16 px (1rem) | 150% | `font-size/base`, `font-family/sans`, `font-weight/normal` | body | Alert, Avatar, Badge, Card, Dropdown Item, File Upload, Menu Item, Modal, Tab, Table Cell |
| `small` | Roboto Regular | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/normal` | small / .small | 31 componenti: Agenda Item, Attendance Agenda Item, Attendance Block, Attendance Chip, Avatar, Badge, Breadcrumb Item, Breadcrumb Separator, Calendar, Card Footer, Day Cell, Day View, … |
| `small-strong` | Roboto Medium | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/medium` | custom | 22 componenti: Agenda Item, Attendance Agenda Item, Attendance Block, Attendance Chip, Day View, Event Chip, Justify Modal, Menu Logo, Menu Section, Mobile 3 Days, Mobile Agenda, Mobile Day, … |
| `code` | Roboto Mono Regular | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/monospace` | code | — (non usato) |

### Pulsanti (12)

| Stile | Font | Dimensione | Interlinea | Token collegati | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|---|---|
| `button/xs` | Roboto Regular | 12 px (0.75rem) | 150% | `font-size/xs`, `font-family/sans`, `font-weight/normal` | custom (.btn-xs in 6.0) | Button |
| `button/sm` | Roboto Regular | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/normal` | .btn-sm | Button |
| `button/md` | Roboto Regular | 16 px (1rem) | 150% | `font-size/base`, `font-family/sans`, `font-weight/normal` | .btn | Button |
| `button/lg` | Roboto Regular | 20 px (1.25rem) | 150% | `font-size/lead`, `font-family/sans`, `font-weight/normal` | .btn-lg | Button |
| `button-link/xs` | Roboto Regular | 12 px (0.75rem) | 150% | `font-size/xs`, `font-family/sans`, `font-weight/normal` | custom | Button |
| `button-link/sm` | Roboto Regular | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/normal` | .btn-link.btn-sm | Button |
| `button-link/md` | Roboto Regular | 16 px (1rem) | 150% | `font-size/base`, `font-family/sans`, `font-weight/normal` | .btn-link | Button |
| `button-link/lg` | Roboto Regular | 20 px (1.25rem) | 150% | `font-size/lead`, `font-family/sans`, `font-weight/normal` | .btn-link.btn-lg | Button |
| `button-link-hover/xs` | Roboto Regular (sottolineato) | 12 px (0.75rem) | 150% | `font-size/xs`, `font-family/sans`, `font-weight/normal` | custom | Button |
| `button-link-hover/sm` | Roboto Regular (sottolineato) | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/normal` | custom | Button |
| `button-link-hover/md` | Roboto Regular (sottolineato) | 16 px (1rem) | 150% | `font-size/base`, `font-family/sans`, `font-weight/normal` | custom | Button |
| `button-link-hover/lg` | Roboto Regular (sottolineato) | 20 px (1.25rem) | 150% | `font-size/lead`, `font-family/sans`, `font-weight/normal` | custom | Button |

### Campi e form (5)

| Stile | Font | Dimensione | Interlinea | Token collegati | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|---|---|
| `input/sm` | Roboto Regular | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/normal` | .form-control-sm | Input Field, Input Group |
| `input/md` | Roboto Regular | 16 px (1rem) | 150% | `font-size/base`, `font-family/sans`, `font-weight/normal` | .form-control | Input Field, Input Group |
| `input/lg` | Roboto Regular | 20 px (1.25rem) | 150% | `font-size/lead`, `font-family/sans`, `font-weight/normal` | .form-control-lg | Input Field, Input Group |
| `form-label` | Roboto Regular | 16 px (1rem) | 120% | `font-size/base`, `font-family/sans`, `font-weight/normal` | .form-label | 13 componenti: Bottom Sheet, Checkbox, Checkbox Group, File Upload, Input Group, Input Text, Justify Modal, OTP Field, Radio, Radio Group, Select, Textarea, … |
| `form-text` | Roboto Regular | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/normal` | .form-text | Checkbox Group, File Upload, Input Group, Input Text, OTP Field, Radio Group, Select, Textarea |

### Altri (2)

| Stile | Font | Dimensione | Interlinea | Token collegati | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|---|---|
| `alert-link` | Roboto Bold (sottolineato) | 16 px (1rem) | 150% | `font-size/base`, `font-family/sans`, `font-weight/bold` | .alert-link | Alert |
| `badge-count` | Roboto Bold | 12 px (0.75rem) | 100% | `font-size/xs`, `font-family/sans`, `font-weight/bold` | custom | Notification Badge |

## 3. Stili per componente

| Pagina | Componente | Stili |
|---|---|---|
| Alert | Alert | `body`, `alert-link` |
| Avatar | Avatar | `h5`, `body`, `small` |
| Badge | Badge | `body`, `small` |
| Badge | Notification Badge | `badge-count` |
| Bottom sheet | Bottom Sheet | `form-label` |
| Breadcrumbs | Breadcrumb Item | `small` |
| Breadcrumbs | Breadcrumb Separator | `small` |
| Button | Button | `button/sm`, `button/md`, `button/lg`, `button-link/sm`, `button-link/md`, `button-link/lg`, `button/xs`, `button-link/xs`, `button-link-hover/sm`, `button-link-hover/md`, `button-link-hover/lg`, `button-link-hover/xs` |
| Calendar | Event Chip | `small`, `small-strong` |
| Calendar | Calendar Toolbar | `h5`, `h6` |
| Calendar | Month Cell | `small`, `small-strong` |
| Calendar | Agenda Item | `small`, `small-strong` |
| Calendar | Month View | `small-strong` |
| Calendar | Year View | `h5`, `small`, `small-strong` |
| Calendar | Day View | `small`, `small-strong` |
| Calendar | Mobile Month | `small`, `small-strong` |
| Calendar | Mobile Agenda | `h6`, `small`, `small-strong` |
| Calendar | Mobile Day | `small`, `small-strong` |
| Calendar | Attendance Chip | `small`, `small-strong` |
| Calendar | Attendance Block | `small`, `small-strong` |
| Calendar | Week View | `small`, `small-strong` |
| Calendar | Justify Modal | `small`, `form-label`, `small-strong` |
| Calendar | Mobile 3 Days | `small`, `small-strong` |
| Calendar | Mobile Week | `small`, `small-strong` |
| Calendar | Attendance Agenda Item | `small`, `small-strong` |
| Card | Card Header | `h4` |
| Card | Card Footer | `small` |
| Card | Card | `h4`, `body` |
| Checkbox | Checkbox | `form-label` |
| Checkbox | Checkbox Group | `form-label`, `form-text` |
| Date picker | Day Cell | `small` |
| Date picker | Calendar | `h6`, `small` |
| Dropdown | Dropdown Item | `body` |
| File upload | File Upload | `body`, `small`, `form-label`, `form-text` |
| Input Field | Input Field | `input/sm`, `input/md`, `input/lg` |
| Input Group | Input Group | `input/sm`, `input/md`, `input/lg`, `form-label`, `form-text` |
| Input Text | Input Text | `form-label`, `form-text` |
| List group | List Group Item | `h6`, `small` |
| Modal | Modal Header | `h5` |
| Modal | Modal | `body` |
| Modal | Modal Footer | `small` |
| OTP field | OTP Field | `form-label`, `form-text` |
| Pagination | Pagination Compact | `small`, `small-strong` |
| Radio button | Radio | `form-label` |
| Radio button | Radio Group | `form-label`, `form-text` |
| Select | Select | `form-label`, `form-text` |
| Selection bar | Selection Bar | `small-strong` |
| Side menu | Menu Item | `body` |
| Side menu | Menu Section | `small-strong` |
| Side menu | Menu Logo | `small-strong` |
| Stepper | Step | `small`, `small-strong` |
| Tab bar | Tab Bar Item | `small` |
| Table | Table Cell | `h6`, `body` |
| Tabs | Tab | `body` |
| Textarea | Textarea | `form-label`, `form-text` |
| Toast | Toast | `small`, `small-strong` |
| Toggle | Toggle | `form-label` |
| Tooltip | Tooltip | `small` |
| Widget | Widget | `display-5`, `h3`, `h6`, `small` |

## 4. Scala delle dimensioni

| Dimensione | Stili |
|---|---|
| 80 px | `display-1` |
| 72 px | `display-2` |
| 64 px | `display-3` |
| 56 px | `display-4` |
| 48 px | `display-5` |
| 40 px | `display-6`, `h1` |
| 32 px | `h2` |
| 28 px | `h3` |
| 24 px | `h4` |
| 20 px | `h5`, `lead`, `button/lg`, `button-link/lg`, `button-link-hover/lg`, `input/lg` |
| 16 px | `h6`, `body`, `button/md`, `button-link/md`, `button-link-hover/md`, `input/md`, `form-label`, `alert-link` |
| 14 px | `small`, `code`, `button/sm`, `button-link/sm`, `button-link-hover/sm`, `input/sm`, `form-text`, `small-strong` |
| 12 px | `button/xs`, `button-link/xs`, `button-link-hover/xs`, `badge-count` |

## 5. Note per lo sviluppo

- Le dimensioni sono in pixel nel Figma; in Bootstrap sono in `rem` (1rem = 16 px): la tabella indica il valore in rem.
- Gli stili con equivalente Bootstrap (titoli, `.lead`, `.small`, `.form-label`, `.form-control-*`, `.btn-*`) si ottengono sovrascrivendo le variabili Sass/CSS; gli altri (`small-strong`, `badge-count`, `button/xs`, `button-link-hover/*`) sono **custom** e vanno aggiunti come classi dedicate.
