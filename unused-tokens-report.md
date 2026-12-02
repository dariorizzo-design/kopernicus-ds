# Report dei token non utilizzati — Kopernicus Design System

Sono **51 token su 309** che nessun componente usa e che nessun altro token in uso referenzia. Per ogni gruppo c'è il motivo e un consiglio. Fonte: [token-map.csv](token-map.csv) (colonna *In uso* = NO). "Usato" vuol dire collegato a un componente nel file Figma; alcuni token non collegati in Figma sono usati nel codice dei componenti (indicati sotto).

| Collezione | Non usati | Totale |
|---|---|---|
| Primitives | 38 | 153 |
| Semantic | 1 | 59 |
| Components | 12 | 97 |

## Sintesi dei consigli

| Consiglio | Token | Perché |
|---|---|---|
| **Eliminare** | `line-height/sm`, `line-height/lg` | Non servono a nessun componente, né in Figma né nel codice, e non sono collegabili agli stili |
| **Tenere** | `calendar/hour-height`, `employee-calendar/tile-radius`, `line-height/base`, `line-height/heading` | Non sono collegati in Figma ma il codice li usa |
| **Decidere** | `button/focus-ring-radius`, 7 `event/*/border`, `event/orange/hover`, `event/pink/hover`, `info` | Pensati per stati o colori che nessun componente usa ancora |
| **Tenere** | Palette (19), breakpoint, `border-radius/xxl`, `font-weight/semibold`, dimensioni dei testi grandi | Fanno parte della scala Bootstrap |

## 1. Components (12)

| Token | Valore | Motivo | Consiglio |
|---|---|---|---|
| `button/focus-ring-radius` | 10 | Nessun componente è collegato al token: l'anello del focus del Button non lo usa più | **Decidere**: collegarlo in Figma o eliminarlo |
| `event/blue/border`, `event/green/border`, `event/red/border`, `event/purple/border`, `event/teal/border`, `event/orange/border`, `event/pink/border` | sfumatura `<colore>-border-subtle` | Nessun componente li collega: gli eventi usano `bg`, `text`, `solid` e `hover` | **Decidere**: eliminare, oppure usarli per il bordo degli eventi |
| `event/orange/hover`, `event/pink/hover` | color/orange/600, color/pink/600 | Arancio e rosa servono alle presenze, che non hanno un fondo pieno con hover in Figma | **Decidere**: tenere per coerenza con gli altri colori, o eliminare |
| `calendar/hour-height` | 48 | In Figma l'altezza dell'ora non è collegata alle celle; **il codice lo usa** (`--kp-calendar-hour-height`) | **Tenere** |
| `employee-calendar/tile-radius` | border-radius/lg | Le tessere del calendario del dipendente non sono collegate in Figma; **il codice lo usa** | **Tenere** |

## 2. Semantic (1)

| Token | Light / Dark | Motivo | Consiglio |
|---|---|---|---|
| `info` | secondary → secondary | I componenti usano le sfumature `info-bg-subtle`, `info-text-emphasis` e `info-border-subtle`, non il colore pieno | **Decidere**: tenere per completezza del tema, o eliminare |

## 3. Primitives (38)

### Palette: sfumature non usate (19)
Nessun componente le usa, e nessun token Semantic o Components le referenzia. Sono le sfumature intermedie della palette Bootstrap.

| Colore | Sfumature non usate |
|---|---|
| blue | 400 (#3d8bfd) |
| indigo | 400 (#8540f5), 500 (#6610f2), 600 (#520dc2) |
| purple | 400 (#8c68cd) |
| pink | 400 (#de5c9d), 600 (#ab296a) |
| red | 400 (#e35d6a), 800 (#58151c) |
| orange | 400 (#fd9843), 600 (#ca6510) |
| yellow | 200 (#ffe69c), 400 (#ffcd39) |
| green | 400 (#479f76), 800 (#0a3622) |
| teal | 400 (#4dd4ac) |
| cyan | 400 (#3dd5f3), 500 (#0dcaf0), 600 (#0aa2c0) |

**Consiglio: tenere.** Sono la scala completa di Bootstrap (`$blue-400`, …): servono a chi sviluppa e per i futuri temi o avatar. Eliminarli renderebbe la palette incompleta.

### Layout (6)

| Token | Valore | Motivo | Consiglio |
|---|---|---|---|
| `border-radius/xxl` | 32 | Nessun raggio a 32 px | **Tenere** (scala Bootstrap) |
| `breakpoint/xs` | 0 | Nessun componente lo usa | **Tenere** (è un breakpoint di Bootstrap) |
| `breakpoint/md` | 768 | Nessun componente lo usa | **Tenere** (è un breakpoint di Bootstrap) |
| `breakpoint/lg` | 992 | Nessun componente lo usa | **Tenere** (è un breakpoint di Bootstrap) |
| `breakpoint/xl` | 1200 | Nessun componente lo usa | **Tenere** (è un breakpoint di Bootstrap) |
| `breakpoint/xxl` | 1400 | Nessun componente lo usa | **Tenere** (è un breakpoint di Bootstrap) |

### Tipografia (13)

| Token | Valore | Motivo | Consiglio |
|---|---|---|---|
| `font-size/h1` | 40 | Lo stile di testo collegato non è usato da nessun componente | **Tenere** (scala Bootstrap) |
| `font-size/h2` | 32 | Lo stile di testo collegato non è usato da nessun componente | **Tenere** (scala Bootstrap) |
| `font-weight/semibold` | 600 | Nessuno stile usa il semibold | **Tenere** (scala Bootstrap) |
| `line-height/sm` | 125 | Le interlinee non si collegano agli stili: in Figma una variabile di interlinea vale pixel, non percentuale | **Eliminare**, oppure tenere solo come riferimento |
| `line-height/base` | 150 | Le interlinee non si collegano agli stili: in Figma una variabile di interlinea vale pixel, non percentuale; il codice però lo usa | **Tenere** (usato nel codice) |
| `line-height/lg` | 200 | Le interlinee non si collegano agli stili: in Figma una variabile di interlinea vale pixel, non percentuale | **Eliminare**, oppure tenere solo come riferimento |
| `line-height/heading` | 120 | Le interlinee non si collegano agli stili: in Figma una variabile di interlinea vale pixel, non percentuale; il codice però lo usa | **Tenere** (usato nel codice) |
| `font-family/monospace` | Roboto Mono | Lo stile `code` non è usato da nessun componente | **Tenere** se serve il testo di codice |
| `font-size/display-1` | 80 | Lo stile di testo collegato non è usato da nessun componente | **Tenere** (scala Bootstrap) |
| `font-size/display-2` | 72 | Lo stile di testo collegato non è usato da nessun componente | **Tenere** (scala Bootstrap) |
| `font-size/display-3` | 64 | Lo stile di testo collegato non è usato da nessun componente | **Tenere** (scala Bootstrap) |
| `font-size/display-4` | 56 | Lo stile di testo collegato non è usato da nessun componente | **Tenere** (scala Bootstrap) |
| `font-size/display-6` | 40 | Lo stile di testo collegato non è usato da nessun componente | **Tenere** (scala Bootstrap) |

## Cosa farei

1. **Eliminare subito** (2 token): `line-height/sm` e `line-height/lg`.
2. **Decidere** (11 token): `button/focus-ring-radius`, gli 7 `event/*/border`, `event/orange/hover`, `event/pink/hover` e `info`.
3. **Tenere** i 36 Primitives non usati (scala Bootstrap) e i 4 token usati solo nel codice.

Non ho modificato il file Figma: dimmi quali token vuoi eliminare e li tolgo.
