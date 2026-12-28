/* ---------- Motore di calcolo ----------
   Sceglie ricette e dosi. Non tocca né la pagina né i dati salvati: gira anche nel Web Worker (lavoro.js). */
const cl = (x, a, b) => Math.min(b, Math.max(a, x)),
  rnd = n => Math.floor(Math.random() * n);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
  stato = m => {
    const o = {};
    for (const k of ['lock', 'ok', 'cot']) if (m[k]) o[k] = m[k];
    return o;
  };
const counts = s =>
  s.grid.reduce(
    (a, g) => {
      for (const k in a) a[k] += g[k];
      return a;
    },
    { c: 0, p: 0, s: 0, d: 0 }
  );
/* spesa a confezioni: [id, grammi usati, pezzi da comprare, costo] */
const cf = id => S.fmt?.[id] || K[id][0]; /* grammi (o ml) di una confezione, anche nel formato corretto dall'utente */
const price = (id, s) => s.price?.[id] ?? Math.max(0.3, Math.round((I[id][4] * cf(id)) / 50) / 20);
/* unico calcolo delle confezioni, usato da lista, costi e ottimizzazione: sempre per eccesso, senza tolleranze */
const packs = (id, g) => (g > 0 ? Math.ceil(g / cf(id) - 1e-9) : 0);
/* ---------- Motore ---------- */
const VER = 8; /* versione del calcolo: un menù salvato con un'altra versione viene ricreato */
const sum = a => a[0] + a[1] + a[2];
/* quota di ogni pasto sulla giornata COMPLETA: un pasto spento resta fuori piano, la sua quota non passa agli altri */
const QUOTA = { 1: { c: 0.23, p: 0.35, d: 0.32, s: 0.1 }, 2: { c: 0.21, p: 0.32, d: 0.29, s: 0.09 } };
const quota = g => QUOTA[g.s == 2 ? 2 : 1];
/* pasti fuori piano di una giornata: nomi e calorie */
function off(s, d) {
  const g = s.grid[d],
    q = quota(g),
    k = ['c', 'p', 's', 'd'].filter(x => !g[x]);
  return { k, kcal: Math.round(k.reduce((a, x) => a + q[x], 0) * s.kcal) };
}
/* modalità standard: porzioni comuni (dosi base delle ricette) per una taglia, senza alcun obiettivo calorico.
   PASTO: kcal ragionevoli di un piatto, solo per scartare quelli troppo scarsi o pesanti. EQUILIBRIO: quota % di proteine, carboidrati e grassi nella giornata */
const PORZIONI = { piccole: 0.85, normali: 1, abbondanti: 1.2 };
const PASTO = { c: [330, 500], p: [480, 680], d: [480, 680], s: [130, 250] },
  EQUILIBRIO = [
    [15, 28],
    [40, 60],
    [20, 38]
  ];
const libero = s => s.nut === false,
  nope = s => [...s.no, ...(s.ev || [])];
const bans = s => new Set([...DIET.find(d => d[0] == s.diet)[2], ...s.all]);
const okIng = (id, ban, no) => !no.includes(id) && !I[id][6].split(' ').some(t => t && ban.has(t)) && !DUBBI.no[id]?.some(t => ban.has(t));
/* famiglie escluse che non posso confermare per questo ingrediente: vanno controllate in etichetta */
const daVerificare = (id, ban) => (DUBBI.ver[id] || []).filter(t => ban.has(t));
/* i frutti di bosco surgelati si fanno bollire: cinque minuti in più */
const time = (t, ids) => {
  const v = T[t].t;
  return (typeof v == 'function' ? v(ids) : v) + (ids.includes('bosco') ? 5 : 0);
};
const tm = m => (m.from != null ? 5 : time(m.t, m.ids));
/* ricette uguali per chi le mangia: pasta o pasta integrale, noci o mandorle... */
const FAM = {
  pastaint: 'pasta',
  pastasg: 'pasta',
  panesg: 'pane',
  lattesl: 'latte',
  bsoia: 'latte',
  briso: 'latte',
  yogsl: 'yog',
  yogsoia: 'yog',
  yogcoc: 'yog',
  granav: 'parm',
  lievito: 'parm',
  noci: 'mand',
  szucca: 'mand',
  tort: 'piad',
  saraceno: 'avena',
  acero: 'miele'
};
const chiave = m => T[m.t].n + '|' + m.ids.map(x => FAM[x] || x).join('.');
/* il piatto come lo legge chi lo mangia: stessa ricetta e stessi ingredienti nel nome */
const piatto = m => (m.pk ??= m.t + '|' + [...T[m.t].n.matchAll(/\{(\d)\}/g)].map(x => m.ids[x[1]]).join('.'));
/* varietà: lo stesso piatto al massimo a due cene e in tre pasti in tutto, avanzi compresi; due volte tra colazioni e tra spuntini.
   Con "Meal prep intenso" i limiti non valgono. I tetti salgono solo se le ricette permesse non bastano a riempire i pasti. */
const TETTI = { cene: 2, piatto: 3, c: 2, s: 2 };
let TT = TETTI;
const distinti = P => new Set(P.map(piatto)).size;
function tetti(s, P, n) {
  const q = (k, base) => Math.max(base, P[k].length ? Math.ceil(n[k] / distinti(P[k])) : 0);
  return s.prep
    ? { cene: 99, piatto: 99, c: 3, s: 3 }
    : { cene: q('d', 2), piatto: Math.max(3, Math.ceil((n.p + n.d) / (distinti([...P.p, ...P.d]) || 1))), c: q('c', 2), s: q('s', 2) };
}
/* quante volte i tetti sono superati */
function eccessi(L, M) {
  const o = {};
  L.forEach((x, i) => {
    const k = piatto(M[i]);
    for (const z of x.k == 'd' ? ['cene', 'piatto'] : x.k == 'p' ? ['piatto'] : [x.k]) o[z + k] = [z, (o[z + k]?.[1] || 0) + 1];
  });
  return Object.values(o).reduce((a, [z, n]) => a + Math.max(0, n - TT[z]), 0);
}
/* lotti: [{id,g,d: ultimo giorno utile nel periodo,w: quanto conviene finirlo}], già in ordine di utilizzo */
let CX = { lo: [], vive: [], speso: 0, rec: {}, pref: new Set(), giu: new Set(), cot: [] };
function contesto(s, cot) {
  const lo = [];
  (s.lotti || []).forEach(x => {
    const k = IX[x.id];
    (lo[k] ??= []).push({ g: x.g, d: x.d, w: x.w || 0, r: 0 });
  });
  return { lo, vive: lo.flat().filter(x => x.w), speso: s.speso || 0, rec: s.rec || {}, pref: new Set(s.pref), giu: new Set(s.giu), cot: cot || [] };
}
/* quanto si allontana o avvicina una ricetta: già mangiata di recente, preferita, poco gradita */
function gusto(m) {
  const k = chiave(m),
    f = CX.pref.has(k);
  return Math.min(2.5, CX.rec[k] || 0) * (/[pd]/.test(T[m.t].m) ? 1 : 0.25) * (f ? 0.5 : 1) - (f ? 1.1 : 0) + (CX.giu.has(k) ? 3.5 : 0);
}
/* ingredienti ancora da comprare: consumo meno dispensa, senza contare due volte la stessa quantità né oltre la scadenza */
function manca(L, M, s, lk) {
  U.fill(0);
  const lo = CX.lo;
  for (const a of lo) if (a) for (const x of a) x.r = x.g;
  M.forEach((m, i) => {
    if (CX.cot[i]) return;
    const d = lk[i] >= 0 ? L[lk[i]].day : L[i].day;
    m.ids.forEach((id, k) => {
      const q = IX[id];
      let g = m.g[k] * s.people;
      if (lo[q])
        for (const x of lo[q])
          if (x.r > 0 && x.d >= d) {
            const z = Math.min(g, x.r);
            x.r -= z;
            g -= z;
            if (!g) break;
          }
      U[q] += g;
    });
  });
}
function pools(s) {
  const ban = bans(s),
    no = nope(s),
    P = { c: [], p: [], d: [], s: [], b: [] },
    green = /^veg/.test(s.diet),
    casa = new Set((s.lotti || []).map(x => x.id)),
    mano = parole(s),
    vie = new Set(s.vie);
  T.forEach((r, t) => {
    if (r.v && !green && !ban.has('uova') && !ban.has('latte')) return;
    let combos = [[]];
    for (const { a, fix } of r.i) {
      const all = a.map(x => x[0]).filter(x => okIng(x, ban, no)),
        main = all.filter(x => green || !NICHE.has(x) || casa.has(x));
      let o = main.length ? main : all;
      if (!o.length && !fix) {
        const y = a.flatMap(x => SUB[x[0]] || []).find(x => okIng(x, ban, no));
        o = y ? [y] : [];
      }
      combos = combos.flatMap(c => o.filter(x => !c.includes(x)).map(x => [...c, x]));
    }
    if (r.ok) combos = combos.filter(r.ok);
    if (mano.length) combos = combos.filter(ids => !nomina({ t, ids }, mano));
    if (vie.size) combos = combos.filter(ids => !vie.has(chiave({ t, ids })));
    for (const k of r.m) for (const ids of combos) P[k].push({ t, ids });
    /* cene da cucinare doppie: solo dove il pranzo dagli avanzi ha indicazioni affidabili */
    if (/d/.test(r.m)) for (const ids of combos) if (riusabile(t, ids)) P.b.push({ t, ids });
  });
  /* il tempo è un massimo per pasto. Solo se le ricette entro il limite sono troppo poche per una settimana varia
     entrano le più veloci tra le altre: il punteggio le evita e la schermata le segnala */
  const n = counts(s);
  for (const k in P) {
    if (!P[k].length) continue;
    const f = x => time(x.t, x.ids),
      dentro = P[k].filter(x => f(x) <= s.time);
    if (k == 'b') {
      P.b = dentro;
      continue;
    }
    const servono = Math.min(distinti(P[k]), Math.ceil(n[k] / 2) + (n[k] > 2 ? 1 : 0));
    let q = dentro;
    for (const t of [...new Set(P[k].map(f))].filter(t => t > s.time).sort((a, b) => a - b)) {
      if (q.length && distinti(q) >= servono) break;
      q = P[k].filter(x => f(x) <= t);
    }
    P[k] = q;
  }
  return P;
}
/* valori di una porzione: [kcal proteine, kcal carboidrati, kcal grassi] */
function val(m) {
  if (m.v) return m.v;
  const v = [0, 0, 0];
  m.ids.forEach((id, k) => {
    const a = I[id],
      g = m.g[k] / 100;
    v[0] += a[1] * 4 * g;
    v[1] += a[2] * 4 * g;
    v[2] += a[3] * 9 * g;
  });
  Object.defineProperty(m, 'v', { value: v, enumerable: false });
  return v;
}
const weight = m => m.g.reduce((a, x) => a + x, 0);
/* grammi base di un ingrediente, anche quando è un sostituto */
const base = (t, k, id) => {
  const a = T[t].i[k].a,
    [, lo, hi] = lim(t, id);
  return cl((a.find(x => x[0] == id) || a[0])[1], lo, hi);
};
const tidy = (t, id, w) => {
  const [p, a, b] = lim(t, id);
  return cl(Math.round(w / p) * p, a, b);
};
/* una dose è valida se sta nei limiti, sul suo passo, e il piatto ha un peso sensato */
function okDose(m) {
  const w = weight(m),
    y = TIPI[T[m.t].k].peso;
  return (
    w >= y[0] &&
    w <= y[1] &&
    m.ids.every((id, k) => {
      const [p, a, b] = lim(m.t, id);
      return m.g[k] >= a && m.g[k] <= b && Math.abs(m.g[k] / p - Math.round(m.g[k] / p)) < 1e-9;
    })
  );
}
/* sceglie le dosi: un passo alla volta verso l'obiettivo, restando vicino alle proporzioni della ricetta e dentro i limiti */
function fit(c, goal, capId, cap) {
  const r = T[c.t],
    n = c.ids.length,
    b = c.ids.map((id, k) => base(c.t, k, id));
  if (typeof goal == 'number') goal = val({ ids: c.ids, g: b }).map(x => x * goal); /* porzione comune */
  const G = sum(goal);
  const K0 = c.ids.reduce((a, id, k) => a + (b[k] / 100) * (I[id][1] * 4 + I[id][2] * 4 + I[id][3] * 9), 0),
    f = cl(G / K0, 0.6, 1.6);
  const ref = b.map((x, k) => x * (r.i[k].ro == 'V' ? cl(Math.sqrt(f), 0.8, 1.25) : f)),
    L = c.ids.map(id => {
      const z = lim(c.t, id);
      return id == capId ? [z[0], z[1], Math.max(z[1], Math.min(z[2], cap))] : z;
    }),
    N = c.ids.map(id => [I[id][1] * 0.04, I[id][2] * 0.04, I[id][3] * 0.09]);
  const g = c.ids.map((id, k) => Math.min(L[k][2], tidy(c.t, id, ref[k]))),
    v = [0, 0, 0],
    y = TIPI[r.k].peso;
  let W = 0;
  g.forEach((x, k) => {
    W += x;
    for (let j = 0; j < 3; j++) v[j] += x * N[k][j];
  });
  const err = (k, d) => {
    let e = 0,
      K = 0;
    for (let j = 0; j < 3; j++) {
      const z = v[j] + (k < 0 ? 0 : d * N[k][j]);
      K += z;
      e += 2 * ((z - goal[j]) / G) ** 2;
    }
    e += 8 * ((K - G) / G) ** 2;
    for (let h = 0; h < n; h++) {
      const z = g[h] + (h == k ? d : 0);
      e += (r.i[h].ro == 'V' ? 0.08 : 0.05) * ((z - ref[h]) / ref[h]) ** 2;
    }
    const w = W + (k < 0 ? 0 : d);
    if (w < y[0] || w > y[1]) e += 5 + Math.max(y[0] - w, w - y[1]) / 50;
    return e;
  };
  let e = err(-1, 0);
  for (let it = 0; it < 40; it++) {
    let bk = -1,
      bd = 0,
      be = e - 1e-6;
    for (let k = 0; k < n; k++)
      for (const d of [L[k][0], -L[k][0]]) {
        const z = g[k] + d;
        if (z < L[k][1] || z > L[k][2]) continue;
        const q = err(k, d);
        if (q < be) {
          be = q;
          bk = k;
          bd = d;
        }
      }
    if (bk < 0) break;
    g[bk] += bd;
    W += bd;
    for (let j = 0; j < 3; j++) v[j] += bd * N[bk][j];
    e = be;
  }
  return { t: c.t, ids: c.ids, g, z: c.z, pk: c.pk };
}
function slots(s) {
  const L = [];
  s.grid.forEach((g, day) =>
    ['c', 'p', 's', 'd'].forEach(k => {
      for (let i = 0; i < g[k]; i++) {
        const kc = s.kcal * quota(g)[k];
        L.push({ k, day, goal: libero(s) ? PORZIONI[s.por] || 1 : s.mac.map(m => (kc * m) / 100) });
      }
    })
  );
  return L;
}
const IDS = Object.keys(I),
  IX = Object.fromEntries(IDS.map((x, i) => [x, i])),
  U = new Float64Array(IDS.length);
const FRESH = IDS.map(id => (I[id][5] < 3 && PESO[id] != 'da surgelato') || id == 'pane' || id == 'panesg');
/* pr: prezzo di una confezione (0 se è già in casa); lk: indice della cena da cui viene l'avanzo, o -1 */
function score(L, M, s, pr, lk) {
  let e = 0;
  const std = libero(s),
    used = {},
    comb = {},
    lo = CX.lo;
  U.fill(0);
  for (const a of lo) if (a) for (const x of a) x.r = x.g;
  for (let i = 0; i < L.length;) {
    const d = L[i].day,
      g = [0, 0, 0],
      v = [0, 0, 0],
      pd = {};
    for (; i < L.length && L[i].day == d; i++) {
      const m = M[i],
        w = val(m),
        sm = L[i].k == 'c' || L[i].k == 's',
        av = lk[i] >= 0;
      if (std) {
        const [a, b] = PASTO[L[i].k],
          x = sum(w) / L[i].goal;
        for (let j = 0; j < 3; j++) v[j] += w[j];
        e += 120 * (Math.max(0, a - x, x - b) / b) ** 2;
      } else {
        const G = sum(L[i].goal);
        for (let j = 0; j < 3; j++) {
          g[j] += L[i].goal[j];
          v[j] += w[j];
        }
        e += 60 * Math.max(0, Math.abs(sum(w) / G - 1) - 0.05) ** 2;
      }
      if (!av) {
        const x = time(m.t, m.ids) - s.time;
        if (x > 0) e += 4 + 0.6 * x;
      }
      for (let k = 0; k < m.ids.length; k++) {
        if (!CX.cot[i]) {
          const q = IX[m.ids[k]];
          let gg = m.g[k] * s.people;
          if (lo[q]) {
            const dd = av ? L[lk[i]].day : d;
            for (const x of lo[q])
              if (x.r > 0 && x.d >= dd) {
                const z = Math.min(gg, x.r);
                x.r -= z;
                gg -= z;
                if (!gg) break;
              }
          }
          U[q] += gg;
        }
        if (!sm && T[m.t].i[k].ro == 'P' && I[m.ids[k]][1] > 6) {
          const id = m.ids[k];
          if (pd[id]) e += 0.8;
          pd[id] = 1;
        }
      }
      if (!av) {
        e += m.z ??= gusto(m);
        used[m.t] = (used[m.t] || 0) + 1;
        const c = (sm ? 'x' : '') + m.t + m.ids.join();
        comb[c] = (comb[c] || 0) + 1;
      }
    }
    const V = sum(v);
    if (std) {
      for (let j = 0; j < 3; j++) {
        const [a, b] = EQUILIBRIO[j],
          x = (v[j] / V) * 100;
        e += 250 * (Math.max(0, a - x, x - b) / 100) ** 2;
      }
      continue;
    }
    const G = sum(g) || 1;
    e += 600 * ((V - G) / G) ** 2;
    for (let j = 0; j < 3; j++) e += 250 * ((v[j] - g[j]) / G) ** 2;
    /* le proteine che mancano pesano di più di quelle in eccesso */
    const mp = Math.max(0, g[0] - v[0]) / g[0];
    e += (s.pri == 'prot' ? 90 : s.pri == 'costo' ? 6 : 20) * mp * mp;
  }
  e += 60 * eccessi(L, M);
  for (const k in used) {
    const sm = !/[pd]/.test(T[k].m),
      n = used[k] - (sm ? 2 : 1);
    if (n > 0) e += (s.prep ? 0.3 : sm ? 0.6 : 1.2) * n ** 1.6;
  }
  for (const k in comb) {
    const n = comb[k] - (k[0] == 'x' ? 3 : 1);
    if (n > 0) e += (k[0] == 'x' ? 0.5 : 3) * n;
  }
  let cost = CX.speso,
    waste = 0;
  for (const x of CX.vive) e += (x.w * x.r) / x.g;
  for (let i = 0; i < U.length; i++)
    if (U[i] && pr[i]) {
      const id = IDS[i],
        n = packs(id, U[i]);
      e += 0.33;
      cost += n * pr[i];
      if (FRESH[i]) waste += (n - U[i] / cf(id)) * pr[i];
    }
  const o = cost / s.budget - 1;
  e += (3 * cost + 8 * waste) / s.budget;
  if (o > 0) e += s.pri == 'costo' || std ? 5 + 400 * o + 300 * o * o : 5 + 120 * o + 150 * o * o;
  return e;
}
const prices = s => IDS.map(id => (s.home?.includes(id) ? 0 : price(id, s)));
const bare0 = m => ({ t: m.t, ids: m.ids, g: m.g });
/* cena e pranzo collegati sono due porzioni uguali: l'obiettivo è la media dei due */
const goalOf = (L, i, to) => (to >= 0 && L[i].goal.map ? L[i].goal.map((x, j) => (x + L[to].goal[j]) / 2) : L[i].goal);
/* obiettivo di un pasto corretto con lo scarto della giornata, entro il 12% della sua quota */
function rest(L, M, i, to) {
  const o = goalOf(L, i, to);
  if (!o.map) return o;
  const g = [0, 0, 0];
  L.forEach((x, j) => {
    if (x.day == L[i].day && j != i) val(M[j]).forEach((z, q) => (g[q] += x.goal[q] - z));
  });
  const t = sum(o) * 0.12;
  return o.map((z, q) => Math.max(0, z + cl(g[q], -t / 2, t / 2)));
}
const bill = (L, M, s, pr, lk) => {
  manca(L, M, s, lk);
  let c = CX.speso;
  for (let i = 0; i < U.length; i++) if (U[i] && pr[i]) c += packs(IDS[i], U[i]) * pr[i];
  return c;
};
/* se un ingrediente sfora di poco le confezioni, prova a ridurlo nelle ricette che lo permettono, ribilanciando gli altri ingredienti */
function trim(L, M, s, pr, lk, to, free, e) {
  const use = {},
    conta = () => {
      manca(L, M, s, lk);
      IDS.forEach((id, i) => (use[id] = U[i]));
    };
  conta();
  for (const id in use) {
    if (!pr[IX[id]]) continue;
    const n = packs(id, use[id]),
      over = use[id] - (n - 1) * cf(id);
    if (n < 1 || (n < 2 && !CX.lo[IX[id]]) || over > cf(id) * 0.4) continue;
    const N = [...M];
    let left = over;
    for (let r = 0; r < 20 && left > 1e-9; r++) {
      let bi = -1,
        bq = 0;
      for (const i of free) {
        const k = N[i].ids.indexOf(id);
        if (k < 0) continue;
        const [p, a] = lim(N[i].t, id);
        if (N[i].g[k] - p < a) continue;
        const q = N[i].g[k] / base(N[i].t, k, id);
        if (q > bq) {
          bq = q;
          bi = i;
        }
      }
      if (bi < 0) break;
      const m = N[bi],
        k = m.ids.indexOf(id),
        x = fit(m, goalOf(L, bi, to[bi]), id, m.g[k] - lim(m.t, id)[0]),
        c = (m.g[k] - x.g[k]) * s.people;
      N[bi] = x;
      left -= c;
      if (to[bi] >= 0) {
        N[to[bi]] = x;
        left -= c;
      }
    }
    if (left > 1e-9 || !N.every((m, i) => m == M[i] || okDose(m)))
      continue; /* accetta anche un piccolo scarto nutrizionale, se la spesa scende davvero */
    const z = score(L, N, s, pr, lk);
    if (z < e || (z < e + 0.6 && bill(L, N, s, pr, lk) < bill(L, M, s, pr, lk) - 0.01)) {
      e = z;
      N.forEach((m, i) => (M[i] = m));
      conta();
    }
  }
  return e;
}
function* attempt(s, P, L, kept, lk, to, pr) {
  const free = [],
    cache = new Map(),
    M = [];
  const F = (c, g) => {
    const k = c.t + c.ids.join() + '|' + (g.map ? Math.round(sum(g)) : g);
    let r = cache.get(k);
    if (!r) cache.set(k, (r = fit(c, g)));
    return r;
  };
  const by = {};
  for (const k in P) {
    by[k] = {};
    P[k].forEach(c => (by[k][c.t] ??= []).push(c));
    by[k] = Object.values(by[k]);
  }
  const pick = k => {
    const a = by[k][rnd(by[k].length)];
    return a[rnd(a.length)];
  };
  const put = (i, m) => {
    M[i] = m;
    if (to[i] >= 0) M[to[i]] = m;
  };
  const casa = {};
  if (CX.vive.length) {
    const w = new Set((s.lotti || []).filter(x => x.w >= 2).map(x => x.id));
    for (const k in P) casa[k] = P[k].filter(c => c.ids.some(x => w.has(x)));
  }
  L.forEach((x, i) => {
    if (kept[i]) M[i] = bare0(kept[i]);
    else if (lk[i] < 0) free.push(i);
  });
  const pool = i => (to[i] >= 0 ? 'b' : L[i].k),
    goal = L.map((x, i) => goalOf(L, i, to[i]));
  for (const i of free) put(i, F(pick(pool(i)), goal[i]));
  const sc = () => score(L, M, s, pr, lk);
  let e = sc();
  if (free.length) {
    let best = e,
      bm = [...M];
    const N = Math.min(11000, 3000 + free.length * 400);
    for (let n = 0; n < N; n++) {
      if (n % 100 == 0) yield n / N;
      const i = free[rnd(free.length)],
        old = M[i],
        te = 3 * (1 - n / N) ** 2 + 0.03;
      /* ogni tanto riprova un piatto già in menù: meno ingredienti, meno sprechi */
      let c;
      if ((L[i].k == 'c' || L[i].k == 's') && Math.random() < 0.3) {
        const j = free[rnd(free.length)];
        if (L[j].k == L[i].k) c = M[j];
      }
      const h = casa[pool(i)];
      if (!c && h?.length && Math.random() < 0.35) c = h[rnd(h.length)];
      put(i, F(c || pick(pool(i)), goal[i]));
      const z = sc();
      if (z < e || Math.random() < Math.exp((e - z) / te)) {
        e = z;
        if (e < best) {
          best = e;
          bm = [...M];
        }
      } else put(i, old);
    }
    M.splice(0, M.length, ...bm);
    e = best;
    for (let r = 0; r < 2; r++) {
      yield 1;
      for (const i of free) {
        const old = M[i];
        put(i, fit(old, rest(L, M, i, to[i])));
        const z = sc();
        if (z < e) e = z;
        else put(i, old);
      }
      e = trim(L, M, s, pr, lk, to, free, e);
    }
  }
  return { M, e, cost: bill(L, M, s, pr, lk) };
}
/* risultato in un colpo solo (test e Web Worker non disponibile) o a passi, con la fase in corso, per la schermata di attesa */
function solve(s, keep) {
  const g = solveG(s, keep);
  let r;
  while (!(r = g.next()).done);
  return r.value;
}
function* solveG(s, keep = []) {
  CX = contesto(s);
  const P = pools(s),
    n0 = counts(s),
    miss = Object.keys(MEAL).filter(k => n0[k] && !P[k].length);
  if (miss.length) return { miss, v: VER };
  TT = tetti(s, P, n0);
  const L = slots(s),
    ban = bans(s),
    pr = prices(s),
    lk = L.map(() => -1),
    to = L.map(() => -1),
    took = new Set();
  const kept = L.map(x => {
    const h = keep.find(
      m =>
        !took.has(m) && m.day == x.day && m.k == x.k && (m.cot || (!(s.vie || []).includes(chiave(m)) && m.ids.every(id => okIng(id, ban, nope(s))) && !nomina(m, parole(s))))
    );
    if (h) took.add(h);
    return h;
  });
  /* cena -> pranzo del giorno dopo: prima le coppie bloccate, poi le altre senza sovrapporle */
  const at = (d, k) => L.findIndex(x => x.day == d && x.k == k),
    pairs = [];
  for (let d = 0; d < 6; d++) {
    const a = at(d, 'd'),
      b = at(d + 1, 'p');
    if (a >= 0 && b >= 0) pairs.push([a, b, d]);
  }
  const busy = new Set(),
    join = ([a, b, d]) => {
      lk[b] = a;
      to[a] = b;
      busy.add(d);
    };
  CX.cot = kept.map(h => !!h?.cot);
  for (const x of pairs) {
    const [a, b] = x,
      A = kept[a],
      Z = kept[b];
    if (A && Z && A.to != null && Z.from != null && A.ids.join() == Z.ids.join() && A.g.join() == Z.g.join() && (A.cot || riusabile(A.t, A.ids)))
      join(x);
  }
  /* avanzi a giorni alterni e ognuno di un piatto diverso; con il meal prep intenso ogni sera possibile */
  let posti = s.prep ? 6 : distinti(P.b);
  if (s.batch && P.b.length)
    for (const x of pairs)
      if (posti > 0 && !kept[x[0]] && !kept[x[1]] && !busy.has(x[2]) && (s.prep || (!busy.has(x[2] - 1) && !busy.has(x[2] + 1)))) {
        join(x);
        posti--;
      }
  /* se la soluzione supera il budget si riprova più volte e si tiene la migliore trovata (non è un minimo dimostrato) */
  const giro = function* (primo) {
    const g = attempt(s, P, L, kept, lk, to, pr);
    let x;
    while (!(x = g.next()).done) yield primo && x.value < 1 ? (x.value < 0.4 ? 0 : 1) : 2;
    return x.value;
  };
  let r = yield* giro(1);
  for (let n = 0; n < 3 && r.cost > s.budget; n++) {
    const z = yield* giro(0);
    if (z.e < r.e) r = z;
  }
  yield 3;
  const { lotti: _1, rec: _2, pref: _3, giu: _4, vie: _5, speso: _6, ...sp } = s;
  return {
    v: VER,
    s: JSON.parse(JSON.stringify(sp)),
    L,
    meals: r.M.map((m, i) => ({
      ...bare0(m),
      k: L[i].k,
      day: L[i].day,
      u: kept[i]?.u || uid(),
      ...(kept[i] && stato(kept[i])),
      ...(lk[i] >= 0 && { from: lk[i] }),
      ...(to[i] >= 0 && { to: to[i] })
    }))
  };
}
/* tutte le sostituzioni possibili, ciascuna con la spesa ricalcolata per intero */
function alternative({ s, plan, i }) {
  const old = plan.meals[i],
    pair = old.to ?? -1;
  if (old.lock || old.cot || (pair >= 0 && plan.meals[pair].lock)) return [];
  const P = pools(s),
    pr = prices(s),
    L = plan.L,
    to = plan.meals.map(m => m.to ?? -1),
    lk = plan.meals.map(m => m.from ?? -1),
    M = plan.meals.map(bare0);
  CX = contesto(
    s,
    plan.meals.map(m => !!m.cot)
  );
  const c0 = bill(L, M, s, pr, lk);
  if (old.from != null) {
    lk[i] = -1;
    to[old.from] = -1;
  }
  TT = tetti(s, P, counts(s));
  const x0 = eccessi(L, M),
    p0 = val(old)[0] / 4,
    t0 = old.from != null ? 5 : time(old.t, old.ids);
  const F = P[pair >= 0 ? 'b' : old.k],
    k0 = chiave(old);
  let Q = F.filter(c => c.t != old.t);
  if (Q.length < 3) Q = F.filter(c => chiave(c) != k0);
  /* ciò che resta in casa dopo gli altri pasti */
  const altri = M.map((m, j) => (j == i || j == pair ? { t: m.t, ids: [], g: [] } : m));
  manca(L, altri, s, lk);
  const li = {};
  IDS.forEach((id, q) => {
    if (CX.lo[q]) li[id] = CX.lo[q].reduce((a, x) => a + (x.d >= old.day ? x.r : 0), 0);
  });
  const goal = rest(L, plan.meals, i, pair),
    O = [],
    per = s.people * (pair >= 0 ? 2 : 1);
  for (const c of Q) {
    const m = fit(c, goal);
    if (!okDose(m)) continue;
    M[i] = m;
    if (pair >= 0) M[pair] = m;
    if (eccessi(L, M) > x0) continue; /* non propone un piatto già mangiato troppe volte */
    const e = score(L, M, s, pr, lk),
      casa = m.ids.filter(id => li[id] > 0);
    O.push({
      m: bare0(m),
      e,
      d: bill(L, M, s, pr, lk) - c0,
      tm: time(m.t, m.ids),
      dt: time(m.t, m.ids) - t0,
      pro: val(m)[0] / 4,
      dp: val(m)[0] / 4 - p0,
      casa,
      uso: casa.reduce((a, id) => a + Math.min(1, li[id] / (m.g[m.ids.indexOf(id)] * per)) * (CX.lo[IX[id]].some(x => x.w >= 2) ? 3 : 1), 0),
      pref: CX.pref.has(chiave(m))
    });
  }
  return O;
}
const FILTRI = {
  tutte: (a, b) => a.e - b.e,
  eco: (a, b) => a.d - b.d || a.e - b.e,
  prot: (a, b) => b.pro - a.pro || a.e - b.e,
  veloce: (a, b) => a.tm - b.tm || a.e - b.e,
  casa: (a, b) => b.uso - a.uso || a.e - b.e,
  pref: (a, b) => a.e - b.e
};
/* un filtro mostra solo ricette davvero migliori di quella attuale per quel criterio */
const MEGLIO = { eco: x => x.d < -0.005, prot: x => x.dp >= 1, veloce: x => x.dt < 0, casa: x => x.casa.length > 0, pref: x => x.pref };
/* le prime tre, di ricette diverse tra loro */
function tre(O, f) {
  const v = new Set(),
    o = [];
  for (const x of O.filter(MEGLIO[f] || (() => true)).sort(FILTRI[f])) {
    if (v.has(x.m.t)) continue;
    v.add(x.m.t);
    o.push(x);
    if (o.length == 3) break;
  }
  return o;
}
