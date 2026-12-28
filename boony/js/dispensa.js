/* ---------- Dispensa, carrello e lista ----------
   DISP: ciò che c'è davvero in casa, a lotti {u,id,g,scad,prima,open}. plan.cart: preso ma non ancora riposto.
   plan.buy: comprato e riposto. meals[].cot: preparato, con l'elenco esatto di ciò che ha tolto dai lotti. */
const VICINO = 3; /* giorni: "da usare presto" */
const lottoOk = x => !x.scad || x.scad >= oggi(),
  presto = x => x.prima || (x.scad && giorni(oggi(), x.scad) <= VICINO);
const ordLotti = (a, b) =>
  (a.scad || '9') < (b.scad || '9') ? -1 : (a.scad || '9') > (b.scad || '9') ? 1 : !!b.prima - !!a.prima || !!b.open - !!a.open;
const fresco = id => FRESH[IX[id]];
/* lotti utilizzabili nel periodo che parte da start; la data passata esclude il lotto */
function lotti(start, cart) {
  const o = DISP.filter(x => x.g > 0 && lottoOk(x) && !S.home.includes(x.id))
    .sort(ordLotti)
    .map(x => ({
      id: x.id,
      g: x.g,
      d: x.scad ? giorni(start, x.scad) : 999,
      w: presto(x) || (x.scad && giorni(start, x.scad) < 7) ? 7 : x.open ? 2.5 : fresco(x.id) ? 3 : 0.5
    }));
  for (const id in cart || {}) if (!S.home.includes(id)) o.push({ id, g: cart[id].g, d: 999, w: fresco(id) ? 2 : 0.3, c: 1 });
  return o;
}
/* il conto completo della spesa, in un solo punto */
function conti() {
  const M = plan.meals,
    R = {},
    cov = M.map(() => ({})),
    lo = {},
    cart = plan.cart || {};
  lotti(plan.s.start, cart).forEach(x => (lo[x.id] ??= []).push({ ...x, r: x.g }));
  M.forEach((m, i) => {
    if (m.cot) return;
    const d = m.from != null ? M[m.from].day : m.day;
    m.ids.forEach((id, k) => {
      let g = m.g[k] * plan.s.people;
      const x = (R[id] ??= { id, need: 0, have: 0, cart: 0, miss: 0 });
      x.need += g;
      if (S.home.includes(id)) {
        x.have += g;
        x.casa = 1;
        cov[i][id] = 1;
        return;
      }
      const g0 = g;
      for (const l of lo[id] || [])
        if (l.r > 0 && l.d >= d) {
          const z = Math.min(g, l.r);
          l.r -= z;
          g -= z;
          x[l.c ? 'cart' : 'have'] += z;
          if (!l.c) cov[i][id] = (cov[i][id] || 0) + z / g0;
          if (!g) break;
        }
      x.miss += g;
      if (g > 1e-6) (x.q ??= []).push([d, g]);
    });
  });
  for (const id in R) {
    const x = R[id];
    x.n = packs(id, x.miss);
    x.e = x.n * price(id, S);
    x.tot = (lo[id] || []).reduce((a, l) => a + l.g, 0);
    x.res = x.casa ? 0 : x.n * cf(id) - x.miss + (lo[id] || []).reduce((a, l) => a + l.r, 0);
  }
  return { R, cov, lo };
}
/* ---------- Due giri di spesa ----------
   I freschi che non durano fino al giorno in cui servono si comprano a metà settimana. Il numero di confezioni non cambia. */
const META = 3; /* quarto giorno del periodo */
function giri(x) {
  const L = VITA[x.id],
    og = Math.max(0, giorni(plan.s.start, oggi()));
  if (!L || !x.n || og >= META) return [x.n, 0];
  const prima = x.q.reduce((a, [d, g]) => a + (d <= og + L || d < META ? g : 0), 0),
    n = Math.min(x.n, packs(x.id, prima));
  return [n, x.n - n];
}
/* consiglio di conservazione, con i giorni che superano la durata; giro 1: comprato a metà settimana */
function conservaFresco(x, giro) {
  const og = Math.max(0, giorni(plan.s.start, oggi())),
    da = giro ? META : og,
    due = giri(x)[1] > 0,
    G = [...new Set((x.q || []).filter(([d]) => (giro ? d >= META && d > og + VITA[x.id] : !due || d <= og + VITA[x.id] || d < META)).map(q => q[0]))],
    tardi = VITA[x.id] ? G.filter(d => d > da + VITA[x.id]).map(d => nome(d).toLowerCase()) : [],
    o = [CONSERVA[x.id]];
  if (tardi.length)
    o.push(
      CRUDI.has(x.id)
        ? `Congela subito la parte per ${tardi.join(' e ')}`
        : `Deve durare fino a ${tardi.at(-1)}: ${x.id == 'pane' ? 'congela a fette quello che non usi subito' : 'sceglilo più fresco possibile'}`
    );
  return o.filter(Boolean).join('. ');
}
/* totali: menù (riposto + nel carrello + da comprare), extra, già presi, mancanti */
function totali(c) {
  const { R } = c || conti(),
    so = o => Object.values(o || {}).reduce((a, x) => a + x.e, 0),
    pre = so(plan.buy) + so(plan.cart),
    man = Object.values(R).reduce((a, x) => a + (x.casa ? 0 : x.e), 0),
    xt = EXTRA.reduce((a, x) => a + (x.e || 0) * x.q, 0),
    xp = EXTRA.reduce((a, x) => a + (x.ok ? (x.e || 0) * x.q : 0), 0);
  return { menu: pre + man, extra: xt, tot: pre + man + xt, presi: pre + xp, mancanti: man + xt - xp };
}
/* mette nel carrello ciò che manca di un ingrediente; due tocchi non raddoppiano perché il mancante diventa zero */
function prendi(id, max = Infinity) {
  const x = conti().R[id];
  if (!x || !x.n || x.casa) return false;
  const c = plan.cart[id] || { n: 0, g: 0, e: 0 };
  const n = Math.min(x.n, max);
  plan.cart[id] = { n: c.n + n, g: c.g + n * cf(id), e: c.e + n * price(id, S) };
  return true;
}
/* dal carrello alla dispensa: ogni voce una volta sola */
function riponi(ids) {
  let n = 0;
  for (const id of ids || Object.keys(plan.cart)) {
    const c = plan.cart[id];
    if (!c) continue;
    const l = { u: uid(), id, g: c.g };
    if (!S.home.includes(id)) DISP.push(l);
    const b = plan.buy[id] || { n: 0, g: 0, e: 0, l: [] };
    plan.buy[id] = { n: b.n + c.n, g: b.g + c.g, e: b.e + c.e, l: [...b.l, [l.u, c.g]] };
    delete plan.cart[id];
    n++;
  }
  return n;
}
/* riporta indietro un acquisto già riposto, solo se nessuno l'ha ancora usato */
function rendi(id) {
  const b = plan.buy[id];
  if (!b || !b.l.every(([u, g]) => S.home.includes(id) || DISP.find(x => x.u == u)?.g >= g - 1e-6)) return false;
  DISP.forEach(x => {
    const l = b.l.find(y => y[0] == x.u);
    if (l) x.g -= l[1];
  });
  DISP = DISP.filter(x => x.g > 1e-6);
  delete plan.buy[id];
  return true;
}
/* ingredienti di una preparazione: cena e pranzo collegato insieme, una volta sola */
function serve(i) {
  const m = plan.meals[i],
    N = {};
  [m, m.to != null && plan.meals[m.to]].filter(Boolean).forEach(x => x.ids.forEach((id, k) => (N[id] = (N[id] || 0) + x.g[k] * plan.s.people)));
  return N;
}
const giaIn = id => DISP.reduce((a, x) => a + (x.id == id && lottoOk(x) ? x.g : 0), 0);
const scoperti = i => {
  const N = serve(i);
  return Object.keys(N).filter(id => !S.home.includes(id) && giaIn(id) < N[id] - 1e-6);
};
function cuoci(i) {
  const m = plan.meals[i];
  if (m.cot || m.from != null) return false;
  const N = serve(i),
    uso = [];
  for (const id in N) {
    if (S.home.includes(id)) continue;
    let g = N[id];
    for (const x of DISP.filter(x => x.id == id && lottoOk(x)).sort(ordLotti)) {
      if (g <= 1e-6) break;
      const z = Math.min(g, x.g);
      uso.push([{ ...x }, z]);
      x.g -= z;
      g -= z;
      if (K[id][1] || S.fmt[id]) x.open = true;
    }
  }
  DISP = DISP.filter(x => x.g > 1e-6);
  m.cot = { uso, d: oggi() };
  if (m.to != null) plan.meals[m.to].cot = { da: m.u, d: oggi() };
  return true;
}
/* annulla una preparazione: rimette nei lotti esattamente ciò che era stato tolto */
function scuoci(i) {
  const m = plan.meals[i];
  if (!m.cot || m.cot.da) return false;
  (m.cot.uso || []).forEach(([l, g]) => {
    const x = DISP.find(y => y.u == l.u);
    if (x) {
      x.g += g;
      x.open = l.open;
    } else DISP.push({ ...l, g });
  });
  delete m.cot;
  delete m.ok;
  plan.meals.forEach(x => {
    if (x.cot?.da == m.u) {
      delete x.cot;
      delete x.ok;
    }
  });
  plan.av = (plan.av || []).filter(x => x.da != m.u);
  return true;
}
/* riscrive l'ordine dei pasti dopo uno spostamento, aggiornando collegamenti e griglia */
function riordina(E) {
  const u = plan.meals.map(m => m.u);
  E.forEach(x => {
    x.fu = x.m.from != null ? u[x.m.from] : null;
    x.tu = x.m.to != null ? u[x.m.to] : null;
  });
  E.sort((a, b) => a.l.day - b.l.day || 'cpsd'.indexOf(a.l.k) - 'cpsd'.indexOf(b.l.k));
  const at = x => E.findIndex(y => y.m.u == x);
  E.forEach(x => {
    x.m.day = x.l.day;
    delete x.m.from;
    delete x.m.to;
  });
  E.forEach((x, i) => {
    if (!x.tu) return;
    const j = at(x.tu);
    if (j < 0 || E[j].fu != x.m.u) return;
    const d = E[j].m.day - x.m.day; /* avanzo valido: il giorno dopo; se è già cotto, entro i giorni di frigo */
    if (d == 1 || (x.m.cot && d > 0 && d <= giorniFrigo(x.m.ids))) {
      x.m.to = j;
      E[j].m.from = i;
    }
  });
  plan.meals = E.map(x => x.m);
  plan.L = E.map(x => x.l);
  plan.s.grid = plan.s.grid.map((_, d) => {
    const g = { c: 0, p: 0, d: 0, s: 0 };
    plan.L.forEach(x => {
      if (x.day == d) g[x.k]++;
    });
    return g;
  });
}
/* il pasto non si fa: gli avanzi già cotti restano annotati */
function togli(i) {
  const m = plan.meals[i];
  if (m.cot && !m.ok) (plan.av ??= []).push({ u: m.u, da: m.cot.da, t: m.t, ids: m.ids, g: m.g, q: plan.s.people, ...(m.cot.d && { d: m.cot.d }) });
  (plan.fuori ??= []).push({ day: m.day, k: m.k });
  riordina(plan.meals.map((m, j) => ({ m, l: plan.L[j] })).filter((_, j) => j != i));
}
/* ultimo giorno in cui un piatto già cotto si può mangiare */
const entro = m => m.cot && piu(m.cot.d || piu(plan.s.start, m.day), giorniFrigo(m.ids));
const scaduto = m => !!m.cot && !m.ok && oggi() > entro(m);
const entroTxt = d => (d < oggi() ? 'tempo in frigo superato: non mangiarlo' : 'da mangiare entro ' + (d == oggi() ? 'oggi' : 'il ' + gm(d)));
const troppoTardi = (m, d) => !!m.cot && piu(plan.s.start, d) > entro(m);
/* sposta in un altro giorno; se lì c'è già lo stesso tipo di pasto, i due si scambiano */
function sposta(i, d) {
  const m = plan.meals[i];
  if (d < 0 || d > 6 || d == m.day) return false;
  const j = plan.meals.findIndex(x => x.day == d && x.k == m.k),
    z = plan.meals[j];
  if ((z && (z.cot || z.ok)) || troppoTardi(m, d)) return false;
  const E = plan.meals.map((m, q) => ({ m, l: plan.L[q] })),
    a = E[i];
  if (z) {
    const t = a.l;
    a.l = E[j].l;
    E[j].l = t;
  } else a.l = { ...a.l, day: d };
  if (plan.fuori) plan.fuori = plan.fuori.filter(x => !(x.day == d && x.k == m.k));
  riordina(E);
  return true;
}

/* contesto della settimana per il motore: dispensa, ultime quattro settimane, giudizi */
const PESI = [1.4, 0.9, 0.5, 0.3];
function ricordi() {
  const r = {};
  STO.slice(0, 4).forEach((w, i) =>
    w.meals.forEach(m => {
      if (m.from == null && T[m.t]) {
        const k = chiave(m);
        r[k] = (r[k] || 0) + PESI[i];
      }
    })
  );
  return r;
}
const speso = () => [plan.cart, plan.buy].reduce((a, o) => a + Object.values(o || {}).reduce((b, x) => b + x.e, 0), 0);
const conDati = (s, cart) => ({
  ...s,
  fmt: S.fmt,
  home: S.home,
  price: S.price,
  lotti: s.usa === false ? [] : lotti(s.start, cart),
  rec: ricordi(),
  pref: GIU.pref.map(chiave),
  giu: GIU.giu.map(chiave),
  vie: GIU.vie.map(chiave)
});
/* le alternative a un pasto si calcolano nel motore, che riceve solo dati */
const richiesta = i => ({
  s: { ...conDati(plan.s, plan.cart), lotti: lotti(plan.s.start, plan.cart), speso: speso() },
  plan: { L: plan.L, meals: plan.meals },
  i
});
/* un pasto del menù che ora usa ingredienti esclusi, per esempio dopo un aggiornamento del database */
function fuoriRegola(m) {
  return !m.ok && (m.ids.some(id => !okIng(id, bans(plan.s), nope(plan.s))) || nomina(m, parole(plan.s)));
}
/* applica la scelta. Cena con avanzo: cambia anche il pranzo collegato. Pranzo da avanzo: diventa un piatto a sé e la cena torna a una sola porzione */
function applica(i, b) {
  const old = plan.meals[i],
    pair = old.to ?? -1;
  if (old.lock || old.cot || (pair >= 0 && plan.meals[pair].lock)) return false;
  if (old.from != null) delete plan.meals[old.from].to;
  plan.meals[i] = { ...bare0(b), k: old.k, day: old.day, u: uid(), ...(pair >= 0 && { to: pair }) };
  if (pair >= 0) plan.meals[pair] = { ...bare0(b), k: 'p', day: plan.meals[pair].day, u: uid(), from: i };
  return true;
}
