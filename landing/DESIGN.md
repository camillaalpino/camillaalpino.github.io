# Landing Boony: design e montaggio in Divi

La pagina nasce dal plugin `boony-beta` (wp-admin › Boony Beta › Landing › "Crea la landing in bozza"). La composizione è in `boony-beta/includes/landing.php`, stile e movimento in `boony-beta/landing/`.

**Concetto:** la faccia di Boony. Gli occhi seguono chi guarda; ogni vantaggio ha il colore del pasto che ha nell'app.

- **Colori:** verde scuro `#143c27`, verde `#1b6b3e`, lime `#d6ea87`, crema `#f8f7ee`, testo `#15261c`, corallo `#f2744c`. Pasti: `#fde693`, `#ffc1a1`, `#d8c7f9`, `#fdbdca`.
- **Caratteri:** Outfit 600 per titoli e pulsanti, Figtree per i testi, serviti dal sito.
- **Contenuto:** 1440px. Classi `bn-`, etichetta su ogni sezione, template Blank.

| Sezione | Righe | Moduli Divi | Movimento |
|---|---|---|---|
| Apertura | 1/2 + 1/2 | Testo, Pulsante, Codice `[boony_posti]` e `[boony_prova]` | budget, stile e giorno cambiano menù e costo |
| Problema | 1, 1/3 ×3 | Testo | occhi che seguono e sbattono |
| Nastro dei piatti | 1 | Codice `[boony_nastro]` | scorre, si ferma al passaggio |
| Come funziona | 1, 1/2 + 1/2, 1 | Testo ×3, Immagine ×3, Pulsante | un telefono che cambia schermata; su telefono è in colonna |
| Vantaggi (titolo + 4 sezioni) | 1/2 + 1/2 | Testo, Immagine | telefoni che salgono con lo scorrimento |
| Modulo `#beta` | 1/2 + 1/2 | Codice `[boony_beta_testo]`, `[boony_beta]` | |
| Domande | 1/2 + 1/2 | Testo, Accordion | |
| Chiusura | 1/2 + 1/2 | Testo, Pulsante | faccia |
| Footer | 1/3 ×3 | Testo, Codice `[boony_piede_link]` | |
| Pulsante fisso | 1 | Pulsante | compare dopo l'apertura, sparisce sul modulo |

I pulsanti con classe `bn-cta-beta` cambiano testo da soli quando i posti finiscono. I menù della prova (`prova.json`) sono risultati veri del motore di Boony: vanno ricalcolati se cambiano ricette o prezzi.
