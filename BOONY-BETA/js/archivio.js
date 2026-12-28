/* ---------- Archivio ----------
   Tutto resta nel browser, in localStorage:
     boony              i dati in uso
     boony-copia        l'ultima copia che si è aperta senza problemi (serve se i dati si rovinano)
     boony-danneggiato  dati illeggibili messi da parte, solo se è successo
   Tutto ciò che entra (memoria del telefono o file importato) passa da pulisci(): tipi, limiti e riferimenti. */
const VERSIONE = 'Boony Beta 1.1.2';
const DATI = 11; /* versione del formato dei dati: aumenta solo se cambia la struttura */
const CHIAVE = 'boony',
  COPIA = 'boony-copia',
  ROTTI = 'boony-danneggiato';

const settimanaPiena = () => [0, 1, 2, 3, 4, 5, 6].map(() => ({ c: 1, p: 1, d: 1, s: 1 }));
const inizioS = () => ({
  budget: 60,
  people: 1,
  grid: settimanaPiena(),
  kcal: 2000,
  mac: [20, 50, 30],
  diet: 'tutto',
  all: [],
  no: [],
  time: 30,
  batch: true,
  prep: false /* meal prep intenso: più avanzi e ripetizioni */,
  pri: '' /* che cosa conta di più quando gli obiettivi non stanno insieme: 'prot' o 'costo' */,
  lib: [] /* da evitare, scritti a mano */,
  lno: [] /* non graditi, scritti a mano */,
  home: ['olio'],
  price: {},
  ev: [],
  nut: true /* falso solo nei menù salvati prima della 1.1.1, fatti a porzioni comuni */,
  por: 'normali',
  when: 'oggi',
  start: oggi(),
  bt: false,
  fmt: {},
  usa: true,
  rep: [0, 1, 2, 3, 4, 5],
  nas: false,
  xp: {}
});
let S, plan, DISP, GIU, STO, EXTRA;
let stale = false /* c'era un menù, ma non è più valido: va ricreato */,
  VEC = null /* spunte della spesa della vecchia versione, da convertire */,
  primo = true /* primo accesso */,
  salvabile = true /* il browser accetta di salvare */,
  altrove = false /* i dati sono cambiati in un'altra finestra */,
  bloccato = false; /* dati di una versione più recente: non vanno sovrascritti */
const AVVISI = []; /* messaggi da mostrare all'apertura */

/* ---------- Controllo dei dati ---------- */
const numero = (x, a, b, altrimenti) => (typeof x == 'number' && isFinite(x) && x >= a && x <= b ? x : altrimenti);
const oggetto = x => x !== null && typeof x == 'object' && !Array.isArray(x);
const lista = x => (Array.isArray(x) ? x : []);
const testoBreve = (x, n) => (typeof x == 'string' ? x.slice(0, n) : '');
const codice = x => (typeof x == 'string' && /^[a-z0-9]{1,30}$/i.test(x) ? x : uid());
const dataOk = x => typeof x == 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && iso(dataDi(x)) == x;
const noti = a => [...new Set(lista(a).filter(x => Object.hasOwn(I, x)))];
/* tiene solo le voci { ingrediente: valore } riconosciute */
const perIngrediente = (o, f) =>
  Object.fromEntries(
    Object.entries(oggetto(o) ? o : {})
      .filter(([id]) => Object.hasOwn(I, id))
      .map(([id, x]) => [id, f(x)])
      .filter(([, x]) => x != null)
  );
/* ricetta: modello, ingredienti e dosi */
function ricettaOk(m) {
  return (
    oggetto(m) &&
    Object.hasOwn(T, m.t) &&
    Array.isArray(m.ids) &&
    Array.isArray(m.g) &&
    m.ids.length == T[m.t].i.length &&
    m.g.length == m.ids.length &&
    m.ids.every(x => Object.hasOwn(I, x)) &&
    m.g.every(x => numero(x, 0.1, 5000) != null)
  );
}
const ricette = a =>
  lista(a)
    .filter(ricettaOk)
    .map(m => ({ t: m.t, ids: m.ids, g: m.g, k: MEAL[m.k] ? m.k : 'p' }));

/* parole scritte a mano: solo lettere, numeri, spazi e apostrofi */
const libera = x => testoBreve(x, 30).replace(/[^\p{L}\p{N}’' -]/gu, '').replace(/\s+/g, ' ').trim();
const libere = a => [...new Set(lista(a).map(libera).filter(x => piano(x).length > 1))].slice(0, 30);
function pulisciS(o) {
  const b = inizioS();
  if (!oggetto(o)) return b;
  const si = (x, d) => (typeof x == 'boolean' ? x : d),
    mac = lista(o.mac);
  return {
    budget: numero(o.budget, 5, 2000, b.budget),
    people: Math.round(numero(o.people, 1, 8, 1)),
    grid: b.grid.map((g, d) => {
      const x = lista(o.grid)[d];
      return oggetto(x) ? Object.fromEntries(['c', 'p', 'd', 's'].map(k => [k, Math.round(numero(x[k], 0, 2, 0))])) : g;
    }),
    kcal: numero(o.kcal, 1200, 4500, b.kcal),
    mac: mac.length == 3 && mac.every((x, j) => numero(x, MAC[j][3], MAC[j][4]) != null) && Math.abs(sum(mac) - 100) < 0.05 ? [...mac] : b.mac,
    diet: DIET.some(d => d[0] == o.diet) ? o.diet : b.diet,
    all: ALL.map(a => a[0]).filter(x => lista(o.all).includes(x)),
    no: noti(o.no),
    time: numero(o.time, 5, 120, b.time),
    batch: si(o.batch, true),
    prep: si(o.prep, false),
    pri: ['prot', 'costo'].includes(o.pri) ? o.pri : '',
    lib: libere(o.lib),
    lno: libere(o.lno),
    home: Array.isArray(o.home) ? noti(o.home) : b.home,
    price: perIngrediente(o.price, x => numero(x, 0.01, 1000)),
    ev: noti(o.ev),
    nut: si(o.nut, false),
    por: Object.hasOwn(PORZIONI, o.por) ? o.por : b.por,
    when: ['oggi', 'domani', 'lun', 'data'].includes(o.when) ? o.when : b.when,
    start: dataOk(o.start) ? o.start : '',
    bt: si(o.bt, false),
    fmt: perIngrediente(o.fmt, x => numero(x, 5, 20000)),
    usa: si(o.usa, true),
    rep: [...lista(o.rep)].sort().join() == '0,1,2,3,4,5' ? [...o.rep] : b.rep,
    nas: si(o.nas, false),
    xp: Object.fromEntries(
      Object.entries(oggetto(o.xp) ? o.xp : {})
        .filter(([n, x]) => n && n != '__proto__' && oggetto(x))
        .slice(-60)
        .map(([n, x]) => [n.slice(0, 40), { e: numero(x.e, 0, 1000, 0), rep: Math.round(numero(x.rep, 0, 5, 5)) }])
    )
  };
}
const pulisciLotto = x =>
  oggetto(x) && Object.hasOwn(I, x.id) && numero(x.g, 1e-6, 1e6) != null
    ? { u: codice(x.u), id: x.id, g: x.g, ...(dataOk(x.scad) && { scad: x.scad }), ...(x.prima && { prima: true }), ...(x.open && { open: true }) }
    : null;
function pulisciCot(c) {
  if (!oggetto(c)) return null;
  const d = dataOk(c.d) ? { d: c.d } : {};
  if (c.da) return { da: codice(c.da), ...d };
  return {
    uso: lista(c.uso)
      .map(x => [pulisciLotto(lista(x)[0]), numero(lista(x)[1], 0, 1e6)])
      .filter(x => x[0] && x[1] != null),
    ...d
  };
}
/* restituisce il menù controllato, oppure null se va ricreato */
function pulisciPlan(p) {
  if (!oggetto(p) || p.v != VER) return null;
  if (Array.isArray(p.miss)) return { v: VER, miss: p.miss.filter(k => MEAL[k]) };
  const M = lista(p.meals),
    L = lista(p.L),
    s = { ...pulisciS(p.s) };
  if (!s.start || M.length != L.length || M.length > 35) return null;
  if (!M.every((m, i) => ricettaOk(m) && MEAL[m.k] && [0, 1, 2, 3, 4, 5, 6].includes(m.day) && oggetto(L[i]) && L[i].k == m.k && L[i].day == m.day))
    return null;
  const obiettivo = g => numero(g, 0.1, 3) ?? (lista(g).length == 3 && g.every(x => numero(x, 0, 5000) != null) ? g : null);
  if (!L.every(x => obiettivo(x.goal) != null)) return null;
  const meals = M.map(m => {
    const c = pulisciCot(m.cot);
    return {
      t: m.t,
      ids: m.ids,
      g: m.g,
      k: m.k,
      day: m.day,
      u: codice(m.u),
      ...(m.lock && { lock: true }),
      ...(m.ok && { ok: true }),
      ...(c && { cot: c })
    };
  });
  /* collegamenti cena -> pranzo: solo se reciproci e uguali */
  M.forEach((m, i) => {
    const z = M[m.to];
    if (z && z.from === i && z.day > m.day && z.ids.join() == m.ids.join() && z.g.join() == m.g.join()) {
      meals[i].to = m.to;
      meals[m.to].from = i;
    }
  });
  const voce = x => (oggetto(x) && numero(x.g, 0, 1e6) != null ? { n: numero(x.n, 0, 1e4, 1), g: x.g, e: numero(x.e, 0, 1e4, 0) } : null);
  return {
    v: VER,
    s,
    L: L.map(x => ({ k: x.k, day: x.day, goal: x.goal })),
    meals,
    ...(p.cart && {
      cart: perIngrediente(p.cart, voce),
      buy: perIngrediente(
        p.buy,
        x => voce(x) && { ...voce(x), l: lista(x.l).filter(y => lista(y).length == 2 && typeof y[0] == 'string' && numero(y[1], 0, 1e6) != null) }
      )
    }),
    fuori: lista(p.fuori)
      .filter(x => oggetto(x) && MEAL[x.k] && [0, 1, 2, 3, 4, 5, 6].includes(x.day))
      .map(x => ({ day: x.day, k: x.k })),
    av: lista(p.av)
      .filter(ricettaOk)
      .map(x => ({
        u: codice(x.u),
        ...(x.da && { da: codice(x.da) }),
        t: x.t,
        ids: x.ids,
        g: x.g,
        q: numero(x.q, 1, 8, 1),
        ...(dataOk(x.d) && { d: x.d })
      })),
    ...(numero(p.eff, 0, 1e4) != null && { eff: p.eff })
  };
}
function pulisciStorico(w) {
  if (!oggetto(w) || !dataOk(w.s0) || !Array.isArray(w.meals)) return null;
  const s = pulisciS(w.s);
  return {
    u: codice(w.u),
    s0: w.s0,
    cost: numero(w.cost, 0, 1e5, 0),
    extra: numero(w.extra, 0, 1e5, 0),
    eff: numero(w.eff, 0, 1e4, null),
    s: Object.fromEntries(STORICO_S.map(k => [k, s[k]])),
    meals: w.meals
      .filter(m => oggetto(m) && MEAL[m.k] && [0, 1, 2, 3, 4, 5, 6].includes(m.day) && Array.isArray(m.ids) && Array.isArray(m.g))
      .slice(0, 40)
      .map(m => ({
        t: numero(m.t, 0, 999, -1),
        ids: m.ids.map(x => testoBreve(x, 20)),
        g: m.g.map(x => numero(x, 0, 5000, 0)),
        k: m.k,
        day: m.day,
        n: testoBreve(m.n, 200),
        ...(m.ok && { ok: 1 }),
        ...(m.cot && { cot: 1 }),
        ...(numero(m.from, 0, 40) != null && { from: m.from }),
        ...(numero(m.to, 0, 40) != null && { to: m.to })
      }))
  };
}
const STORICO_S = ['budget', 'people', 'diet', 'all', 'ev', 'no', 'time', 'nut', 'kcal', 'por', 'batch', 'lib', 'lno'];

/* controlla tutto e porta i dati delle versioni precedenti nel formato attuale. Errore: 'futuro' o 'struttura' */
function pulisci(o) {
  if (!oggetto(o) || !oggetto(o.S)) throw new Error('struttura');
  if (numero(o.dati, 0, 1e6, 0) > DATI) throw new Error('futuro');
  const r = { S: pulisciS(o.S), disp: [], giu: {}, sto: [], extra: [], plan: null, vecchi: null, scartati: 0 },
    filtra = (a, f) => {
      const x = lista(a).map(f).filter(Boolean);
      r.scartati += lista(a).length - x.length;
      return x;
    };
  let p = o.plan;
  /* prima della fase 2 non c'era la data: la settimana parte dal lunedì in corso e restano calorie e macronutrienti scelti */
  if (!r.S.start) {
    r.S.start = oggi();
    if (oggetto(p)) {
      r.S.start = piu(oggi(), -gs(oggi()));
      r.S.bt = true;
      r.S.when = 'data';
      if (oggetto(p.s)) p = { ...p, s: { ...p.s, start: r.S.start } };
    }
  }
  /* le calorie sono sempre attive per i menù nuovi; quello salvato resta com'era */
  r.S.nut = true;
  r.plan = p ? pulisciPlan(p) : null;
  r.disp = filtra(o.disp, pulisciLotto);
  const g = oggetto(o.giu) ? o.giu : {};
  for (const k of ['pref', 'giu', 'vie']) {
    r.giu[k] = ricette(g[k]);
    r.scartati += lista(g[k]).length - r.giu[k].length;
  }
  r.sto = filtra(o.sto, pulisciStorico).slice(0, 26);
  r.extra = filtra(o.extra, x =>
    oggetto(x) && testoBreve(x.n, 40).trim()
      ? {
          u: codice(x.u),
          n: testoBreve(x.n, 40),
          e: numero(x.e, 0, 1000, 0),
          q: Math.round(numero(x.q, 1, 20, 1)),
          rep: Math.round(numero(x.rep, 0, 5, 5)),
          ...(x.ok && { ok: true })
        }
      : null
  );
  r.daRifare = !!p && !r.plan;
  /* prima della fase 3: le spunte diventano carrello, i pasti fatti diventano preparati e mangiati, senza scalare nulla */
  if (r.plan && !r.plan.miss) {
    const M = r.plan.meals;
    M.forEach(m => {
      if (!m.ok || m.cot) return;
      const c = m.from != null ? M[m.from] : m;
      c.cot ??= { uso: [] };
      if (c.to != null) M[c.to].cot = { da: c.u };
    });
    if (!r.plan.cart) {
      r.plan.cart = {};
      r.plan.buy = {};
      r.vecchi = oggetto(o.done) ? o.done : {};
    }
    /* avanzi automatici non più ammessi (insalate fredde, tofu, soia): il pranzo diventa un piatto da cucinare */
    M.forEach(m => {
      if (m.to == null || m.cot || riusabile(m.t, m.ids)) return;
      delete M[m.to].from;
      delete m.to;
      r.scollegati = true;
    });
  }
  return r;
}
function usa(r) {
  S = r.S;
  plan = r.plan;
  DISP = r.disp;
  GIU = r.giu;
  STO = r.sto;
  EXTRA = r.extra;
  VEC = r.vecchi;
  stale = r.daRifare;
}
const vuotaTutto = () =>
  usa({ S: inizioS(), plan: null, disp: [], giu: { pref: [], giu: [], vie: [] }, sto: [], extra: [], vecchi: null, daRifare: false });

/* ---------- Lettura all'apertura ---------- */
function carica() {
  vuotaTutto();
  let grezzo = null;
  try {
    grezzo = localStorage.getItem(CHIAVE);
    localStorage.setItem('boony-prova', '1');
    localStorage.removeItem('boony-prova');
  } catch (e) {
    /* memoria piena: si può ancora leggere; memoria vietata: si lavora senza salvare */
    salvabile = false;
    AVVISI.push('Il browser non mi lascia salvare: quello che fai ora si perde quando chiudi.');
  }
  if (!grezzo) return;
  try {
    const r = pulisci(JSON.parse(grezzo));
    usa(r);
    primo = false;
    if (r.scollegati) AVVISI.push('Alcuni pranzi non sono più avanzi automatici: ora si cucinano a parte.');
    try {
      localStorage.setItem(COPIA, grezzo);
    } catch (e) {}
    return;
  } catch (e) {
    if (e.message == 'futuro') {
      bloccato = true;
      AVVISI.push('Questi dati arrivano da una versione più recente di Boony. Non li tocco: chiudi e riapri l’app per aggiornarla.');
      return;
    }
  }
  /* dati rovinati: si mettono da parte e si prova con l'ultima copia buona */
  try {
    localStorage.setItem(ROTTI, grezzo);
  } catch (e) {}
  try {
    usa(pulisci(JSON.parse(localStorage.getItem(COPIA))));
    primo = false;
    AVVISI.push('I dati erano danneggiati: ho ripreso l’ultima copia buona.');
  } catch (e) {
    vuotaTutto();
    AVVISI.push('I dati salvati erano danneggiati e non sono riuscita a recuperarli. Se hai un file esportato, importalo da Preferenze.');
  }
}

/* ---------- Salvataggio ---------- */
const fotografia = () => ({ S: edit ? back : S, plan, disp: DISP, giu: GIU, sto: STO, extra: EXTRA });
let ultimoAvviso = 0;
function save() {
  if (bloccato || altrove) return false;
  const x = JSON.stringify({ app: 'boony', dati: DATI, ...fotografia() });
  for (const prova of [1, 2]) {
    try {
      localStorage.setItem(CHIAVE, x);
      salvabile = true;
      return true;
    } catch (e) {
      /* spazio finito: la copia di sicurezza è la prima cosa a cui rinunciare */
      try {
        if (prova == 1) [COPIA, ROTTI].forEach(k => localStorage.removeItem(k));
      } catch (_) {}
    }
  }
  salvabile = false;
  if (Date.now() - ultimoAvviso > 20000) {
    ultimoAvviso = Date.now();
    setTimeout(() => toast('Non riesco a salvare: esporta i dati da Preferenze'));
  }
  return false;
}
/* mentre si trascina un cursore si salva una volta sola, alla fine */
let attesa = null;
const salvaDopo = () => {
  clearTimeout(attesa);
  attesa = setTimeout(() => {
    attesa = null;
    save();
  }, 300);
};

/* ---------- Esportazione, importazione, cancellazione ---------- */
const esportazione = () =>
  JSON.stringify(
    { app: 'boony', tipo: 'esportazione', versione: VERSIONE, dati: DATI, creato: new Date().toISOString(), contenuto: fotografia() },
    null,
    1
  );
/* controlla un file senza toccare i dati attuali. Restituisce {r} oppure {errore} */
function leggiFile(testo) {
  let o;
  try {
    o = JSON.parse(testo);
  } catch (e) {
    return { errore: 'Il file non è leggibile: non è un’esportazione di Boony, oppure è incompleto.' };
  }
  if (!oggetto(o) || o.app != 'boony' || !oggetto(o.contenuto)) return { errore: 'Questo file non è un’esportazione di Boony.' };
  try {
    return { r: pulisci({ ...o.contenuto, dati: o.dati }), creato: testoBreve(o.creato, 10) };
  } catch (e) {
    return {
      errore:
        e.message == 'futuro'
          ? 'Il file arriva da una versione più recente di Boony: aggiorna l’app e riprova.'
          : 'Il file è di Boony ma la struttura non è valida.'
    };
  }
}
function cancellaTutto() {
  clearTimeout(attesa);
  [CHIAVE, COPIA, ROTTI].forEach(k => {
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  });
  vuotaTutto();
}
carica();
