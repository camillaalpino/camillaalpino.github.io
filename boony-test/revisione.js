/* genera BOONY-BETA/REVISIONE-NUTRIZIONALE.md dai dati veri dell'app: rilanciare dopo ogni modifica al database */
const fs = require('fs'),
  path = require('path'),
  E = require('./motore-lib')();
const { I, K, T, LIM, TIPI, SUB, PESO, DUBBI, FAMIGLIA, IDS, FONTI } = E;
const n = id => E.cap(E.bare(id)),
  num = x => String(Math.round(x * 100) / 100).replace('.', ','),
  fam = a => (a || []).map(x => FAMIGLIA[x]).join(', ') || '-';
const combi = {};
for (const o of [{}, { diet: 'veg' }, { diet: 'vegan' }, { all: ['glutine'] }]) {
  const P = E.pools({ ...E.inizioS(), time: 120, ...o });
  for (const k of 'cpds') for (const c of P[k]) (combi[c.t] ??= new Map()).set(c.ids.join(), c.ids);
}
const pasti = m => [...m].map(k => ({ c: 'colazione', p: 'pranzo', d: 'cena', s: 'spuntino' })[k]).join(', ');
const modelli = T.map((r, t) => {
  const C = [...(combi[t]?.values() || [])],
    ids = C[0],
    g = ids.map((x, j) => E.base(t, j, x)),
    m = { t, ids, g };
  return `| ${E.title(m)} | ${TIPI[r.k].nome} | ${pasti(r.m)} | ${ids.map((x, j) => `${E.bare(x)} ${num(g[j])} g`).join(', ')} | ${Math.round(E.sum(E.val(m)))} | ${C.length} | ${C.some(z => E.riusabile(t, z)) ? (C.every(z => E.riusabile(t, z)) ? 'sì' : 'alcune varianti') : 'no'} |`;
});
const guide = new Map();
T.forEach((r, t) => {
  for (const ids of combi[t]?.values() || []) {
    if (!E.riusabile(t, ids)) continue;
    const G = E.guida({ t, ids }),
      k = [G.raffredda, G.frigo, G.scalda].join(' | ');
    if (!guide.has(k)) guide.set(k, new Set());
    guide.get(k).add(E.title({ t, ids }));
  }
});
const nonRiusati = T.map((r, t) => [r, t])
  .filter(([r, t]) => /d/.test(r.m) && ![...(combi[t]?.values() || [])].some(ids => E.riusabile(t, ids)))
  .map(([, t]) => E.title({ t, ids: [...combi[t].values()][0] }));
const kcal = id => 4 * I[id][1] + 4 * I[id][2] + 9 * I[id][3];
const testo = `# Revisione nutrizionale e di sicurezza alimentare

Boony Beta 1.1.1. Documento generato dai dati dell'app.

**Nessun valore di questo documento è stato validato da un professionista.** Valori, dosi, allergeni e indicazioni di conservazione vanno rivisti prima di qualsiasi uso oltre il test con persone informate.

## 1. Che cosa serve controllare

| Tema | Che cosa fa Boony oggi | Che cosa chiedere al professionista |
|---|---|---|
| Valori nutrizionali | Proteine, carboidrati e grassi inseriti a mano come valori medi, senza indicazione della fonte | Confronto voce per voce con una banca dati ufficiale (per esempio CREA o BDA-IEO), con la fonte annotata |
| Calorie | Calcolate con 4 kcal per grammo di proteine e carboidrati, 9 per i grassi | La fibra non è conteggiata a parte: legumi, cacao, semi e cereali integrali possono avere scostamenti sensibili |
| Verdura e frutta “da pulire” | I nutrienti si applicano al peso con gli scarti | Le calorie di questi ingredienti sono sovrastimate: valutare una quota di parte edibile |
| Scatolame | Legumi, tonno e sgombro sono calcolati sul peso sgocciolato | Verificare che i valori si riferiscano allo sgocciolato e che il formato di vendita sia quello netto |
| Crudo e cotto | Pasta, riso, cereali, carne e pesce sono a crudo | La perdita di peso in cottura non è mostrata: valutare se aggiungerla |
| Sale | Non quantificato (q.b.) | Valutare un'avvertenza per chi deve limitarlo |
| Porzioni | Tre misure: ridotta 0,85, normale 1, abbondante 1,2 volte le dosi base | Coerenza con i LARN e le porzioni standard italiane |
| Calorie scelte dalla persona | Da 1200 a 4500 al giorno, proteine, carboidrati e grassi modificabili entro limiti fissi | Se i limiti siano adatti, e per chi l'app vada sconsigliata (gravidanza, minori, disturbi alimentari, patologie) |
| Equilibrio settimanale | Boony varia le ricette ma non garantisce frequenze di consumo | Frequenze di pesce, legumi, carne, uova, frutta e verdura |
| Diete vegane e molte esclusioni | Nessun controllo su vitamina B12, ferro, calcio, iodio, omega 3 | Se serva un avviso dedicato |
| Persone diverse in casa | Tutti ricevono la stessa porzione | Bambini e anziani non sono gestiti |
| Condimenti a piacere | Sale, spezie, erbe, aglio, limone e caffè non entrano nei calcoli. Si possono escludere scrivendone il nome: le ricette che li citano vengono tolte | Se il controllo per nome basti |

I conti sono stati verificati: a ogni modifica di dose, persone o ricetta le calorie vengono ricalcolate dalle quantità mostrate. Questo dimostra che il calcolo è coerente, non che i valori di partenza siano giusti.

## 2. Ingredienti

Valori per 100 g, riferiti al peso indicato.

| Ingrediente | Peso | Proteine | Carboidrati | Grassi | kcal | Confezione | Dose per porzione (min-max g) |
|---|---|---|---|---|---|---|---|
${IDS.map(id => `| ${n(id)} | ${PESO[id] || 'come venduto'} | ${num(I[id][1])} | ${num(I[id][2])} | ${num(I[id][3])} | ${Math.round(kcal(id))} | ${K[id][1] || `confezione da ${K[id][0]} g`} | ${LIM[id][1]}-${LIM[id][2]} |`).join('\n')}

## 3. Allergeni ed esclusioni

“Contiene” e “spesso contiene” fanno escludere l'ingrediente. “Può contenere come ingrediente” non lo esclude: l'app chiede di leggere l'etichetta. Le tracce non sono gestite. L'elenco nasce da conoscenze generali sui prodotti, non da schede dei produttori: **va controllato**.

| Ingrediente | Contiene | Spesso contiene (escluso nel dubbio) | Può contenere (controllare in etichetta) |
|---|---|---|---|
${IDS.map(id => [id, I[id][6].split(' ').filter(Boolean), DUBBI.no[id], DUBBI.ver[id]])
  .filter(x => x[1].length || x[2] || x[3])
  .map(([id, a, b, c]) => `| ${n(id)} | ${a.map(x => (x == 'carne' ? 'carne' : FAMIGLIA[x] || x)).join(', ') || '-'} | ${fam(b)} | ${fam(c)} |`)
  .join('\n')}

Nessun ingrediente dichiara: ${E.ALL.map(a => a[0])
  .filter(f => !IDS.some(id => I[id][6].split(' ').includes(f) || DUBBI.no[id]?.includes(f)))
  .map(f => FAMIGLIA[f])
  .join(', ')}. Se la persona sceglie una di queste famiglie, l'app dice che le ricette non cambiano.

Per i vegetariani: il parmigiano è escluso (caglio animale). Per ricotta, fiocchi di latte, mozzarella e feta il caglio non è noto e l'app lo segnala.

### Sostituzioni automatiche

Usate solo quando l'ingrediente originale è escluso. Il sostituto passa dagli stessi controlli.

| Ingrediente | Sostituti, in ordine |
|---|---|
${Object.keys(SUB)
  .map(id => `| ${n(id)} | ${SUB[id].map(E.bare).join(', ')} |`)
  .join('\n')}

Da valutare: consistenza e cottura dei sostituti, e differenze nutrizionali (per esempio yogurt di cocco al posto dello yogurt greco, bevanda di riso al posto del latte).

## 4. Avanzi

Fonti usate, lette tramite i risultati di un motore di ricerca limitato ai siti istituzionali. **Le pagine originali non erano raggiungibili dall'ambiente di sviluppo: vanno aperte e ricontrollate.**

${FONTI.map(f => `- [${f[0]}](${f[1]})`).join('\n')}

Regole applicate:

- frigorifero entro due ore, un'ora se fa molto caldo; riso entro un'ora;
- frigorifero tra 0 e 5 °C, in contenitori bassi e chiusi;
- riso entro 24 ore, altri piatti il giorno dopo e mai oltre due giorni (alcune fonti ammettono 3-4 giorni: è stata scelta la più prudente);
- trasporto con borsa termica e due panetti; senza freddo non più di due ore;
- riscaldamento una sola volta, circa 75 °C al centro;
- frutti di bosco surgelati bolliti almeno due minuti.

“Riportala a bollore” per le zuppe viene da pratica comune e non da un estratto letto: da confermare.

### Riuso automatico attivo

| Raffreddamento | Frigo | Riscaldamento | Esempi |
|---|---|---|---|
${[...guide].map(([k, v]) => `| ${k} | ${[...v].slice(0, 3).join('; ')} (${v.size} varianti) |`).join('\n')}

### Riuso automatico disattivato

Insalate e piatti freddi, pesce e crostacei, tofu, tempeh, seitan, soia ed edamame: le indicazioni trovate non coprono con chiarezza questi casi. Le cene che si cucinano sempre al momento, per sicurezza o perché riscaldate rendono male, sono: ${nonRiusati.join('; ')}.

Da valutare: piatti misti con uova, latticini e carne; ripieni; tempi per gravidanza, bambini piccoli, anziani e persone con difese basse, a cui l'app consiglia di cucinare al momento.

### Freschi e due giri di spesa

Un fresco usato oltre questi giorni dall'acquisto viene spostato in “Compra a metà settimana”. **Giorni scelti in modo prudente da conoscenze generali, non presi da una fonte verificata: da rivedere.**

| Prodotto | Giorni | Indicazione mostrata |
|---|---|---|
${[...new Set([...Object.keys(E.VITA), ...Object.keys(E.CONSERVA)])].map(id => `| ${n(id)} | ${E.VITA[id] || '-'} | ${E.CONSERVA[id] || '-'} |`).join('\n')}

## 5. Ricette

I cinque modelli aggiunti nella Beta 1.1 (gli ultimi della tabella) servono a dare piatti proteici entro 15 minuti: vanno rivisti per primi, in particolare la cottura di carne e uova.

Un esempio per ognuno dei ${T.length} modelli, con le dosi base di una porzione normale. Le varianti sono le combinazioni di ingredienti possibili nelle diete principali.

| Ricetta | Tipo | Pasti | Dosi base | kcal | Varianti | Avanzo automatico |
|---|---|---|---|---|---|---|
${modelli.join('\n')}

Peso totale ammesso per porzione: ${Object.values(TIPI)
  .map(t => `${t.nome.toLowerCase()} ${t.peso[0]}-${t.peso[1]} g`)
  .join('; ')}.

I tempi di cottura di carne, pesce e uova sono scritti a mano: chiedere una verifica, comprese le temperature al cuore, che oggi non sono indicate.
`;
fs.writeFileSync(path.join(__dirname, '..', 'BOONY-BETA', 'REVISIONE-NUTRIZIONALE.md'), testo);
console.log('scritto', testo.length);
