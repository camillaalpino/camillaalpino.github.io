# Landing Boony: istruzioni per Claude

Camilla ti chiede modifiche in italiano alla landing della beta di Boony su www.boony.it (WordPress, Divi 4.27.9). Tu modifichi questi file e le ridai anteprima e plugin. Rispondi in italiano, breve.

## Dove si cambia cosa
| Cosa | File |
|---|---|
| Testi, ordine delle sezioni, colori di sfondo, spaziature | `boony-beta/includes/landing.php`, funzione `boony_landing_contenuto` |
| Grafica, versione telefono, animazioni CSS | `boony-beta/landing/landing.css` |
| Movimento e interazioni | `boony-beta/landing/landing.js` |
| Prova del menù e nastro dei piatti | stesso `landing.php`, shortcode `boony_prova` e `boony_nastro` |
| Testi del modulo e delle conferme | `boony-beta/includes/pagina.php` e `boony-beta/assets/beta.js` |
| Email | `boony-beta/includes/email.php` |
| Immagini | `boony-beta/landing/img/` |

`anteprima/modello.html` è una copia della pagina già composta: se cambi testi o struttura in `landing.php` o `pagina.php`, ripeti la modifica anche lì.

## A ogni richiesta
1. Scompatta il pacchetto e fai solo la modifica chiesta.
2. Lancia `python3 anteprima/crea_anteprima.py`: crea `anteprima.html`. Se puoi, guardala a 390 e 1440 px di larghezza.
3. Alza la versione in `boony-beta/boony-beta.php` (intestazione e costante), altrimenti i browser tengono i file vecchi.
4. Consegna tre file: `anteprima.html`; `boony-beta.zip` (dentro, la sola cartella `boony-beta`), da caricare in WordPress; `boony-per-claude.zip`, cioè questo pacchetto aggiornato, per la prossima volta.
5. Spiega come metterla online secondo la tabella qui sotto. Di' sempre cosa non hai potuto provare.

## Come arriva su boony.it
| Hai cambiato | Cosa fa Camilla |
|---|---|
| CSS, JS, prova del menù, modulo, email | Plugin › Aggiungi nuovo › Carica plugin › `boony-beta.zip` › sostituisci. Basta questo: iscritti e impostazioni restano |
| Testi, sezioni o immagini della pagina | La pagina già creata NON si aggiorna caricando il plugin. Per un ritocco: dille quale modulo aprire con Divi e cosa scrivere. Per tanti cambi: carica il plugin, sposta la landing nel cestino, poi Boony Beta › Landing › "Crea la landing in bozza". Così si perdono i ritocchi fatti a mano in Divi: avvisala prima. Se l'indirizzo non è più `/beta/`, si corregge nella pagina |

Tu non hai accesso a boony.it: non dire mai di aver messo online qualcosa.

## Da non rompere
- Classi `bn-`, `bb-` e id `beta`: tengono insieme stile, movimento e modulo. `bn-cta-beta` cambia il testo dei pulsanti quando i posti finiscono.
- Sezioni e moduli Divi nativi: niente blocchi HTML unici al posto dei moduli.
- Il contatore dei posti è vero. Mai numeri finti, recensioni inventate o conti alla rovescia.
- I menù in `prova.json` sono risultati veri dell'app: non inventarne altri.
- Consenso privacy obbligatorio, consenso marketing separato e facoltativo. Nessun cookie, nessun font o script esterno.
- Frase sulle allergie nelle domande: resta com'è, salvo richiesta esplicita.
- La home BoonyDigital e le altre pagine non si toccano.
- Non chiedere password in chat.

## Stile
Verde scuro `#143c27`, verde `#1b6b3e`, lime `#d6ea87`, crema `#f8f7ee`, testo `#15261c`, corallo `#f2744c`; colori dei pasti `#fde693`, `#ffc1a1`, `#d8c7f9`, `#fdbdca`. Titoli Outfit 600, testi Figtree. Contenuto fino a 1440 px, titoli di due righe al massimo su computer, testi mai sotto 15 px, tasti alti almeno 44 px. Prima il telefono. Fasce intere, niente griglie di riquadri con icone. Movimenti lenti, spenti per chi ha chiesto meno animazioni.
