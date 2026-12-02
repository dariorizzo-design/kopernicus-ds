# Mappa dei token e degli stili — Kopernicus Design System

Documento generato dal file Figma *Kopernicus Design system*. Elenca **tutti i token (variabili)** e **gli stili** con: valore, equivalente in Bootstrap e **dove sono usati** (componenti). L'equivalente Bootstrap segue la 5.3 e, per i componenti nuovi, la 6.0 alpha; "custom" indica che in Bootstrap non esiste.

## 1. Struttura

| Livello | Collezione | Modi | Token | Ruolo |
|---|---|---|---|---|
| 1 | **Primitives** | Value | 153 | Valori grezzi: palette, spaziature, raggi, tipografia, breakpoint. Nei componenti si usano solo in pochi casi (es. `color/white`, `spacer/*`, `font-size/*`). |
| 2 | **Semantic** | Light, Dark | 59 | Ruoli del tema (testo, sfondo, bordo, stati) che puntano ai Primitives e cambiano in dark mode. È il livello più usato dai componenti. |
| 3 | **Components** | Light, Dark | 97 | Token specifici dei componenti (hover/active dei pulsanti, focus dei form, raggi, avatar, colori degli eventi del calendario). Puntano a Semantic o ai Primitives. |

Gli **stili**: 36 stili di testo e 2 stili effetto. Componenti analizzati: 77 (escluse le pagine di esempio e di prova).

**Token mai usati** (né nei componenti né referenziati da altri token in uso): **51** su 309. Vedi sezione 7.

## 2. Primitives

### Colori — neutri e base (12)

| Token | Valore | Equivalente Bootstrap | Usato da token | Usato direttamente in |
|---|---|---|---|---|
| `color/black` | #000000 | --bs-black | `emphasis-color` | Modal Backdrop |
| `color/white` | #ffffff | --bs-white | `body-bg`, `emphasis-color` | 21 componenti: Button, Checkbox, Day Cell, Day View, Dropdown Item, Event Chip, … |
| `color/gray/100` | #f8f9fa | --bs-gray-100 ($gray-100) | `body-tertiary-bg`, `secondary-bg-subtle` | — |
| `color/gray/200` | #e9ecef | --bs-gray-200 ($gray-200) | `body-secondary-bg`, `secondary-border-subtle` | — |
| `color/gray/300` | #dee2e6 | --bs-gray-300 ($gray-300) | `body-color`, `border-color` | — |
| `color/gray/400` | #ced4da | --bs-gray-400 ($gray-400) | `secondary-text-emphasis` | — |
| `color/gray/500` | #adb5bd | --bs-gray-500 ($gray-500) | `form-disabled-color` | — |
| `color/gray/550` | #80878e | custom (nessun equivalente) | `form/border-color` | — |
| `color/gray/600` | #6c757d | --bs-gray-600 ($gray-600) | `form-disabled-color`, `secondary` | — |
| `color/gray/700` | #495057 | --bs-gray-700 ($gray-700) | `border-color`, `button/secondary/hover-bg`, `secondary-border-subtle`, `secondary-text-emphasis` | — |
| `color/gray/800` | #343a40 | --bs-gray-800 ($gray-800) | `body-secondary-bg`, `button/secondary/active-bg`, `secondary-bg-subtle` | — |
| `color/gray/900` | #212529 | --bs-gray-900 ($gray-900) | `body-bg`, `body-color` | Event Chip |

### Colori — blu, indigo, viola, rosa (36)

| Token | Valore | Equivalente Bootstrap | Usato da token | Usato direttamente in |
|---|---|---|---|---|
| `color/blue/100` | #cfe2ff | --bs-blue-100 ($blue-100) | `primary-bg-subtle` | — |
| `color/blue/200` | #9ec5fe | --bs-blue-200 ($blue-200) | `link-hover-color`, `primary-border-subtle` | — |
| `color/blue/300` | #6ea8fe | --bs-blue-300 ($blue-300) | `focus-ring-color`, `link-color`, `primary-text`, `primary-text-emphasis` | — |
| `color/blue/400` | #3d8bfd | --bs-blue-400 ($blue-400) | — | — |
| `color/blue/500` | #0d6efd | --bs-blue-500 ($blue-500) | `focus-ring-color`, `form-focus-border-color`, `link-color`, `primary` | — |
| `color/blue/600` | #0a58ca | --bs-blue-600 ($blue-600) | `button/primary/hover-bg`, `event/blue/hover`, `link-hover-color`, `primary-text` | — |
| `color/blue/700` | #084298 | --bs-blue-700 ($blue-700) | `button/primary/active-bg`, `primary-border-subtle` | — |
| `color/blue/800` | #052c65 | --bs-blue-800 ($blue-800) | `primary-text-emphasis` | — |
| `color/blue/900` | #031633 | --bs-blue-900 ($blue-900) | `primary-bg-subtle` | — |
| `color/indigo/100` | #e0cffc | --bs-indigo-100 ($indigo-100) | `indigo-bg-subtle` | — |
| `color/indigo/200` | #c29ffa | --bs-indigo-200 ($indigo-200) | `indigo-border-subtle` | — |
| `color/indigo/300` | #a370f7 | --bs-indigo-300 ($indigo-300) | `indigo-text-emphasis` | — |
| `color/indigo/400` | #8540f5 | --bs-indigo-400 ($indigo-400) | — | — |
| `color/indigo/500` | #6610f2 | --bs-indigo-500 ($indigo-500) | — | — |
| `color/indigo/600` | #520dc2 | --bs-indigo-600 ($indigo-600) | — | — |
| `color/indigo/700` | #3d0a91 | --bs-indigo-700 ($indigo-700) | `indigo-border-subtle` | — |
| `color/indigo/800` | #290661 | --bs-indigo-800 ($indigo-800) | `indigo-text-emphasis` | — |
| `color/indigo/900` | #140330 | --bs-indigo-900 ($indigo-900) | `indigo-bg-subtle` | — |
| `color/purple/100` | #e2d9f3 | --bs-purple-100 ($purple-100) | `purple-bg-subtle` | — |
| `color/purple/200` | #c5b3e6 | --bs-purple-200 ($purple-200) | `purple-border-subtle` | — |
| `color/purple/300` | #a98eda | --bs-purple-300 ($purple-300) | `purple-text-emphasis` | — |
| `color/purple/400` | #8c68cd | --bs-purple-400 ($purple-400) | — | — |
| `color/purple/500` | #6f42c1 | --bs-purple-500 ($purple-500) | `event/purple/solid` | — |
| `color/purple/600` | #59359a | --bs-purple-600 ($purple-600) | `event/purple/hover` | — |
| `color/purple/700` | #432874 | --bs-purple-700 ($purple-700) | `purple-border-subtle` | — |
| `color/purple/800` | #2c1a4d | --bs-purple-800 ($purple-800) | `purple-text-emphasis` | — |
| `color/purple/900` | #160d27 | --bs-purple-900 ($purple-900) | `purple-bg-subtle` | — |
| `color/pink/100` | #f7d6e6 | --bs-pink-100 ($pink-100) | `pink-bg-subtle` | — |
| `color/pink/200` | #efadce | --bs-pink-200 ($pink-200) | `pink-border-subtle` | — |
| `color/pink/300` | #e685b5 | --bs-pink-300 ($pink-300) | `pink-text-emphasis` | — |
| `color/pink/400` | #de5c9d | --bs-pink-400 ($pink-400) | — | — |
| `color/pink/500` | #d63384 | --bs-pink-500 ($pink-500) | `event/pink/solid` | — |
| `color/pink/600` | #ab296a | --bs-pink-600 ($pink-600) | `event/pink/hover` | — |
| `color/pink/700` | #801f4f | --bs-pink-700 ($pink-700) | `pink-border-subtle` | — |
| `color/pink/800` | #561435 | --bs-pink-800 ($pink-800) | `pink-text-emphasis` | — |
| `color/pink/900` | #2b0a1a | --bs-pink-900 ($pink-900) | `pink-bg-subtle` | — |

### Colori — rosso, arancio, giallo (27)

| Token | Valore | Equivalente Bootstrap | Usato da token | Usato direttamente in |
|---|---|---|---|---|
| `color/red/100` | #f8d7da | --bs-red-100 ($red-100) | `danger-bg-subtle` | — |
| `color/red/200` | #f1aeb5 | --bs-red-200 ($red-200) | `danger-border-subtle` | — |
| `color/red/300` | #ea868f | --bs-red-300 ($red-300) | `danger-text-emphasis` | — |
| `color/red/400` | #e35d6a | --bs-red-400 ($red-400) | — | — |
| `color/red/500` | #dc3545 | --bs-red-500 ($red-500) | `danger` | — |
| `color/red/600` | #b02a37 | --bs-red-600 ($red-600) | `button/danger/hover-bg`, `danger-text-emphasis`, `event/red/hover` | — |
| `color/red/700` | #842029 | --bs-red-700 ($red-700) | `button/danger/active-bg`, `danger-border-subtle` | — |
| `color/red/800` | #58151c | --bs-red-800 ($red-800) | — | — |
| `color/red/900` | #2c0b0e | --bs-red-900 ($red-900) | `danger-bg-subtle` | — |
| `color/orange/100` | #ffe5d0 | --bs-orange-100 ($orange-100) | `orange-bg-subtle` | — |
| `color/orange/200` | #fecba1 | --bs-orange-200 ($orange-200) | `orange-border-subtle` | — |
| `color/orange/300` | #feb272 | --bs-orange-300 ($orange-300) | `orange-text-emphasis` | — |
| `color/orange/400` | #fd9843 | --bs-orange-400 ($orange-400) | — | — |
| `color/orange/500` | #fd7e14 | --bs-orange-500 ($orange-500) | `event/orange/solid` | — |
| `color/orange/600` | #ca6510 | --bs-orange-600 ($orange-600) | `event/orange/hover` | — |
| `color/orange/700` | #984c0c | --bs-orange-700 ($orange-700) | `orange-border-subtle` | — |
| `color/orange/800` | #653208 | --bs-orange-800 ($orange-800) | `orange-text-emphasis` | — |
| `color/orange/900` | #331904 | --bs-orange-900 ($orange-900) | `orange-bg-subtle` | — |
| `color/yellow/100` | #fff3cd | --bs-yellow-100 ($yellow-100) | `warning-bg-subtle` | — |
| `color/yellow/200` | #ffe69c | --bs-yellow-200 ($yellow-200) | — | — |
| `color/yellow/300` | #ffda6a | --bs-yellow-300 ($yellow-300) | `warning-border-subtle`, `warning-text-emphasis` | — |
| `color/yellow/400` | #ffcd39 | --bs-yellow-400 ($yellow-400) | — | — |
| `color/yellow/500` | #ffc107 | --bs-yellow-500 ($yellow-500) | `warning` | — |
| `color/yellow/600` | #cc9a06 | --bs-yellow-600 ($yellow-600) | `event/yellow/hover` | — |
| `color/yellow/700` | #997404 | --bs-yellow-700 ($yellow-700) | `warning-border-subtle` | — |
| `color/yellow/800` | #664d03 | --bs-yellow-800 ($yellow-800) | `warning-text-emphasis` | — |
| `color/yellow/900` | #332701 | --bs-yellow-900 ($yellow-900) | `warning-bg-subtle` | — |

### Colori — verde, teal, cyan (27)

| Token | Valore | Equivalente Bootstrap | Usato da token | Usato direttamente in |
|---|---|---|---|---|
| `color/green/100` | #d1e7dd | --bs-green-100 ($green-100) | `success-bg-subtle` | — |
| `color/green/200` | #a3cfbb | --bs-green-200 ($green-200) | `success-border-subtle` | — |
| `color/green/300` | #75b798 | --bs-green-300 ($green-300) | `success-text-emphasis` | — |
| `color/green/400` | #479f76 | --bs-green-400 ($green-400) | — | — |
| `color/green/500` | #198754 | --bs-green-500 ($green-500) | `success` | — |
| `color/green/600` | #146c43 | --bs-green-600 ($green-600) | `button/success/hover-bg`, `event/green/hover`, `success-text-emphasis` | — |
| `color/green/700` | #0f5132 | --bs-green-700 ($green-700) | `button/success/active-bg`, `success-border-subtle` | — |
| `color/green/800` | #0a3622 | --bs-green-800 ($green-800) | — | — |
| `color/green/900` | #051b11 | --bs-green-900 ($green-900) | `success-bg-subtle` | — |
| `color/teal/100` | #d2f4ea | --bs-teal-100 ($teal-100) | `teal-bg-subtle` | — |
| `color/teal/200` | #a6e9d5 | --bs-teal-200 ($teal-200) | `teal-border-subtle` | — |
| `color/teal/300` | #79dfc1 | --bs-teal-300 ($teal-300) | `teal-text-emphasis` | — |
| `color/teal/400` | #4dd4ac | --bs-teal-400 ($teal-400) | — | — |
| `color/teal/500` | #20c997 | --bs-teal-500 ($teal-500) | `event/teal/solid` | — |
| `color/teal/600` | #1aa179 | --bs-teal-600 ($teal-600) | `event/teal/hover` | — |
| `color/teal/700` | #13795b | --bs-teal-700 ($teal-700) | `teal-border-subtle` | — |
| `color/teal/800` | #0d503c | --bs-teal-800 ($teal-800) | `teal-text-emphasis` | — |
| `color/teal/900` | #06281e | --bs-teal-900 ($teal-900) | `teal-bg-subtle` | — |
| `color/cyan/100` | #cff4fc | --bs-cyan-100 ($cyan-100) | `cyan-bg-subtle` | — |
| `color/cyan/200` | #9eeaf9 | --bs-cyan-200 ($cyan-200) | `cyan-border-subtle` | — |
| `color/cyan/300` | #6edff6 | --bs-cyan-300 ($cyan-300) | `cyan-text-emphasis` | — |
| `color/cyan/400` | #3dd5f3 | --bs-cyan-400 ($cyan-400) | — | — |
| `color/cyan/500` | #0dcaf0 | --bs-cyan-500 ($cyan-500) | — | — |
| `color/cyan/600` | #0aa2c0 | --bs-cyan-600 ($cyan-600) | — | — |
| `color/cyan/700` | #087990 | --bs-cyan-700 ($cyan-700) | `cyan-border-subtle` | — |
| `color/cyan/800` | #055160 | --bs-cyan-800 ($cyan-800) | `cyan-text-emphasis` | — |
| `color/cyan/900` | #032830 | --bs-cyan-900 ($cyan-900) | `cyan-bg-subtle` | — |

### Spaziature (9)

| Token | Valore | Equivalente Bootstrap | Usato da token | Usato direttamente in |
|---|---|---|---|---|
| `spacer/0` | 0 | $spacer × 0 (0) | — | Badge, Calendar Toolbar, Table Cell |
| `spacer/0-5` | 2 | custom (.125rem) | — | 14 componenti: Attendance Chip, Button, Day View, Event Chip, Mobile 3 Days, Mobile Agenda, … |
| `spacer/1` | 4 | $spacer-1 (.25rem) | — | 40 componenti: Alert, Attendance Block, Attendance Chip, Badge, Button, Calendar, … |
| `spacer/1-5` | 6 | custom (.375rem) | — | 18 componenti: Attendance Chip, Button, Card Footer, Dropdown Item, Dropdown Menu, Event Chip, … |
| `spacer/2` | 8 | $spacer-2 (.5rem) | — | 58 componenti: Agenda Item, Alert, Attendance Agenda Item, Attendance Block, Badge, Bottom Sheet, … |
| `spacer/2-5` | 12 | custom (.75rem) | — | 19 componenti: Badge, Button, Card Footer, Dropdown Item, Dropdown Menu, File Upload, … |
| `spacer/3` | 16 | $spacer-3 (1rem) | `form/gap` | 39 componenti: Agenda Item, Alert, Attendance Agenda Item, Bottom Sheet, Button, Calendar, … |
| `spacer/4` | 24 | $spacer-4 (1.5rem) | — | Card, File Upload, Year View |
| `spacer/5` | 48 | $spacer-5 (3rem) | — | Menu Item, Side Menu |

### Raggi (7)

| Token | Valore | Equivalente Bootstrap | Usato da token | Usato direttamente in |
|---|---|---|---|---|
| `border-radius/none` | 0 | 0 | — | Input Group |
| `border-radius/sm` | 4 | --bs-border-radius-sm | `calendar/event-radius` | Breadcrumb Item, Breadcrumbs, Checkbox |
| `border-radius/default` | 6 | --bs-border-radius | `button/xs/border-radius`, `tooltip/border-radius` | Badge, List Group, Menu Item, Menu Logo, Side Menu, Table Cell |
| `border-radius/lg` | 8 | --bs-border-radius-lg | `alert/border-radius`, `button/border-radius`, `card/border-radius`, `day-cell/border-radius`, `employee-calendar/tile-radius`, `form/border-radius`, `modal/border-radius`, `pagination/border-radius`, `toast/border-radius` | 8 componenti: Dropdown Item, Dropdown Menu, Justify Modal, Selection Bar, Widget, Widget · Da giustificare, … |
| `border-radius/xl` | 16 | --bs-border-radius-xl | `datepicker/border-radius`, `dropdown/border-radius` | — |
| `border-radius/xxl` | 32 | --bs-border-radius-xxl | — | — |
| `border-radius/pill` | 800 | --bs-border-radius-pill | `tabs/pills-border-radius` | 22 componenti: Agenda Item, Attendance Agenda Item, Avatar, Button, Day View, FAB, … |

### Spessori bordo (2)

| Token | Valore | Equivalente Bootstrap | Usato da token | Usato direttamente in |
|---|---|---|---|---|
| `border-width/default` | 1 | --bs-border-width | — | 51 componenti: Alert, Attendance Block, Attendance Chip, Avatar, Badge, Bottom Sheet, … |
| `border-width/thick` | 2 | custom (2px) | — | 12 componenti: Avatar, Day View, Event Chip, Mobile 3 Days, Mobile Day, Mobile Week, … |

### Breakpoint (6)

| Token | Valore | Equivalente Bootstrap | Usato da token | Usato direttamente in |
|---|---|---|---|---|
| `breakpoint/xs` | 0 | $grid-breakpoints: xs | — | — |
| `breakpoint/sm` | 576 | $grid-breakpoints: sm | — | Card |
| `breakpoint/md` | 768 | $grid-breakpoints: md | — | — |
| `breakpoint/lg` | 992 | $grid-breakpoints: lg | — | — |
| `breakpoint/xl` | 1200 | $grid-breakpoints: xl | — | — |
| `breakpoint/xxl` | 1400 | $grid-breakpoints: xxl | — | — |

### Tipografia — dimensioni (16)

| Token | Valore | Equivalente Bootstrap | Usato da token | Usato direttamente in |
|---|---|---|---|---|
| `font-size/xs` | 12 | custom (12px) | — | Button, Notification Badge |
| `font-size/sm` | 14 | $font-size-sm | — | 44 componenti: Agenda Item, Attendance Agenda Item, Attendance Block, Attendance Chip, Avatar, Badge, … |
| `font-size/base` | 16 | --bs-body-font-size ($font-size-base) | — | 25 componenti: Alert, Avatar, Badge, Bottom Sheet, Button, Card, … |
| `font-size/lead` | 20 | $lead-font-size | — | Button, Input Field, Input Group |
| `font-size/h1` | 40 | $h1-font-size | — | — |
| `font-size/h2` | 32 | $h2-font-size | — | — |
| `font-size/h3` | 28 | $h3-font-size | — | Widget |
| `font-size/h4` | 24 | $h4-font-size | — | Card, Card Header |
| `font-size/h5` | 20 | $h5-font-size | — | Avatar, Calendar Toolbar, Modal Header, Year View |
| `font-size/h6` | 16 | $h6-font-size | — | Calendar, Calendar Toolbar, List Group Item, Mobile Agenda, Table Cell, Widget |
| `font-size/display-1` | 80 | $display-font-sizes: 1 | — | — |
| `font-size/display-2` | 72 | $display-font-sizes: 2 | — | — |
| `font-size/display-3` | 64 | $display-font-sizes: 3 | — | — |
| `font-size/display-4` | 56 | $display-font-sizes: 4 | — | — |
| `font-size/display-5` | 48 | $display-font-sizes: 5 | — | Widget |
| `font-size/display-6` | 40 | $display-font-sizes: 6 | — | — |

### Tipografia — pesi, interlinee, famiglie (11)

| Token | Valore | Equivalente Bootstrap | Usato da token | Usato direttamente in |
|---|---|---|---|---|
| `font-weight/light` | 300 | $font-weight-light | — | Widget |
| `font-weight/normal` | 400 | $font-weight-normal | — | 51 componenti: Agenda Item, Alert, Attendance Agenda Item, Attendance Block, Attendance Chip, Avatar, … |
| `font-weight/medium` | 500 | $font-weight-medium | — | 31 componenti: Agenda Item, Attendance Agenda Item, Attendance Block, Attendance Chip, Avatar, Calendar, … |
| `font-weight/semibold` | 600 | $font-weight-semibold | — | — |
| `font-weight/bold` | 700 | $font-weight-bold | — | Alert, Notification Badge |
| `line-height/sm` | 125 | $line-height-sm | — | — |
| `line-height/base` | 150 | --bs-body-line-height | — | — |
| `line-height/lg` | 200 | $line-height-lg | — | — |
| `line-height/heading` | 120 | $headings-line-height | — | — |
| `font-family/sans` | Roboto | --bs-font-sans-serif | — | 60 componenti: Agenda Item, Alert, Attendance Agenda Item, Attendance Block, Attendance Chip, Avatar, … |
| `font-family/monospace` | Roboto Mono | --bs-font-monospace | — | — |

## 3. Semantic

### Colori del tema (primary, secondary, success, info, warning, danger)

| Token | Light | Dark | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|
| `primary` | →color/blue/500 | →color/blue/500 | --bs-primary | 31 componenti: Bottom Sheet, Button, Calendar, Calendar Toolbar, Card Footer, Checkbox, Day Cell, Day View, … |
| `primary-text-emphasis` | →color/blue/800 | →color/blue/300 | --bs-primary-text-emphasis | Avatar, Badge, Button |
| `primary-bg-subtle` | →color/blue/100 | →color/blue/900 | --bs-primary-bg-subtle | 10 componenti: Avatar, Badge, Button, Calendar, Day Cell, File Upload, Icon Button, List Group Item, … |
| `primary-border-subtle` | →color/blue/200 | →color/blue/700 | --bs-primary-border-subtle | Avatar, Badge, Button, Icon Button, List Group Item, Table Cell |
| `secondary` | →color/gray/600 | →color/gray/600 | --bs-secondary | 20 componenti: Agenda Item, Attendance Agenda Item, Attendance Block, Attendance Chip, Button, Calendar Toolbar, Card Footer, Checkbox, … |
| `secondary-text-emphasis` | →color/gray/700 | →color/gray/400 | --bs-secondary-text-emphasis | Avatar, Badge, Button |
| `secondary-bg-subtle` | →color/gray/100 | →color/gray/800 | --bs-secondary-bg-subtle | Avatar, Badge, Button, Icon Button, Side Menu |
| `secondary-border-subtle` | →color/gray/200 | →color/gray/700 | --bs-secondary-border-subtle | Avatar, Badge, Button, Icon Button, Side Menu |
| `success` | →color/green/500 | →color/green/500 | --bs-success | Avatar, Button, Icon Button, Status Badge |
| `success-text-emphasis` | →color/green/600 | →color/green/300 | --bs-success-text-emphasis | Alert, Avatar, Badge, Button, Justify Modal, Toast |
| `success-bg-subtle` | →color/green/100 | →color/green/900 | --bs-success-bg-subtle | Alert, Avatar, Badge, Button, Icon Button, Toast, Widget |
| `success-border-subtle` | →color/green/200 | →color/green/700 | --bs-success-border-subtle | Alert, Avatar, Badge, Button, Icon Button, Toast |
| `info` | →secondary | →secondary | --bs-info | — |
| `info-text-emphasis` | →secondary-text-emphasis | →secondary-text-emphasis | --bs-info-text-emphasis | Alert, Toast |
| `info-bg-subtle` | →secondary-bg-subtle | →secondary-bg-subtle | --bs-info-bg-subtle | Alert, Justify Modal, Toast, Widget |
| `info-border-subtle` | →secondary-border-subtle | →secondary-border-subtle | --bs-info-border-subtle | Alert, Justify Modal, Toast |
| `warning` | →color/yellow/500 | →color/yellow/500 | --bs-warning | Status Badge |
| `warning-text-emphasis` | →color/yellow/800 | →color/yellow/300 | --bs-warning-text-emphasis | Alert, Avatar, Badge, Toast |
| `warning-bg-subtle` | →color/yellow/100 | →color/yellow/900 | --bs-warning-bg-subtle | Alert, Avatar, Badge, Toast, Widget |
| `warning-border-subtle` | →color/yellow/300 | →color/yellow/700 | --bs-warning-border-subtle | Alert, Avatar, Badge, Toast |
| `danger` | →color/red/500 | →color/red/500 | --bs-danger | 16 componenti: Button, Card Footer, Day View, FAB, File Upload, Icon Button, List Group Item, Menu Item, … |
| `danger-text-emphasis` | →color/red/600 | →color/red/300 | --bs-danger-text-emphasis | Alert, Avatar, Badge, Button, Step, Toast |
| `danger-bg-subtle` | →color/red/100 | →color/red/900 | --bs-danger-bg-subtle | Alert, Avatar, Badge, Button, Icon Button, Step, Toast, Widget |
| `danger-border-subtle` | →color/red/200 | →color/red/700 | --bs-danger-border-subtle | Alert, Avatar, Badge, Button, Icon Button, Toast |

### Corpo, bordi e link (12)

| Token | Light | Dark | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|
| `body-color` | →color/gray/900 | →color/gray/300 | --bs-body-color | 41 componenti: Agenda Item, Attendance Agenda Item, Bottom Sheet, Breadcrumb Item, Calendar, Calendar Toolbar, Card, Card Header, … |
| `body-color-secondary` | #212529/75% | #dee2e6/75% | --bs-secondary-color | 40 componenti: Agenda Item, Attendance Agenda Item, Attendance Block, Attendance Chip, Breadcrumb Item, Calendar, Card, Card Footer, … |
| `body-color-tertiary` | #212529/70% | #dee2e6/70% | --bs-tertiary-color | Agenda Item, Attendance Agenda Item, Breadcrumb Separator, Day Cell, Mobile Month, Month Cell |
| `body-bg` | →color/white | →color/gray/900 | --bs-body-bg | 49 componenti: Attendance Block, Attendance Chip, Avatar, Bottom Sheet, Calendar, Card, Card Footer, Card Header, … |
| `body-secondary-bg` | →color/gray/200 | →color/gray/800 | --bs-secondary-bg | 14 componenti: Attendance Block, Attendance Chip, Day Cell, Dropdown Item, Input Field, Input Group, Input Text, List Group Item, … |
| `body-tertiary-bg` | →color/gray/100 | #2b3035 | --bs-tertiary-bg | 27 componenti: Agenda Item, Avatar, Checkbox, Event Chip, File Upload, Input Field, Input Group, Input Text, … |
| `emphasis-color` | →color/black | →color/white | --bs-emphasis-color | Tooltip |
| `border-color` | →color/gray/300 | →color/gray/700 | --bs-border-color | 33 componenti: Avatar, Bottom Sheet, Checkbox, Day View, File Upload, Input Field, Input Group, Input Text, … |
| `border-color-translucent` | #000000/18% | #ffffff/15% | --bs-border-color-translucent | 14 componenti: Calendar, Card, Card Footer, Card Header, Date Picker, Dropdown Menu, Justify Modal, Modal, … |
| `link-color` | →color/blue/500 | →color/blue/300 | --bs-link-color | Button, Day Cell |
| `link-hover-color` | →color/blue/600 | →color/blue/200 | --bs-link-hover-color | Button, Tab |
| `primary-text` | →color/blue/600 | →color/blue/300 | custom (nessun equivalente) | 12 componenti: Button, Day View, Mobile 3 Days, Mobile Agenda, Mobile Day, Mobile Week, Month Cell, Step, … |

### Colori aggiuntivi (indigo, viola, rosa, arancio, teal, cyan)

| Token | Light | Dark | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|
| `indigo-bg-subtle` | →color/indigo/100 | →color/indigo/900 | custom (nessun equivalente) | — |
| `indigo-border-subtle` | →color/indigo/200 | →color/indigo/700 | custom (nessun equivalente) | — |
| `indigo-text-emphasis` | →color/indigo/800 | →color/indigo/300 | custom (nessun equivalente) | — |
| `purple-bg-subtle` | →color/purple/100 | →color/purple/900 | custom (nessun equivalente) | — |
| `purple-border-subtle` | →color/purple/200 | →color/purple/700 | custom (nessun equivalente) | — |
| `purple-text-emphasis` | →color/purple/800 | →color/purple/300 | custom (nessun equivalente) | — |
| `pink-bg-subtle` | →color/pink/100 | →color/pink/900 | custom (nessun equivalente) | — |
| `pink-border-subtle` | →color/pink/200 | →color/pink/700 | custom (nessun equivalente) | — |
| `pink-text-emphasis` | →color/pink/800 | →color/pink/300 | custom (nessun equivalente) | — |
| `orange-bg-subtle` | →color/orange/100 | →color/orange/900 | custom (nessun equivalente) | — |
| `orange-border-subtle` | →color/orange/200 | →color/orange/700 | custom (nessun equivalente) | — |
| `orange-text-emphasis` | →color/orange/800 | →color/orange/300 | custom (nessun equivalente) | — |
| `teal-bg-subtle` | →color/teal/100 | →color/teal/900 | custom (nessun equivalente) | — |
| `teal-border-subtle` | →color/teal/200 | →color/teal/700 | custom (nessun equivalente) | — |
| `teal-text-emphasis` | →color/teal/800 | →color/teal/300 | custom (nessun equivalente) | — |
| `cyan-bg-subtle` | →color/cyan/100 | →color/cyan/900 | custom (nessun equivalente) | — |
| `cyan-border-subtle` | →color/cyan/200 | →color/cyan/700 | custom (nessun equivalente) | — |
| `cyan-text-emphasis` | →color/cyan/800 | →color/cyan/300 | custom (nessun equivalente) | — |

### Form e focus (5)

| Token | Light | Dark | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|
| `form-focus-border-color` | →color/blue/500 | #86b7fe | $input-focus-border-color | — |
| `form-focus-shadow-color` | #0d6efd/25% | #6ea8fe/40% | --bs-focus-ring-color | — |
| `form-switch-knob-color` | #000000/25% | #ffffff/25% | $form-switch-color | — |
| `form-disabled-color` | →color/gray/600 | →color/gray/500 | custom (nessun equivalente) | — |
| `focus-ring-color` | →color/blue/500 | →color/blue/300 | --bs-focus-ring-color | — |

## 4. Components

### Pulsanti (8)

| Token | Light | Dark | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|
| `button/primary/hover-bg` | →color/blue/600 | →color/blue/600 | --bs-btn-hover-bg (.btn-primary) | Button, Icon Button |
| `button/secondary/hover-bg` | →color/gray/700 | →color/gray/700 | --bs-btn-hover-bg (.btn-secondary) | Button, Icon Button |
| `button/success/hover-bg` | →color/green/600 | →color/green/600 | --bs-btn-hover-bg (.btn-success) | Button, Icon Button |
| `button/danger/hover-bg` | →color/red/600 | →color/red/600 | --bs-btn-hover-bg (.btn-danger) | Button, Icon Button |
| `button/primary/active-bg` | →color/blue/700 | →color/blue/700 | --bs-btn-active-bg (.btn-primary) | Button, Icon Button |
| `button/secondary/active-bg` | →color/gray/800 | →color/gray/800 | --bs-btn-active-bg (.btn-secondary) | Button, Icon Button |
| `button/success/active-bg` | →color/green/700 | →color/green/700 | --bs-btn-active-bg (.btn-success) | Button, Icon Button |
| `button/danger/active-bg` | →color/red/700 | →color/red/700 | --bs-btn-active-bg (.btn-danger) | Button, Icon Button |

### Form e focus (10)

| Token | Light | Dark | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|
| `form/focus/border-color` | →form-focus-border-color | →form-focus-border-color | $input-focus-border-color | 9 componenti: Checkbox, Input Field, Input Group, Input Text, OTP Field, Radio, Select, Textarea, … |
| `form/focus/shadow-color` | →form-focus-shadow-color | →form-focus-shadow-color | --bs-focus-ring-color | Input Field, Input Group, Input Text, OTP Field, Select, Textarea |
| `form/valid/border-color` | →success | →success | --bs-form-valid-border-color | 9 componenti: Checkbox, File Upload, Input Field, Input Group, Input Text, OTP Field, Radio, Select, … |
| `form/invalid/border-color` | →danger | →danger | --bs-form-invalid-border-color | Checkbox, Input Field, Input Group, Input Text, OTP Field, Radio, Select, Textarea |
| `form/valid/color` | →success-text-emphasis | →success-text-emphasis | --bs-form-valid-color | Checkbox, Input Text, OTP Field, Radio, Select, Textarea |
| `form/invalid/color` | →danger-text-emphasis | →danger-text-emphasis | --bs-form-invalid-color | Checkbox, File Upload, Input Text, OTP Field, Radio, Select, Textarea |
| `form/switch/knob-color` | →form-switch-knob-color | →form-switch-knob-color | $form-switch-color | Toggle |
| `form/border-color` | →color/gray/550 | →color/gray/550 | $input-border-color | 10 componenti: Checkbox, File Upload, Input Field, Input Group, Input Text, OTP Field, Radio, Select, … |
| `form/disabled-color` | →form-disabled-color | →form-disabled-color | custom (nessun equivalente) | Input Field, Input Group |
| `focus/ring-color` | →focus-ring-color | →focus-ring-color | --bs-focus-ring-color | 11 componenti: Breadcrumb Item, Button, Checkbox, Day Cell, Dropdown Item, Icon Button, Menu Item, Radio, … |

### Raggi dei componenti (17)

| Token | Light | Dark | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|
| `button/border-radius` | →border-radius/lg | →border-radius/lg | --bs-btn-border-radius | 14 componenti: Bottom Sheet, Button, Calendar, Calendar Toolbar, Card Footer, File Upload, Icon Button, Justify Modal, … |
| `button/xs/border-radius` | →border-radius/default | →border-radius/default | custom (nessun equivalente) | Button, Icon Button |
| `button/focus-ring-radius` | 10 | 10 | custom (nessun equivalente) | — |
| `button/xs/focus-ring-radius` | 8 | 8 | custom (nessun equivalente) | Button |
| `form/border-radius` | →border-radius/lg | →border-radius/lg | $input-border-radius | File Upload, Input Field, Input Group, Input Text, OTP Field, Select, Textarea |
| `card/border-radius` | →border-radius/lg | →border-radius/lg | --bs-card-border-radius | Card |
| `modal/border-radius` | →border-radius/lg | →border-radius/lg | --bs-modal-border-radius | Justify Modal, Modal, Modal Backdrop |
| `alert/border-radius` | →border-radius/lg | →border-radius/lg | --bs-alert-border-radius | Alert, Justify Modal |
| `pagination/border-radius` | →border-radius/lg | →border-radius/lg | --bs-pagination-border-radius | Pagination Compact |
| `dropdown/border-radius` | →border-radius/xl | →border-radius/xl | --bs-dropdown-border-radius | Dropdown Menu, Select |
| `datepicker/border-radius` | →border-radius/xl | →border-radius/xl | custom (nessun equivalente) | Calendar, Date Picker |
| `day-cell/border-radius` | →border-radius/lg | →border-radius/lg | custom (nessun equivalente) | Calendar, Day Cell |
| `tooltip/border-radius` | →border-radius/default | →border-radius/default | --bs-tooltip-border-radius | Tooltip |
| `toast/border-radius` | →border-radius/lg | →border-radius/lg | --bs-toast-border-radius | Toast |
| `tabs/pills-border-radius` | →border-radius/pill | →border-radius/pill | --bs-nav-pills-border-radius | Tab, Tabs |
| `calendar/event-radius` | →border-radius/sm | →border-radius/sm | custom (nessun equivalente) | 13 componenti: Agenda Item, Attendance Agenda Item, Attendance Block, Attendance Chip, Day View, Event Chip, Mobile 3 Days, Mobile Agenda, … |
| `employee-calendar/tile-radius` | →border-radius/lg | →border-radius/lg | custom (nessun equivalente) | — |

### Misure dei componenti (4)

| Token | Light | Dark | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|
| `form/gap` | →spacer/3 | →spacer/3 | custom (nessun equivalente) | Card |
| `dropdown/min-width` | 200 | 200 | --bs-dropdown-min-width | Dropdown Menu, Select |
| `tooltip/max-width` | 200 | 200 | --bs-tooltip-max-width | Tooltip |
| `calendar/hour-height` | 48 | 48 | custom (nessun equivalente) | — |

### Avatar (18)

| Token | Light | Dark | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|
| `avatar/indigo/bg` | →indigo-bg-subtle | →indigo-bg-subtle | custom (nessun equivalente) | Avatar |
| `avatar/indigo/border` | →indigo-border-subtle | →indigo-border-subtle | custom (nessun equivalente) | Avatar |
| `avatar/indigo/text` | →indigo-text-emphasis | →indigo-text-emphasis | custom (nessun equivalente) | Avatar |
| `avatar/purple/bg` | →purple-bg-subtle | →purple-bg-subtle | custom (nessun equivalente) | Avatar |
| `avatar/purple/border` | →purple-border-subtle | →purple-border-subtle | custom (nessun equivalente) | Avatar |
| `avatar/purple/text` | →purple-text-emphasis | →purple-text-emphasis | custom (nessun equivalente) | Avatar |
| `avatar/pink/bg` | →pink-bg-subtle | →pink-bg-subtle | custom (nessun equivalente) | Avatar |
| `avatar/pink/border` | →pink-border-subtle | →pink-border-subtle | custom (nessun equivalente) | Avatar |
| `avatar/pink/text` | →pink-text-emphasis | →pink-text-emphasis | custom (nessun equivalente) | Avatar |
| `avatar/orange/bg` | →orange-bg-subtle | →orange-bg-subtle | custom (nessun equivalente) | Avatar |
| `avatar/orange/border` | →orange-border-subtle | →orange-border-subtle | custom (nessun equivalente) | Avatar |
| `avatar/orange/text` | →orange-text-emphasis | →orange-text-emphasis | custom (nessun equivalente) | Avatar |
| `avatar/teal/bg` | →teal-bg-subtle | →teal-bg-subtle | custom (nessun equivalente) | Avatar |
| `avatar/teal/border` | →teal-border-subtle | →teal-border-subtle | custom (nessun equivalente) | Avatar |
| `avatar/teal/text` | →teal-text-emphasis | →teal-text-emphasis | custom (nessun equivalente) | Avatar |
| `avatar/cyan/bg` | →cyan-bg-subtle | →cyan-bg-subtle | custom (nessun equivalente) | Avatar |
| `avatar/cyan/border` | →cyan-border-subtle | →cyan-border-subtle | custom (nessun equivalente) | Avatar |
| `avatar/cyan/text` | →cyan-text-emphasis | →cyan-text-emphasis | custom (nessun equivalente) | Avatar |

### Eventi del calendario (bg, border, text, solid, hover per colore)

| Token | Light | Dark | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|
| `event/blue/bg` | →primary-bg-subtle | →primary-bg-subtle | custom (nessun equivalente) | Attendance Block, Attendance Chip, Day View, Event Chip, Mobile 3 Days, Mobile Day, Mobile Week, Week View |
| `event/blue/border` | →primary-border-subtle | →primary-border-subtle | custom (nessun equivalente) | — |
| `event/blue/text` | →primary-text-emphasis | →primary-text-emphasis | custom (nessun equivalente) | Attendance Block, Attendance Chip, Event Chip |
| `event/blue/solid` | →primary | →primary | custom (nessun equivalente) | Agenda Item, Attendance Agenda Item, Day View, Event Chip, Mobile 3 Days, Mobile Day, Mobile Week, Week View |
| `event/green/bg` | →success-bg-subtle | →success-bg-subtle | custom (nessun equivalente) | Event Chip, Mobile 3 Days, Mobile Week, Week View |
| `event/green/border` | →success-border-subtle | →success-border-subtle | custom (nessun equivalente) | — |
| `event/green/text` | →success-text-emphasis | →success-text-emphasis | custom (nessun equivalente) | Event Chip |
| `event/green/solid` | →success | →success | custom (nessun equivalente) | Agenda Item, Event Chip, Mobile 3 Days, Mobile Week, Week View |
| `event/yellow/bg` | →warning-bg-subtle | →warning-bg-subtle | custom (nessun equivalente) | 9 componenti: Attendance Agenda Item, Event Chip, Mobile 3 Days, Mobile Agenda, Mobile Month, Mobile Week, Month Cell, Month View, … |
| `event/yellow/border` | →warning-border-subtle | →warning-border-subtle | custom (nessun equivalente) | Mobile Agenda |
| `event/yellow/text` | →warning-text-emphasis | →warning-text-emphasis | custom (nessun equivalente) | Attendance Block, Attendance Chip, Event Chip, Mobile Agenda, Mobile Month |
| `event/yellow/solid` | →warning | →warning | custom (nessun equivalente) | Agenda Item, Attendance Agenda Item, Event Chip, Mobile 3 Days, Mobile Week, Week View |
| `event/red/bg` | →danger-bg-subtle | →danger-bg-subtle | custom (nessun equivalente) | Day View, Event Chip, Mobile 3 Days, Mobile Day, Mobile Week, Week View |
| `event/red/border` | →danger-border-subtle | →danger-border-subtle | custom (nessun equivalente) | — |
| `event/red/text` | →danger-text-emphasis | →danger-text-emphasis | custom (nessun equivalente) | Event Chip, Mobile Month, Mobile Week, Month Cell, Week View, Year View |
| `event/red/solid` | →danger | →danger | custom (nessun equivalente) | Agenda Item, Day View, Event Chip, Mobile 3 Days, Mobile Day, Mobile Week, Week View |
| `event/purple/bg` | →avatar/purple/bg | →avatar/purple/bg | custom (nessun equivalente) | Attendance Block, Attendance Chip, Event Chip, Mobile 3 Days, Mobile Week, Week View |
| `event/purple/border` | →avatar/purple/border | →avatar/purple/border | custom (nessun equivalente) | — |
| `event/purple/text` | →avatar/purple/text | →avatar/purple/text | custom (nessun equivalente) | Attendance Block, Attendance Chip, Event Chip |
| `event/purple/solid` | →color/purple/500 | →color/purple/500 | custom (nessun equivalente) | Agenda Item, Attendance Agenda Item, Event Chip, Mobile 3 Days, Mobile Week, Week View |
| `event/teal/bg` | →avatar/teal/bg | →avatar/teal/bg | custom (nessun equivalente) | Attendance Block, Attendance Chip, Day View, Event Chip, Mobile 3 Days, Mobile Day, Mobile Week, Week View |
| `event/teal/border` | →avatar/teal/border | →avatar/teal/border | custom (nessun equivalente) | — |
| `event/teal/text` | →avatar/teal/text | →avatar/teal/text | custom (nessun equivalente) | Attendance Block, Attendance Chip, Event Chip |
| `event/teal/solid` | →color/teal/500 | →color/teal/500 | custom (nessun equivalente) | Agenda Item, Attendance Agenda Item, Day View, Event Chip, Mobile 3 Days, Mobile Day, Mobile Week, Week View |
| `event/orange/bg` | →orange-bg-subtle | →orange-bg-subtle | custom (nessun equivalente) | Attendance Block, Attendance Chip |
| `event/orange/border` | →orange-border-subtle | →orange-border-subtle | custom (nessun equivalente) | — |
| `event/orange/text` | →orange-text-emphasis | →orange-text-emphasis | custom (nessun equivalente) | Attendance Block, Attendance Chip |
| `event/orange/solid` | →color/orange/500 | →color/orange/500 | custom (nessun equivalente) | Agenda Item, Attendance Agenda Item |
| `event/pink/bg` | →pink-bg-subtle | →pink-bg-subtle | custom (nessun equivalente) | Attendance Block, Attendance Chip, Month Cell, Week View |
| `event/pink/border` | →pink-border-subtle | →pink-border-subtle | custom (nessun equivalente) | — |
| `event/pink/text` | →pink-text-emphasis | →pink-text-emphasis | custom (nessun equivalente) | Attendance Block, Attendance Chip |
| `event/pink/solid` | →color/pink/500 | →color/pink/500 | custom (nessun equivalente) | Agenda Item, Attendance Agenda Item |
| `event/blue/hover` | →color/blue/600 | →color/blue/600 | custom (nessun equivalente) | Event Chip |
| `event/green/hover` | →color/green/600 | →color/green/600 | custom (nessun equivalente) | Event Chip |
| `event/yellow/hover` | →color/yellow/600 | →color/yellow/600 | custom (nessun equivalente) | Event Chip |
| `event/red/hover` | →color/red/600 | →color/red/600 | custom (nessun equivalente) | Event Chip |
| `event/purple/hover` | →color/purple/600 | →color/purple/600 | custom (nessun equivalente) | Event Chip |
| `event/teal/hover` | →color/teal/600 | →color/teal/600 | custom (nessun equivalente) | Event Chip |
| `event/orange/hover` | →color/orange/600 | →color/orange/600 | custom (nessun equivalente) | — |
| `event/pink/hover` | →color/pink/600 | →color/pink/600 | custom (nessun equivalente) | — |

## 5. Stili di testo

| Stile | Font | Dimensione | Interlinea | Token collegati | Equivalente Bootstrap | Usato in |
|---|---|---|---|---|---|---|
| `display-1` | Roboto Light | 80 px (5rem) | 120% | `font-size/display-1`, `font-family/sans`, `font-weight/light` | .display-1 | — (non usato) |
| `display-2` | Roboto Light | 72 px (4.5rem) | 120% | `font-size/display-2`, `font-family/sans`, `font-weight/light` | .display-2 | — (non usato) |
| `display-3` | Roboto Light | 64 px (4rem) | 120% | `font-size/display-3`, `font-family/sans`, `font-weight/light` | .display-3 | — (non usato) |
| `display-4` | Roboto Light | 56 px (3.5rem) | 120% | `font-size/display-4`, `font-family/sans`, `font-weight/light` | .display-4 | — (non usato) |
| `display-5` | Roboto Light | 48 px (3rem) | 120% | `font-size/display-5`, `font-family/sans`, `font-weight/light` | .display-5 | Widget |
| `display-6` | Roboto Light | 40 px (2.5rem) | 120% | `font-size/display-6`, `font-family/sans`, `font-weight/light` | .display-6 | — (non usato) |
| `h1` | Roboto Medium | 40 px (2.5rem) | 120% | `font-size/h1`, `font-family/sans`, `font-weight/medium` | h1 / .h1 | — (non usato) |
| `h2` | Roboto Medium | 32 px (2rem) | 120% | `font-size/h2`, `font-family/sans`, `font-weight/medium` | h2 / .h2 | — (non usato) |
| `h3` | Roboto Medium | 28 px (1.75rem) | 120% | `font-size/h3`, `font-family/sans`, `font-weight/medium` | h3 / .h3 | Widget |
| `h4` | Roboto Medium | 24 px (1.5rem) | 120% | `font-size/h4`, `font-family/sans`, `font-weight/medium` | h4 / .h4 | Card, Card Header |
| `h5` | Roboto Medium | 20 px (1.25rem) | 120% | `font-size/h5`, `font-family/sans`, `font-weight/medium` | h5 / .h5 | Avatar, Calendar Toolbar, Modal Header, Year View |
| `h6` | Roboto Medium | 16 px (1rem) | 120% | `font-size/h6`, `font-family/sans`, `font-weight/medium` | h6 / .h6 | Calendar, Calendar Toolbar, List Group Item, Mobile Agenda, Table Cell, Widget |
| `lead` | Roboto Light | 20 px (1.25rem) | 150% | `font-size/lead`, `font-family/sans`, `font-weight/light` | .lead | — (non usato) |
| `body` | Roboto Regular | 16 px (1rem) | 150% | `font-size/base`, `font-family/sans`, `font-weight/normal` | body | Alert, Avatar, Badge, Card, Dropdown Item, File Upload, Menu Item, Modal, Tab, Table Cell |
| `small` | Roboto Regular | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/normal` | small / .small | 31 componenti: Agenda Item, Attendance Agenda Item, Attendance Block, Attendance Chip, Avatar, Badge, Breadcrumb Item, Breadcrumb Separator, Calendar, Card Footer, Day Cell, Day View, … |
| `small-strong` | Roboto Medium | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/medium` | custom | 22 componenti: Agenda Item, Attendance Agenda Item, Attendance Block, Attendance Chip, Day View, Event Chip, Justify Modal, Menu Logo, Menu Section, Mobile 3 Days, Mobile Agenda, Mobile Day, … |
| `code` | Roboto Mono Regular | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/monospace` | code | — (non usato) |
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
| `input/sm` | Roboto Regular | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/normal` | .form-control-sm | Input Field, Input Group |
| `input/md` | Roboto Regular | 16 px (1rem) | 150% | `font-size/base`, `font-family/sans`, `font-weight/normal` | .form-control | Input Field, Input Group |
| `input/lg` | Roboto Regular | 20 px (1.25rem) | 150% | `font-size/lead`, `font-family/sans`, `font-weight/normal` | .form-control-lg | Input Field, Input Group |
| `form-label` | Roboto Regular | 16 px (1rem) | 120% | `font-size/base`, `font-family/sans`, `font-weight/normal` | .form-label | 13 componenti: Bottom Sheet, Checkbox, Checkbox Group, File Upload, Input Group, Input Text, Justify Modal, OTP Field, Radio, Radio Group, Select, Textarea, … |
| `form-text` | Roboto Regular | 14 px (0.875rem) | 150% | `font-size/sm`, `font-family/sans`, `font-weight/normal` | .form-text | Checkbox Group, File Upload, Input Group, Input Text, OTP Field, Radio Group, Select, Textarea |
| `alert-link` | Roboto Bold (sottolineato) | 16 px (1rem) | 150% | `font-size/base`, `font-family/sans`, `font-weight/bold` | .alert-link | Alert |
| `badge-count` | Roboto Bold | 12 px (0.75rem) | 100% | `font-size/xs`, `font-family/sans`, `font-weight/bold` | custom | Notification Badge |

## 6. Stili effetto

| Stile | Effetto | Equivalente Bootstrap | Usato in |
|---|---|---|---|
| `shadow-sm` | DROP_SHADOW x0 y2 blur4 spread0 rgba(0,0,0,0.08) | --bs-box-shadow-sm | Card |
| `shadow` | DROP_SHADOW x0 y8 blur16 spread0 rgba(0,0,0,0.15) | --bs-box-shadow | Bottom Sheet, Calendar, Date Picker, Dropdown Menu, FAB, Justify Modal, Justify Sheet, Mobile 3 Days, Mobile Agenda, Mobile Day, Mobile Month, Mobile Week, Modal, Modal Backdrop, Select, Selection Bar, Toast |

## 7. Token non usati

Token che non compaiono in nessun componente e che nessun altro token in uso referenzia. Sono candidati alla rimozione, oppure da tenere solo come parte della palette Bootstrap.

**Primitives** (38): `color/blue/400`, `color/indigo/400`, `color/indigo/500`, `color/indigo/600`, `color/purple/400`, `color/pink/400`, `color/pink/600`, `color/red/400`, `color/red/800`, `color/orange/400`, `color/orange/600`, `color/yellow/200`, `color/yellow/400`, `color/green/400`, `color/green/800`, `color/teal/400`, `color/cyan/400`, `color/cyan/500`, `color/cyan/600`, `border-radius/xxl`, `breakpoint/xs`, `breakpoint/md`, `breakpoint/lg`, `breakpoint/xl`, `breakpoint/xxl`, `font-size/h1`, `font-size/h2`, `font-weight/semibold`, `line-height/sm`, `line-height/base`, `line-height/lg`, `line-height/heading`, `font-family/monospace`, `font-size/display-1`, `font-size/display-2`, `font-size/display-3`, `font-size/display-4`, `font-size/display-6`

**Semantic** (1): `info`

**Components** (12): `button/focus-ring-radius`, `event/blue/border`, `event/green/border`, `event/red/border`, `event/purple/border`, `event/teal/border`, `calendar/hour-height`, `employee-calendar/tile-radius`, `event/orange/border`, `event/pink/border`, `event/orange/hover`, `event/pink/hover`

*Usati nel codice ma non collegati in Figma:* `line-height/base`, `line-height/heading`, `calendar/hour-height`, `employee-calendar/tile-radius`.

## 8. Componenti: quali token usano

| Pagina | Componente | N. token | Stili di testo | Effetti | Raggi | Spaziature |
|---|---|---|---|---|---|---|
| Alert | Alert | 21 | alert-link, body | — | alert/border-radius | 1, 2, 3 |
| Avatar | Status Badge | 7 | — | — | border-radius/pill | — |
| Avatar | Avatar | 46 | body, h5, small | — | border-radius/pill | — |
| Badge | Badge | 25 | body, small | — | border-radius/default | 0, 1, 2, 2-5 |
| Badge | Notification Badge | 8 | badge-count | — | border-radius/pill | 1-5 |
| Bottom sheet | Bottom Sheet | 11 | form-label | shadow | button/border-radius | 2, 3 |
| Breadcrumbs | Breadcrumb Item | 7 | small | — | border-radius/sm | — |
| Breadcrumbs | Breadcrumb Separator | 5 | small | — | — | 2 |
| Breadcrumbs | Breadcrumbs | 2 | — | — | border-radius/sm | 2 |
| Button | Button | 46 | button-link-hover/lg, button-link-hover/md, button-link-hover/sm, button-link-hover/xs, button-link/lg, button-link/md, button-link/sm, button-link/xs, button/lg, button/md, button/sm, button/xs | — | border-radius/pill, button/border-radius, button/xs/border-radius, button/xs/focus-ring-radius | 0-5, 1, 1-5, 2, 2-5, 3 |
| Button | Icon Button | 27 | — | — | border-radius/pill, button/border-radius, button/xs/border-radius | 1-5 |
| Calendar | Event Chip | 39 | small, small-strong | — | calendar/event-radius | 0-5, 1, 1-5, 2 |
| Calendar | Calendar Toolbar | 13 | h5, h6 | — | button/border-radius | 0, 1, 2, 3 |
| Calendar | Month Cell | 23 | small, small-strong | — | border-radius/pill, calendar/event-radius | 0-5, 1, 1-5 |
| Calendar | Agenda Item | 21 | small, small-strong | — | border-radius/pill, calendar/event-radius | 2, 3 |
| Calendar | Month View | 11 | small-strong | — | — | 0-5, 1 |
| Calendar | Year View | 16 | h5, small, small-strong | — | border-radius/pill | 1, 3, 4 |
| Calendar | Day View | 25 | small, small-strong | — | border-radius/pill, calendar/event-radius | 0-5, 1, 2 |
| Calendar | Mobile Month | 21 | small, small-strong | shadow | border-radius/pill, calendar/event-radius | 0-5, 1, 2, 3 |
| Calendar | Mobile Agenda | 22 | h6, small, small-strong | shadow | border-radius/pill, calendar/event-radius | 0-5, 1, 2, 3 |
| Calendar | Mobile Day | 25 | small, small-strong | shadow | border-radius/pill, calendar/event-radius | 0-5, 1, 2, 3 |
| Calendar | Attendance Chip | 24 | small, small-strong | — | calendar/event-radius | 0-5, 1, 1-5 |
| Calendar | Attendance Block | 23 | small, small-strong | — | calendar/event-radius | 1, 2 |
| Calendar | Week View | 35 | small, small-strong | — | border-radius/pill, calendar/event-radius | 0-5, 1, 2 |
| Calendar | Justify Modal | 22 | form-label, small, small-strong | shadow | alert/border-radius, border-radius/lg, button/border-radius, modal/border-radius | 1, 2, 3 |
| Calendar | Mobile 3 Days | 32 | small, small-strong | shadow | border-radius/pill, calendar/event-radius | 0-5, 1, 2, 3 |
| Calendar | Mobile Week | 34 | small, small-strong | shadow | border-radius/pill, calendar/event-radius | 0-5, 1, 2, 3 |
| Calendar | Justify Sheet | 1 | — | shadow | — | — |
| Calendar | Attendance Agenda Item | 19 | small, small-strong | — | border-radius/pill, calendar/event-radius | 2, 3 |
| Calendar | Widget · Da giustificare | 3 | — | — | border-radius/lg | — |
| Calendar | Widget · Richieste in attesa | 3 | — | — | border-radius/lg | — |
| Calendar | Widget · Ferie residue | 3 | — | — | border-radius/lg | — |
| Card | Card Header | 9 | h4 | — | — | 2, 3 |
| Card | Card Footer | 15 | small | — | button/border-radius | 1-5, 2, 2-5, 3 |
| Card | Card | 17 | body, h4 | shadow-sm | card/border-radius | 1, 2, 3, 4 |
| Checkbox | Checkbox | 20 | form-label | — | border-radius/sm | 2 |
| Checkbox | Checkbox Group | 9 | form-label, form-text | — | — | 1, 2, 3 |
| Date picker | Day Cell | 13 | small | — | day-cell/border-radius | — |
| Date picker | Calendar | 18 | h6, small | shadow | button/border-radius, datepicker/border-radius, day-cell/border-radius | 1, 2, 3 |
| Date picker | Date Picker | 7 | — | shadow | datepicker/border-radius | 1, 2, 3 |
| Dropdown | Dropdown Item | 13 | body | — | border-radius/lg | 1-5, 2, 2-5 |
| Dropdown | Dropdown Menu | 11 | — | shadow | border-radius/lg, dropdown/border-radius | 1, 1-5, 2, 2-5 |
| FAB | FAB | 9 | — | shadow | border-radius/pill | 1-5, 2 |
| File upload | File Upload | 23 | body, form-label, form-text, small | — | button/border-radius, form/border-radius | 1, 1-5, 2, 2-5, 3, 4 |
| Input Field | Input Field | 24 | input/lg, input/md, input/sm | — | form/border-radius | 1, 1-5, 2, 2-5, 3 |
| Input Group | Input Group | 26 | form-label, form-text, input/lg, input/md, input/sm | — | border-radius/none, form/border-radius | 1, 1-5, 2, 2-5, 3 |
| Input Text | Input Text | 23 | form-label, form-text | — | form/border-radius | 1, 2, 2-5, 3 |
| List group | List Group Item | 22 | h6, small | — | border-radius/pill | 1, 1-5, 2, 3 |
| List group | List Group | 6 | — | — | border-radius/default | 2, 3 |
| Modal | Modal Header | 8 | h5 | — | — | 2, 3 |
| Modal | Modal | 11 | body | shadow | modal/border-radius | 2, 3 |
| Modal | Modal Backdrop | 5 | — | shadow | modal/border-radius | — |
| Modal | Modal Footer | 14 | small | — | button/border-radius | 1-5, 2, 2-5, 3 |
| OTP field | OTP Field | 21 | form-label, form-text | — | form/border-radius | 1, 2, 2-5 |
| Pagination | Pagination Compact | 15 | small, small-strong | — | button/border-radius, pagination/border-radius | 1, 1-5, 2, 2-5 |
| Radio button | Radio | 20 | form-label | — | border-radius/pill | 2 |
| Radio button | Radio Group | 9 | form-label, form-text | — | — | 1, 2, 3 |
| Select | Select | 26 | form-label, form-text | shadow | dropdown/border-radius, form/border-radius | 1, 2, 2-5, 3 |
| Selection bar | Selection Bar | 13 | small-strong | shadow | border-radius/lg, button/border-radius | 1, 2, 3 |
| Side menu | Menu Item | 20 | body | — | border-radius/default, border-radius/pill | 1-5, 2, 2-5, 3, 5 |
| Side menu | Menu Section | 8 | small-strong | — | — | 1, 2, 3 |
| Side menu | Side Menu | 14 | — | — | border-radius/default, button/border-radius | 1, 2, 2-5, 3, 5 |
| Side menu | Menu Logo | 8 | small-strong | — | border-radius/default | — |
| Stepper | Step | 21 | small, small-strong | — | border-radius/pill | 1, 2, 2-5, 3 |
| Stepper | Stepper | 2 | — | — | — | 2, 2-5 |
| Tab bar | Tab Bar Item | 6 | small | — | — | 0-5 |
| Tab bar | Tab Bar | 3 | — | — | — | 0-5 |
| Table | Table Cell | 18 | body, h6 | — | border-radius/default, button/border-radius | 0, 1, 2 |
| Table | Table Column | 4 | — | — | — | 2 |
| Table | Table | 2 | — | — | — | 2, 3 |
| Tabs | Tab | 15 | body | — | tabs/pills-border-radius | 2, 3 |
| Tabs | Tabs | 7 | — | — | tabs/pills-border-radius | 1, 2, 3 |
| Textarea | Textarea | 24 | form-label, form-text | — | form/border-radius | 1, 1-5, 2, 2-5, 3 |
| Toast | Toast | 20 | small, small-strong | shadow | toast/border-radius | 2, 2-5 |
| Toggle | Toggle | 17 | form-label | — | border-radius/pill | 2 |
| Tooltip | Tooltip | 9 | small | — | tooltip/border-radius | 1, 2 |
| Widget | Widget | 21 | display-5, h3, h6, small | — | border-radius/lg, button/border-radius | — |

## 9. Note per lo sviluppo

- I token **Semantic** e **Primitives** corrispondono in gran parte alle variabili CSS di Bootstrap (colonna *Equivalente Bootstrap*): basta sovrascriverle con i valori di questo documento.
- I token **Components** marcati *custom* non esistono in Bootstrap e vanno aggiunti come variabili CSS dedicate (o come mappe Sass).
- Nel Figma le dimensioni sono in pixel; in Bootstrap sono in `rem` (1rem = 16px).
- Il **dark mode** è la modalità *Dark* di Semantic e Components: in Bootstrap corrisponde a `data-bs-theme="dark"`.
- Nel codice i token si generano con `npm run tokens` (da `tokens/figma-variables.json` a `src/styles/tokens.css`): i nomi diventano `--kp-…` o `--bs-…` come indicato nella colonna *Equivalente Bootstrap*.
