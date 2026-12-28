# Prove automatiche di Boony

Servono Node, Playwright e, per i controlli di accessibilità, axe-core (variabile `AXE` con la cartella che contiene `node_modules`).

- `node simulazioni.js [parte] [parti]`: simulazioni del motore
- `node ricette.js`: testi, dosi ed esclusioni di tutte le combinazioni
- `node funzioni.js [uso|dati|pwa|varie]`: percorsi completi
- `node casuale.js 3 130`: azioni a caso
- `node schermate.js 390 844 [cartella]`: impaginazione e accessibilità
- `node revisione.js`: rigenera `REVISIONE-NUTRIZIONALE.md`

Questa cartella non va pubblicata.
