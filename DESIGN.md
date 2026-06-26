# Five Tactics - MVP Design

## Pivot prototipo: Grid Five

Il prototipo corrente testa una direzione diversa dal manageriale simulato: un tattico calcistico a turni su griglia.

Regole MVP implementate:

- campo 7x8;
- ogni meta campo e' larga 7 e alta 4;
- squadre 5 contro 5;
- partita da 25 turni;
- porta larga 3 settori;
- movimento fino a 2 passi ortogonali senza palla, anche con traiettoria a L;
- movimento massimo di 1 casella per il portatore di palla;
- movimento bloccato se un altro giocatore occupa una casella del percorso;
- palla assegnata a un portatore;
- passaggio su linea tra due giocatori;
- intercetto se un avversario si trova sulla linea del passaggio;
- contrasto solo da posizione adiacente ortogonale, entrando sulla casella del portatore avversario;
- il contrasto ha esito visibile riuscito/fallito;
- dopo un contrasto riuscito il portatore battuto viene spostato di 1 e chi ruba prende il suo posto;
- il portiere resta nei 3 settori della porta e puo' salire solo in seconda linea;
- tiro solo oltre meta campo;
- tiro verso sinistra, centro o destra;
- portiere associato al settore che occupa;
- AI base per muovere, passare, tirare o pressare il portatore.

La domanda da testare e':

> Le regole spaziali sono abbastanza leggibili da generare decisioni interessanti turno dopo turno?

Se questo loop funziona, draft, attributi, tratti e progressione possono essere reintrodotti sopra il sistema a griglia.

## Visione

Five Tactics e' un manageriale calcistico competitivo 5 contro 5 in cui il giocatore non controlla direttamente i calciatori, ma decide identita' tattica, istruzioni e adattamenti durante una simulazione live.

Il gioco deve rispondere a una domanda centrale:

> Dopo una sconfitta, il giocatore capisce cosa e' successo e vuole subito una rivincita?

La priorita' dell'MVP non e' simulare il calcio in modo realistico in ogni dettaglio. La priorita' e' creare partite brevi, leggibili e competitive, dove le decisioni tattiche hanno effetti chiari ma non completamente deterministici.

## Pilastri

### 1. Competizione attiva

Il manager non deve essere uno spettatore. Anche durante la partita deve leggere l'avversario, anticipare cambiamenti e scegliere quando rischiare.

L'MVP usa finestre tattiche simultanee:

- entrambi i manager decidono nello stesso momento;
- nessuno vede immediatamente la scelta avversaria;
- le modifiche entrano in vigore nel segmento successivo;
- ogni scelta ha un beneficio e un costo leggibile.

### 2. Identita' tattiche

Le squadre non devono essere ordinate da un valore generale. Una squadra puo' essere forte in un contesto e fragile in un altro.

Esempi di identita':

- possesso tecnico;
- pressing aggressivo;
- transizione rapida;
- blocco basso;
- gioco fisico;
- attacco largo;
- costruzione centrale.

L'obiettivo e' evitare una strategia dominante. Il sistema deve funzionare come una rete di vantaggi situazionali, non come sasso-carta-forbici rigido.

### 3. Informazioni imperfette

Il giocatore deve prendere decisioni con dati incompleti.

Nell'MVP, questo puo' essere simulato con range e descrizioni:

- tiro: 64-72;
- resistenza: buona;
- disciplina: incostante;
- tratto visibile: Pressatore;
- tratto sospetto: Emotivo.

Questo rende il draft e la preparazione piu' interessanti, perche' non si tratta solo di ottimizzare numeri esatti.

### 4. Spiegabilita'

Ogni evento importante deve avere una spiegazione tattica.

Esempio debole:

> Luca ha perso palla.

Esempio corretto:

> Luca ha ricevuto sotto pressione mentre la squadra stava costruendo con rischio alto. La perdita centrale ha generato una transizione pericolosa.

Il giocatore deve capire se ha perso per:

- scelta tattica sbagliata;
- mismatch tra giocatori;
- stanchezza;
- rischio eccessivo;
- adattamento avversario;
- errore individuale dentro una situazione coerente.

## MVP

### Modalita'

Una sola modalita': draft competitivo 1 contro 1.

Flusso:

1. viene generato un pool comune di giocatori;
2. ogni manager sceglie un modulo;
3. il draft procede per ruolo seguendo il modulo scelto;
4. ogni manager drafta i titolari richiesti piu' una riserva per ogni ruolo presente nel modulo;
5. sceglie i 5 titolari rispettando le quote del modulo;
6. imposta il piano iniziale;
7. la partita viene simulata con finestre tattiche simultanee.

Esempio:

- modulo `1-2-2`;
- titolari richiesti: 1 portiere, 2 difensori, 2 centrocampisti;
- draft: 2 portieri, 3 difensori, 3 centrocampisti.

### Dimensioni

- 40 giocatori fittizi;
- squadre da 8-9 giocatori, in base al modulo;
- 5 in campo;
- 1 riserva per ogni ruolo presente nel modulo;
- durata partita: 6-8 minuti reali;
- 4 segmenti di simulazione;
- 3 finestre tattiche;
- 1 pausa centrale leggermente piu' lunga.

### Struttura partita

| Fase | Durata |
| --- | --- |
| Draft | 60-120 secondi |
| Preparazione | 60 secondi |
| Segmento 1 | 90 secondi |
| Finestra tattica 1 | 15-20 secondi |
| Segmento 2 | 90 secondi |
| Intervallo | 30 secondi |
| Segmento 3 | 90 secondi |
| Finestra tattica 2 | 15-20 secondi |
| Segmento 4 | 90 secondi |
| Report finale | immediato |

Per il primo prototipo offline, le durate possono essere accelerate o simulate a turni.

## Giocatori

### Attributi minimi

Ogni calciatore ha 9 attributi, divisi in tre aree.

Tecnici:

- tiro;
- passaggio;
- controllo;

Fisici:

- velocita';
- forza;
- resistenza;

Mentali:

- visione;
- disciplina;
- freddezza.

Scala consigliata: 1-100.

Non mostrare un overall. Se serve un valore interno per bilanciamento, deve restare nascosto.

### Tratti MVP

Usare pochi tratti, ma con effetti chiari:

- Regista arretrato: migliora la costruzione sotto pressione.
- Finalizzatore istintivo: aumenta pericolosita' in area, riduce contributo alla manovra.
- Pressatore: recupera piu' palloni, consuma piu' energia.
- Individualista: crea occasioni autonome, riduce fluidita' collettiva.
- Giocatore decisivo: migliora negli ultimi segmenti se il risultato e' equilibrato.
- Emotivo: morale piu' volatile dopo gol, errori ed eventi chiave.
- Portiere-libero: aiuta contro pressing alto, rischia errori fuori posizione.
- Marcatore: riduce impatto del bersaglio assegnato, partecipa meno alla fase offensiva.

### Ruoli morbidi

I ruoli aiutano la simulazione, ma non devono imporre formazioni rigide.

Ruoli iniziali:

- portiere;
- difensore;
- laterale;
- centrale;
- attaccante.

Il sistema deve permettere composizioni diverse, per esempio:

- 1 portiere, 2 difensori, 1 centrale, 1 attaccante;
- 1 portiere-libero, 1 difensore, 2 centrali, 1 attaccante;
- 1 portiere, 1 difensore, 1 laterale, 2 attaccanti.

## Tattiche MVP

### Istruzioni squadra

Sei parametri bastano per testare il cuore del gioco:

1. Pressing: basso, medio, alto.
2. Rischio costruzione: prudente, bilanciato, rischioso.
3. Ritmo: lento, medio, rapido.
4. Ampiezza: stretta, bilanciata, larga.
5. Aggressivita': contenere, normale, dura.
6. Focus offensivo: centrale, fasce, diretto, possesso.

Ogni parametro deve avere tradeoff espliciti.

### Esempi di tradeoff

Pressing alto:

- aumenta recuperi avanzati;
- disturba costruzione lenta;
- consuma resistenza;
- lascia spazio dietro;
- peggiora se la squadra perde disciplina.

Rischio costruzione alto:

- aumenta qualita' delle occasioni create;
- migliora contro blocchi bassi;
- espone a perdite centrali;
- richiede controllo, passaggio e freddezza.

Ritmo rapido:

- aiuta transizioni e attacchi diretti;
- riduce precisione;
- aumenta consumo fisico;
- penalizza giocatori tecnici ma lenti.

Ampiezza larga:

- crea spazio contro squadre strette;
- isola i giocatori laterali;
- puo' indebolire il centro in transizione difensiva.

Aggressivita' alta:

- aumenta contrasti e recuperi;
- aumenta falli, cartellini e rischio di saltare l'intervento;
- richiede disciplina.

Focus diretto:

- supera pressing alto;
- valorizza velocita' e forza;
- riduce controllo del possesso;
- funziona peggio contro difensori fisici ben posizionati.

## Motore di simulazione

### Obiettivo

Il motore deve produrre eventi coerenti, leggibili e variabili.

Non serve simulare ogni micro-movimento. Serve generare una sequenza credibile di:

- possesso;
- progressione;
- duelli;
- occasioni;
- tiri;
- gol;
- falli;
- perdite;
- recuperi;
- stanchezza;
- cambi di momentum.

### Segmenti

La partita viene divisa in segmenti. Ogni segmento contiene una serie di possessi.

Per ogni possesso:

1. determinare zona di partenza;
2. determinare pressione avversaria;
3. valutare qualita' della costruzione;
4. decidere se la squadra progredisce, perde palla o crea occasione;
5. se crea occasione, calcolare qualita' tiro;
6. risolvere tiro contro portiere/difesa;
7. generare log evento;
8. aggiornare energia, morale e momentum.

### Fattori principali

Ogni evento considera:

- attributi dei giocatori coinvolti;
- tratti;
- istruzioni tattiche;
- stanchezza;
- morale;
- mismatch tattico;
- punteggio;
- fase della partita;
- casualita' controllata.

### Casualita'

La casualita' deve essere abbastanza forte da evitare partite identiche, ma non abbastanza da annullare le decisioni.

Regola pratica:

- decisioni e attributi determinano il contesto;
- casualita' determina l'esito specifico dentro quel contesto.

Esempio:

Una costruzione rischiosa contro pressing alto deve generare spesso situazioni pericolose. Non deve pero' causare sempre perdita palla o sempre occasione.

## Eventi e spiegazioni

Ogni evento importante dovrebbe avere:

- minuto;
- squadra;
- giocatori coinvolti;
- tipo evento;
- esito;
- spiegazione tattica;
- fattori principali.

Esempio struttura dati:

```json
{
  "minute": 4,
  "team": "Blue",
  "type": "turnover",
  "players": ["Marco", "Neri"],
  "summary": "Marco perde palla centralmente.",
  "explanation": "La costruzione rischiosa ha attirato il pressing alto. Marco ha ricevuto spalle alla porta con poca energia e Neri ha anticipato.",
  "factors": ["rischio costruzione alto", "pressing avversario alto", "energia bassa", "controllo sotto media"]
}
```

## Report post-partita

Il report finale e' parte del core gameplay.

Deve mostrare:

- come sono stati generati i gol;
- quale tattica ha funzionato meglio;
- chi ha vinto i duelli chiave;
- quando il momentum e' cambiato;
- quale finestra tattica ha inciso di piu';
- quale giocatore e' stato isolato;
- quali scelte hanno creato rischi.

Esempi di insight:

- "Il tuo pressing alto ha prodotto 4 recuperi nel primo tempo, ma nel finale la resistenza media e' scesa troppo."
- "L'avversario ha abbassato il ritmo dopo il 2-1 e ha ridotto le tue transizioni."
- "Il tuo focus centrale e' stato poco efficace perche' il loro Marcatore ha limitato il tuo regista."

## Bilanciamento iniziale

### Cosa misurare

Per capire se il gioco funziona, il prototipo deve raccogliere:

- percentuale vittorie per identita' tattica;
- gol medi;
- tiri medi;
- recuperi da pressing;
- perdite da costruzione rischiosa;
- impatto medio delle finestre tattiche;
- consumo energia per stile;
- frequenza eventi spiegabili;
- partite decise da singolo evento casuale.

### Segnali positivi

Il loop sta funzionando se:

- i giocatori cambiano piano durante la partita;
- una sconfitta produce una spiegazione chiara;
- non esiste una tattica sempre superiore;
- il draft obbliga a compromessi reali;
- le rivincite producono strategie diverse.

### Segnali negativi

Il prototipo va corretto se:

- il giocatore guarda passivamente la simulazione;
- le finestre tattiche sembrano irrilevanti;
- i risultati sembrano casuali;
- una strategia domina il matchmaking;
- gli attributi contano piu' dei matchup;
- i matchup contano cosi' tanto da sembrare automatici.

## Roadmap prototipo

### Fase 1 - Simulatore testuale

Obiettivo: verificare se tattiche, attributi e tratti generano eventi sensati.

Deliverable:

- generatore di giocatori;
- draft locale;
- scelta tattiche;
- simulazione partita;
- log eventi;
- report finale.

Nessuna grafica necessaria.

### Fase 2 - Visualizzazione 2D semplice

Obiettivo: rendere leggibile il flusso della partita.

Deliverable:

- campo 2D;
- pedine animate;
- possesso evidenziato;
- log laterale;
- finestre tattiche interattive.

### Fase 3 - Multiplayer locale/online leggero

Obiettivo: testare il mind game simultaneo.

Deliverable:

- lobby 1v1;
- draft sincrono;
- finestre tattiche simultanee;
- replay partita;
- metriche base.

## Prima decisione tecnica

Per partire rapidamente, conviene costruire prima il simulatore come modulo indipendente dalla UI.

Struttura consigliata:

- `Player`;
- `Team`;
- `Tactic`;
- `MatchState`;
- `MatchEngine`;
- `EventLog`;
- `PostMatchReport`.

La UI deve solo visualizzare lo stato prodotto dal motore. Questo permette di bilanciare il gioco anche con test automatici e simulazioni massive senza interfaccia.

## Domanda MVP

Il primo prototipo deve rispondere a una sola domanda:

> Le scelte tattiche durante una partita 5v5 simulata generano abbastanza lettura, tensione e desiderio di rivincita?

Tutto cio' che non aiuta a rispondere a questa domanda va rimandato.
