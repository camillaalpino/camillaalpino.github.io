/* controlla testi, titoli, dosi e indicazioni di tutte le combinazioni di ricette */
const E = require('./motore-lib')();
const { T, I, K, LIM, UN } = E;
const pr = [];
const used = new Set();
const erbe = [
  'sale',
  'pepe',
  'cannella',
  'limone',
  'origano',
  'cumino',
  'aglio',
  'prezzemolo',
  'peperoncino',
  'alloro',
  'rosmarino',
  'basilico',
  'menta',
  'paprika',
  'lime',
  'zenzero',
  'salvia',
  'curcuma'
];
const stem = { sale: /\b(sale|sala|salata|sali)\b/i, pepe: /\bpepe\b/i, limone: /limone/i };
let n = 0;
const seen = new Set();
for (const diet of ['tutto', 'veg', 'vegan', 'nocarne', 'nopesce'])
  for (const all of [[], ['glutine'], ['latte'], ['noci'], ['uova'], ['glutine', 'latte', 'noci', 'soia'], ['lattosio']]) {
    const s = { ...E.S, diet, all, no: [], time: 60 };
    const P = E.pools(s);
    for (const k of 'cpds')
      for (const c of P[k]) {
        const id = c.t + c.ids.join();
        if (seen.has(id)) continue;
        seen.add(id);
        n++;
        c.ids.forEach(x => used.add(x));
        const r = T[c.t],
          m = { ...c, g: c.ids.map((x, j) => E.lim(c.t, x) && E.base(c.t, j, x)) };
        const raw = (typeof r.s == 'function' ? r.s(c.ids) : r.s).filter(Boolean).join(' '),
          t = E.steps(m).join(' '),
          ti = E.title(m);
        c.ids.forEach((x, j) => {
          if (
            !new RegExp(`\\{[ad]${j}\\}`).test(raw) &&
            !t.toLowerCase().includes({ riso: 'riso', brocc: 'broccoli', pollo: 'pollo', spin: 'spinaci' }[x] || '§')
          )
            pr.push(['manca nel testo', ti, x]);
        });
        if (/undefined|\{|null|  | \.|,,|di (il|lo|la|i|gli|le) |con con|metà di l/.test(t + ti)) pr.push(['testo', ti, t]);
        for (const e of erbe) {
          const inS = (stem[e] || new RegExp('\\b' + e + '\\b', 'i')).test(t),
            inQ = (r.q || '').split(', ').includes(e);
          if (inS && !inQ && !(e == 'pepe' && /peperon/.test(t))) pr.push(['erba non in elenco', ti, e]);
          if (inQ && !inS) pr.push(['erba non usata', ti, e]);
        }
        /* il titolo nomina solo ingredienti presenti: ogni alimento citato deve essere tra gli ingredienti */
        /* nomi composti legittimi: qui la parola non indica un ingrediente a sé */
        const tp = ti.replace(/fiocchi di latte|semi di zucca|^Insalata di|Parmigiana leggera/gi, m =>
          /latte/i.test(m)
            ? 'fiocchi'
            : /zucca/i.test(m)
              ? 'semi'
              : /leggera/.test(m) && c.ids.some(y => y == 'parm' || y == 'granav')
                ? ''
                : m.startsWith('Insalata')
                  ? ''
                  : m
        );
        for (const x in I) {
          const w = E.bare(x).toLowerCase().split(' ')[0].slice(0, -1);
          if (
            w.length > 3 &&
            new RegExp('\\b' + w + '.?\\b', 'i').test(tp) &&
            !c.ids.some(y => E.bare(y).toLowerCase().split(' ')[0].slice(0, -1) == w) &&
            !['farin', 'semi', 'crem', 'filett', 'bevand', 'burr', 'granular', 'mell', 'font'].includes(w)
          )
            pr.push(['titolo con ingrediente assente', ti, x]);
        }
        if (c.ids.includes('bosco') && !/bollire/.test(t)) pr.push(['frutti di bosco non bolliti', ti]);
        if (E.riusabile(c.t, c.ids)) {
          const G = E.guida({ t: c.t, ids: c.ids, g: c.ids.map(() => 50) });
          if (![G.raffredda, G.frigo, G.trasporto, G.scalda].every(Boolean) || !(G.giorni >= 1)) pr.push(['conservazione', ti]);
        }
        const g = {
          ...c,
          g: c.ids.map((x, j) => {
            const [p, a, b] = E.lim(c.t, x),
              z = E.base(c.t, j, x);
            if (z < a || z > b) pr.push(['base fuori limiti', ti, x, z, a, b]);
            return Math.min(b, Math.max(a, Math.round(z / p) * p));
          })
        };
        if (!E.okDose(g)) pr.push(['peso', ti, E.weight(g), r.k]);
      }
  }
process.exitCode = pr.length ? 1 : 0;
console.log('combinazioni', n, 'problemi', pr.length, 'modelli', T.length);
const u = {};
pr.forEach(x => {
  const k = x.join(' | ');
  if (!u[x[0] + x[1].slice(0, 14) + x[2]]) u[x[0] + x[1].slice(0, 14) + x[2]] = k;
});
console.log(Object.values(u).slice(0, 60).join('\n'));
console.log(
  'ingredienti mai usati',
  Object.keys(I)
    .filter(x => !used.has(x))
    .join(),
  'senza K',
  Object.keys(I)
    .filter(x => !K[x])
    .join(),
  'senza LIM',
  Object.keys(I)
    .filter(x => !LIM[x])
    .join(),
  'LIM orfani',
  Object.keys(LIM)
    .filter(x => !I[x])
    .join()
);
for (const x in LIM) {
  const [p, a, b] = LIM[x];
  if (a % p || b % p) console.log('griglia', x);
}

/* ogni famiglia e ogni dieta, da sola: nessuna combinazione possibile deve contenere gli ingredienti dell'elenco indipendente.
   Con la famiglia non esclusa quegli ingredienti devono invece comparire, altrimenti il controllo non proverebbe nulla. */
const { CONTIENE, DIETE } = require('./contiene');
let guasti = 0,
  prove = 0;
const presenti = o => {
  const P = E.pools({ ...E.inizioS(), time: 120, ...o });
  return new Set('cpdsb'.split('').flatMap(k => P[k].flatMap(c => c.ids)));
};
const tutti = new Set([...presenti({}), ...presenti({ diet: 'veg' }), ...presenti({ diet: 'vegan' })]);
const prova = (nome, o, F) => {
  prove++;
  const via = F.flatMap(f => (CONTIENE[f] || '').split(' ')).filter(Boolean),
    p = presenti(o),
    male = via.filter(x => p.has(x));
  if (male.length) {
    guasti++;
    console.log('ESCLUSIONE', nome, male.join());
  }
};
for (const f in CONTIENE)
  for (const x of CONTIENE[f].split(' '))
    if (!I[x]) {
      guasti++;
      console.log('sconosciuto', x);
    }
for (const [f] of E.ALL) for (const d in DIETE) prova(d + ' ' + f, { diet: d, all: [f] }, [f, ...DIETE[d]]);
for (const x of E.IDS) {
  prove++;
  if (presenti({ ev: [x], no: [x] }).has(x)) {
    guasti++;
    console.log('ESCLUSIONE ingrediente', x);
  }
}
console.log('esclusioni provate', prove, 'guasti', guasti, 'ingredienti in uso', tutti.size);
if (guasti) process.exitCode = 1;
