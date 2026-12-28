# Report dei test

Boony Beta 1.0, 28 dicembre 2026. Prove eseguite con Node e Chromium (Playwright), emulando schermi da telefono. **Nessuna prova è stata fatta su un telefono vero o su Safari.**

| Prova | Risultato |
|---|---|
| Simulazioni del motore | 160, nessun errore |
| Esclusioni, una per una | 168 controlli, nessun ingrediente vietato |
| Testi e dosi delle ricette | 1188 combinazioni di 67 modelli, nessun problema |
| Percorsi d'uso, dati, offline, tastiera | 72 controlli superati su 72 |
| Azioni casuali sull'app | 390 azioni in 3 sessioni, nessun errore |
| Impaginazione e accessibilità | 162 schermate (27 in 6 formati), nessun problema |
| Richieste ad altri siti | Nessuna |

## 1. Simulazioni del motore

I controlli rifanno i conti in modo indipendente, con un elenco di allergeni scritto a parte. Ogni simulazione comprende due cambi di ricetta, salvataggio, esportazione, spesa completa e preparazione di tutti i pasti.

Verificati: quantità acquistate sufficienti, nessuna confezione di troppo, dispensa contata una volta e mai negativa, avanzi non raddoppiati, dosi e pesi nei limiti, calorie coerenti con le quantità e non spostate dai pasti non pianificati, totale esatto, dati identici dopo salvataggio ed esportazione.

| Configurazione | Simulazioni | Spesa (€) | Budget (€) | Oltre budget | Avanzi usati nei controlli | Calcolo (ms) | Note | Errori |
|---|---|---|---|---|---|---|---|---|
| standard | 5 | 38–49 | 60 | 0 | 45 | 625–756 |  | 0 |
| senza pesce | 5 | 43–48 | 60 | 0 | 45 | 559–663 |  | 0 |
| senza uova | 5 | 40–52 | 60 | 0 | 45 | 547–636 |  | 0 |
| vegana, senza glutine e soia | 5 | 52–60 | 80 | 0 | 45 | 423–547 |  | 0 |
| solo pranzi e cene | 5 | 27–31 | 45 | 0 | 45 | 162–264 |  | 0 |
| 8 persone | 5 | 249–278 | 380 | 0 | 45 | 440–650 |  | 0 |
| tempo 45 minuti | 5 | 43–45 | 60 | 0 | 45 | 423–654 |  | 0 |
| dispensa piena | 5 | 0–0 | 60 | 0 | 45 | 527–910 |  | 0 |
| vegetariana | 5 | 43–48 | 60 | 0 | 45 | 599–811 |  | 0 |
| senza glutine | 5 | 51–58 | 75 | 0 | 45 | 515–643 |  | 0 |
| senza frutta a guscio e arachidi | 5 | 38–43 | 60 | 0 | 45 | 498–630 |  | 0 |
| solo pranzi | 5 | 20–24 | 30 | 0 | 0 | 91–152 |  | 0 |
| giorni scelti | 5 | 22–25 | 60 | 0 | 10 | 177–322 |  | 0 |
| budget molto ridotto (15 €) | 5 | 29–34 | 15 | 5 | 45 | 1364–2006 |  | 0 |
| calorie attive, 1500 | 5 | 58–60 | 60 | 0 | 45 | 420–681 |  | 0 |
| ricette bloccate | 5 | 43–46 | 60 | 0 | 45 | 362–547 |  | 0 |
| vegana | 5 | 43–51 | 60 | 0 | 45 | 425–717 |  | 0 |
| senza lattosio | 5 | 42–53 | 60 | 0 | 45 | 492–702 |  | 0 |
| esclusioni multiple | 5 | 48–55 | 80 | 0 | 45 | 505–631 |  | 0 |
| solo cene | 5 | 21–24 | 30 | 0 | 0 | 85–142 |  | 0 |
| 2 persone | 5 | 73–83 | 110 | 0 | 45 | 473–679 |  | 0 |
| budget elevato (300 €) | 5 | 42–47 | 300 | 0 | 45 | 395–688 |  | 0 |
| calorie attive, 3000, giorni parziali | 5 | 57–62 | 90 | 0 | 45 | 529–672 |  | 0 |
| ricette escluse | 5 | 43–53 | 60 | 0 | 45 | 386–701 |  | 0 |
| senza carne | 5 | 42–45 | 60 | 0 | 45 | 533–768 |  | 0 |
| senza glutine e senza pesce | 5 | 50–56 | 75 | 0 | 45 | 404–625 |  | 0 |
| tutte le famiglie escluse | 5 | 50–55 | 80 | 0 | 45 | 419–639 |  | 0 |
| solo colazioni | 5 | 9–12 | 15 | 0 | 0 | 59–101 |  | 0 |
| 4 persone | 5 | 129–157 | 200 | 0 | 45 | 530–634 |  | 0 |
| tempo 10 minuti | 5 | 52–57 | 60 | 0 | 0 | 399–621 |  | 0 |
| dispensa in parte piena | 5 | 40–51 | 60 | 0 | 45 | 420–690 |  | 0 |
| prezzi e confezioni personali | 5 | 41–47 | 60 | 0 | 45 | 525–693 |  | 0 |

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

Formati 320×568, 375×667, 390×844, 430×932, 480×960 e 740×360 (orizzontale). In 27 schermate per formato: scorrimento orizzontale, testo tagliato o sotto i 12 px, pulsanti fuori schermo, sovrapposti, senza nome o più piccoli di 44 px, comandi coperti dalla barra, controllo automatico axe-core (WCAG 2.1 A e AA e buone pratiche).

Eccezione: con schermi più stretti di 360 px i pulsanti dei giorni sono larghi circa 37 px, perché sette devono stare in una riga. L'altezza resta sopra i 44 px.

## 7. Errori trovati e corretti in questa fase

- Alcune famiglie di allergeni non avevano effetto e l'app non lo diceva.
- Gnocchi e cioccolato fondente potevano comparire nonostante un'esclusione pertinente.
- “Senza carne” escludeva il parmigiano senza motivo.
- Frutti di bosco surgelati usati senza bollitura.
- Insalate fredde proposte come avanzo; piatti cotti spostabili molti giorni dopo.
- Caratteri scaricati da Google.
- Dati rovinati, memoria piena o memoria vietata non spiegati a chi usa l'app.
- Il campo del budget non accettava la virgola in modo affidabile.
- Dopo la chiusura di una scheda il fuoco della tastiera si perdeva.
- Mancava la struttura per i lettori di schermo in diverse schermate; alcuni pulsanti avevano un nome diverso dal testo visibile.
- Con due finestre aperte la seconda poteva sovrascrivere i dati della prima.

## 8. Non provato

- iPhone e Safari: aspetto, installazione, offline, esportazione con il foglio Condividi.
- Telefoni Android veri, installazione con un tocco, telefoni vecchi.
- Lettori di schermo VoiceOver e TalkBack: il controllo automatico non li sostituisce.
- Pubblicazione su un sito vero con HTTPS.
- Uso quotidiano per più settimane e con persone reali.
- Prezzi nei negozi, riuscita delle ricette in cucina, tempi di preparazione.

## 9. Problemi aperti

- Valori nutrizionali, allergeni, dosi e conservazione non sono validati da un professionista.
- Le fonti sulla conservazione sono state lette solo come estratti di ricerca: le pagine vanno aperte e ricontrollate.
- Sale, spezie, erbe, aglio, limone e caffè non si possono escludere.
- Manca il contatto di chi gestisce l'app.
- I dati non sono cifrati e possono essere eliminati dal browser: l'esportazione è l'unica copia esterna.
- I prezzi sono stime fisse, uguali in tutta Italia.
