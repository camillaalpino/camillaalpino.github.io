# Boony Beta 1.1.1

App per telefono che prepara menù della settimana, ricette e lista della spesa in base al budget. Funziona senza account, senza database esterni e senza servizi a pagamento.

È una versione di prova: leggi `REVISIONE-NUTRIZIONALE.md` e `REVISIONE-PRIVACY.md` prima di farla usare ad altre persone.

## Prima di pubblicare

1. Apri `js/pagine.js` e scrivi in `CONTATTO` chi gestisce Boony e come contattarlo. Compare nella pagina Privacy.
2. Completa le parti segnalate in `REVISIONE-PRIVACY.md` e falle rivedere.

## Pubblicare

Serve uno spazio web statico **con HTTPS**. Non c'è nulla da compilare o installare.

1. Estrai lo ZIP.
2. Carica **il contenuto** della cartella `BOONY-BETA` nella cartella del sito, per esempio `/boony/`, mantenendo le sottocartelle.
3. Apri l'indirizzo dal telefono, con la barra finale: `https://tuosito.it/boony/`.
4. Aspetta la prima apertura completa, poi attiva la modalità aereo e riapri: deve funzionare.

I file `.md` non servono all'app: puoi non caricarli.

Tutti i percorsi sono relativi, quindi l'app funziona in qualsiasi cartella. Il server deve inviare `manifest.webmanifest` come `application/manifest+json` e i file `.js` come JavaScript: GitHub Pages e Netlify lo fanno da soli.

**Attenzione all'indirizzo.** I dati di chi usa Boony sono legati al dominio. Se cambi dominio, le persone devono esportarli e importarli. Tutte le app sullo stesso dominio possono leggere la stessa memoria del browser: meglio un dominio o sottodominio dedicato.

## Aggiornare

1. Modifica i file.
2. In `service-worker.js` cambia `VERSIONE` (per esempio `beta-1.1.2`). **Se lo dimentichi, i telefoni continuano a usare la versione vecchia.**
3. Se hai aggiunto un file, inseriscilo nell'elenco `FILE` dello stesso documento.
4. Carica prima tutti gli altri file e per ultimo `service-worker.js`.

Chi ha l'app aperta vede “C'è una nuova versione di Boony”. I dati non vengono toccati.

`DATI` in `js/archivio.js` va aumentato solo se cambia la struttura dei dati salvati. In quel caso va scritta anche la conversione in `pulisci()`.

## Provare sul computer

Aprendo `index.html` con un doppio clic l'app funziona, ma senza installazione e senza modalità offline. Per provarle:

```
cd BOONY-BETA
python3 -m http.server 8000
```

e apri `http://localhost:8000/`.

## File

| File | Contenuto |
|---|---|
| `index.html` | Pagina e ordine di caricamento |
| `css/boony.css` | Aspetto |
| `js/ingredienti.js` | Database degli ingredienti: nutrienti, prezzi, confezioni, allergeni |
| `js/ricette.js` | Database delle ricette, dosi, regole sugli avanzi, fonti |
| `js/motore.js` | Calcolo del menù e delle alternative |
| `js/testi.js` | Titoli, passaggi, quantità, date |
| `js/archivio.js` | Salvataggio, controllo dei dati, esportazione, importazione |
| `js/dispensa.js` | Dispensa, carrello, pasti preparati |
| `js/calcolo.js`, `js/lavoro.js` | Calcolo in secondo piano |
| `js/rimedi.js` | Compromessi e riduzione del costo |
| `js/disegni.js` | Icone e illustrazioni |
| `js/schermate.js`, `js/spesa.js`, `js/schede.js`, `js/pagine.js` | Schermate |
| `js/azioni.js` | Risposta ai tocchi |
| `js/pwa.js`, `service-worker.js`, `manifest.webmanifest` | Installazione, offline, aggiornamenti |
| `js/subito.js`, `js/avvio.js` | Apertura |
| `fonts/` | Outfit e Figtree, licenza SIL Open Font License |
| `icone/` | Icone dell'app |

L'ordine dei file in `index.html` conta. Le ricette si possono aggiungere in fondo all'elenco `T`: **non cambiare l'ordine di quelle esistenti**, perché i menù salvati usano la posizione.

## Telefoni

Serve iOS 15.4 o più recente, oppure Chrome aggiornato su Android. Il requisito iOS è ricavato dalle funzioni usate, non da una prova su iPhone.
