# Handoff: Calcio da Tavolo — gioco su griglia 7×10

## Overview
Gioco da tavolo digitale tipo scacchi su una griglia **7 colonne × 10 righe**. Ogni squadra ha **5 pedine di movimento + 1 portiere** (calciatori), porte larghe **3 caselle** in alto e in basso. Obiettivo: muovere le pedine (1 casella per turno, tipo Re negli scacchi), passare la palla a una pedina specifica e segnare facendo entrare la palla in una delle 3 caselle della porta avversaria. Modalità prevista: **1 giocatore vs CPU semplice**, a turni.

Questo bundle contiene **il design del tabellone** (statico, in stile Subbuteo/da tavolo vintage). La parte di gameplay è specificata qui sotto ma **non ancora implementata** nel file HTML — il file mostra il layout, i colori e la disposizione iniziale (calcio d'inizio).

## About the Design Files
Il file `Calcio da Tavolo.dc.html` è un **riferimento di design creato in HTML** — un prototipo che mostra l'aspetto e la disposizione voluti, **non codice di produzione da copiare così com'è**. È un "Design Component" che usa un piccolo runtime proprietario (`support.js`, tag `<x-dc>`, `<sc-for>`, `<sc-if>`): **non riutilizzare quel runtime**. Il compito è **ricreare questo design nell'ambiente del progetto target** (React, Vue, SwiftUI, Flutter, ecc.) con i suoi pattern e librerie; se non esiste ancora un ambiente, scegliere il framework più adatto (es. React + `<canvas>` o griglia CSS/SVG) e implementarci il gioco.

Apri il file in un browser per vedere il design renderizzato come riferimento visivo.

## Fidelity
**Alta fedeltà (hi-fi)** per il tabellone: colori, tipografia, spaziature e proporzioni sono definitivi e vanno ricreati fedelmente. La logica di gioco è da implementare secondo le regole descritte.

---

## Layout generale (pagina)
Colonna centrata verticale, sfondo caldo `radial-gradient(120% 80% at 50% 0%, #f3eee2 0%, #e7e0d0 55%, #ddd4c1 100%)`, padding `48px 24px 40px`, `gap: 22px` tra le sezioni. Ordine: **Header → Scoreboard → Tabellone (cornice legno) → didascalia**.

### 1. Header
- Titolo "Calcio da Tavolo" — `DM Serif Display`, 42px, colore `#23201a`, letter-spacing 0.5px.
- Sottotitolo "GRIGLIA 7 × 10 · 5 DI MOVIMENTO + PORTIERE" — `Oswald` 500, 12.5px, uppercase, letter-spacing 3.5px, colore `#8a7f6b`.

### 2. Scoreboard (smaltato vintage)
- Barra larga 564px, `background: linear-gradient(180deg,#1c2f23,#142219)`, border `1px solid #0d160f`, border-radius 8px, ombra `0 10px 22px -10px rgba(20,30,20,.5)` + inset highlight.
- Sinistra: pallino colore squadra casa (15px, `homeColor`) + nome "CASA" (`Oswald` 600, 18px, letter-spacing 2px, `#f0ead7`).
- Centro: pannello `rgba(0,0,0,.22)`, punteggio "0 – 0" (`Oswald` 700, 34px, colore `#f4cf6b`, trattino `#9aa79b` 20px) + etichetta "CALCIO D'INIZIO" (9px, letter-spacing 3px, `#7f8d80`).
- Destra: nome "OSPITI" + pallino colore squadra ospite (`awayColor`).

### 3. Tabellone — Cornice in legno
- `padding: 30px`, border-radius 11px. Legno: `linear-gradient(180deg, rgba(255,255,255,.06), rgba(0,0,0,.24)), repeating-linear-gradient(91deg, #6e4824 0, #744d27 4px, #66401f 9px, #6e4824 13px)` su `background-color:#6a4520`, border `1px solid #3a2510`.
- Ombra: `0 26px 46px -14px rgba(40,25,8,.6), inset 0 2px 3px rgba(255,255,255,.2), inset 0 -3px 7px rgba(0,0,0,.45)`.
- **4 viti d'ottone** agli angoli (11px): `radial-gradient(circle at 35% 30%, #f6dd92, #b8902f 70%, #7a5e1c)`, a 11px dai bordi.

### 4. Feltro (campo da gioco)
- **Dimensioni: 504 × 720 px** = griglia 7×10 con **cella = 72px**. `position: relative; overflow: hidden`.
- Erba a strisce: `background-color:#2b7347` + `repeating-linear-gradient(0deg, #2f7d4d 0 72px, #2b7347 72px 144px)` (bande orizzontali alternate, una per riga).
- Ombra interna: `inset 0 0 72px rgba(0,0,0,.3)`.

#### Griglia (toggle `showGrid`, default ON)
Overlay `position:absolute; inset:0`, linee a 72px: `repeating-linear-gradient(90deg, transparent 0 71px, rgba(255,255,255,.10) 71px 72px)` + idem `0deg`. Disegna le 7×10 caselle stile scacchi.

#### Linee a gessetto — colore base `rgba(255,255,255,.5)`, spessore 2px
Tutte in coordinate **relative al feltro** (0,0 = angolo alto-sx):
- **Bordo campo**: `inset:0`, border 2px.
- **Linea di metà campo**: `top:359px`, altezza 2px, full width, `rgba(255,255,255,.55)`.
- **Cerchio di centrocampo**: `left:152 top:260`, 200×200, border 2px, raggio 50%. Centro a (252,360).
- **Dischetto di centrocampo**: 8px a (248,356).
- **Aree di rigore**: `left:72 width:360 height:144` a `top:0` (alto) e `top:576` (basso). = colonne 1–5, profondità 2 righe.
- **Aree di porta (5 m)**: `left:144 width:216 height:72` a `top:0` (alto) e `top:648` (basso). = colonne 2–4, profondità 1 riga.
- **Dischetti del rigore**: 6px a (249,105) e (249,609).
- **Archi d'angolo**: 4 cerchi 44×44 border 2px `rgba(255,255,255,.45)` centrati sugli angoli (left/top a -22, e a 482/698), ritagliati dall'`overflow:hidden`.

#### Coordinate (toggle `showCoords`, default ON)
- Numeri **1–10** lungo il lato sinistro: `left:6`, centrati verticalmente in ogni riga (`top = r*72+36-8`).
- Lettere **A–G** lungo il basso: `top:702`, centrate in ogni colonna (`left = c*72+36-4`).
- Stile: `Oswald` 500, 11px, `rgba(255,255,255,.45)`.

### 5. Porte (3 caselle = 216px)
- Sopra e sotto il feltro, centrate (allineate alle colonne 2–4). 216×34px.
- Pali: border 4px `#f1ead6` su tre lati (no lato verso il campo). Angoli esterni arrotondati 5px. `margin` -2px per agganciarsi al bordo.
- Rete: `background-color:rgba(18,34,24,.25)` + due `repeating-linear-gradient` a 45°/-45° con linee `rgba(255,255,255,.4)` ogni 9px (effetto rete a rombi).

### 6. Pedine (stile Subbuteo) — 12 totali
Contenitore 52×58px, posizionato a `left = col*72+36-26`, `top = row*72+36-26`.
- **Ombra a terra**: ellisse 36×11 in basso, `radial-gradient(closest-side, rgba(0,0,0,.42), transparent)`, blur 1px.
- **Base celluloide** (52×52, raggio 50%): `radial-gradient(circle at 38% 30%, #fffdf6, #efe4cd 58%, #d7c8a8)`, border `1px rgba(80,60,30,.35)`, ombra `0 5px 7px rgba(0,0,0,.32)` + inset highlight.
- **Maglia** (34×34 centrata): `radial-gradient(circle at 40% 30%, color-mix(in srgb, JERSEY 70%, #fff), JERSEY 62%, color-mix(in srgb, JERSEY 78%, #000))`, inset shadow.
- **Numero**: `Oswald` 700, 15px, `rgba(255,255,255,.95)`, text-shadow `0 1px 1px rgba(0,0,0,.45)`.

Colori maglia: **Casa** = `homeColor` (#b23b2c), **Ospiti** = `awayColor` (#2f4f86). **Portiere casa** = `#e3a93c` (ambra), **portiere ospiti** = `#36a39a` (verde acqua). Il portiere veste sempre un colore distinto.

#### Disposizione iniziale (calcio d'inizio) — (colonna, riga), numero
Squadra **Ospiti** (in alto, riga 0 = porta in alto):
- Portiere n.1 → (3,0)
- Difensori n.2 (2,1), n.3 (4,1)
- Centrocampisti n.4 (1,3), n.5 (5,3)
- Attaccante n.9 (3,4)

Squadra **Casa** (in basso):
- Portiere n.1 → (3,9)
- Difensori n.2 (2,8), n.3 (4,8)
- Centrocampisti n.4 (1,6), n.5 (5,6)
- Attaccante n.9 (3,5)

### 7. Pallone
Sfera 26×26 a (239,347) = dischetto di centrocampo. `radial-gradient(circle at 36% 30%, #fff, #ededed 62%, #cdcdcd)` + ombra a terra + un piccolo pentagono `#2b2b2b` (7px, clip-path) al centro.

### 8. Didascalia
"PORTE DA 3 CASELLE · IL PORTIERE VESTE UN COLORE DISTINTO · PASSA LA PALLA E FAI GOL" — `Oswald` 500, 11px, uppercase, letter-spacing 2.5px, `#9a8f79`.

---

## Regole di gioco da implementare (gameplay)
Non presenti nel design; specifiche concordate con l'utente:

- **Turni**: 1 giocatore (Casa) vs CPU (Ospiti), alternati come negli scacchi. La CPU può essere semplice (euristica: avvicinarsi alla palla / alla porta).
- **Movimento pedine**: **1 casella per turno** in qualsiasi direzione (ortogonale o diagonale, come il Re). Una casella può contenere una sola pedina. Niente salto sopra altre pedine.
- **Possesso palla**: la palla "sta su" una pedina o su una casella libera. Una pedina prende possesso muovendosi sulla casella della palla (o ricevendo un passaggio).
- **Passaggio**: il giocatore in possesso passa **a una pedina specifica** della propria squadra che sia **adiacente o in linea di vista** (stessa riga/colonna/diagonale senza pedine avversarie d'intralcio — da rifinire). Il passaggio probabilmente non consuma il movimento ma consuma il turno (da decidere con l'utente).
- **Gol**: si segna quando la **palla entra in una delle 3 caselle della porta avversaria** (colonne 2–4, oltre la riga 0 per la porta in alto / oltre la riga 9 per quella in basso). Dopo il gol si aggiorna lo scoreboard (0 – 0 attuale) e si torna al calcio d'inizio.
- Da chiarire con l'utente: contrasti/intercetti tra pedine, fuorigioco, numero di turni o durata partita.

## Design Tokens
**Colori**
- Sfondo pagina: `#f3eee2 / #e7e0d0 / #ddd4c1`
- Legno cornice: `#6a4520`, venatura `#6e4824 / #744d27 / #66401f`, bordo `#3a2510`
- Ottone viti: `#f6dd92 / #b8902f / #7a5e1c`
- Feltro: `#2b7347` (scuro) / `#2f7d4d` (chiaro)
- Gessetto: `rgba(255,255,255,.45–.55)`
- Scoreboard: `#1c2f23 / #142219`, digit `#f4cf6b`, testo `#f0ead7`, muted `#7f8d80 / #9aa79b`
- Squadra casa: `#b23b2c` (alt: `#1f6f4a`, `#c98a1e`, `#7a2f8a`)
- Squadra ospiti: `#2f4f86` (alt: `#2a2a2a`, `#3aa39a`, `#a23a5e`)
- Portiere casa `#e3a93c`, portiere ospiti `#36a39a`
- Base pedina: `#fffdf6 / #efe4cd / #d7c8a8`; pallone `#fff / #ededed / #cdcdcd`, pentagono `#2b2b2b`

**Geometria**: cella 72px · feltro 504×720 · pedina base 52px (maglia 34px) · pallone 26px · porta 216×34 · cornice padding 30px.

**Tipografia**: Titolo `DM Serif Display` (serif). Tutto il resto `Oswald` (400/500/600/700). Caricati da Google Fonts.

**Border radius**: cornice 11px, scoreboard 8px, feltro 2px, porte 5px (angoli esterni), pedine/pallone 50%.

## Parametri configurabili (props nel design)
- `homeName` (testo, "CASA"), `awayName` (testo, "OSPITI")
- `homeColor`, `awayColor` (colore maglia squadre)
- `showGrid` (bool, default true) — mostra la griglia 7×10
- `showCoords` (bool, default true) — mostra coordinate A–G / 1–10

## Assets
Nessun asset esterno (immagini/icone). Tutto è disegnato con CSS (gradienti, clip-path). Solo i font sono esterni (Google Fonts: DM Serif Display, Oswald).

## Files
- `Calcio da Tavolo.dc.html` — design di riferimento del tabellone (apribile nel browser). Ignora il runtime `<x-dc>/<sc-for>/<sc-if>`: i valori delle pedine e delle coordinate sono calcolati nel blocco `class Component` (metodo `renderVals`), utile come riferimento per la disposizione iniziale e la formula delle posizioni.
