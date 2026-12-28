/* ---------- Schermate ---------- */
const app = $('app'),
  CK = { c: 'var(--c)', p: 'var(--p)', s: 'var(--s)', d: 'var(--d)' },
  HUE = ['--mp', '--mc', '--mf'],
  ORD = ['c', 'p', 's', 'd'];
const DL = [
  ['tutto', 'Nessuna esclusione, massima varietà'],
  ['pesce', 'Sì a pesce, uova e latticini'],
  ['carne', 'Sì a carne, uova e latticini'],
  ['carota', 'Uova e latticini sì, carne e pesce no'],
  ['foglia', 'Solo ingredienti vegetali']
];
const GO = [
  ['bil', 'Un po’ di tutto, nelle giuste quantità'],
  ['forza', 'Per chi si allena o vuole saziarsi di più'],
  ['foglia', 'Meno pane e pasta, più grassi buoni']
];
const STEP = [
  ['gente', 'Per chi cucini?', 'Preparo le dosi giuste e i sette giorni a partire da quando vuoi.'],
  ['soldi', 'Quanto vuoi spendere?', 'Per tutta la spesa della settimana.'],
  ['goal', 'Vuoi seguire le calorie?', 'Se sì, scelgo ricette e dosi sui tuoi numeri.'],
  ['cal', 'Quali pasti vuoi organizzare?', 'Accendi quelli che cucini, spegni quelli in cui mangi fuori.'],
  ['tutto', 'Come mangi?', 'Scegli lo stile più vicino al tuo.'],
  ['tempo', 'Quanto tempo hai per cucinare?', 'È il massimo per ogni pasto, non una media.']
];
const SD = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'],
  TOPIC = ['Persone e data di inizio', 'Budget', 'Calorie e porzioni', 'Pasti della settimana', 'Come mangi', 'Tempo e avanzi'],
  SIDE = [
    'Sei domande e il menù è pronto.',
    'Un menù che sta nel portafoglio.',
    'I numeri li scegli tu, le dosi le faccio io.',
    'Pranzi fuori il venerdì? Spegnilo e basta.',
    'Quello che non vuoi mangiare resta fuori.',
    'Meno tempo ai fornelli, stessa cura.'
  ];
let more = false,
  cercato = { ev: '', no: '' },
  back = null,
  pers = false,
  lavoro = false,
  pag = null;
const aperti = new Set();
const goalIx = () => PRE.findIndex(p => p[1].join() == S.mac.join()),
  plural = (k, n) => n + ' ' + (n == 1 ? MEAL[k][0] : MEAL[k][1]).toLowerCase(),
  uno = (n, a, b) => `${n} ${n == 1 ? a : b}`;
const countTxt = s => {
    const n = counts(s);
    return (
      ORD.filter(k => n[k])
        .map(k => plural(k, n[k]))
        .join(', ') || 'Nessun pasto scelto'
    );
  },
  pieno = g => g.c || g.p || g.d || g.s;
const evitati = s => [...ALL.filter(a => s.all.includes(a[0])).map(a => a[1]), ...(s.ev || []).map(x => cap(bare(x))), ...(s.lib || []).map(cap)],
  sgraditi = s => [...s.no.map(bare), ...(s.lno || [])],
  taglia = s => s.por || 'normali';
const answers = s => {
  const g = PRE.findIndex(p => p[1].join() == s.mac.join()),
    e = evitati(s);
  return [
    `${uno(s.people, 'persona', 'persone')}, dal ${gm(s.start)}`,
    `${int(s.budget)} € a settimana`,
    libero(s) ? `Senza calorie, porzioni ${taglia(s)}` : `${int(s.kcal)} kcal al giorno a persona, ${g < 0 ? 'macro personali' : PRE[g][0].toLowerCase()}`,
    countTxt(s),
    [
      DIET.find(d => d[0] == s.diet)[1],
      e.length && 'evito: ' + e.join(', ').toLowerCase(),
      sgraditi(s).length && 'non mi piace: ' + sgraditi(s).join(', ')
    ]
      .filter(Boolean)
      .join('; '),
    `Massimo ${s.time} minuti a pasto${s.batch ? (s.prep ? ', meal prep intenso' : ', con avanzi') : ''}`
  ];
};
const fill = e => e.style.setProperty('--x', ((e.value - e.min) / (e.max - e.min)) * 100 + '%');
const stp = (id, v, a, b, l) =>
  `<div class="stp" role="group" aria-label="${l}"><button class="rnd" id="${id}-" data-a="${id}" data-v="-1" ${v <= a ? 'disabled' : ''} aria-label="Meno">${ic('meno')}</button><output class="n">${v}</output><button class="rnd" id="${id}+" data-a="${id}" data-v="1" ${v >= b ? 'disabled' : ''} aria-label="Più">${ic('piu')}</button></div>`;
const opt = (a, i, on, icn, t, d) =>
  `<button class="opt" role="radio" id="${a}${i}" data-a="${a}" data-v="${i}" aria-checked="${on}" style="--tint:var(--g)"><i class="t">${ic(icn)}</i><span><b>${t}</b><small class="soft">${d}</small></span><i class="ck">${ic('ok')}</i></button>`;
const chip = (a, v, t, on) => `<button class="chip" id="${a}-${v}" data-a="${a}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
const tgl = (id, on, t, d) =>
  `<button class="tgl" id="${id}" data-a="${id}" role="switch" aria-checked="${on}"><span><b>${t}</b><small class="soft">${d}</small></span><i class="sw2"></i></button>`;
const apri = (id, t, d, c) =>
  `<details class="box exp" id="${id}" ${aperti.has(id) ? 'open' : ''}><summary><span><b>${t}</b><small class="soft">${d}</small></span>${ic('giu')}</summary><div class="in">${c}</div></details>`;
const LIBERE = { ev: 'lib', no: 'lno' };
const cerca = (k, l) =>
  `<label class="srch">${ic('cerca')}<input id="find-${k}" data-f="${k}" type="search" enterkeyhint="done" autocomplete="off" autocorrect="off" maxlength="30" placeholder="Cerca o scrivi un alimento" aria-label="${l}"></label><div class="chips" id="hits-${k}"></div><div class="chips tolti">${S[k].map(x => `<button class="chip" aria-pressed="true" data-a="${k}no" data-v="${x}" aria-label="Riammetti ${bare(x)}">${cap(bare(x))}${ic('x')}</button>`).join('')}${S[LIBERE[k]].map((x, i) => `<button class="chip" aria-pressed="true" data-a="libno" data-v="${k},${i}" aria-label="Riammetti ${esc(x)}">${esc(cap(x))}${ic('x')}</button>`).join('')}</div>`;
/* testi su allergie e nutrizione: prudenti, senza promettere ciò che Boony non può sapere */
const PRUDENZA =
  'Boony esclude gli ingredienti indicati in base alle informazioni disponibili. Non può verificare tracce, contaminazioni o composizione dei singoli prodotti. Controlla sempre le etichette.';
const ALERT = `<div class="alr" role="note"><b>Allergie e intolleranze</b><p>${PRUDENZA}</p><p>Se hai un’allergia, la celiachia o un’altra patologia diagnosticata, non basarti solo su Boony: chiedi al tuo medico.</p></div>`;
const NOTA = `<p class="alr nota">${PRUDENZA}</p>`;
const STIME = '<p class="stime">I valori nutrizionali sono stime indicative. Boony non sostituisce il parere di un medico o di un nutrizionista.</p>';
/* ingredienti del menù che possono contenere una famiglia esclusa: la risposta è solo sull'etichetta */
const nomiFamiglie = f => f.map(x => FAMIGLIA[x]).join(', ');
function daControllare(s) {
  const ban = bans(s);
  return [...new Set(plan.meals.flatMap(m => m.ids))].map(id => [id, daVerificare(id, ban)]).filter(x => x[1].length);
}
/* ---------- Tre etichette per gli ingredienti ----------
   Escluso: non compare nel menù. Sostituito: al suo posto c'è un ingrediente adatto. Non verificato: dipende dalla marca. */
function sostituto(m, k) {
  const id = m.ids[k],
    o = T[m.t].i[k].a.map(a => a[0]);
  if (o.includes(id)) return null;
  const ban = bans(plan.s),
    f = I[o[0]][6].split(' ').filter(x => x && ban.has(x) && FAMIGLIA[x] && !['strutto', 'caglio animale'].includes(FAMIGLIA[x]));
  return { id, al: o[0], f };
}
const segnoSost = z => `Sostituito: al posto ${di(z.al)}${z.f.length ? `, senza ${nomiFamiglie(z.f)}` : ''}`;
const segnoVer = L => `Non verificato: controlla in etichetta ${nomiFamiglie(L)}`;
const sostituiti = () => {
  const o = {};
  plan.meals.forEach(m => m.ids.forEach((id, k) => (o[id] ??= sostituto(m, k))));
  return Object.values(o).filter(Boolean);
};
const motiviHtml = (id, L) => {
  const o = {};
  L.forEach(f => (o[motivo(id, f)] ??= []).push(f));
  return Object.entries(o)
    .map(([t, f]) => `${nomiFamiglie(f)}: ${t}`)
    .join('; ');
};
const notaEtichette = s => {
  const L = daControllare(s),
    z = sostituiti(),
    e = [...evitati(s), ...sgraditi(s)];
  if (!e.length && !L.length) return '';
  return apri(
    'x-tass',
    'Esclusioni ed etichette',
    [e.length && uno(e.length, 'esclusione', 'esclusioni'), z.length && uno(z.length, 'sostituzione', 'sostituzioni'), L.length && `${L.length} da controllare`]
      .filter(Boolean)
      .join(', '),
    `<dl class="tass">${e.length ? `<dt class="esc">Escluso</dt><dd>${esc(e.join(', '))}. Non compare in nessuna ricetta.</dd>` : ''}${z.length ? `<dt class="sost">Sostituito</dt><dd><ul>${z.map(x => `<li>${cap(bare(x.id))} al posto ${di(x.al)}</li>`).join('')}</ul></dd>` : ''}${L.length ? `<dt class="ver">Non verificato: controlla l’etichetta</dt><dd><ul>${L.map(([id, f]) => `<li><b>${cap(bare(id))}</b>, ${motiviHtml(id, f)}.</li>`).join('')}</ul></dd>` : ''}</dl>`
  );
};
/* famiglie scelte che nessun ingrediente dichiara: il filtro non cambia le ricette, e va detto */
const senzaEffetto = f => !IDS.some(id => I[id][6].split(' ').includes(f) || DUBBI.no[id]?.includes(f));
/* i quattro inserimenti rapidi e il filtro lunedì-venerdì */
const RAP = [
  ['Tutti i pasti', { c: 1, p: 1, d: 1, s: 1 }],
  ['Solo pranzi e cene', { c: 0, p: 1, d: 1, s: 0 }],
  ['Solo cene', { c: 0, p: 0, d: 1, s: 0 }],
  ['Solo pranzi', { c: 0, p: 1, d: 0, s: 0 }]
];
const feriali = () => !pieno(S.grid[5]) && !pieno(S.grid[6]) && S.grid.slice(0, 5).some(pieno),
  rapIx = () => RAP.findIndex(r => S.grid.slice(0, feriali() ? 5 : 7).every(g => ORD.every(k => !!g[k] == !!r[1][k])));
const spMax = () => Math.max(...S.grid.map(g => g.s));
const coppie = () => {
  const g = settimana(S).grid;
  let n = 0;
  for (let d = 0; d < 6; d++) if (g[d].d && g[d + 1].p) n++;
  return n;
};
/* minuti che servono per avere almeno due cene adatte agli avanzi con le scelte attuali; 0 se non ce ne sono */
const minAvanzi = () => {
  const B = pools({ ...conDati(settimana(S)), time: 999 }).b;
  return [...new Set(B.map(x => time(x.t, x.ids)))].sort((a, b) => a - b).find(t => distinti(B.filter(x => time(x.t, x.ids) <= t)) > 1) || 0;
};
const viso = (t, i) =>
  `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="${t}"/><g fill="#fff" stroke="#15261c" stroke-width="2.4"><circle cx="11" cy="13.500" r="4"/><circle cx="21" cy="13.500" r="4"/></g><path d="M11 21.500q5 4 10 0" fill="none" stroke="#15261c" stroke-width="2.200" stroke-linecap="round"/><g fill="#f2744c"><circle cx="${i % 2 ? 12 : 10.3}" cy="13.500" r="1.500"/><circle cx="${i % 2 ? 22 : 20.3}" cy="13.500" r="1.500"/></g></svg>`;
const TINTE = ['#d6ea87', '#ffc1a1', '#fde693', '#d8c7f9'];
const BODY = [
  () => {
    const t = oggi(),
      q = ['oggi', 'domani', 'lun'].find(k => k == S.when && AVVIO[k]() == S.start) || ['oggi', 'domani', 'lun'].find(k => AVVIO[k]() == S.start);
    return `<div class="box ppl" style="margin:0"><div class="ln"><h2>${S.people == 1 ? 'Persona' : 'Persone'}</h2>${stp('people', S.people, 1, 8, 'Persone')}</div><div class="visi">${Array.from({ length: S.people }, (_, i) => viso(TINTE[i % 4], i)).join('')}</div></div>
  <h2>Quando inizia il menù?</h2><div class="quando" role="radiogroup" aria-label="Data di inizio">${[
    ['oggi', 'Oggi'],
    ['domani', 'Domani'],
    ['lun', 'Lunedì prossimo']
  ]
    .map(
      ([k, n]) =>
        `<button class="dat" role="radio" id="when-${k}" data-a="when" data-v="${k}" aria-checked="${q == k}"><b>${n}</b><small>${k == 'lun' ? gm(AVVIO[k]()) : SD[gs(AVVIO[k]())] + ' ' + gm(AVVIO[k]())}</small></button>`
    )
    .join('')}
  <label class="dat" data-on="${!q}"><b>${q ? 'Scegli una data' : SD[gs(S.start)] + ' ' + gm(S.start)}</b><small>${q ? 'Dal calendario' : 'Tocca per cambiare'}</small><input type="date" id="dal" min="${t}" value="${S.start}" aria-label="Scegli la data di inizio"></label></div>
  <p class="hint">${ic('cal')}<span>Sette giorni, ${periodo(S.start)}.</span></p>`;
  },
  () => `<div class="box" style="margin:0"><label for="bud" class="soft">Budget della settimana${S.people > 1 ? `, per ${S.people} persone` : ''}</label><div class="inp" style="margin-top:6px"><input class="huge n" id="bud" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${num(S.budget)}"><span class="huge">€</span></div><input type="range" id="budr" min="10" max="${Math.max(200, S.people * 120)}" step="5" value="${S.budget}" aria-label="Budget della settimana"></div>
  <div class="due" id="bd"></div>
  <div class="box"><h2>Cosa comprende</h2><ul class="cosa"><li>${ic('cart')}<span>Tutta la spesa alla cassa per i pasti che scegli, per ${S.people == 1 ? 'una persona' : S.people + ' persone'}.</span></li><li>${ic('box')}<span>Le confezioni si pagano intere: se usi mezzo pacco di riso, lo conto tutto.</span></li><li>${ic('ok')}<span>Quello che hai già in casa non pesa: lo segni nella tua dispensa.</span></li></ul><p class="soft">I prezzi sono medie indicative: potrai correggerli con quelli del tuo supermercato.</p></div>`,
  () => `<div class="opts" role="radiogroup" aria-label="Calorie">${opt('conta', 0, libero(S), 'tutto', 'No, porzioni comuni', 'Le dosi abituali delle ricette')}${opt('conta', 1, !libero(S), 'goal', 'Sì, seguo le calorie', 'Scegli calorie, proteine, carboidrati e grassi')}</div>
  ${
    libero(S)
      ? `<div class="box"><h2>Porzioni</h2><div class="tre" role="group" aria-label="Porzioni">${Object.keys(PORZIONI)
          .map(p => chip('por', p, cap(p), taglia(S) == p))
          .join('')}</div><p class="soft">Dosi comuni delle ricette, senza contare le calorie.</p></div>`
      : `<div class="box"><div class="kc"><label for="kcal" class="soft">Calorie al giorno, a persona</label><div class="inp"><input class="huge n" id="kcal" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done" value="${S.kcal}"><span class="soft">kcal</span></div><input type="range" id="kcalr" min="1200" max="4500" step="50" value="${S.kcal}" aria-label="Calorie al giorno">${STIME}<p class="soft">È un valore da cui partire, non un consiglio: quello giusto per te lo stabilisce un medico o un nutrizionista.</p></div>
  <div class="opts" role="radiogroup" aria-label="Equilibrio dei nutrienti">${PRE.map((p, i) => opt('goal', i, goalIx() == i, GO[i][0], p[0], GO[i][1])).join('')}</div><div class="macs">${MAC.map((m, j) => `<div><div class="ln"><label for="mg${j}">${m[0]}</label><span class="grm"><input class="n" id="mg${j}" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done"><span>g</span><output class="n soft" id="mo${j}"></output></span></div><input type="range" id="mac${j}" min="${m[3]}" max="${m[4]}" step="0.1" value="${S.mac[j]}" aria-label="${m[0]}, percentuale delle calorie" style="--hue:var(${HUE[j]})"></div>`).join('')}</div><p class="soft">Scrivi i grammi al giorno a persona o sposta il cursore: gli altri due si adattano per arrivare al 100% delle calorie.</p></div>`
  }`,
  () => {
    const r = pers ? -1 : rapIx(),
      f = feriali(),
      w = gs(S.start);
    return `<div class="rap">${RAP.map((x, i) => chip('gset', i, x[0], r == i)).join('')}${chip('fer', 1, 'Dal lunedì al venerdì', f)}${chip('pers', 1, 'Personalizza', r < 0)}</div>
  <div class="box gr" id="griglia"><div class="grid"><span></span>${ORD.map(k => `<button class="hd" id="col-${k}" data-a="col" data-v="${k}" aria-label="${MEAL[k][0]}: tutta la settimana">${ic(k)}<span>${MEAL[k][0]}</span></button>`).join('')}
  ${S.grid
    .map((_, i) => {
      const d = (w + i) % 7,
        g = S.grid[d];
      return (
        `<button class="dy" id="row-${d}" data-a="row" data-v="${d}" aria-label="${SD[d]} ${dataDi(piu(S.start, i)).getDate()}, accendi o spegni il giorno">${SD[d]} <small>${dataDi(piu(S.start, i)).getDate()}</small></button>` +
        ORD.map(
          k =>
            `<button class="cell" id="g-${d}${k}" data-a="cell" data-v="${d}${k}" ${g[k] ? 'data-on' : ''} aria-pressed="${!!g[k]}" style="--tint:${CK[k]}" aria-label="${DAYS[d]}, ${g[k] > 1 ? '2 ' + MEAL[k][1].toLowerCase() : MEAL[k][0].toLowerCase()}">${g[k] > 1 ? '2' : g[k] ? ic('ok') : ''}</button>`
        ).join('')
      );
    })
    .join('')}</div>
  <p class="soft">Tocca un riquadro per un pasto, il giorno o il nome in alto per tutta la fila.</p></div>
  <div class="box ln"><div><h2>Spuntini al giorno</h2><small class="soft">Fino a due</small></div>${stp('sp', spMax(), 0, 2, 'Spuntini al giorno')}</div>`;
  },
  () => {
    const top = ['glutine', 'lattosio', 'uova', 'noci', 'arachidi', 'pesce'],
      e = evitati(S);
    return `<div class="opts" role="radiogroup" aria-label="Dieta">${DIET.map((d, i) => opt('diet', i, S.diet == d[0], DL[i][0], d[1], DL[i][1])).join('')}</div>
  ${apri(
    'x-ev',
    'Ingredienti da evitare',
    e.length ? esc(e.join(', ')) : 'Intolleranze ed esclusioni alimentari',
    `${ALERT}<p class="soft lab">Famiglie di ingredienti</p><div class="chips">${ALL.filter(a => more || top.includes(a[0]) || S.all.includes(a[0]))
      .map(a => chip('all', a[0], a[1], S.all.includes(a[0])))
      .join(
        ''
      )}${more ? '' : '<button class="chip" id="more" data-a="more">' + ic('piu') + 'Mostra tutte</button>'}</div>${(L => (L.length ? `<p class="soft">Nessun ingrediente di Boony risulta contenere ${L.map(x => FAMIGLIA[x]).join(', ')}: le ricette non cambiano, ti segnalo solo i prodotti da controllare.</p>` : ''))(S.all.filter(senzaEffetto))}<p class="soft lab">Un ingrediente preciso</p>${cerca('ev', 'Cerca un ingrediente da evitare')}<p class="soft">Non lo trovi? Scrivilo e aggiungilo: scarto le ricette che lo nominano, anche spezie, erbe, aglio e limone. Il sale è sempre a piacere.</p>`
  )}
  ${apri('x-no', 'Ingredienti che non mi piacciono', sgraditi(S).length ? esc(sgraditi(S).map(cap).join(', ')) : 'Solo questione di gusti', `<p class="soft">Li lascio fuori dalle ricette. Per allergie e intolleranze usa la sezione sopra.</p>${cerca('no', 'Cerca un ingrediente che non ti piace')}`)}`;
  },
  () => {
    const n = coppie(),
      mb = S.batch && n ? minAvanzi() : 1;
    return `<div class="tempi" role="group" aria-label="Tempo massimo per pasto">${[10, 15, 20, 30, 45].map(t => `<button class="chip" id="time-${t}" data-a="time" data-v="${t}" aria-pressed="${S.time == t}"><b>${t}</b><small>min</small></button>`).join('')}</div>
  <p class="hint">${ic('tempo')}<span>Ogni ricetta resta entro ${S.time} minuti. Se per variare ne serve una più lunga, te lo segnalo sul pasto.</span></p>
  <div class="box">${tgl('batch', S.batch, 'Cucino una volta, mangio due', 'La cena in più diventa il pranzo di domani')}<div class="passa" ${S.batch ? '' : 'hidden'}><div>${ic('d')}<b>Lunedì sera</b><small>Cucini il doppio</small></div>${ic('back')}<div>${ic('box')}<b>Martedì a pranzo</b><small>È già pronto</small></div></div>${S.batch ? `${tgl('prep', S.prep, 'Meal prep intenso', 'Più avanzi e lo stesso piatto anche molte volte')}<p class="${n && (!mb || mb > S.time) ? 'alr nota' : 'soft'}">${n && !mb ? 'Con quello che escludi non trovo cene adatte al giorno dopo: per ora non avrà effetto.' : n && mb > S.time ? `Entro ${S.time} minuti non ci sono abbastanza cene che restano buone fino a domani: ne servono almeno ${mb}.` : n ? (S.prep ? '' : 'Lo stesso piatto torna al massimo in tre pasti a settimana. ') + 'Succede solo con ricette che il giorno dopo restano buone, mai con pesce, tofu o insalate fredde. Le dosi e la spesa sono già calcolate.' : 'Con i pasti che hai scelto non c’è mai una cena seguita da un pranzo: per ora non avrà effetto.'}</p>` : ''}</div>
  <div class="box">${tgl('usa', S.usa, 'Usa quello che ho già in casa', 'Prima ciò che scade o è già aperto')}<button class="sw dis" id="vaidisp" data-a="pag" data-v="dispensa">${ic('disp')}${DISP.length ? `La mia dispensa: ${uno(DISP.length, 'prodotto', 'prodotti')}` : 'La dispensa è vuota: aggiungi'}</button></div>`;
  }
];
const NAV = [
  ['oggi', 'tutto', 'Giorno'],
  ['piano', 'cal', 'Piano'],
  ['spesa', 'cart', 'Spesa'],
  ['preferenze', 'pref', 'Preferenze']
];
/* step: -1 benvenuto, 0-5 domande, 'pronto' riepilogo, null app */
let view = 'oggi',
  step = 0,
  day = 0,
  edit = false;

const VANT = [
  [
    'Scegli quanto vuoi spendere.',
    re(4, 14, 38, 27, 7, '#1b6b3e') +
      pa('M10 14 34 6a4 4 0 0 1 5 4v4Z', '#d6ea87') +
      re(28, 22, 16, 11, 5.5, '#d6ea87') +
      co(2.2, '#1b6b3e', 34, 27.5)
  ],
  [
    'Cucina una volta, mangia due.',
    co(14, '#fff', 17, 20) +
      co(14, 'none', 17, 20) +
      co(10, '#f2744c', 17, 20) +
      co(2.5, '#ffd9a0', 14, 17) +
      co(2.5, '#4a9d57', 20, 22) +
      re(20, 24, 25, 18, 5, '#1b6b3e') +
      re(23.5, 27.5, 18, 11, 2.5, '#f2744c') +
      co(2, '#ffd9a0', 29, 32) +
      co(2, '#4a9d57', 36, 34) +
      re(26, 20, 13, 4.5, 2.2, '#d6ea87')
  ],
  [
    'Riduci gli sprechi.',
    pa('M9 20H39L35.500 40a4 4 0 0 1-4 3H16.500a4 4 0 0 1-4-3Z', '#1b6b3e') +
      pa('M23 20C10 18 9 8 11 4 21 4 26 10 23 20Z', '#8cc63f') +
      pa('M24 20C24 11 30 6 39 7 39 16 33 21 24 20Z', '#4a9d57') +
      li('M18 27V36M24 27V36M30 27V36', '#d6ea87', 2.6)
  ]
];
/* due ricette vere dell'app */
const ESEMPI = [
  [['pasta', 'mozz', 'pomo', 'olio'], 'p', 'Pranzo'],
  [['pollo', 'brocc', 'pane', 'olio'], 'd', 'Cena']
];
function vCiao() {
  const e = (n, k, l) => {
    const i = T.findIndex(r => r.i.length == n.length && n.every((x, q) => r.i[q].a.some(a => a[0] == x)));
    return `<div class="em"><span class="dish" style="--tint:${CK[k]}">${arte({ t: i, ids: n, k }, 0)}</span><span><small>${l}</small><b>${title({ t: i, ids: n })}</b></span></div>`;
  };
  return `<main class="ciao"><header>${LOGO}<h1 id="h" tabindex="-1">Basta chiedersi cosa cucinare.</h1><p>Il tuo menù della settimana, le ricette e la lista della spesa, in base al tuo budget.</p></header>
  <ul class="vant">${VANT.map(([t, g]) => `<li><svg viewBox="0 0 48 48" aria-hidden="true">${g}</svg><span>${t}</span></li>`).join('')}</ul>
  <figure class="esem" aria-label="Esempio di menù"><figcaption>Esempio</figcaption><div class="ep"><b>56,40 €</b><small>su 60 € di budget</small></div>${ESEMPI.map(x => e(...x)).join('')}</figure>
  <div class="foot"><button class="btn" id="next" data-a="inizia">Crea il mio menù</button><p class="soft">Gratis, senza registrazione.</p></div></main>`;
}

const telaio = (x, f) =>
  `<div class="shell"><nav aria-label="Sezioni">${LOGO}${NAV.map(n => `<button id="nav-${n[0]}" data-a="nav" data-v="${n[0]}" ${view == n[0] ? 'aria-current="page"' : ''}>${ic(n[1])}${n[2]}</button>`).join('')}</nav><main class="${f ? 'entra' : ''}">${x}</main></div>`;
function draw(focus) {
  const f = document.activeElement?.id;
  document.body.classList.toggle('scuro', step == -1);
  if (pag) app.innerHTML = step == null && plan ? telaio(PAGINE[pag](), focus) : `<main class="q">${PAGINE[pag]()}</main>`;
  else if (step == -1) app.innerHTML = vCiao();
  else if (step == 'pronto') app.innerHTML = vPronto();
  else if (step != null) {
    const h = STEP[step],
      n = Object.values(counts(S)).some(x => x);
    app.innerHTML = `<div class="flow"><aside class="side">${LOGO}<ol id="sd"></ol><p>${SIDE[step]}</p></aside><main class="q"><div class="top"><button class="rnd" id="bk" data-a="back" aria-label="${edit ? 'Annulla' : 'Indietro'}">${ic(edit ? 'x' : 'back')}</button><div class="prog" ${edit ? 'hidden' : ''} role="progressbar" aria-label="Avanzamento" aria-valuemin="1" aria-valuemax="${STEP.length}" aria-valuenow="${step + 1}">${STEP.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>${edit ? '' : `<small class="soft n">${step + 1} di ${STEP.length}</small>`}</div>
    <div class="${focus ? 'entra' : ''}"><h1 tabindex="-1" id="h">${h[1]}</h1><p class="sub">${h[2]}</p>${BODY[step]()}</div><div class="foot">${step == 3 ? `<p role="status">${countTxt(S)}</p>` : ''}<button class="btn" id="next" data-a="next" ${n ? '' : step == 3 || edit ? 'disabled' : ''}>${edit ? 'Aggiorna il menù' : step == 5 ? 'Crea il mio menù' : 'Avanti'}</button></div></main></div>`;
    live();
    if (step == 4) {
      hits('ev');
      hits('no');
    }
  } else {
    app.innerHTML = telaio(
      plan.miss && view != 'preferenze'
        ? `<h1 id="h" tabindex="-1">Qui non ci riesco</h1><p class="note" style="margin:16px 0">Con le tue scelte non trovo ricette per: ${plan.miss.map(k => MEAL[k][1].toLowerCase()).join(', ')}. Le esclusioni restano valide: non le ignoro per riempire il menù. Puoi togliere quei pasti dalla settimana, oppure rivedere i gusti${GIU.vie.length ? ' e le ricette escluse' : ''}.</p><button class="btn" style="width:100%" id="mpasti" data-a="edit" data-v="3">Cambia i pasti</button><button class="btn sec" style="width:100%;margin-top:8px" data-a="edit" data-v="4">Rivedi come mangi</button>${GIU.vie.length ? '<button class="btn sec" style="width:100%;margin-top:8px" data-a="pag" data-v="preferite">Ricette escluse</button>' : ''}`
        : { oggi: vDay, piano: vPlan, spesa: vShop, preferenze: vPref }[view](),
      focus
    );
  }
  if (focus) {
    scrollTo(0, 0);
    $('h')?.focus({ preventScroll: true });
  } else if (f && $(f)) {
    let e = $(f);
    if (e.disabled) e = e.parentNode.querySelector('button:not(:disabled)');
    e?.focus({ preventScroll: true });
  }
}
function live() {
  const q = i => $(i),
    An = answers(S);
  if (q('sd'))
    q('sd').innerHTML = TOPIC.map(
      (t, i) =>
        `<li class="${i == step ? 'on' : edit || i < step ? 'ok' : ''}"><i>${ic(!edit && i < step ? 'ok' : STEP[i][0])}</i><span><b>${t}</b>${edit || i <= step ? `<small>${An[i]}</small>` : ''}</span></li>`
    ).join('');
  if (q('kcalr')) {
    q('kcalr').value = S.kcal;
    fill(q('kcalr'));
    MAC.forEach((m, j) => {
      const e = q('mac' + j);
      e.value = S.mac[j];
      fill(e);
      q('mo' + j).textContent = `${num(S.mac[j])}%`;
      if (document.activeElement != q('mg' + j)) q('mg' + j).value = int((S.kcal * S.mac[j]) / 100 / m[1]);
    });
    PRE.forEach((p, i) => q('goal' + i).setAttribute('aria-checked', goalIx() == i));
  }
  if (q('budr')) {
    q('budr').value = S.budget;
    fill(q('budr'));
    const d = S.grid.filter(pieno).length || 7;
    q('bd').innerHTML =
      `<div><b class="n">${eur(S.budget / d)}</b><small class="soft">circa al giorno${d < 7 ? `, su ${uno(d, 'giorno', 'giorni')}` : ''}</small></div><div><b class="n">${eur(S.budget / S.people)}</b><small class="soft">${S.people > 1 ? 'circa a persona, a settimana' : 'a persona, a settimana'}</small></div>`;
  }
}
function hits(k) {
  const e = $('find-' + k);
  if (e.value != cercato[k]) e.value = cercato[k];
  const q = piano(cercato[k]),
    inizia = x => piano(x || '').split(' ').some((_, i, a) => a.slice(i).join(' ').startsWith(q)),
    liberi = Object.keys(I).filter(x => !S.no.includes(x) && !S.ev.includes(x)),
    L = q ? liberi.filter(x => piano(bare(x)).includes(q) || (q.length > 2 && inizia(SINONIMI[x]))) : [],
    fam = q.length > 2 && k == 'ev' ? ALL.filter(a => !S.all.includes(a[0]) && inizia(FAMIGLIE_SIN[a[0]])) : [],
    n = libera(cercato[k]),
    mio = n.length > 1 && !L.some(x => piano(bare(x)) == q) && ![...S.lib, ...S.lno].some(x => piano(x) == q);
  $('hits-' + k).innerHTML = q
    ? fam.map(a => `<button class="chip" id="fam-${a[0]}" data-a="fam" data-v="${a[0]}">${ic('piu')}Tutto ciò che contiene ${FAMIGLIA[a[0]]}</button>`).join('') +
      L.slice(0, 8)
        .map(x => chip(k, x, ic('piu') + cap(bare(x)), false))
        .join('') +
      (mio ? `<button class="chip" id="mio-${k}" data-a="libera" data-v="${k}">${ic('piu')}Escludi la parola “${esc(n)}”</button>` : '') +
      (!L.length && !fam.length && mio ? '<p class="soft">Non è tra gli ingredienti di Boony: se la aggiungi, scarto le ricette che la nominano.</p>' : '')
    : '';
}

const stats = () => {
  const s = plan.s,
    std = libero(s),
    D = s.grid.map((g, d) => {
      const o = { d, v: [0, 0, 0], g: [0, 0, 0], c: 0, i: [] };
      plan.meals.forEach((m, i) => {
        if (m.day == d) {
          const v = val(m);
          o.i.push(i);
          o.c += tm(m);
          for (let j = 0; j < 3; j++) {
            o.v[j] += v[j];
            if (!std) o.g[j] += plan.L[i].goal[j];
          }
        }
      });
      return o;
    }),
    act = D.filter(d => d.i.length),
    avg = k => [0, 1, 2].map(j => act.reduce((a, d) => a + d[k][j], 0) / (act.length || 1));
  return {
    D,
    act,
    std,
    off: act.reduce((a, d) => a + off(s, d.d).kcal, 0) / act.length,
    v: avg('v'),
    g: avg('g'),
    cost: totali().menu,
    max: Math.max(0, ...plan.meals.filter(m => m.from == null).map(tm))
  };
};
/* composizione in calorie, con lo scarto dall'obiettivo scritto a parole */
const scarto = (v, g, u = ' g') => {
  const d = Math.round(v) - Math.round(g);
  return Math.abs(d) <= g * 0.07 ? ['ok', 'In linea'] : [d < 0 ? 'sotto' : 'sopra', `${int(Math.abs(d))}${u} ${d < 0 ? 'sotto' : 'sopra'}`];
};
const mix = (v, g) =>
  `<div class="mix"><div class="bar" aria-hidden="true">${v.map((x, j) => `<i style="width:${(x / sum(v)) * 100}%;background:var(${HUE[j]})"></i>`).join('')}</div><div class="lg n">${MAC.map((m, j) => {
    const [c, t] = scarto(v[j] / m[1], g[j] / m[1]);
    return `<span><small><i style="background:var(${HUE[j]})"></i>${m[0]}</small><b>${int(v[j] / m[1])} g</b><em class="${c}">${t}</em><small>obiettivo ${int(g[j] / m[1])} g</small></span>`;
  }).join('')}</div></div>`;
/* barra del budget: se è superato, la parte in eccesso ha un altro colore e una tacca segna il limite */
const barraBudget = (tot, bud) =>
  tot > bud + 0.005
    ? `<div class="bar sforo" aria-hidden="true"><i style="width:${(bud / tot) * 100}%"></i><i class="piu"></i></div>`
    : `<div class="bar" aria-hidden="true"><i style="width:${(tot / bud) * 100}%"></i></div>`;
const oltre = d => (Math.abs(d) < 0.005 ? 'Pari al budget' : `${eur(Math.abs(d))} ${d > 0 ? 'sotto il' : 'oltre il'} budget`);
function warn(t, corto) {
  const s = plan.s,
    x = problemi(t),
    W = [];
  if (x.costo) W.push(`<b>Costo:</b> la spesa arriva a ${eur(x.tot)}, ${eur(x.tot - s.budget)} oltre il budget.`);
  if (x.prot) W.push(`<b>Proteine:</b> in media ${int(x.pro)} g al giorno a persona, l’obiettivo era ${int(t.g[0] / 4)} g.`);
  if (x.cal) W.push(`<b>Calorie:</b> in media ${int(x.kcal)} al giorno a persona, l’obiettivo era ${int(sum(t.g))}.`);
  if (x.tempo) {
    const n = plan.meals.filter(m => m.from == null && tm(m) > s.time).length;
    W.push(`<b>Tempo:</b> ${n == 1 ? 'un pasto supera' : n + ' pasti superano'} i ${s.time} minuti, fino a ${x.max}.`);
  }
  return W.length
    ? `<div class="note prob"><h2>${W.length > 1 ? 'Questi obiettivi non stanno insieme' : 'Un obiettivo non è raggiunto'}</h2>${W.map(x => `<p>${x}</p>`).join('')}${pannello(corto)}</div>`
    : '';
}

/* ---------- La settimana è pronta ---------- */
function vPronto() {
  const t = stats(),
    s = plan.s,
    d = s.budget - t.cost,
    n = plan.meals.length,
    sp = counts(s).s,
    av = plan.meals.filter(m => m.from != null).length,
    C = conti(),
    h = Object.values(C.R)
      .filter(x => x.casa)
      .map(x => bare(x.id)),
    us = Object.values(C.R).filter(x => !x.casa && x.have > 0),
    nu = DISP.filter(x => presto(x) && lottoOk(x) && !S.home.includes(x.id) && !C.R[x.id]);
  return `<main class="pronto entra"><div class="ph"><svg viewBox="0 0 120 74" aria-hidden="true"><g fill="none" stroke="#1b6b3e" stroke-width="8"><circle cx="38" cy="24" r="16"/><circle cx="82" cy="24" r="16"/></g><g class="occhi" fill="#f2744c"><circle cx="38" cy="24" r="8"/><circle cx="82" cy="24" r="8"/></g><path d="M34 54Q60 78 86 54" fill="none" stroke="#f2744c" stroke-width="7" stroke-linecap="round"/></svg><h1 id="h" tabindex="-1">La tua settimana è pronta!</h1><p class="soft">${cap(periodo(s.start))}</p></div>
  <section class="conto"><small>Costo stimato della spesa, ${s.people == 1 ? 'per una persona' : `in totale per ${s.people} persone`}</small><b class="n">${eur(t.cost)}</b><span>su ${s.budget.toLocaleString('it-IT')} € di budget</span>${barraBudget(t.cost, s.budget)}<em class="${d < -0.005 ? 'no' : ''}">${oltre(d)}</em></section>
  <ul class="fatti"><li>${ic('tutto')}<b class="n">${n}</b><small>${sp ? `pasti, ${uno(sp, 'spuntino compreso', 'spuntini compresi')}` : n == 1 ? 'pasto' : 'pasti'}</small></li><li>${ic('gente')}<b class="n">${s.people}</b><small>${s.people == 1 ? 'persona' : 'persone'}</small></li><li>${ic('tempo')}<b class="n">${t.max} min</b><small>il pasto più lungo da cucinare</small></li><li>${ic('box')}<b class="n">${av}</b><small>${av == 1 ? 'pranzo già pronto' : 'pranzi già pronti'} grazie agli avanzi</small></li></ul>
  ${warn(t, 1)}${notaEtichette(s)}${evitati(s).length ? NOTA : ''}${us.length ? `<div class="note usati"><p><b>Dalla tua dispensa:</b> ${us.map(x => `${bare(x.id)} ${gr(x.id, Math.round(x.have))}`).join(', ')}.</p>${nu.length ? `<p>Non ho trovato posto per: ${[...new Set(nu.map(x => bare(x.id)))].join(', ')}.</p>` : ''}</div>` : ''}${h.length ? `<p class="soft casa">Sempre in casa, quindi non contato: ${h.join(', ')}.</p>` : ''}
  <div class="foot"><button class="btn" id="vm" data-a="vedi" data-v="oggi">Scopri il menù</button><button class="btn sec" id="vs" data-a="vedi" data-v="spesa">Vai alla spesa</button></div></main>`;
}

/* ---------- App ---------- */
const dn = (m, w) => nome(m.day).toLowerCase() + (w || '');
const gia = m => m.from != null || !!m.cot?.da,
  cu = (m, p = '') => {
    const f = GIU.pref.some(x => chiave(x) == chiave(m));
    return `<button class="cuore ${f ? 'on' : ''}" id="${p}cu-${m.u}" data-a="cuore" data-v="${m.u}" aria-pressed="${f}" aria-label="${f ? 'Rimuovi dai preferiti' : 'Salva tra i preferiti'}: ${title(m)}">${ic('cuore')}</button>`;
  };
/* preparato e mangiato sono due passaggi distinti */
const passo = (m, i) =>
  m.ok
    ? ['eat', 'Mangiata', 1]
    : m.cot
      ? ['eat', 'Segna mangiata', 0]
      : m.from != null
        ? ['', 'Da cucinare prima', 0]
        : ['cot', 'Segna preparata', 0];
const acts = (m, i) => {
  const [a, t, on] = passo(m, i);
  return `<button class="sw" id="sw${i}" data-a="altre" data-v="${i}" ${m.lock || m.ok || m.cot?.da ? 'disabled' : ''} aria-label="Cambia ricetta: ${title(m)}">${ic('swap')}Cambia</button><button class="sw fa ${on ? 'on' : m.cot ? 'mezzo' : ''}" id="ok${i}" data-a="${a}" data-v="${i}" ${a ? '' : 'disabled'} aria-pressed="${!!on}" aria-label="${t}: ${title(m)}">${ic(a == 'cot' || !a ? 'pot' : 'ok')}${t}</button>`;
};
function vDay() {
  const t = stats();
  if (!t.act.length)
    return `<div class="tl"><h1 id="h" tabindex="-1">Nessun pasto</h1>${LOGO}</div><p class="note" style="margin-bottom:14px">Questa settimana mangi sempre fuori. Buon appetito!</p><button class="btn" data-a="edit" data-v="3">Organizza i pasti</button>`;
  if (!t.D[day].i.length && !(plan.fuori || []).some(x => x.day == day)) day = t.act[0].d;
  const o = t.D[day],
    s = plan.s,
    mis = off(s, day),
    D = piu(s.start, day),
    q = giorni(oggi(), D),
    fatti = o.i.filter(i => plan.meals[i].ok).length;
  return `<div class="tl"><div><small class="soft">${q == 0 ? 'Oggi, ' : q == 1 ? 'Domani, ' : q == -1 ? 'Ieri, ' : ''}${gm(D)}</small><h1 id="h" tabindex="-1">${nome(day)}</h1></div>${LOGO}</div>
  ${finita() ? `<div class="note fine"><p><b>Questa settimana è finita.</b> Ne preparo una nuova da oggi, con le stesse preferenze?</p><button class="btn" id="nuova" data-a="nuova">Crea la prossima settimana</button></div>` : ''}
  <div class="days">${t.D.map(d => {
    const all = d.i.length && d.i.every(i => plan.meals[i].ok),
      x = piu(s.start, d.d);
    return `<button id="day${d.d}" data-a="day" data-v="${d.d}" class="${x == oggi() ? 'ora' : ''}" ${d.i.length || (plan.fuori || []).some(x => x.day == d.d) ? '' : 'disabled'} ${d.d == day ? 'aria-current="date"' : ''} aria-label="${SD[gs(x)]} ${gm(x)}, ${uno(d.i.length, 'pasto', 'pasti')}${all ? ', completata' : ''}"><small>${SD[gs(x)]}</small> <b class="n">${all ? ic('ok') : dataDi(x).getDate()}</b></button>`;
  }).join('')}</div>
  ${plan.meals.some(m => fuoriRegola(m)) ? `<div class="note"><p><b>Il menù contiene ingredienti che ora escludi:</b> ${[...new Set(plan.meals.filter(fuoriRegola).map(title))].join(', ')}.</p><button class="btn" id="sistema" data-a="sistema">Sostituiscili</button></div>` : ''}
  <div class="riga n"><span>${ic('tempo')}<b>${o.c} min</b> in tutto il giorno</span><span>${ic('ok')}<b>${fatti} di ${o.i.length}</b> ${o.i.length == 1 ? 'mangiato' : 'mangiati'}</span></div>
  ${evitati(s).length ? NOTA : ''}
  <div class="meals">${o.i
    .map(i => {
      const m = plan.meals[i],
        fr = m.from != null && plan.meals[m.from];
      return `<article class="meal ${m.ok ? 'done' : ''}" style="--tint:${CK[m.k]}"><div class="dish">${arte(m, gia(m))}</div>${cu(m)}<div class="mt"><small class="soft">${MEAL[m.k][0]}${m.lock ? `, <span class="bl">${ic('pin')}bloccata</span>` : ''}</small><h2><button id="op${i}" data-a="open" data-v="${i}">${title(m)}</button></h2><div class="meta n"><span>${tm(m)} min${fr ? ' per scaldare' : ''}</span>${t.std ? '' : `<span>${int(kc(m))} kcal/persona</span>`}</div></div>${!fr && !m.ok && !m.cot && tm(m) > s.time ? `<div class="tardi"><span>${ic('tempo')}<b>${uno(tm(m) - s.time, 'minuto', 'minuti')} oltre</b> il tuo massimo di ${s.time}</span><button class="sw" id="ve${i}" data-a="veloce" data-v="${i}" ${m.lock ? 'disabled' : ''}>Trova più veloce</button></div>` : ''}${m.cot && !gia(m) && !m.ok ? `<p class="tag">${ic('ok')}${scaduto(m) ? 'Cotta da troppi giorni: meglio non mangiarla' : 'Preparata'}${m.to != null ? `, c’è anche il pranzo di ${dn(plan.meals[m.to])}` : ''}</p>` : fr ? `<p class="tag">${ic('box')}${scaduto(m) ? 'Cotto da troppi giorni: meglio non mangiarlo' : `${m.cot ? 'Già pronto da' : 'Lo cucini'} ${dn(fr)} sera`}</p>` : gia(m) ? `<p class="tag">${ic('box')}Già pronto</p>` : m.to != null ? `<p class="tag due2">${ic('pot')}Cucini anche per ${dn(plan.meals[m.to])} a pranzo</p>` : ''}<div class="act">${acts(m, i)}</div></article>`;
    })
    .join('')}${(plan.fuori || [])
    .filter(x => x.day == day)
    .map(
      x =>
        `<div class="via"><span><b>${MEAL[x.k][0]}</b><small>Mangi fuori</small></span><button class="sw" id="ri${x.day}${x.k}" data-a="rimetti" data-v="${x.day}${x.k}">Rimetti nel menù</button></div>`
    )
    .join('')}</div>
  ${
    t.std
      ? ''
      : `<section class="tot gior"><div><div class="big n">${int(sum(o.v))}</div><small class="soft">kcal nel menù di oggi, a persona. ${(([c, x]) => (c == 'ok' ? `In linea con le ${int(sum(o.g))} previste` : `${x} le ${int(sum(o.g))} previste`))(scarto(sum(o.v), sum(o.g), ''))}</small></div>${mix(o.v, o.g)}${
          mis.k.length
            ? `<p class="soft">Fuori piano: ${mis.k
                .map(k => MEAL[k][0].toLowerCase())
                .join(', ')
                .replace(/, ([^,]*)$/, ' e $1')}, circa ${int(mis.kcal)} delle tue ${int(s.kcal)} kcal.</p>`
            : ''
        }</section>`
  }`.replace('nel menù di oggi', q == 0 ? 'nel menù di oggi' : 'nel menù del giorno');
}
function vPlan() {
  const t = stats(),
    s = plan.s,
    av = plan.meals.filter(m => m.from != null).length;
  return `<div class="hd1"><div><h1 id="h" tabindex="-1">Piano</h1><p class="soft">${cap(periodo(s.start))}</p></div><div class="azz"><button class="btn alt" id="again" data-a="giorni">${ic('swap')}Rifai</button><button class="btn alt" id="vsto" data-a="pag" data-v="storico">${ic('sto')}Storico</button></div></div>${warn(t)}
  <div class="tot"><div><div class="big n" ${t.cost > s.budget ? 'style="color:var(--bad)"' : ''}>${eur(t.cost)}</div><small class="soft">alla cassa in totale, ${oltre(s.budget - t.cost).toLowerCase()}</small></div>${t.std ? `<div><div class="big n">${t.max} min</div><small class="soft">il pasto più lungo${av ? `, ${uno(av, 'pranzo già pronto', 'pranzi già pronti')}` : ''}</small></div>` : `<div><div class="big n">${int(sum(t.v))}</div><small class="soft">kcal al giorno a persona${t.off ? `, ${int(t.off)} fuori piano` : ''}</small></div>${mix(t.v, t.g)}`}</div>
  ${t.D.filter(d => d.i.length)
    .map(
      o => `<section class="pd"><div><h2>${nome(o.d)} <small class="soft">${gm(piu(s.start, o.d))}</small></h2>${t.std ? `<small class="soft n">${o.c} min in tutto</small>` : `<div class="bar" aria-hidden="true">${o.v.map((x, j) => `<i style="width:${(x / sum(o.v)) * 100}%;background:var(${HUE[j]})"></i>`).join('')}</div><small class="soft n">${int(sum(o.v))} kcal a persona, ${o.c} min in tutto${off(s, o.d).kcal ? `<br>${int(off(s, o.d).kcal)} kcal fuori piano` : ''}<br>${MAC.map((m, j) => `${m[0][0]} ${int(o.v[j] / m[1])} g`).join(', ')}</small>`}</div>
  <div class="pr">${ORD.filter(k => counts(s)[k])
    .map(k => {
      const a = o.i.filter(i => plan.meals[i].k == k);
      return a.length
        ? a
            .map(i => {
              const m = plan.meals[i],
                av = gia(m);
              return `<button id="pl${i}" data-a="open" data-v="${i}" style="--tint:${CK[k]}"><i class="dish">${arte(m, av)}</i><span><small>${MEAL[k][0]}, ${m.ok ? 'mangiata' : m.cot ? 'preparata' : av ? 'dagli avanzi' : t.std ? tm(m) + ' min' : int(kc(m)) + ' kcal'}</small>${title(m)}</span>${m.lock ? ic('pin') : ''}</button>`;
            })
            .join('')
        : `<div class="no"><span><small>${MEAL[k][0]}</small>${(plan.fuori || []).some(x => x.day == o.d && x.k == k) ? 'Mangi fuori' : 'Fuori piano'}</span></div>`;
    })
    .join('')}</div></section>`
    )
    .join('')}
  <p class="ft">${t.std ? 'Le quantità sono porzioni comuni delle ricette. Se vuoi seguire calorie e nutrienti, attivali in Preferenze.' : 'P proteine, C carboidrati, G grassi. Valori medi sul peso indicato nella ricetta.'}</p>${STIME}`;
}
/* voce di Preferenze che apre una pagina */
const voce = ([pagina, icona, titolo, stato]) =>
  `<button class="opt" id="pg-${pagina}" data-a="pag" data-v="${pagina}" style="--tint:var(--c)"><i class="t">${ic(icona)}</i><span><b>${titolo}</b><small class="soft">${stato}</small></span>${ic('avanti')}</button>`;
function vPref() {
  const R = answers(S);
  return `<div class="hd1"><h1 id="h" tabindex="-1">Preferenze</h1></div><div class="set">${TOPIC.map((t, i) => `<button class="opt" id="ed${i}" data-a="edit" data-v="${i}" style="--tint:var(--g)"><i class="t">${ic(STEP[i][0])}</i><span><b>${t}</b><small class="soft">${R[i]}</small></span>${ic('avanti')}</button>`).join('')}</div><h2 style="margin:26px 0 12px">Le mie cose</h2><div class="set">${[
    ['dispensa', 'disp', 'La mia dispensa', DISP.length ? uno(DISP.length, 'prodotto', 'prodotti') : 'Vuota'],
    [
      'preferite',
      'cuore',
      'Ricette preferite ed escluse',
      `${uno(GIU.pref.length, 'preferita', 'preferite')}, ${uno(GIU.vie.length, 'esclusa', 'escluse')}`
    ],
    ['storico', 'sto', 'Le mie settimane', STO.length ? uno(STO.length, 'settimana passata', 'settimane passate') : 'Ancora nessuna']
  ]
    .map(voce)
    .join('')}</div><h2 style="margin:26px 0 12px">Boony e i tuoi dati</h2><div class="set">${[
    ['installa', 'tel', 'Installa Boony sul telefono', installata() ? 'Già installata' : 'Si apre come un’app, anche senza rete'],
    ['dati', 'dati', 'Gestione dei dati', 'Esporta, importa o cancella'],
    ['privacy', 'scudo', 'Privacy', 'Che cosa salvo e dove'],
    ['info', 'info', 'Informazioni su Boony', 'Limiti, fonti e versione']
  ]
    .map(voce)
    .join('')}</div><div style="margin-top:16px">${ALERT}${STIME}</div>
  <p class="ft">${VERSIONE}</p>`;
}
