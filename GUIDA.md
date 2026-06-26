# Grid Five — Guida al gioco

**Grid Five** è un gioco di **calcio tattico a turni** che giochi nel browser contro un'AI.
Si gioca su una griglia, un po' come gli scacchi: muovi i tuoi cinque giocatori una
casella/mossa alla volta, costruisci linee di passaggio e cerchi di segnare superando
la metà campo e battendo il portiere.

> Tu attacchi verso l'**alto**, l'AI verso il **basso**.

---

## Obiettivo

Segnare più gol dell'avversario entro la fine della partita.

- La partita dura **2 tempi da 25 turni** (50 turni totali), con un **intervallo**.
- All'intervallo le posizioni vengono **resettate** e il calcio d'inizio del 2º tempo
  va all'**AI** (chi non ha iniziato il 1º tempo).
- Non c'è "morte improvvisa": si gioca **a tempo** e alla fine **vince chi ha più gol**.

---

## Il campo

- Griglia **7 colonne × 10 righe**.
- A metà altezza c'è la **linea di metà campo**: per poter **tirare** devi averla superata.
- In alto e in basso ci sono le **porte**, larghe **3 caselle** (i tre settori:
  sinistra, centro, destra).

## Le squadre

Ogni squadra ha **5 giocatori** con ruoli diversi:

| Sigla | Ruolo | Caratteristica |
|-------|-------|----------------|
| **POR** | Portiere | Resta nei 3 settori della porta, può salire solo di una riga |
| **D1 / D2** | Difensori | Contrastano meglio e **anche in diagonale** |
| **M** | Centrocampista | **Dribbla** di più (salta l'uomo) |
| **A** | Attaccante | **Segna** di più (bonus al tiro) |

La palla è segnata da un **pallino dorato** sul giocatore che la possiede.

---

## Come si gioca un turno

A ogni turno fai **una sola azione** con un tuo giocatore: muovere, passare, tirare o
contrastare. Poi tocca all'AI.

### 1. Muovere

Clicca un tuo giocatore per selezionarlo, poi clicca una casella raggiungibile
(evidenziata con un puntino).

- **Senza palla**: fino a **2 passi** ortogonali, anche a "L".
- **Con palla**: solo **1 passo**, ma **anche in diagonale**.
- Non puoi attraversare altri giocatori: il **percorso** della mossa dev'essere libero.
- **Regola anti-monopolio**: un giocatore **senza palla** non può essere mosso due
  turni di fila. Ruota gli uomini! (il portatore di palla è sempre libero di muoversi).

### 2. Passare

Premi **Passa**, poi clicca un compagno.

- Se un avversario si trova **sulla linea** tra chi passa e chi riceve, **intercetta**
  la palla.
- Linea libera = possesso mantenuto.

### 3. Tirare

Premi **Tira** (disponibile solo se hai superato la metà campo), poi scegli un
**settore** della porta: **Sinistra / Centro / Destra** (con i bottoni o cliccando le
caselle-porta evidenziate).

Cosa influenza la probabilità di gol:

- Il **portiere avversario** sceglie un settore da coprire: se **indovina** il tuo,
  la probabilità crolla; altrimenti è alta.
- **Profondità**: più sei vicino alla porta, meglio è.
- **Ruolo**: l'attaccante ha il bonus al tiro più alto, poi il centrocampista.
- **Pressione**: avversari adiacenti abbassano la mira.
- **Tiro contestato**: se un avversario è **sulla traiettoria** verso il settore, o ti
  **marca da vicino** (entro 2 caselle in linea retta o diagonale davanti a te), la
  probabilità si abbassa di molto — ma puoi comunque provarci.

Dopo il tiro parte una breve **suspense** e poi l'esito a schermo: **GOL** o **PARATA**.

### 4. Contrastare

Quando l'AI ha la palla, puoi rubargliela. Seleziona un tuo giocatore **adiacente** al
portatore e clicca sul portatore (oppure usa il bottone **Contrasta**).

- Adiacenza: ortogonale per tutti, **anche diagonale per i difensori**.
- Il contrasto è una **mossa a tutti gli effetti** (consuma il turno).

Esiti possibili del contrasto:

| Esito | Cosa succede |
|-------|--------------|
| **Riuscito** | Rubi palla; chi la perde **non può recuperarla** per un turno |
| **Saltato** | L'avversario ti dribbla e **guadagna una casella** verso la porta |
| **Fallito** | Niente, il possesso resta all'avversario |
| **Fallo** | Niente possesso; chi commette fallo è "ammonito" e **non può contrastare** al turno successivo |

Le probabilità dipendono dai ruoli: i **difensori** contrastano meglio, i
**centrocampisti** dribblano più spesso, gli **attaccanti** fanno più falli.

### Parare il tiro dell'AI

Quando è l'**AI a tirare**, il gioco si ferma e tocca a te: scegli **dove tuffarti**
(Sinistra / Centro / Destra). Se **indovini l'angolo**, è quasi parata sicura;
altrimenti è quasi gol. È un duello di lettura.

---

## L'interfaccia

- **Tabellone** in alto: punteggio AI / Tu, tempo e turno, e chi muove ora.
- **Campo** al centro con la legenda dei colori.
- **Pannello comandi** a destra:
  - **Stato**: cosa sta succedendo e il suggerimento sulla prossima scelta.
  - **Possesso / Selezione**: chi ha la palla e chi hai selezionato.
  - **Azioni**: Passa, Tira, Contrasta, Fine turno.
  - **Cronaca**: il log testuale di tutto ciò che accade.
  - **Regole rapide**: promemoria sintetico.
- **Nuova partita** in alto a destra per ricominciare.

### Segnali sul campo

- **Puntino** su una casella → mossa possibile per il giocatore selezionato.
- **Anello rosso** attorno al portatore avversario → puoi contrastarlo.
- **Casella dorata** evidenziata → settore di tiro disponibile.
- **Bordo dorato** su un giocatore → è quello selezionato.
- Giocatore **spento/grigio** → in cooldown (ha appena perso palla o fatto fallo) o
  già mosso questo turno.

---

## Riepilogo regole in una riga

> Muovi (1 con palla / 2 senza), passa evitando le linee marcate, supera la metà campo e
> tira leggendo il portiere, oppure difendi contrastando e parando. Due tempi da 25
> turni: a fine partita vince chi ha più gol.
