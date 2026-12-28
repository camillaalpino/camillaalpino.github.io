# Report dei test

Boony Beta 1.1.2, 28 dicembre 2026. Prove eseguite con Node e Chromium (Playwright), emulando schermi da telefono. **Nessuna prova è stata fatta su un telefono vero o su Safari.**

| Prova | Risultato |
|---|---|
| Scenario del brief, 6 menù | Vedi sotto: tempo, varietà ed esclusioni rispettati; budget e 150 g di proteine non raggiungibili insieme |
| Scenario restrittivo, 4 menù | Tempo, varietà ed esclusioni rispettati; budget di 60 € non raggiungibile |
| Regole nuove (varietà, tempo, filtri, due giri di spesa, parole escluse) | Circa 37.000 controlli, nessun guasto |
| Percorso completo a 360, 390, 430 e 1280 px | 38 controlli superati su 38 in ogni formato |
| Dati salvati con la Beta 1.0 | 24 controlli superati su 24 |
| Simulazioni del motore | 165, nessun errore |
| Esclusioni, una per una | 168 controlli, nessun ingrediente vietato |
| Testi e dosi delle ricette | 1264 combinazioni di 72 modelli, nessun problema |
| Percorsi d'uso, dati, offline, tastiera | 74 controlli superati su 74 |
| Azioni casuali sull'app | 390 azioni in 3 sessioni, nessun errore |
| Impaginazione e accessibilità | 190 schermate (38 in 5 formati), nessun problema |
| Avviso “obiettivo non raggiunto” con 2000 kcal bilanciate | 3 menù su 40 in 5 configurazioni comuni |
| Richieste ad altri siti | Nessuna |

## 0. Scenario del brief

2 persone, 80 €, senza glutine e lattosio, senza tonno e funghi, 15 minuti, 2000 kcal, “Più proteine” (150 g).

| | Test ricevuto | Beta 1.1, 6 menù |
|---|---|---|
| Spesa | 88,65 € | 95,00–101,50 € |
| Proteine a persona al giorno | 89 g | 99–105 g |
| Carboidrati | 233 g | 218–227 g |
| Pasto più lungo | 30 min | 15 min |
| Riso e lenticchie | 6 pasti su 28 | mai più di 2 volte lo stesso piatto |
| Stesso avanzo | - | 0: nessuna cena entro 15 minuti è adatta al giorno dopo |

**La spesa è salita.** Con 15 minuti veri spariscono i piatti lunghi ed economici. Con queste esclusioni 80 € e 150 g non stanno insieme: l'app lo dice e propone menù già calcolati, applicabili con un tocco e annullabili. Esempi ottenuti nelle prove: circa 130 € per 130 g; 80–85 € per 73–80 g; circa 107 € per 120 g con pasti fino a 20 minuti. Nessuna proposta trovata arriva a 150 g.

Scenario restrittivo (stesse esclusioni più aglio e cumino scritti a mano, 60 €, 10 minuti): 111,95–125,75 €, 72–86 g di proteine, pasto più lungo 10 minuti, stessa cena al massimo 2 volte, uno stesso piatto fino a 3 volte tra pranzi e cene. Nessun ingrediente escluso in titoli, ingredienti o passaggi.

“Meal prep intenso” (30 minuti) rientra negli 80 € ma ripete molto: riso e lenticchie fino a 12 pasti su 28. È una scelta esplicita.

## 1. Simulazioni del motore

I controlli rifanno i conti in modo indipendente, con un elenco di allergeni scritto a parte. Ogni simulazione comprende due cambi di ricetta, salvataggio, esportazione, spesa completa e preparazione di tutti i pasti.

Verificati: quantità acquistate sufficienti, nessuna confezione di troppo, dispensa contata una volta e mai negativa, avanzi non raddoppiati, dosi e pesi nei limiti, calorie coerenti con le quantità e non spostate dai pasti non pianificati, totale esatto, dati identici dopo salvataggio ed esportazione.

| Configurazione | Simulazioni | Spesa (€) | Budget (€) | Oltre budget | Avanzi usati nei controlli | Calcolo (ms) | Note | Errori |
|---|---|---|---|---|---|---|---|---|
| standard | 5 | 58–60 | 60 | 0 | 45 | 540–675 |  | 0 |
| senza pesce | 5 | 56–60 | 60 | 0 | 45 | 507–633 |  | 0 |
| senza uova | 5 | 51–58 | 60 | 0 | 15 | 527–700 |  | 0 |
| vegana, senza glutine e soia | 5 | 63–71 | 80 | 0 | 15 | 508–536 |  | 0 |
| solo pranzi e cene | 5 | 36–42 | 45 | 0 | 45 | 208–258 |  | 0 |
| 8 persone | 5 | 347–369 | 380 | 0 | 45 | 538–580 |  | 0 |
| tempo 45 minuti | 5 | 50–55 | 60 | 0 | 45 | 540–602 |  | 0 |
| dispensa in parte piena | 5 | 56–60 | 60 | 0 | 45 | 549–647 |  | 0 |
| prezzi e confezioni personali | 5 | 57–60 | 60 | 0 | 45 | 513–617 |  | 0 |
| vegetariana | 5 | 57–60 | 60 | 0 | 45 | 534–618 |  | 0 |
| senza glutine | 5 | 70–71 | 75 | 0 | 45 | 531–549 |  | 0 |
| senza frutta a guscio e arachidi | 5 | 52–59 | 60 | 0 | 45 | 510–530 |  | 0 |
| solo pranzi | 5 | 16–24 | 30 | 0 | 0 | 95–121 |  | 0 |
| giorni scelti | 5 | 34–37 | 60 | 0 | 10 | 239–286 |  | 0 |
| budget molto ridotto (15 €) | 5 | 38–41 | 15 | 5 | 45 | 1880–1923 |  | 0 |
| menù vecchi a porzioni comuni | 5 | 50–59 | 60 | 0 | 45 | 526–867 |  | 0 |
| dispensa piena | 5 | 0–0 | 60 | 0 | 45 | 628–745 |  | 0 |
| vegana | 5 | 56–59 | 60 | 0 | 15 | 524–620 |  | 0 |
| senza lattosio | 5 | 55–58 | 60 | 0 | 45 | 502–563 |  | 0 |
| esclusioni multiple | 5 | 65–73 | 80 | 0 | 15 | 526–541 |  | 0 |
| solo cene | 5 | 28–29 | 30 | 0 | 0 | 117–151 |  | 0 |
| 2 persone | 5 | 100–104 | 110 | 0 | 45 | 535–589 |  | 0 |
| budget elevato (300 €) | 5 | 69–72 | 300 | 0 | 45 | 543–677 |  | 0 |
| calorie attive, 1500 | 5 | 57–60 | 60 | 0 | 45 | 511–556 |  | 0 |
| ricette bloccate | 5 | 53–59 | 60 | 0 | 45 | 516–678 |  | 0 |
| senza carne | 5 | 57–60 | 60 | 0 | 45 | 529–637 |  | 0 |
| senza glutine e senza pesce | 5 | 62–73 | 75 | 0 | 45 | 534–557 |  | 0 |
| tutte le famiglie escluse | 5 | 64–69 | 80 | 0 | 15 | 502–545 |  | 0 |
| solo colazioni | 5 | 14–15 | 15 | 0 | 0 | 63–77 |  | 0 |
| 4 persone | 5 | 184–189 | 200 | 0 | 45 | 523–620 |  | 0 |
| tempo 10 minuti | 5 | 57–60 | 60 | 0 | 0 | 498–534 |  | 0 |
| calorie attive, 3000, giorni parziali | 5 | 63–66 | 90 | 0 | 45 | 443–504 |  | 0 |
| ricette escluse | 5 | 56–59 | 60 | 0 | 45 | 512–827 |  | 0 |

Con 15 € per una settimana completa il budget non si può rispettare: Boony crea il menù meno caro che trova e mostra di quanto supera. “Tutte le famiglie escluse” trova soluzioni perché resta una parte degli ingredienti: non significa che siano sicuri per chi ha allergie.

**Prova dei controlli.** Quattro guasti introdotti apposta in una copia (esclusioni nel dubbio disattivate, sostituti non controllati, confezioni arrotondate per difetto, dispensa scalata male) sono stati tutti scoperti.

## 2. Percorsi d'uso

- primo accesso: benvenuto
- persone: 2
- budget con la virgola: 95,50
- pasto tolto
- dieta vegetariana
- menù creato, 27 pasti
- ricetta aperta
- fuoco sul titolo della ricetta
- ricetta bloccata
- preferita salvata
- fuoco tornato al pulsante
- ricetta sostituita
- annulla la sostituzione
- prezzo modificato: 3,35
- prodotto nel carrello
- spesa in dispensa
- dispensa: 1,5 kg di pasta
- pasto preparato
- settimana passata nello storico
- file esportato: nome e formato
- cancellazione: il primo pulsante tiene i dati
- cancellazione completa
- dopo la cancellazione riparte dal benvenuto
- riassunto prima di importare
- dati importati identici
- riapertura: dati identici
- seconda finestra: la prima si riallinea
- uso: nessun errore JavaScript, nessuna richiesta esterna

## 3. Dati

- importazione respinta: non JSON
- importazione respinta: tagliato a metà
- importazione respinta: JSON di altro
- importazione respinta: versione futura
- importazione respinta: struttura rotta
- importazione respinta: troppo grande
- file manomesso: valori impossibili scartati, niente codice eseguito
- dati rovinati senza copia: messaggio e nessun blocco
- dati rovinati con copia: ripresi
- dati di una versione più recente: non sovrascritti
- memoria piena: libera la copia e salva
- memoria piena senza rimedio: avviso
- memoria vietata: avviso
- memoria vietata: il menù si crea lo stesso
- dati della fase 3 conservati
- fase 3: nessun errore JavaScript, nessuna richiesta esterna
- dati della prima versione online: preferenze conservate, menù ricreato
- versione 7: nessun errore JavaScript, nessuna richiesta esterna
- ingrediente ora escluso: pasti sostituiti

## 4. Installazione, offline e aggiornamento

Provati in una sottocartella `/boony/`.

- manifest valido
- installabile secondo Chromium
- offline: riapre con gli stessi dati
- offline: ricetta
- offline: nuovo menù
- offline: caratteri disponibili
- offline: indirizzo con index.html
- aggiornamento: avviso, versione ferma finché non si tocca
- aggiornamento: nuova versione e dati intatti
- aggiornamento: tolti i file vecchi
- pubblicazione incompleta: resta la versione buona
- pwa: nessun errore JavaScript, nessuna richiesta esterna

## 5. Tastiera, telefoni lenti, casi limite

- tastiera: Invio avvia
- tastiera: frecce nelle scelte
- movimento ridotto: nessuna animazione
- tastiera: Esc chiude e il fuoco torna
- tastiera: nessun errore JavaScript, nessuna richiesta esterna
- aperta dal disco: il menù si crea senza Web Worker
- telefono 6 volte più lento, con Web Worker: menù in 555 ms, blocco più lungo 30 ms
- telefono 6 volte più lento, senza Web Worker: menù in 2610 ms, blocco più lungo 66 ms
- configurazione impossibile: messaggio, nessuna esclusione ignorata
- configurazione impossibile: si può correggere
- impossibile: nessun errore JavaScript, nessuna richiesta esterna
- budget troppo basso: dichiarato
- istruzioni: prima iPhone su iPhone

## 6. Schermate

Formati 320×568, 360×740, 390×844, 430×932 e 1280×800. In 38 schermate per formato: scorrimento orizzontale, testo tagliato o sotto i 12 px, pulsanti fuori schermo, sovrapposti, senza nome o più piccoli di 44 px, comandi coperti dalla barra, controllo automatico axe-core (WCAG 2.1 A e AA e buone pratiche).

Eccezione: con schermi più stretti di 360 px i pulsanti dei giorni sono larghi circa 37 px, perché sette devono stare in una riga. L'altezza resta sopra i 44 px.

## 7. Errori trovati e corretti in questa fase

- Il tempo scelto era trattato come una media: uscivano pasti da 30 minuti con 15 richiesti.
- Un piatto poteva coprire 6 pasti su 28.
- Nessuna ricetta di carne o uova cotte senza glutine stava in 15 minuti: aggiunte cinque.
- Yogurt e latte senza lattosio e parmigiano erano segnalati senza motivo per il lattosio.
- Alcuni titoli e passaggi dicevano solo “pane” o “pasta” usando la versione senza glutine.
- “Trova più veloce” era coperto dal titolo e non si poteva toccare.
- Con il tempo iniziale di 20 minuti gli avanzi non uscivano mai: ora si parte da 30, e l'app avvisa quando il tempo scelto li rende impossibili.
- A 360 px alcuni pulsanti erano stretti e la scheda delle alternative scorreva di lato.

## 8. Non provato

- iPhone e Safari: aspetto, installazione, offline, esportazione con il foglio Condividi.
- Telefoni Android veri, installazione con un tocco, telefoni vecchi.
- Lettori di schermo VoiceOver e TalkBack: il controllo automatico non li sostituisce.
- La Beta 1.1.1 sul sito vero: al momento di questo report online c’è la 1.1.
- Uso quotidiano per più settimane e con persone reali.
- Prezzi nei negozi, riuscita delle ricette in cucina, tempi di preparazione.

## 9. Problemi aperti

- Valori nutrizionali, allergeni, dosi e conservazione non sono validati da un professionista.
- Le fonti sulla conservazione sono state lette solo come estratti di ricerca: le pagine vanno aperte e ricontrollate.
- Le parole escluse a mano si cercano nei testi delle ricette: un ingrediente nascosto in un prodotto confezionato non viene trovato.
- I giorni di conservazione dei freschi sono stime prudenti senza una fonte verificata.
- Manca il contatto di chi gestisce l'app.
- I dati non sono cifrati e possono essere eliminati dal browser: l'esportazione è l'unica copia esterna.
- I prezzi sono stime fisse, uguali in tutta Italia.
