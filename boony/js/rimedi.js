/* ---------- Compromessi ----------
   Quando budget, proteine, calorie e tempo non stanno insieme, Boony prova davvero menù diversi e propone quelli utili.
   Ogni proposta è un menù già calcolato: ciò che si legge è ciò che si ottiene con "Applica". */
const RM = { problemi: null, costo: null };
const firma = () => JSON.stringify([plan.meals.map(m => [m.u, m.ids, m.g, !!m.cot, !!m.ok, !!m.lock]), plan.s.budget, plan.s.mac, plan.s.time, totali().tot]);
/* che cosa non torna nel menù attuale */
function problemi(t = stats()) {
  const s = plan.s,
    tot = totali().tot,
    max = Math.max(0, ...plan.meals.filter(m => m.from == null).map(tm));
  return {
    tot,
    max,
    pro: t.v[0] / 4,
    kcal: sum(t.v),
    costo: tot > s.budget + 0.005,
    prot: !t.std && t.v[0] / t.g[0] < 0.93,
    cal: !t.std && Math.abs(sum(t.v) / sum(t.g) - 1) > 0.07,
    tempo: max > s.time
  };
}
const ceNe = x => x.costo || x.prot || x.cal || x.tempo;
/* calcola qualcosa come se il menù fosse un altro */
function come(p, f) {
  const vero = plan;
  plan = p;
  try {
    return f();
  } finally {
    plan = vero;
  }
}
const arr = (x, p) => Math.ceil(x / p - 1e-9) * p;
/* porta gli obiettivi a ciò che il menù raggiunge davvero e descrive che cosa cambia */
function proposta(p, prima, resta) {
  return come(p, () => {
    const s = p.s,
      x = problemi(),
      v = stats().v,
      o = { ...x, plan: p, set: {} },
      T0 = [];
    if (x.costo || s.budget != prima.budget) o.set.budget = Math.max(prima.budget, arr(x.tot, 5));
    if (x.prot || x.cal) {
      const mac = v.map(z => Math.round((z / sum(v)) * 1000) / 10);
      mac[1] = Math.round((100 - mac[0] - mac[2]) * 10) / 10;
      if (mac.every((z, j) => z >= MAC[j][3] && z <= MAC[j][4])) o.set.mac = mac;
      if (x.cal) o.set.kcal = cl(Math.round(sum(v) / 50) * 50, 1200, 4500);
    }
    if (x.tempo || s.time != prima.time) o.set.time = Math.max(prima.time, x.max);
    if (s.prep != !!prima.prep) o.set.prep = s.prep;
    if (s.batch != prima.batch) o.set.batch = s.batch;
    if (o.set.time == prima.time) delete o.set.time;
    if (o.set.budget == prima.budget) delete o.set.budget;
    Object.assign(s, { budget: prima.budget, time: prima.time }, o.set);
    const N = slots(s);
    p.L = p.L.map((l, i) => ({ ...l, goal: N[i].goal }));
    if (o.set.budget) T0.push(`budget a ${s.budget.toLocaleString('it-IT')} €`);
    else if (resta) T0.push(`resta a ${s.budget.toLocaleString('it-IT')} €`);
    if (o.set.mac && x.prot) T0.push(`proteine a ${int(x.pro)} g`);
    if (o.set.kcal) T0.push(`${int(s.kcal)} kcal`);
    if (o.set.time) T0.push(`fino a ${s.time} min a pasto`);
    if (o.set.prep) T0.push('meal prep intenso');
    o.nome = cap(T0.join(', ') || 'stessi obiettivi, altre ricette').replace(/ (€|g|min|kcal)(?![a-z])/g, '\u00a0$1');
    return o;
  });
}
/* stessa settimana con altri vincoli; tiene ciò che è passato, bloccato, preparato o mangiato */
async function prova(ch, tieni = () => false) {
  const s = { ...plan.s, grid: plan.s.grid.map(g => ({ ...g })), ...ch },
    og = giorni(s.start, oggi()),
    keep = plan.meals.filter(m => m.day < og || m.lock || m.cot || m.ok || tieni(m)),
    extra = totali().extra,
    { cart, buy, eff, av, fuori } = plan,
    e = await creaMenu({ ...conDati(s, cart), speso: speso() + extra }, keep, () => {});
  return e.miss ? null : Object.assign(e, { cart, buy, eff, av, fuori });
}
async function cercaRimedi(tipo) {
  const k = firma();
  if (RM[tipo]?.k == k) return;
  const giro = (RM[tipo] = { k, L: null }),
    s = plan.s,
    x = problemi(),
    std = libero(s),
    dopo = [15, 20, 30, 45].find(t => t > s.time),
    L = [],
    aggiungi = async (ch, f) => {
      if (RM[tipo] !== giro) return;
      const p = await prova(ch, f);
      if (!p || RM[tipo] !== giro) return;
      const o = proposta(p, s, x.costo && ch.budget == null);
      /* resta solo se migliora qualcosa rispetto al menù attuale e alle altre proposte */
      const meglio = x.costo && tipo == 'costo' ? o.tot < x.tot * 0.985 : (x.costo && o.tot < x.tot * 0.985) || (x.prot && o.pro > x.pro + 4);
      if (meglio && !L.some(y => y.tot <= o.tot + 1 && y.pro >= o.pro - 3)) L.push(o);
    };
  const piuTempo = dopo && { time: dopo };
  if (tipo == 'costo') {
    /* prima solo i piatti più cari, poi tutto il menù, poi il meal prep */
    const pr = m => m.ids.reduce((a, id, i) => a + (S.home.includes(id) ? 0 : (price(id, S) / cf(id)) * m.g[i]), 0),
      cari = new Set(
        plan.meals
          .filter(m => m.from == null && m.to == null)
          .sort((a, b) => pr(b) - pr(a))
          .slice(0, 5)
          .map(m => m.u)
      );
    await aggiungi({ pri: 'costo' }, m => !cari.has(m.u));
    await aggiungi({ pri: 'costo' });
    await aggiungi({ pri: 'costo', prep: true, batch: true, time: Math.max(s.time, 30) });
  } else if (x.costo || x.prot) {
    if (x.prot) await aggiungi({ pri: 'prot', budget: Math.max(s.budget, x.tot) * 1.35 });
    if (x.costo) await aggiungi({ pri: 'costo' });
    if (piuTempo) await aggiungi({ ...piuTempo, pri: x.prot ? 'prot' : 'costo' });
    if (x.costo && L.length < 3) await aggiungi({ pri: 'costo', prep: true, batch: true, time: Math.max(s.time, 30) });
    if (x.prot && !x.costo) await aggiungi({ pri: 'prot' });
  }
  if (RM[tipo] !== giro) return;
  giro.L = L.slice(0, 3);
  if (ceNe(x)) giro.tieni = proposta(JSON.parse(JSON.stringify(plan)), s, false);
  const e = $('rim-' + tipo);
  if (e) e.innerHTML = rimediHtml(tipo);
}
function rimediHtml(tipo) {
  const z = RM[tipo];
  if (!z?.L) return `<p class="cerco" role="status">Provo altri menù per trovare un compromesso…</p>`;
  const dati = o =>
      [`spesa ${eur(o.tot)}`, !libero(plan.s) && `${int(o.pro)} g di proteine`, `al massimo ${o.max} min`]
        .filter(Boolean)
        .join(', '),
    b = (o, i, c, t) =>
      `<button class="rim ${c}" id="ri-${tipo}-${i}" data-a="applicaRim" data-v="${tipo},${i}"><span><b>${t || o.nome}</b><small class="n">${cap(dati(o))}</small></span><i>Applica</i></button>`;
  return `${z.L.length ? z.L.map((o, i) => b(o, i, '')).join('') : `<p class="cerco">${tipo == 'costo' ? 'Non trovo un menù più economico con le tue scelte.' : 'Non trovo un menù migliore con queste scelte.'} Puoi togliere qualche pasto o qualche esclusione dalle Preferenze.</p>`}${z.tieni ? b(z.tieni, 'tieni', 'sec', 'Tieni questo menù: ' + z.tieni.nome[0].toLowerCase() + z.tieni.nome.slice(1)) : ''}`;
}
function applicaRimedio(v) {
  const [tipo, i] = v.split(','),
    z = RM[tipo],
    o = i == 'tieni' ? z?.tieni : z?.L?.[i];
  if (!o) return;
  if (z.k != firma()) {
    RM[tipo] = null;
    draw();
    return toast('Il menù è cambiato: rifaccio i conti');
  }
  const prima = snap();
  $('dlg').close();
  plan = JSON.parse(JSON.stringify(o.plan));
  Object.assign(S, o.set, { pri: plan.s.pri || '' }, o.set.budget && { bt: true });
  RM.problemi = RM.costo = null;
  ricorda('Compromesso applicato', prima);
  ult = performance.now();
  save();
  draw(1);
  toast(o.nome + ': fatto', 1);
}
/* riquadro nelle schermate: cerca da solo dopo la generazione, altrove a richiesta */
const pannello = subito => {
  const pronto = RM.problemi?.k == firma();
  if (subito && !pronto) setTimeout(() => plan && !plan.miss && cercaRimedi('problemi'));
  return `<div class="rimedi"><h3>Come vuoi risolvere?</h3>${libero(plan.s) ? '' : '<p class="soft">Proteine al giorno, a persona. Costo totale della settimana.</p>'}<div id="rim-problemi">${pronto || subito ? rimediHtml('problemi') : `<button class="btn" id="cercarim" data-a="cercaRim">Proponi soluzioni</button>`}</div></div>`;
};
function riduciCosto() {
  foglio(
    `<h2 id="dlgt">Riduci costo</h2><p class="soft">Ora la spesa è ${eur(totali().tot)}, il budget ${eur(plan.s.budget)}. Le esclusioni restano valide.</p><div class="rimedi" id="rim-costo">${rimediHtml(RM.costo?.k == firma() ? 'costo' : '')}</div>`
  );
  cercaRimedi('costo');
}
