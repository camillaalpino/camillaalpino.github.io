/* Brief "correzione pre-beta": regole nuove del motore, controllate rifacendo i conti da zero. Uso: node prebeta.js scenari | regole */
const E = require('./motore-lib')();
const { CONTIENE } = require('./contiene');
const { T, I, K } = E;
const parte = process.argv[2] || 'scenari';
let guasti = 0,
  prove = 0;
const ok = (c, m) => {
  prove++;
  if (!c) {
    guasti++;
    console.log('GUASTO ' + m);
  }
};
const base = { people: 2, budget: 80, all: ['glutine', 'lattosio'], no: ['tonno', 'fung'], time: 15, nut: true, kcal: 2000, mac: [30, 40, 30] };
const crea = o => {
  E.vuotaTutto();
  const s = { ...E.inizioS(), start: E.oggi(), ...o };
  E.S = s;
  const p = E.solve(E.conDati(E.settimana(s)));
  if (!p.miss) Object.assign(p, { cart: {}, buy: {}, fuori: [], av: [] });
  E.plan = p;
  return p;
};
/* parole che non devono comparire in titolo, ingredienti e passaggi, se non seguite da "senza ..." */
const VIETATE = {
  glutine: /\b(pasta|pane|piadina|farro|couscous|gnocchi|avena|seitan|orzo|farina(?! di ceci| per polenta))\b(?! (senza glutine|di mais))/i,
  lattosio: /\b(latte|yogurt greco|mozzarella|ricotta|feta|burro(?! di arachidi)|panna|fiocchi di latte)\b(?! (senza lattosio|di soia|di cocco))/i
};
function controlla(p, s, nome, tetti = true) {
  const M = p.meals,
    pers = s.people,
    serve = {};
  let P = 0,
    C = 0,
    G = 0;
  const vietati = new Set([...s.all.flatMap(f => CONTIENE[f].split(' ')), ...s.no, ...(s.ev || [])]);
  M.forEach(m => {
    const testo = [E.title(m), ...m.ids.map(E.bare), ...E.steps(m), T[m.t].q || ''].join('. ');
    m.ids.forEach((id, k) => {
      ok(!vietati.has(id), `${nome}: ${id} escluso in ${E.title(m)}`);
      serve[id] = (serve[id] || 0) + m.g[k] * pers;
      P += (I[id][1] * m.g[k]) / 100;
      C += (I[id][2] * m.g[k]) / 100;
      G += (I[id][3] * m.g[k]) / 100;
    });
    for (const f of s.all) if (VIETATE[f]) ok(!VIETATE[f].test(testo), `${nome}: parola vietata (${f}) in ${testo.slice(0, 200)}`);
    for (const w of [...(s.lib || []), ...(s.lno || [])]) ok(!testo.toLowerCase().includes(w), `${nome}: "${w}" in ${E.title(m)}`);
    /* coerenza: ogni ingrediente citato nei passaggi con un segnaposto esiste davvero */
    ok(!/undefined|\{/.test(testo), `${nome}: testo rotto ${testo.slice(0, 80)}`);
  });
  const { R } = E.conti();
  let tot = 0;
  for (const id in serve) {
    if (E.S.home.includes(id)) continue;
    const conf = K[id][0],
      x = R[id];
    ok(x.n * conf >= serve[id] - 0.01, `${nome}: ${id} comprato meno del necessario`);
    ok(E.giri(x).reduce((a, b) => a + b) == x.n && E.giri(x).every(n => n >= 0), `${nome}: ${id} diviso male nei due giri`);
    tot += x.n * E.price(id, E.S);
  }
  ok(Math.abs(tot - E.totali().tot) < 0.01, `${nome}: totale ${tot} diverso`);
  const conta = f => {
    const o = {};
    M.filter(f).forEach(m => (o[E.title(m)] = (o[E.title(m)] || 0) + 1));
    return Object.entries(o).sort((a, b) => b[1] - a[1])[0] || ['-', 0];
  };
  const cene = conta(m => m.k == 'd'),
    avanzi = conta(m => m.from != null),
    tutti = conta(() => true),
    col = conta(m => m.k == 'c'),
    spu = conta(m => m.k == 's'),
    tempo = Math.max(...M.filter(m => m.from == null).map(m => E.time(m.t, m.ids)));
  if (tetti && !s.prep) {
    ok(cene[1] <= 2, `${nome}: cena ripetuta ${cene}`);
    ok(avanzi[1] <= 2, `${nome}: avanzo ripetuto ${avanzi}`);
    ok(tutti[1] <= 3, `${nome}: piatto dominante ${tutti}`);
    ok(col[1] <= 2 && spu[1] <= 2, `${nome}: colazione o spuntino ripetuti ${col} ${spu}`);
  }
  return { tot, P: P / 7, C: C / 7, G: G / 7, tempo, cene, avanzi, tutti, n: M.length };
}
if (parte == 'scenari') {
  console.log('| Scenario | Spesa | Budget | Proteine | Carboidrati | Grassi | Pasto più lungo | Stessa cena | Stesso avanzo | Piatto più ripetuto |\n|---|---|---|---|---|---|---|---|---|---|');
  for (const [nome, o] of [
    ['Brief: 2 persone, 80 €, 150 g proteine, 15 min', {}],
    ['Brief, seconda prova', {}],
    ['Brief, terza prova', {}],
    ['Restrittivo: 60 €, 10 min, senza aglio e cumino', { budget: 60, time: 10, lib: ['aglio', 'cumino'] }],
    ['Restrittivo senza calorie', { budget: 60, time: 10, lib: ['aglio', 'cumino'], nut: false }],
    ['Meal prep intenso, 30 min', { prep: true, time: 30 }],
    ['Nessuna esclusione, 20 min, 1 persona', { all: [], no: [], people: 1, budget: 60, time: 20, nut: false }]
  ]) {
    const s = { ...base, ...o },
      p = crea(s);
    if (p.miss) {
      console.log(`| ${nome} | nessuna soluzione per ${p.miss} |`);
      continue;
    }
    const r = controlla(p, s, nome);
    ok(r.tempo <= s.time, `${nome}: tempo ${r.tempo}`);
    console.log(
      `| ${nome} | ${r.tot.toFixed(2)} € | ${s.budget} € | ${r.P.toFixed(0)} g | ${r.C.toFixed(0)} g | ${r.G.toFixed(0)} g | ${r.tempo} min | ${r.cene[1]} | ${r.avanzi[1]} | ${r.tutti[0]} (${r.tutti[1]}) |`
    );
  }
} else {
  /* filtri: solo ricette davvero migliori */
  for (const o of [{}, { budget: 120 }, { all: [], no: [], time: 30, nut: false }]) {
    const p = crea({ ...base, ...o });
    for (const i of [0, 1, 3, 9, 15]) {
      const m = p.meals[i],
        t0 = m.from != null ? 5 : E.time(m.t, m.ids),
        p0 = E.val(m)[0] / 4,
        c0 = E.totali().tot,
        t = performance.now(),
        A = E.alternative(E.richiesta(i));
      ok(performance.now() - t < 3000, 'alternative lente');
      for (const f of ['eco', 'prot', 'veloce', 'tutte'])
        for (const x of E.tre(A, f)) {
          const foto = JSON.stringify(E.plan);
          E.applica(i, x.m);
          const c = E.totali().tot;
          if (f == 'eco') ok(c < c0, `eco costa ${c} invece di ${c0}`);
          if (f == 'prot') ok(E.val(x.m)[0] / 4 >= p0 + 1, 'non è più proteica');
          if (f == 'veloce') ok(E.time(x.m.t, x.m.ids) < t0, 'non è più veloce');
          ok(Math.abs(c - c0 - x.d) < 0.011, 'differenza di spesa');
          controlla(E.plan, { ...base, ...o }, 'cambio ' + f, true);
          E.plan = JSON.parse(foto);
        }
      /* se il filtro non mostra nulla, davvero non c'è nulla */
      if (!E.tre(A, 'veloce').length) ok(!A.some(x => x.tm < t0), 'veloce nascosta');
    }
  }
  /* due giri di spesa: si può comprare un giro alla volta senza cambiare il totale */
  const p = crea(base),
    c = E.totali().tot;
  let divisi = 0;
  for (const x of Object.values(E.conti().R).filter(x => x.n && !x.casa)) {
    const [a, b] = E.giri(x);
    if (b && a) {
      divisi++;
      E.prendi(x.id, a);
      ok(E.conti().R[x.id].n == b, `${x.id}: restano ${E.conti().R[x.id].n} invece di ${b}`);
      E.prendi(x.id);
      ok(!E.conti().R[x.id].n, x.id + ' non completato');
    }
  }
  ok(Math.abs(E.totali().tot - c) < 0.01, 'il totale cambia prendendo la spesa in due volte');
  console.log('prodotti divisi in due giri:', divisi);
  /* esclusioni scritte a mano: singolare, plurale, accenti, frasi */
  const N = (testo, w) => E.parola(w).test(E.piano(testo));
  for (const [t, w, v] of [
    ['Frulla con aglio e sale', 'Aglio', true],
    ['due spicchi d’aglio', 'agli', true],
    ['taglia le carote', 'aglio', false],
    ['peperoni a strisce', 'pepe', false],
    ['aggiungi il pepe', 'pepe', true],
    ['caffè freddo', 'caffe', true],
    ['salsa di soia', 'salsa di soia', true],
    ['semi di zucca', 'zucca', true],
    ['i finocchi', 'finocchio', true]
  ])
    ok(N(t, w) == v, `parola "${w}" in "${t}"`);
  /* dati nuovi: puliti e riletti uguali */
  E.S = { ...E.S, lib: ['aglio', '<img src=x>', 'aglio', 'x'], prep: true, pri: 'boh' };
  const s = E.pulisciS(E.S);
  ok(s.lib.join() == 'aglio,img srcx' && s.prep === true && s.pri === '', 'pulizia ' + s.lib);
  ok(E.pulisciS({ ...E.S, mac: [28.6, 41.1, 30.3] }).mac.join() == '28.6,41.1,30.3', 'percentuali con un decimale');
  /* etichette: i prodotti già "senza" non vanno segnalati per la stessa famiglia */
  for (const [id, f] of [['yogsl', 'lattosio'], ['lattesl', 'lattosio'], ['pastasg', 'glutine'], ['panesg', 'glutine'], ['parm', 'lattosio']])
    ok(!E.daVerificare(id, new Set([f])).length, `${id} segnalato per ${f}`);
  for (const id in E.DUBBI.ver) for (const f of E.DUBBI.ver[id]) ok(E.motivo(id, f).length > 10, 'motivo mancante');
}
console.log(`#prebeta ${parte}: ${prove} controlli, ${guasti} guasti`);
process.exitCode = guasti ? 1 : 0;
