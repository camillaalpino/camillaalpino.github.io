# Landing Boony: design e montaggio in Divi

**Concetto:** la faccia di Boony. Gli occhi del logo e il sorriso accompagnano la pagina; ogni vantaggio ha il colore del pasto che ha nell'app.

- **Colori globali:** verde scuro `#143c27`, verde `#1b6b3e`, lime `#d6ea87`, crema `#f8f7ee`, testo `#15261c`, corallo `#f2744c` (solo occhi e sorriso). Pasti: `#fde693`, `#ffc1a1`, `#d8c7f9`, `#fdbdca`.
- **Caratteri:** Outfit 600 per titoli e pulsanti, Figtree per i testi. Come nell'app.
- **Contenuto:** 1440px, 90% su telefono. Prefisso classi `bn-`, etichetta su ogni sezione, template Blank.

| Sezione | Riga | Moduli nativi |
|---|---|---|
| 1 Apertura | 1/2 + 1/2 | Text (badge, H1, testo), Button `bn-cta-beta`, Text `[boony_posti]`, Image telefono e 4 Image piatti |
| 2 Problema | 1 + 1/3 1/3 1/3 | Text H2, 3 Text |
| 3 Come funziona | 1 + 1/3 1/3 1/3 | Text H2; per colonna Text + Image; Button `bn-cta-beta` |
| 4 Vantaggi | 1, poi 4 sezioni 1/2 + 1/2 | Text H2; Text + Image, alternati |
| 5 Modulo `#beta` | 1/2 + 1/2 | Text `[boony_beta_testo]`, Text `[boony_beta]` |
| 6 Domande | 1/3 + 2/3 | Text H2, Accordion |
| 7 Chiusura | 2/3 + 1/3 | Text H2, Button `bn-cta-beta`, Image faccia |
| Footer | 1/3 1/3 1/3 | Image logo, Text, Text link |
| Pulsante fisso | sezione fissa in basso | Button `bn-cta-beta` |

`index.html` è il mockup: i segnaposto tra parentesi quadre li riempie il plugin `boony-beta`.
