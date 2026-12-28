/* Simulazioni del motore. Uso: node simulazioni.js [parte] [parti]
   I controlli rifanno i conti per proprio conto: non si fidano dei totali dell'app. */
const E = require('./motore-lib')();
const [, , parte = 0, parti = 1] = process.argv;
const RIPETI = 5;
const { I, K } = E;
const copia = x => JSON.parse(JSON.stringify(x));
const g = (c, p, d, s) => Array.from({ length: 7 }, () => ({ c, p, d, s }));
const { CONTIENE, DIETE } = require('./contiene');
const lotto = (id, q, o) => ({ u: E.uid(), id, g: q, ...o });
const A = [
  ['standard', {}],
  ['vegetariana', { diet: 'veg' }],
  ['vegana', { diet: 'vegan' }],
  ['senza carne', { diet: 'nocarne' }],
  ['senza pesce', { diet: 'nopesce' }],
  ['senza glutine', { all: ['glutine'], budget: 75 }],
  ['senza lattosio', { all: ['lattosio'] }],
  ['senza glutine e senza pesce', { diet: 'nopesce', all: ['glutine', 'pesce'], budget: 75 }],
  ['senza uova', { all: ['uova'] }],
  ['senza frutta a guscio e arachidi', { all: ['noci', 'arachidi'] }],
  ['esclusioni multiple', { all: ['glutine', 'latte', 'lattosio', 'uova', 'noci', 'arachidi'], ev: ['tonno'], no: ['zucch', 'fung'], budget: 80 }],
  ['tutte le famiglie escluse', { all: E.ALL.map(a => a[0]), budget: 80 }],
  ['vegana, senza glutine e soia', { diet: 'vegan', all: ['glutine', 'soia'], budget: 80 }],
  ['solo pranzi', { grid: g(0, 1, 0, 0), budget: 30 }],
  ['solo cene', { grid: g(0, 0, 1, 0), budget: 30 }],
  ['solo colazioni', { grid: g(1, 0, 0, 0), budget: 15 }],
  ['solo pranzi e cene', { grid: g(0, 1, 1, 0), budget: 45 }],
  [
    'giorni scelti',
    {
      grid: [
        { c: 1, p: 0, d: 1, s: 0 },
        { c: 0, p: 0, d: 0, s: 0 },
        { c: 1, p: 1, d: 1, s: 2 },
        { c: 0, p: 1, d: 0, s: 0 },
        { c: 0, p: 0, d: 0, s: 1 },
        { c: 1, p: 1, d: 1, s: 1 },
        { c: 0, p: 0, d: 1, s: 0 }
      ]
    }
  ],
  ['2 persone', { people: 2, budget: 110 }],
  ['4 persone', { people: 4, budget: 200 }],
  ['8 persone', { people: 8, budget: 380 }],
  ['budget molto ridotto (15 €)', { budget: 15 }],
  ['budget elevato (300 €)', { budget: 300 }],
  ['tempo 10 minuti', { time: 10 }],
  ['tempo 45 minuti', { time: 45 }],
  ['menù vecchi a porzioni comuni', { nut: false }],
  ['calorie attive, 1500', { nut: true, kcal: 1500, mac: [30, 40, 30] }],
  [
    'calorie attive, 3000, giorni parziali',
    { nut: true, kcal: 3000, budget: 90, grid: [...g(1, 1, 1, 1).slice(0, 4), ...g(0, 1, 1, 0).slice(0, 3)] }
  ],
  [
    'dispensa in parte piena',
    {},
    {
      disp: () => [
        lotto('pasta', 300),
        lotto('uova', 165, { scad: E.piu(E.oggi(), 3) }),
        lotto('mozz', 125, { scad: E.piu(E.oggi(), -2) }),
        lotto('ceci', 240)
      ]
    }
  ],
  ['dispensa piena', {}, { disp: () => Object.keys(I).map(id => lotto(id, 5000)) }],
  ['ricette bloccate', {}, { blocca: true }],
  ['ricette escluse', {}, { escludi: true }],
  ['prezzi e confezioni personali', { price: { pollo: 0.9, zucch: 9, pasta: 4 }, fmt: { pasta: 1000, riso: 250, yog: 125, ceci: 800 } }]
];
const righe = [];
let errori = 0,
  fatte = 0;
A.forEach(([nome, o, x = {}], ai) => {
  if (ai % parti != parte) return;
  const costi = [],
    tempi = [],
    err = [];
  let sopra = 0,
    segnalati = 0,
    senza = 0,
    avanzi = 0;
  for (let r = 0; r < RIPETI; r++) {
    fatte++;
    const s = { ...copia(E.inizioS()), ...copia(o), start: E.oggi() };
    E.vuotaTutto();
    E.S = s;
    E.DISP = x.disp ? x.disp() : [];
    let fermi = [];
    const crea = () => {
      const t = performance.now(),
        p = E.solve(E.conDati(E.settimana(s)), fermi);
      tempi.push(performance.now() - t);
      if (!p.miss) Object.assign(p, { cart: {}, buy: {}, fuori: [], av: [] });
      E.plan = p;
      return p;
    };
    let p = crea();
    if (p.miss) {
      senza++;
      if (nome != 'tutte le famiglie escluse') err.push('nessuna soluzione: ' + p.miss);
      continue;
    }
    if (x.blocca) {
      const m = p.meals.find(m => m.to != null) || p.meals[0];
      [m, p.meals[m.to]].filter(Boolean).forEach(z => (z.lock = true));
      fermi = copia(p.meals.filter(z => z.lock));
      p = crea();
      fermi.forEach(
        f =>
          p.meals.some(z => z.lock && z.day == f.day && z.k == f.k && z.ids.join() == f.ids.join() && z.g.join() == f.g.join()) ||
          err.push('blocco perso')
      );
    }
    if (x.escludi) {
      const via = p.meals.filter(m => m.from == null).slice(0, 6);
      E.GIU.vie.push(...via.map(m => ({ t: m.t, ids: m.ids, g: m.g, k: m.k })));
      p = crea();
      const V = new Set(E.GIU.vie.map(m => E.chiave(m)));
      p.meals.forEach(m => V.has(E.chiave(m)) && err.push('ricetta esclusa presente'));
    }
    const vietati = new Set([...DIETE[s.diet], ...s.all].flatMap(f => (CONTIENE[f] || '').split(' ')).concat(s.no, s.ev));
    const controlla = dove => {
      const e = m => err.push(`${dove}: ${m}`),
        serve = {};
      p = E.plan;
      p.meals.forEach((m, i) => {
        const t = E.title(m);
        m.ids.forEach((id, k) => {
          if (vietati.has(id)) e(`ingrediente escluso ${id} in ${t}`);
          if (!isFinite(m.g[k]) || m.g[k] <= 0) e('dose non valida ' + t);
          const [, a, b] = E.lim(m.t, id);
          if (m.g[k] < a - 1e-9 || m.g[k] > b + 1e-9) e(`dose fuori limiti ${id} ${m.g[k]} in ${t}`);
          serve[id] = (serve[id] || 0) + m.g[k] * s.people;
        });
        if (!E.okDose(m)) e('peso del piatto ' + t);
        const kc = m.ids.reduce((a, id, k) => a + (m.g[k] / 100) * (4 * I[id][1] + 4 * I[id][2] + 9 * I[id][3]), 0);
        if (Math.abs(kc - E.sum(E.val(m))) > 0.01) e('calorie incoerenti ' + t);
        if (m.from != null) {
          const f = p.meals[m.from];
          if (!f || f.to !== i || f.day != m.day - 1 || f.k != 'd' || m.k != 'p' || f.ids.join() != m.ids.join() || f.g.join() != m.g.join())
            e('avanzo non coerente');
          if (!E.riusabile(m.t, m.ids)) e('avanzo senza indicazioni ' + t);
          const G = E.guida(m);
          if (!G.raffredda || !G.frigo || !G.trasporto || !G.scalda) e('conservazione mancante ' + t);
          avanzi++;
        }
        if (m.from == null && E.time(m.t, m.ids) > s.time && s.time >= 15) e(`tempo ${E.time(m.t, m.ids)} in ${t}`);
      });
      /* i pasti fuori piano non spostano calorie su quelli pianificati */
      const pieno = E.slots({ ...s, grid: g(1, 1, 1, 1) });
      p.L.forEach(l => {
        const n = p.s.grid[l.day].s;
        const rif = pieno.find(q => q.k == l.k),
          k1 = Array.isArray(l.goal) ? E.sum(l.goal) : l.goal,
          k0 = Array.isArray(rif.goal) ? E.sum(rif.goal) : rif.goal;
        if (n < 2 && k1 > k0 * 1.01) e(`calorie ridistribuite su ${l.k}: ${Math.round(k1)} invece di ${Math.round(k0)}`);
      });
      for (let d = 0; d < 7; d++)
        for (const k of 'cpds') if (p.s.grid[d][k] != p.meals.filter(m => m.day == d && m.k == k).length) e('pasti diversi da quelli chiesti');
      /* spesa: la dispensa valida conta una volta sola, poi si comprano confezioni intere */
      const casa = {};
      E.DISP.forEach(z => {
        if (!z.scad || z.scad >= E.oggi()) casa[z.id] = (casa[z.id] || 0) + z.g;
      });
      const { R } = E.conti();
      let tot = 0;
      for (const id in serve) {
        const z = R[id],
          conf = s.fmt[id] || K[id][0];
        if (!z) {
          e('manca dalla spesa ' + id);
          continue;
        }
        if (s.home.includes(id)) continue;
        if (Math.abs(z.need - serve[id]) > 0.01) e('fabbisogno ' + id);
        if (z.have > (casa[id] || 0) + 0.01 || z.have < 0) e('disponibilità ' + id);
        const disponibili = E.DISP.filter(q => q.id == id && q.scad).length ? z.have : Math.min(casa[id] || 0, serve[id]);
        if (Math.abs(z.have - disponibili) > 0.01) e('dispensa non usata ' + id);
        if (z.n * conf + z.have < serve[id] - 0.01) e('quantità insufficiente ' + id);
        if (z.n && (z.n - 1) * conf + z.have >= serve[id] + 0.01) e('confezione in più ' + id);
        if (z.res < -0.01) e('disponibilità negativa ' + id);
        const pr = s.price[id] ?? E.price(id, s);
        if (Math.abs(z.e - z.n * pr) > 0.001) e('prezzo ' + id);
        tot += z.n * pr;
      }
      const t = E.totali();
      if (!isFinite(t.tot) || Math.abs(t.tot - tot) > 0.01) e(`totale ${t.tot} invece di ${tot}`);
      return t.tot;
    };
    const c = controlla('menù');
    costi.push(c);
    if (c > s.budget + 0.005) sopra++;
    /* cambi di ricetta: si applicano davvero le prime alternative */
    [0, Math.floor(p.meals.length / 2)].forEach(i => {
      if (p.meals[i].lock) return;
      const a = E.tre(E.alternative(E.richiesta(i)), 'tutte')[0];
      if (!a) return;
      const prima = E.totali().tot;
      E.applica(i, a.m);
      if (Math.abs(controlla('cambio') - prima - a.d) > 0.011) err.push('differenza di spesa sbagliata');
    });
    /* salvataggio, esportazione e lettura danno gli stessi dati */
    E.save();
    const r1 = E.pulisci(JSON.parse(E.mem.boony));
    if (JSON.stringify(r1.plan.meals) != JSON.stringify(E.plan.meals) || JSON.stringify(r1.disp) != JSON.stringify(E.DISP))
      err.push('dati diversi dopo il salvataggio');
    const r2 = E.leggiFile(E.esportazione());
    if (r2.errore || JSON.stringify(r2.r.plan.meals) != JSON.stringify(E.plan.meals)) err.push('dati diversi dopo l’esportazione');
    /* preparare un pasto scala la dispensa senza andare sotto zero, annullare rimette tutto */
    for (const id in E.conti().R) E.prendi(id);
    E.riponi();
    const prima = {};
    E.DISP.forEach(z => (prima[z.id] = (prima[z.id] || 0) + z.g));
    for (let i = 0; i < E.plan.meals.length; i++) if (!E.plan.meals[i].cot && E.plan.meals[i].from == null) E.cuoci(i);
    if (E.DISP.some(z => !(z.g > 0))) err.push('dispensa negativa');
    const usato = {};
    E.plan.meals.forEach(m => m.ids.forEach((id, k) => (usato[id] = (usato[id] || 0) + m.g[k] * s.people)));
    for (const id in usato) {
      if (s.home.includes(id)) continue;
      const dopo = E.DISP.filter(z => z.id == id).reduce((a, z) => a + z.g, 0);
      if (Math.abs(prima[id] - dopo - usato[id]) > 0.1) err.push(`scalato male ${id}: ${prima[id]} - ${dopo} != ${usato[id]}`);
    }
  }
  errori += err.length;
  const f = v => (v.length ? `${Math.min(...v).toFixed(0)}–${Math.max(...v).toFixed(0)}` : '-');
  righe.push(
    `| ${nome} | ${RIPETI} | ${f(costi)} | ${{ budget: 60, ...o }.budget} | ${sopra} | ${avanzi} | ${f(tempi)} | ${senza ? senza + ' senza soluzione' : ''} | ${err.length} |`
  );
  [...new Set(err)].slice(0, 8).forEach(e => righe.push('ERRORE ' + nome + ': ' + e));
});
console.log(righe.join('\n'));
console.log(`#${fatte} simulazioni, ${errori} errori`);
process.exitCode = errori ? 1 : 0;
