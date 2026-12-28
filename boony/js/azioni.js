/* il sorriso di Boony quando finisci qualcosa */
function yay(t, p) {
  $('dlg').close();
  $('yay')?.remove();
  const e = document.createElement('div');
  e.id = 'yay';
  e.setAttribute('role', 'status');
  e.innerHTML = `<span class="logo" aria-hidden="true"><i></i><i></i></span><svg class="sm" viewBox="0 0 120 40" aria-hidden="true"><path d="M8 8Q60 52 112 8"/></svg><h2>${t}</h2><p>${p}</p>`;
  e.onclick = () => e.remove();
  document.body.append(e);
  setTimeout(() => e.remove(), 2800);
}
let tt;
const TO = $('toast'),
  PILA = [];
/* azione: 1 per Annulla, oppure [testo, comando] */
function toast(s, azione) {
  const [testo, comando] = azione === 1 ? ['Annulla', 'undo'] : azione || [];
  TO.innerHTML = `<span>${s}</span>${testo ? `<button data-a="${comando}">${testo}</button>` : ''}`;
  ($('dlg').open ? $('dlg') : document.body).append(TO);
  TO.hidden = false;
  clearTimeout(tt);
  tt = setTimeout(() => (TO.hidden = true), comando == 'undo' ? 7000 : comando ? 15000 : Math.max(2600, s.length * 60));
}
/* ogni operazione lascia una copia dello stato precedente: Annulla torna esattamente lì */
const snap = () => JSON.stringify(fotografia()),
  ricorda = (l, s) => {
    PILA.push({ l, s });
    if (PILA.length > 20) PILA.shift();
  };
function fai(l, f, msg) {
  const o = snap(),
    r = f();
  if (r === false || snap() == o) return false;
  ricorda(l, o);
  ult = performance.now();
  save();
  draw();
  if (msg !== null) toast(msg || l, 1);
  return true;
}
function annulla() {
  const z = PILA.pop();
  if (!z) return;
  const o = JSON.parse(z.s);
  plan = o.plan;
  DISP = o.disp;
  GIU = o.giu;
  STO = o.sto;
  EXTRA = o.extra;
  if (edit) {
    back = o.S;
    ['home', 'price', 'fmt', 'rep', 'nas', 'xp'].forEach(k => (S[k] = o.S[k]));
  } else S = o.S;
  TO.hidden = true;
  $('dlg').close();
  if (step == 'pronto') {
    step = null;
    view = 'piano';
  }
  if (!plan && step == null) step = 0;
  save();
  draw();
  toast('Annullato: ' + z.l.toLowerCase());
}
/* impostazioni che valgono subito, anche mentre si sta modificando altro */
const setS = (k, v) => {
  S[k] = v;
  if (edit) back[k] = v;
};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- Generazione: i messaggi seguono le fasi vere del calcolo, senza attese aggiunte ---------- */
const FASI = ['Scelgo le ricette per te.', 'Organizzo la tua settimana.', 'Controllo il budget.', 'Preparo la lista della spesa.'];
/* o.giorni: rifà solo quei giorni; o.rimetti: [giorno,pasto]; o.da: riusa una settimana passata; altrimenti tutto dalle preferenze.
   Nella stessa settimana restano i pasti passati, bloccati, preparati o mangiati, il carrello e gli acquisti. */
async function build(o = {}) {
  if (lavoro) return;
  lavoro = true;
  $('dlg').close();
  const prima = o.prima || snap(),
    v = plan && !plan.miss ? plan : null,
    resta = o.giorni || o.rimetti;
  if (!resta && S.start < oggi() && (!v || v.s.start != S.start || giorni(S.start, oggi()) > 6)) {
    S.start = oggi();
    S.when = 'oggi';
  }
  const stessa = v && (resta || v.s.start == S.start),
    og = v ? giorni(v.s.start, oggi()) : 0,
    fermi = m => m.lock || m.cot || m.ok;
  let s,
    keep,
    fuori = stessa ? v.fuori || [] : [];
  if (resta) {
    s = { ...plan.s, grid: plan.s.grid.map(g => ({ ...g })) };
    keep = o.rimetti ? v.meals : v.meals.filter(m => !o.giorni.includes(m.day) || fermi(m));
    if (o.rimetti) {
      const [d, k] = o.rimetti;
      s.grid[d][k]++;
      fuori = fuori.filter(x => !(x.day == d && x.k == k));
    }
  } else {
    s = settimana(S);
    s.grid = s.grid.map(g => ({ ...g }));
    if (o.da) {
      s.grid = s.grid.map((_, d) => {
        const g = vuoto();
        o.da.meals.forEach(m => {
          if (m.day == d) g[m.k]++;
        });
        return g;
      });
      fuori = [];
    }
    if (o.pasti) fuori = [];
    fuori.forEach(x => {
      if (s.grid[x.day][x.k]) s.grid[x.day][x.k]--;
    });
    /* le ricette bloccate restano nello stesso giorno della settimana, anche se cambia la data di inizio */
    keep = stessa
      ? v.meals.filter(m => fermi(m) || (m.day < og && !o.da))
      : v && !o.da
        ? v.meals.filter(m => m.lock).map(({ cot, ok, u, ...m }) => ({ ...m, day: (gs(v.s.start) + m.day - gs(S.start) + 7) % 7 }))
        : [];
    if (stessa)
      s.grid.forEach((g, d) => {
        for (const k in g) g[k] = Math.max(g[k], keep.filter(m => m.day == d && m.k == k && (m.cot || m.ok)).length);
      });
    if (o.da) keep = [...keep, ...o.da.meals.filter(vale).map(({ ok, cot, n, ...m }) => m)];
    keep.sort((a, b) => !!b.cot - !!a.cot);
  }
  document.body.classList.remove('scuro');
  app.innerHTML = `<div class="wait"><svg viewBox="0 0 160 150" aria-hidden="true"><g class="giu">${['pomo', 'brocc', 'caro', 'mozz'].map((g, i) => `<g class="g${i}">${at(G[g], 44 + i * 24, 58, 1.3)}</g>`).join('')}</g><path d="M18 66H142C142 108 116 136 80 136S18 108 18 66Z" fill="#d6ea87"/><g fill="#fff" stroke="#143c27" stroke-width="6"><circle cx="62" cy="92" r="12"/><circle cx="98" cy="92" r="12"/></g><g class="occhi" fill="#f2744c"><circle cx="62" cy="92" r="5.500"/><circle cx="98" cy="92" r="5.500"/></g><path d="M66 114Q80 125 94 114" fill="none" stroke="#143c27" stroke-width="5" stroke-linecap="round"/></svg><h1 role="status" id="fase">${FASI[0]}</h1><div class="fasi" aria-hidden="true">${FASI.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div></div>`;
  scrollTo(0, 0);
  await respira();
  await respira();
  if (v && !stessa) archivia();
  const esito = await creaMenu({ ...conDati(s, stessa ? v.cart : null), speso: stessa ? speso() : 0 }, keep, f => {
    if (!$('fase')) return;
    $('fase').textContent = FASI[f];
    document.querySelectorAll('.fasi i').forEach((e, i) => e.classList.toggle('on', i <= f));
  });
  lavoro = false;
  if (esito.miss && resta) {
    draw();
    return toast('Con questi vincoli non trovo ricette per quel pasto');
  }
  plan = esito;
  if (!plan.miss)
    Object.assign(plan, stessa ? { cart: v.cart, buy: v.buy, eff: v.eff, av: v.av, fuori } : { cart: {}, buy: {}, fuori, av: o.av || [] });
  if (v) ricorda(o.l || 'Menù aggiornato', prima);
  edit = false;
  back = null;
  RM.problemi = RM.costo = null;
  pers = false;
  pag = null;
  aperti.clear();
  more = false;
  cercato = { ev: '', no: '' };
  if (!resta) {
    day = oggiIx();
    view = 'oggi';
  }
  step = plan.miss || resta ? null : 'pronto';
  save();
  draw(1);
  if (v && !plan.miss) toast(o.l || 'Menù aggiornato', 1);
}
/* prima di cambiare settimana: niente viene scalato o messo in dispensa senza chiederlo */
function nuovaSett(o) {
  const prima = snap(),
    v = plan && !plan.miss ? plan : null,
    st = o.start || S.start,
    stessa = v && v.s.start == st && giorni(st, oggi()) < 7;
  const via = () => {
    if (o.start) {
      S.start = o.start;
      S.when = o.when;
    }
    build({
      ...o,
      prima,
      av:
        v && (v.av || []).concat(v.meals.filter(m => m.cot && !m.ok).map(m => ({ u: m.u, da: m.cot.da, t: m.t, ids: m.ids, g: m.g, q: v.s.people })))
    });
  };
  if (!v || stessa) return via();
  const og = giorni(v.s.start, oggi()),
    L = v.meals
      .map((m, i) => i)
      .filter(
        i =>
          v.meals[i].day < og && v.meals[i].from == null && !v.meals[i].cot && Object.keys(serve(i)).some(id => !S.home.includes(id) && giaIn(id) > 0)
      ),
    n = Object.keys(v.cart).length;
  const due = () =>
    n
      ? chiedi(
          'E la spesa nel carrello?',
          `${n == 1 ? 'C’è ancora un prodotto preso' : `Ci sono ancora ${n} prodotti presi`}. Se ${n == 1 ? 'l’hai' : 'li hai'} in casa, ne tengo conto nel nuovo menù.`,
          [
            [
              'Metti in dispensa',
              () => {
                riponi();
                via();
              }
            ],
            [n == 1 ? 'Non ce l’ho più' : 'Non li ho più', via]
          ]
        )
      : via();
  if (L.length)
    chiedi(
      'Hai cucinato queste ricette?',
      `Non le hai segnate come preparate: ${L.slice(0, 4)
        .map(i => title(v.meals[i]))
        .join(', ')}${L.length > 4 ? ` e altre ${L.length - 4}` : ''}.`,
      [
        [
          'Sì, scala gli ingredienti',
          () => {
            L.forEach(cuoci);
            due();
          }
        ],
        ['No, ho ancora tutto', due]
      ]
    );
  else due();
}
function goTo(v) {
  view = v;
  pag = null;
  try {
    history.pushState(null, '', '#' + v);
  } catch (e) {}
  draw(1);
}
function setMac(j, x) {
  const [a, b] = [0, 1, 2].filter(k => k != j),
    lo = k => MAC[k][3],
    hi = k => MAC[k][4];
  x = cl(x, Math.max(lo(j), 100 - hi(a) - hi(b)), Math.min(hi(j), 100 - lo(a) - lo(b)));
  /* un decimale basta per scrivere i grammi esatti */
  const d = z => Math.round(z * 10) / 10;
  x = d(x);
  const r = d(100 - x),
    y = d(cl((r * S.mac[a]) / (S.mac[a] + S.mac[b]), Math.max(lo(a), r - hi(b)), Math.min(hi(a), r - lo(b))));
  S.mac = [0, 0, 0].map((_, k) => (k == j ? x : k == a ? y : d(r - y)));
  S.pri = '';
}
const tog = (a, x) => (a.includes(x) ? a.filter(y => y != x) : [...a, x]),
  vuoto = () => ({ c: 0, p: 0, d: 0, s: 0 }),
  stima = n => 15 + 45 * n;
const DO = {
  /* finché non tocchi il budget, il valore di partenza segue il numero di persone */
  people: v => {
    S.people = cl(S.people + +v, 1, 8);
    if (!S.bt) S.budget = stima(S.people);
  },
  when: v => {
    S.when = v;
    S.start = AVVIO[v]();
  },
  usa: () => (S.usa = !S.usa),
  diet: v => (S.diet = DIET[v][0]),
  all: v => (S.all = tog(S.all, v)),
  more: () => (more = true),
  ev: v => {
    S.ev = [...S.ev, v];
    cercato.ev = '';
  },
  evno: v => (S.ev = S.ev.filter(x => x != v)),
  no: v => {
    S.no = [...S.no, v];
    cercato.no = '';
  },
  nono: v => (S.no = S.no.filter(x => x != v)),
  goal: v => {
    S.mac = [...PRE[v][1]];
    S.pri = '';
  },
  time: v => (S.time = +v),
  batch: () => (S.batch = !S.batch),
  prep: () => (S.prep = !S.prep),
  fam: v => {
    S.all = tog(S.all, v);
    cercato.ev = '';
  },
  libera: k => {
    const x = libera(cercato[k]);
    if (/^(sale|acqua)$/.test(piano(x))) return toast('È in quasi tutte le ricette e la dose è a piacere: saltalo tu');
    S[LIBERE[k]] = libere([...S[LIBERE[k]], x.toLowerCase()]);
    cercato[k] = '';
    const R = [parola(x)],
      n = T.filter((r, t) => nomina({ t, ids: r.i.map(i => i.a[0][0]) }, R)).length;
    toast(n ? `Escluso: scarto ${uno(n, 'tipo di ricetta', 'tipi di ricetta')} su ${T.length}` : 'Escluso. Oggi nessuna ricetta lo nomina: controllo anche quelle future');
  },
  libno: v => {
    const [k, i] = v.split(',');
    S[LIBERE[k]] = S[LIBERE[k]].filter((_, j) => j != i);
  },
  por: v => (S.por = v),
  nut: () => (S.nut = !S.nut),
  gset: v => {
    const f = feriali(),
      s = spMax() || 1;
    pers = false;
    S.grid = S.grid.map((_, d) => (f && d > 4 ? vuoto() : { ...RAP[v][1], s: RAP[v][1].s && s }));
  },
  fer: () => {
    const f = feriali(),
      m = S.grid.slice(0, 5).find(pieno) || RAP[0][1];
    S.grid = S.grid.map((g, d) => (d > 4 ? (f ? { ...m } : vuoto()) : pieno(g) || f ? g : { ...m }));
  },
  pers: () => {
    pers = true;
  },
  sp: v => {
    const n = cl(spMax() + +v, 0, 2),
      k = S.grid.some(pieno);
    S.grid.forEach(g => {
      if (!k || g.c || g.p || g.d || g.s) g.s = n;
    });
  },
  col: k => {
    const a = S.grid.filter(pieno),
      r = a.length ? a : S.grid,
      on = r.every(g => g[k]);
    r.forEach(g => (g[k] = on ? 0 : 1));
  },
  row: d => {
    const g = S.grid[d],
      on = pieno(g),
      m = S.grid.find((x, i) => i != d && pieno(x)) || RAP[0][1];
    S.grid[d] = on ? vuoto() : { ...m };
  },
  cell: v => {
    const g = S.grid[v[0]],
      k = v[1];
    g[k] = k == 's' ? (g[k] + 1) % 3 : g[k] ? 0 : 1;
  }
};
/* doppio tocco: dopo un'operazione, il secondo tocco nello stesso punto non attiva il pulsante che ha preso il posto del primo */
let ult = -1e9,
  px = 0,
  py = 0;
document.addEventListener(
  'click',
  e => {
    if (performance.now() - ult < 450 && Math.hypot(e.clientX - px, e.clientY - py) < 30) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    px = e.clientX;
    py = e.clientY;
  },
  true
);
document.addEventListener('click', e => {
  const D = $('dlg');
  if (e.target == D) return D.close();
  if (e.target.id == 'dal') {
    try {
      e.target.showPicker();
    } catch (x) {}
    return;
  }
  const b = e.target.closest('[data-a]');
  if (!b || lavoro) return;
  if (!D.open) origine = b.id;
  const a = b.dataset.a,
    v = b.dataset.v,
    inD = D.contains(b);
  if (DO[a]) {
    DO[a](v);
    save();
    draw();
    if (a == 'no' || a == 'ev') $('find-' + a).focus({ preventScroll: true });
    if (a == 'pers') $('griglia').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    return;
  }
  if (a == 'inizia') {
    step = 0;
    save();
    return draw(1);
  }
  if (a == 'next') {
    if (edit) return nuovaSett({ pasti: step == 2 });
    if (step == 4) return build();
    step++;
    save();
    return draw(1);
  }
  if (a == 'back') {
    if (edit) {
      S = back;
      edit = false;
      step = null;
    } else step--;
    aperti.clear();
    save();
    return draw(1);
  }
  if (a == 'edit') {
    D.close();
    pag = null;
    back = JSON.parse(JSON.stringify(S));
    edit = true;
    step = +v;
    if (v == 4 && !libero(S)) aperti.add('x-nut');
    if (v == 3) {
      if (evitati(S).length) aperti.add('x-ev');
      if (sgraditi(S).length) aperti.add('x-no');
    }
    return draw(1);
  }
  if (a == 'vedi') {
    step = null;
    return goTo(v);
  }
  if (a == 'nav') return goTo(v);
  if (a == 'day') {
    day = +v;
    return draw();
  }
  if (a == 'pag') {
    D.close();
    pag = v;
    try {
      history.pushState(null, '', '#' + v);
    } catch (x) {}
    return draw(1);
  }
  if (a == 'esci') {
    pag = null;
    try {
      history.replaceState(null, '', '#' + view);
    } catch (x) {}
    return draw(1);
  }
  if (a == 'nuova') return nuovaSett({ start: oggi(), when: 'oggi', l: 'Nuova settimana' });
  if (a == 'undo') return annulla();
  if (a == 'open') return apriRicetta(+v);
  if (a == 'close') return D.close();
  if (a == 'copy') return copy();
  if (a == 'condividi') return condividi();
  if (a == 'cb') {
    D.close();
    const f = CB[v];
    CB = [];
    return f?.();
  }
  if (AZ[a]) return AZ[a](v, inD, b);
});
const ridopo = (inD, i, id) => {
    if (inD) {
      apriRicetta(+i);
      $(id)?.focus({ preventScroll: true });
    }
  },
  conMeal = (i, t, x, f) =>
    plan.meals[i].cot
      ? chiedi(t, x, [
          ['Sì, continua', f],
          ['Lascia com’è', () => {}]
        ])
      : f();
function prepara(i, inD) {
  const m = plan.meals[i];
  if (m.cot || m.from != null) return;
  const L = scoperti(i),
    n = t => t.map(id => bare(id)).join(', '),
    fine = c => () => {
      fai(
        'Pasto preparato',
        () => {
          if (c)
            for (const id of L) {
              riponi([id]);
              if (prendi(id)) riponi([id]);
            }
          return cuoci(i);
        },
        plan.meals[i].to != null ? 'Preparata, con il pranzo di domani' : 'Preparata, dispensa aggiornata'
      );
      if (inD) apriRicetta(i);
    };
  if (!L.length) return fine(0)();
  chiedi('Li avevi comprati?', `In dispensa non mi risulta abbastanza: ${n(L)}.`, [
    ['Sì, li ho comprati', fine(1)],
    ['Li avevo già in casa', fine(0)]
  ]);
}
function mai(i) {
  const k = chiave(plan.meals[i]);
  GIU.vie.push({ ...bare0(plan.meals[i]), k: plan.meals[i].k });
  GIU.pref = GIU.pref.filter(x => chiave(x) != k);
  GIU.giu = GIU.giu.filter(x => chiave(x) != k);
  let no = 0;
  for (let j = 0; j < plan.meals.length; j++) {
    const m = plan.meals[j];
    if (chiave(m) != k || m.cot || m.from != null) continue;
    delete m.lock;
    if (m.to != null) delete plan.meals[m.to].lock;
    const x = tre(alternative(richiesta(j)), 'tutte')[0];
    if (x) applica(j, x.m);
    else no++;
  }
  return no;
}
const vai = (i, d) => {
    D0();
    if (troppoTardi(plan.meals[i], d))
      return toast(`È già cotta: in frigo è meglio non superare ${giorniFrigo(plan.meals[i].ids) == 1 ? 'un giorno' : 'due giorni'}`);
    conMeal(i, 'L’hai già preparata', 'Gli ingredienti restano scalati, cambia solo il giorno in cui la mangi.', () => {
      if (fai('Ricetta spostata', () => sposta(i, d), `Spostata a ${nome(d).toLowerCase()}`)) {
        day = d;
        draw();
      } else toast('Quel giorno c’è già un pasto preparato');
    });
  },
  D0 = () => $('dlg').close();
const AZ = {
  giorni: () => {
    const g = finita() ? 0 : giorni(plan.s.start, oggi());
    GG = [0, 1, 2, 3, 4, 5, 6].filter(d => d >= g && plan.meals.some(m => m.day == d));
    sgiorni();
  },
  gg: v => {
    GG = tog(GG, +v);
    sgiorni();
    $('gg' + v).focus();
  },
  rifai: () => {
    const n = GG.length;
    if (n) build({ giorni: [...GG], l: n == 1 ? 'Giorno rifatto' : n == 7 ? 'Settimana rifatta' : 'Giorni rifatti' });
  },
  colmenu: () => {
    if (plan.miss || finita()) return nuovaSett({ start: oggi(), when: 'oggi' });
    const g = giorni(plan.s.start, oggi());
    plan.s.usa = true;
    setS('usa', true);
    build({ giorni: [0, 1, 2, 3, 4, 5, 6].filter(d => d >= g), l: 'Menù aggiornato con la dispensa' });
  },
  altre: v => {
    const m = plan.meals[v];
    if (m.cot && !m.cot.da)
      return chiedi('L’hai già preparata', 'Per cambiarla rimetto prima gli ingredienti in dispensa.', [
        [
          'Rimetti e cambia',
          () => {
            fai('Preparazione annullata', () => scuoci(+v), null);
            altre(+v);
          }
        ],
        ['Lascia com’è', () => {}]
      ]);
    altre(+v);
  },
  veloce: async v => {
    await altre(+v);
    if (AL?.O) altre(+v, 'veloce');
  },
  cercaRim: () => {
    $('rim-problemi').innerHTML = rimediHtml('');
    cercaRimedi('problemi');
  },
  applicaRim: v => applicaRimedio(v),
  riduci: () => riduciCosto(),
  filtro: v => {
    altre(AL.i, v);
    $('filtro-' + v)?.focus({ preventScroll: true });
    $('filtro-' + v)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  },
  scegli: v => {
    const x = AL?.L[v],
      i = AL?.i;
    AL = null;
    D0();
    if (x) fai('Ricetta cambiata', () => applica(i, x.m));
  },
  lock: (v, inD) => {
    const m = plan.meals[v],
      z = plan.meals[m.from ?? m.to];
    fai(
      m.lock ? 'Ricetta sbloccata' : 'Ricetta bloccata',
      () => {
        m.lock = !m.lock;
        if (z) z.lock = m.lock;
      },
      null
    );
    ridopo(inD, v, 'dlk' + v);
    toast(m.lock ? 'Ricetta bloccata: resta anche se rifai la settimana' : 'Ricetta sbloccata');
  },
  cot: (v, inD) => prepara(+v, inD),
  scuoci: v => {
    fai('Preparazione annullata', () => scuoci(+v), 'Ingredienti rimessi in dispensa');
    apriRicetta(+v);
  },
  eat: (v, inD) => {
    const m = plan.meals[v];
    if (!m.cot) return;
    fai(
      m.ok ? 'Pasto non mangiato' : 'Pasto mangiato',
      () => {
        if (m.ok) delete m.ok;
        else m.ok = true;
      },
      null
    );
    ridopo(inD, v, 'dok' + v);
    if (m.ok && plan.meals.every(x => x.day != m.day || x.ok)) yay('Giornata completata', nome(m.day) + ' è a posto. Buon appetito.');
  },
  fuori: v => {
    const i = +v,
      m = plan.meals[i],
      l = m.to != null && plan.meals[m.to],
      c = m.cot;
    D0();
    conMeal(i, 'L’hai già preparata', 'La tolgo dal menù ma la tengo tra gli avanzi cucinati, in dispensa.', () =>
      fai(
        'Mangi fuori',
        () => togli(i),
        c
          ? 'Tolta dal menù: la trovi tra gli avanzi in dispensa'
          : l
            ? `Tolta. Il pranzo di ${dn(l)} ora si cucina a parte`
            : 'Tolta dal menù, spesa ricalcolata'
      )
    );
  },
  domani: v => vai(+v, plan.meals[v].day + 1),
  spost: v => sposto(+v),
  spd: v => {
    const [i, d] = v.split(',').map(Number);
    vai(i, d);
  },
  rimetti: v => build({ rimetti: [+v[0], v[1]], l: 'Pasto rimesso nel menù' }),
  cuore: (v, inD) => {
    const i = plan.meals.findIndex(m => m.u == v),
      m = plan.meals[i];
    if (!m) return;
    const k = chiave(m),
      on = GIU.pref.some(x => chiave(x) == k);
    fai(
      on ? 'Tolta dai preferiti' : 'Salvata tra i preferiti',
      () => {
        GIU.pref = GIU.pref.filter(x => chiave(x) != k);
        if (!on) {
          GIU.pref.unshift({ ...bare0(m), k: m.k });
          GIU.giu = GIU.giu.filter(x => chiave(x) != k);
        }
      },
      null
    );
    ridopo(inD, i, 'dcu-' + v);
    toast(on ? 'Tolta dai preferiti' : 'Salvata tra i preferiti', 1);
  },
  mah: v => {
    const m = plan.meals[v],
      k = chiave(m),
      on = GIU.giu.some(x => chiave(x) == k);
    D0();
    fai(
      on ? 'Giudizio tolto' : 'Segnata come non gradita',
      () => {
        GIU.giu = GIU.giu.filter(x => chiave(x) != k);
        if (!on) {
          GIU.giu.unshift({ ...bare0(m), k: m.k });
          GIU.pref = GIU.pref.filter(x => chiave(x) != k);
        }
      },
      on ? 'La ripropongo normalmente' : 'D’accordo, te la propongo di rado'
    );
  },
  mai: v => {
    D0();
    let no = 0;
    conMeal(+v, 'L’hai già preparata', 'Questa resta nel menù, ma non te la propongo più.', () =>
      fai(
        'Ricetta esclusa',
        () => {
          no = mai(+v);
        },
        'Non te la propongo più'
      )
    );
    if (no) toast('Esclusa dai prossimi menù, ma qui non trovo un’alternativa', 1);
  },
  gtogli: v => {
    const [k, i] = v.split(',');
    fai(k == 'vie' ? 'Ricetta riabilitata' : k == 'pref' ? 'Tolta dai preferiti' : 'Giudizio tolto', () => {
      GIU[k].splice(+i, 1);
    });
  },
  sistema: () => {
    const g = [...new Set(plan.meals.filter(m => fuoriRegola(m) && !m.cot).map(m => m.day))];
    if (g.length) build({ giorni: g, l: 'Menù corretto' });
    else toast('Sono piatti già cucinati: spostali o toglili tu dal menù');
  },
  esporta: () => esporta(),
  importa: () => $('filedati').click(),
  cancella: () => chiediCancella(),
  installa: () => proponiInstallazione(),
  aggiorna: () => aggiornaApp(),
  item: v => item(v),
  home: v => {
    fai('Sempre disponibile modificato', () => setS('home', tog(S.home, v)), null);
    item(v);
    $('home-' + v)?.focus();
  },
  nuovo: v => {
    aperti.delete('x-sc');
    nuovo(v);
  },
  lotto: v => {
    modifica(v);
    if (FD.scad || FD.prima || FD.open) {
      aperti.add('x-sc');
      scheda();
    }
  },
  dun: v => {
    FD.un = v;
    scheda();
    $('u-' + v).focus();
  },
  dtg: v => {
    FD[v] = !FD[v];
    scheda();
    $('dtg-' + v)?.focus();
  },
  dnosc: () => {
    FD.scad = '';
    scheda();
  },
  dsalva: () => {
    const f = FD;
    if (!f) return;
    const g = f.sempre ? 0 : Math.round(leggi(f.q) * unita(f.id).find(u => u[0] == f.un)[2] * 100) / 100;
    if (!f.sempre && !(g > 0)) return toast('Scrivi quanto ne hai');
    if (g > 1e5) return toast('Controlla la quantità: è troppo grande');
    FD = null;
    dq = '';
    D0();
    const era = S.home.includes(f.id);
    fai(
      f.u ? 'Dispensa modificata' : 'Aggiunto alla dispensa',
      () => {
        if (era != !!f.sempre) setS('home', tog(S.home, f.id));
        if (f.sempre) {
          DISP = DISP.filter(x => x.u != f.u);
          return;
        }
        const n = { u: f.u || uid(), id: f.id, g, ...(f.scad && { scad: f.scad }), ...(f.prima && { prima: true }), ...(f.open && { open: true }) },
          j = DISP.findIndex(x => x.u == f.u);
        if (j >= 0) DISP[j] = n;
        else {
          const z = DISP.find(x => x.id == n.id && (x.scad || '') == (n.scad || '') && !x.prima == !n.prima && !x.open == !n.open);
          if (z) z.g += g;
          else DISP.push(n);
        }
      },
      f.scad && f.scad < oggi() && !f.sempre ? 'Data già passata: non lo uso nel menù' : 0
    );
  },
  dvia: () => {
    const f = FD;
    if (!f) return;
    FD = null;
    D0();
    fai('Tolto dalla dispensa', () => {
      if (f.u) DISP = DISP.filter(x => x.u != f.u);
      else
        setS(
          'home',
          S.home.filter(x => x != f.id)
        );
    });
  },
  avvia: v =>
    fai('Avanzo finito', () => {
      plan.av = (plan.av || []).filter(x => x.u != v);
    }),
  riponi: () => fai('Spesa messa in dispensa', () => riponi() > 0),
  nas: () => {
    setS('nas', !S.nas);
    save();
    draw();
  },
  reparti: () => reparti(),
  rmuovi: v => {
    const [i, d] = v.split(',').map(Number),
      R = [...S.rep],
      id = (d < 0 ? 'ru' : 'rg') + R[i];
    if (R[i + d] == null) return;
    [R[i], R[i + d]] = [R[i + d], R[i]];
    setS('rep', R);
    save();
    draw();
    reparti();
    $(id)?.focus();
  },
  extra: v => extra(v),
  xrep: v => {
    FX.rep = +v;
    extra();
    $('xr-' + v).focus();
  },
  xq: v => {
    FX.q = cl(FX.q + +v, 1, 20);
    extra();
    $('xq' + (v > 0 ? '+' : '-'))?.focus();
  },
  xsug: v => {
    const x = S.xp[v];
    FX = { ...FX, n: v, e: x.e, rep: x.rep };
    extra();
  },
  xsalva: () => {
    const f = FX;
    if (!f) return;
    const n = f.n.trim(),
      e = f.e === '' || f.e == null ? 0 : leggi(f.e);
    if (!n) return toast('Scrivi il nome del prodotto');
    if (!(e >= 0 && e < 1000)) return toast('Controlla il prezzo');
    FX = null;
    D0();
    fai(f.u ? 'Prodotto modificato' : 'Prodotto aggiunto', () => {
      const x = { ...f, n, e: Math.round(e * 100) / 100, u: f.u || uid() },
        j = EXTRA.findIndex(z => z.u == x.u);
      if (j >= 0) EXTRA[j] = x;
      else EXTRA.push(x);
      const p = { ...S.xp };
      delete p[n];
      p[n] = { e: x.e, rep: x.rep };
      setS('xp', Object.fromEntries(Object.entries(p).slice(-60)));
    });
  },
  xvia: () => {
    const u = FX?.u;
    FX = null;
    D0();
    fai('Prodotto eliminato', () => {
      EXTRA = EXTRA.filter(x => x.u != u);
    });
  },
  sett: v => sett(v),
  riusa: v => {
    const [u, k] = v.split(','),
      w = STO.find(x => x.u == u);
    D0();
    nuovaSett({ da: w, start: AVVIO[k](), when: k, l: 'Settimana riutilizzata' });
  },
  wvia: v => {
    D0();
    fai('Settimana eliminata', () => {
      STO = STO.filter(x => x.u != v);
    });
  }
};
document.addEventListener('input', e => {
  const t = e.target,
    i = t.id;
  if (i == 'dcerca') {
    dq = t.value;
    $('dris').innerHTML = ris();
    return;
  }
  if (i == 'dqt') {
    if (FD) FD.q = t.value;
    return;
  }
  if (i == 'xn') {
    if (FX) FX.n = t.value;
    return;
  }
  if (i == 'xe') {
    if (FX) FX.e = t.value;
    return;
  }
  if (t.dataset.f) {
    cercato[t.dataset.f] = t.value;
    return hits(t.dataset.f);
  }
  if (i == 'kcalr') {
    S.kcal = +t.value;
    $('kcal').value = S.kcal;
  } else if (i == 'kcal') {
    const x = intero(t.value);
    if (!(x >= 1200 && x <= 4500)) return;
    S.kcal = x;
  } else if (i == 'budr') {
    S.budget = +t.value;
    S.bt = true;
    S.pri = '';
    $('bud').value = num(S.budget);
  } else if (i == 'bud') {
    const x = leggi(t.value);
    if (!(x >= 5 && x <= 2000)) return;
    S.budget = Math.round(x * 100) / 100;
    S.bt = true;
    S.pri = '';
  } else if (/^mg\d/.test(i)) {
    const x = intero(t.value),
      j = +i[2],
      p = (x * MAC[j][1] * 100) / S.kcal;
    if (!(p >= MAC[j][3] && p <= MAC[j][4])) return;
    setMac(j, p);
  } else if (/^mac\d/.test(i)) setMac(+i[3], Math.round(+t.value));
  else return;
  live();
  salvaDopo();
});
document.addEventListener('change', e => {
  const t = e.target,
    k = t.dataset.k;
  if (t.id == 'filedati') return importa(t);
  if (t.id == 'dal') {
    if (!t.value) return draw();
    if (t.value < oggi()) {
      draw();
      return toast('Scegli una data da oggi in poi');
    }
    S.start = t.value;
    S.when = 'data';
    save();
    return draw();
  }
  if (t.id == 'dsc') {
    if (FD) {
      FD.scad = t.value;
      scheda();
    }
    return;
  }
  if (t.dataset.p) {
    const id = t.dataset.p,
      x = leggi(t.value);
    if (!(x >= 0.01 && x < 1000)) {
      t.value = num(price(id, S).toFixed(2));
      return toast('Controlla il prezzo');
    }
    const y = Math.round(x * 100) / 100;
    if (y != price(id, S)) fai('Prezzo aggiornato', () => setS('price', { ...S.price, [id]: y }), null);
    item(id);
    return toast('Prezzo aggiornato: lo ricordo anche le prossime settimane');
  }
  if (t.dataset.fo) {
    const id = t.dataset.fo,
      x = leggi(t.value),
      v = cf(id);
    if (!(x >= 5 && x <= 20000)) {
      t.value = num(v);
      return toast('Controlla il formato');
    }
    if (x != v)
      fai(
        'Formato aggiornato',
        () => {
          const p = S.price[id];
          setS('fmt', { ...S.fmt, [id]: x });
          if (p != null) setS('price', { ...S.price, [id]: Math.round(((p * x) / v) * 100) / 100 });
        },
        null
      );
    item(id);
    return toast('Formato aggiornato: controlla anche il prezzo');
  }
  if (t.id == 'eff' || t.dataset.w) {
    const x = t.value.trim() ? leggi(t.value) : null,
      w = t.dataset.w ? STO.find(z => z.u == t.dataset.w) : plan,
      z = w?.eff;
    if (!w) return;
    if (x != null && !(x >= 0 && x < 1e4)) {
      t.value = z != null ? num(z) : '';
      return toast('Controlla la cifra');
    }
    if (x != z)
      fai(
        'Spesa effettiva aggiornata',
        () => {
          w.eff = x;
        },
        null
      );
    return toast('Spesa effettiva salvata');
  }
  if (k || t.dataset.c || t.dataset.b || t.dataset.x) {
    const f = k || t.dataset.c || t.dataset.b;
    let ok = true;
    if (k) ok = fai(cap(bare(k)) + ' nel carrello', () => prendi(k, +t.dataset.q || undefined), null);
    else if (t.dataset.c)
      fai(
        cap(bare(f)) + ' tolto dal carrello',
        () => {
          delete plan.cart[f];
        },
        null
      );
    else if (t.dataset.b) {
      ok = fai(cap(bare(f)) + ' tolto dagli acquisti', () => rendi(f), null);
      if (!ok) toast('Ne hai già usato una parte: modifica la quantità in dispensa');
    } else
      fai(
        'Prodotto extra aggiornato',
        () => {
          const x = EXTRA.find(x => x.u == t.dataset.x);
          x.ok = t.checked;
        },
        null
      );
    if (!ok) draw();
    const c = conti();
    if (t.checked && ok && !Object.values(c.R).some(x => x.n && !x.casa) && EXTRA.every(x => x.ok))
      yay('Spesa fatta', 'Hai preso tutto. Ora mettila in dispensa.');
    return;
  }
  if (/^mg\d/.test(t.id)) {
    const j = +t.id[2],
      x = intero(t.value);
    if (x > 0) setMac(j, (x * MAC[j][1] * 100) / S.kcal);
    t.value = int((S.kcal * S.mac[j]) / 100 / MAC[j][1]);
    if (x > 0 && Math.abs(intero(t.value) - x) > 1) toast(`Con ${int(S.kcal)} kcal arrivo a ${t.value} g`);
    live();
    save();
  } else if (t.id == 'kcal') {
    S.kcal = cl(intero(t.value) || S.kcal, 1200, 4500);
    t.value = S.kcal;
    live();
    save();
  } else if (t.id == 'bud') {
    S.budget = cl(Math.round(leggi(t.value) * 100) / 100 || S.budget, 5, 2000);
    t.value = num(S.budget);
    live();
    save();
  }
});
/* alla chiusura di una scheda il fuoco torna al pulsante che l'ha aperta */
let origine = '';
$('dlg').addEventListener('close', () =>
  setTimeout(() => {
    const e = document.activeElement;
    if (!$('dlg').open && (!e || e == document.body || $('dlg').contains(e))) $(origine)?.focus({ preventScroll: true });
  })
);
/* frecce nei gruppi a scelta singola, come nei pulsanti di opzione del sistema */
document.addEventListener('keydown', e => {
  const passo = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key],
    g = passo && e.target.getAttribute?.('role') == 'radio' && e.target.closest('[role=radiogroup]');
  if (!g) return;
  e.preventDefault();
  const L = [...g.querySelectorAll('[role=radio]')],
    id = L[(L.indexOf(e.target) + passo + L.length) % L.length].id;
  $(id).focus();
  $(id).click();
});
/* Invio chiude la tastiera; la ricerca sale in alto per non finire sotto */
document.addEventListener('keydown', e => {
  if (e.key == 'Enter' && e.target.tagName == 'INPUT' && e.target.type != 'checkbox') e.target.blur();
});
document.addEventListener('focusin', e => {
  if (e.target.dataset.f)
    setTimeout(() => e.target.isConnected && e.target.closest('.srch').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }), 250);
});
document.addEventListener(
  'toggle',
  e => {
    const i = e.target.id;
    if (/^x-/.test(i)) aperti[e.target.open ? 'add' : 'delete'](i);
  },
  true
);
addEventListener('popstate', () => {
  if (lavoro) return;
  const h = location.hash.slice(1),
    p = Object.hasOwn(PAGINE, h);
  if ((step == null && (p || NAV.some(n => n[0] == h))) || pag) {
    $('dlg').close();
    pag = p ? h : null;
    if (NAV.some(n => n[0] == h)) view = h;
    draw(1);
  }
});
