/* ---------- La mia dispensa ---------- */
const CUC = new Set('olio arach tahin marm miele acero chia cacao'.split(' ')),
  DENS = { olio: 0.916 }; /* g per ml: solo dove il dato è affidabile */
const pezzo = id =>
  UN[id] && !CUC.has(id)
    ? UN[id]
    : id == 'mozz'
      ? [125, 'mozzarella', 'mozzarelle']
      : ['brocc', 'cavolo', 'patdol'].includes(id)
        ? [K[id][0], K[id][1], PLU[K[id][1]]]
        : null;
/* unità ammesse per un ingrediente: [codice, nome, grammi (o ml) di una unità] */
function unita(id) {
  const p = pezzo(id),
    o = [];
  if (p) o.push(['pz', p[2], p[0]]);
  if (ML.has(id)) o.push(['ml', 'ml', 1], ['l', 'litri', 1000]);
  else {
    o.push(['g', 'grammi', 1], ['kg', 'kg', 1000]);
    if (DENS[id]) o.push(['ml', 'ml', DENS[id]], ['l', 'litri', DENS[id] * 1000]);
  }
  if (K[id][1] || S.fmt[id]) o.push(['cf', 'confezioni da ' + gr(id, cf(id)), cf(id)]);
  return o;
}
let FD = null,
  dq = '';
function scheda(x) {
  if (x) FD = x;
  const f = FD,
    id = f.id,
    U = unita(id),
    sm = S.home.includes(id);
  f.un ??= U[0][0];
  foglio(`<h2 id="dlgt">${cap(bare(id))}</h2>${
    f.sempre
      ? ''
      : `<div><label class="soft" for="dqt">Quanto ne hai?${PESO[id] == 'peso sgocciolato' ? ' (peso sgocciolato)' : ''}</label><div class="camp gran"><input id="dqt" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="0" value="${f.q ?? ''}"></div></div>
  <div class="chips" role="group" aria-label="Unità">${U.map(u => `<button class="chip" id="u-${u[0]}" data-a="dun" data-v="${u[0]}" aria-pressed="${f.un == u[0]}">${u[1]}</button>`).join('')}</div>${ML.has(id) || DENS[id] ? '' : `<p class="soft pic">Litri e millilitri non sono disponibili: per questo prodotto non ho una conversione affidabile dal volume al peso.</p>`}
  ${apri('x-sc', 'Scadenza e priorità', f.scad ? 'Entro il ' + gm(f.scad) : f.prima ? 'Da consumare prima' : 'Facoltativo', `<label class="soft" for="dsc">Data di scadenza</label><div class="camp"><input id="dsc" type="date" value="${f.scad || ''}">${f.scad ? `<button class="rnd" data-a="dnosc" aria-label="Togli la data">${ic('x')}</button>` : ''}</div>${tgl2('dtg', 'prima', f.prima, 'Da consumare prima', 'Gli do la precedenza nel menù')}${tgl2('dtg', 'open', f.open, 'Confezione già aperta', 'Cerco di finirla')}<p class="soft">La data serve solo a organizzare il menù: non dice se un alimento è sicuro. Controlla sempre etichetta e stato del prodotto.</p>`)}`
  }
  ${tgl2('dtg', 'sempre', f.sempre, 'Sempre disponibile', 'Come olio o sale: non lo compro e non lo scalo')}
  <button class="btn" data-a="dsalva">${f.u ? 'Salva' : 'Aggiungi alla dispensa'}</button>${f.u || sm ? '<button class="btn sec" data-a="dvia">Elimina dalla dispensa</button>' : ''}`);
  if (x && !x.u && !x.sempre) $('dqt').focus();
}
const nuovo = id => scheda({ id, sempre: S.home.includes(id) }),
  modifica = u => {
    const x = DISP.find(x => x.u == u);
    if (!x) return;
    const U = unita(x.id),
      b = U.find(z => Math.abs(((x.g / z[2]) * 2) % 1) < 1e-6 && z[0] != 'kg' && z[0] != 'l') || U.find(z => z[2] == 1) || U[0];
    scheda({ ...x, un: b[0], q: num(Math.round((x.g / b[2]) * 100) / 100) });
  };
function vDisp() {
  const og = DISP.filter(x => !S.home.includes(x.id)).sort((a, b) => ordLotti(a, b) || bare(a.id).localeCompare(bare(b.id))),
    ko = og.filter(x => !lottoOk(x)),
    su = og.filter(x => lottoOk(x) && presto(x)),
    re = og.filter(x => lottoOk(x) && !presto(x)).sort((a, b) => bare(a.id).localeCompare(bare(b.id)));
  const riga = x => {
      const n = x.scad ? giorni(oggi(), x.scad) : 0;
      return `<button class="lotto" id="l-${x.u}" data-a="lotto" data-v="${x.u}"><span><b>${cap(bare(x.id))}</b><small class="n">${qty(x.id, Math.round(x.g))}</small></span><em>${[
        x.scad && (n < 0 ? 'data passata' : n == 0 ? 'scade oggi' : n == 1 ? 'scade domani' : n <= 7 ? `tra ${n} giorni` : 'entro ' + gm(x.scad)),
        x.prima && 'da finire',
        x.open && 'aperta'
      ]
        .filter(Boolean)
        .map(t => `<i>${t}</i>`)
        .join('')}</em>${ic('back')}</button>`;
    },
    sez = (t, L, d = '') => (L.length ? `<section class="dsez"><h2>${t}</h2>${d}${L.join('')}</section>` : '');
  const cot =
      plan && !plan.miss
        ? plan.meals
            .filter(m => m.cot && !m.ok)
            .map(m => [
              title(m),
              `${plan.s.people == 1 ? '1 porzione' : plan.s.people + ' porzioni'} per ${MEAL[m.k][0].toLowerCase()} di ${nome(m.day).toLowerCase()}, ${entroTxt(entro(m))}`
            ])
        : [],
    av = plan?.av || [],
    u = PILA.at(-1);
  return `${testa('La mia dispensa')}
  <label class="srch">${ic('cerca')}<input id="dcerca" type="search" enterkeyhint="done" autocomplete="off" autocorrect="off" placeholder="Aggiungi un ingrediente" aria-label="Cerca un ingrediente da aggiungere" value="${esc(dq)}"></label><div id="dris">${ris()}</div>
  ${og.length || S.home.length ? '' : `<p class="note">Scrivi qui quello che hai in casa: Boony lo usa per primo nel menù e lo toglie dalla spesa.</p>`}
  ${sez('Da usare prima', su.map(riga))}${sez('In dispensa', re.map(riga))}${sez('Data passata', ko.map(riga), '<p class="soft">Non li metto nel menù. La data da sola non dice se un prodotto è buono: controllalo tu.</p>')}
  ${sez(
    'Sempre disponibili',
    S.home.map(id => `<button class="lotto" id="s-${id}" data-a="nuovo" data-v="${id}"><span><b>${cap(bare(id))}</b></span>${ic('back')}</button>`)
  )}
  ${sez('Avanzi cucinati', [...cot.map(x => `<div class="lotto"><span><b>${x[0]}</b><small>${x[1]}</small></span></div>`), ...av.map(x => `<div class="lotto"><span><b>${title(x)}</b><small>${x.q == 1 ? '1 porzione' : x.q + ' porzioni'} fuori dal menù, ${entroTxt(piu(x.d || oggi(), giorniFrigo(x.ids)))}</small></span><button class="sw" data-a="avvia" data-v="${x.u}" id="av-${x.u}">Finito</button></div>`)], '<p class="soft">Già cotti: in frigo, in un contenitore chiuso. Oltre la data indicata buttali, anche se sembrano buoni.</p>')}
  ${og.some(lottoOk) && step == null ? `<button class="btn" id="colmenu" data-a="colmenu" style="width:100%;margin-top:16px">Aggiorna il menù con quello che ho</button>` : ''}
  ${u ? `<button class="sw anx" id="anx" data-a="undo">${ic('undo')}Annulla: ${u.l.toLowerCase()}</button>` : ''}`;
}
function ris() {
  const q = dq.trim().toLowerCase();
  if (!q)
    return DISP.length
      ? ''
      : `<div class="chips" style="margin-bottom:14px">${['uova', 'latte', 'pasta', 'riso', 'mozz', 'zucch', 'pane'].map(x => chip('nuovo', x, ic('piu') + cap(bare(x)), false)).join('')}</div>`;
  const L = IDS.filter(x => bare(x).toLowerCase().includes(q))
    .sort((a, b) => bare(b).toLowerCase().startsWith(q) - bare(a).toLowerCase().startsWith(q))
    .slice(0, 8);
  return `<div class="chips" style="margin-bottom:14px">${L.map(x => chip('nuovo', x, ic('piu') + cap(bare(x)), false)).join('') || '<p class="soft">Non è tra gli ingredienti delle ricette: puoi aggiungerlo alla lista della spesa come prodotto extra.</p>'}</div>`;
}

/* ---------- Alternative ---------- */
let AL = null;
const FN = [
  ['tutte', 'Consigliate'],
  ['eco', 'Più economica'],
  ['prot', 'Più proteica'],
  ['veloce', 'Più veloce'],
  ['casa', 'Usa la dispensa'],
  ['pref', 'Preferite']
];
const delta = d => (Math.abs(d) < 0.005 ? 'Spesa invariata' : (d > 0 ? '+' : '−') + eur(Math.abs(d)) + ' sulla spesa totale');
async function altre(i, f) {
  if (!AL || AL.i != i || !f) {
    const giro = (AL = { i, f: 'tutte', O: null });
    foglio(`<h2 id="dlgt">Cambia ricetta</h2><p class="soft" role="status">Cerco le alternative…</p>`);
    const O = await cercaAlternative(i);
    /* nel frattempo la scheda è stata chiusa, o ne è stata aperta un'altra */
    if (AL !== giro || !$('dlg').open) return;
    AL.O = O;
  }
  if (!AL.O) return;
  if (f) AL.f = f;
  const m = plan.meals[i],
    L = tre(AL.O, AL.f),
    nut = !libero(plan.s);
  AL.L = L;
  foglio(`<div><small class="soft">${nome(m.day)}, ${MEAL[m.k][0].toLowerCase()}</small><h2 id="dlgt">Cambia ricetta</h2><p class="soft">Ora hai: ${title(m)}, ${tm(m)} min, ${int(val(m)[0] / 4)} g di proteine a porzione.${m.to != null ? ` Cambia anche il pranzo di ${dn(plan.meals[m.to])}.` : m.from != null ? ` Non sarà più l’avanzo di ${dn(plan.meals[m.from])} sera.` : ''}</p></div>
  <div class="chips filt" role="group" aria-label="Filtri">${FN.map(x => chip('filtro', x[0], x[1], AL.f == x[0])).join('')}</div>
  ${
    L.map(
      (x, n) =>
        `<article class="alt" style="--tint:${CK[m.k]}"><div class="dish">${arte({ ...x.m, k: m.k }, 0)}</div><div><h3>${title(x.m)}${x.pref ? ` <span class="pf">${ic('cuore')}</span>` : ''}</h3><p class="dati n">${x.tm} min. A porzione ${int(x.pro)} g di proteine${nut ? ` e ${int(kc(x.m))} kcal` : ''}</p><p class="dl n ${x.d < -0.005 ? 'giu' : ''}">${AL.f == 'prot' ? `+${int(x.dp)} g di proteine. ` : AL.f == 'veloce' ? `${uno(-x.dt, 'minuto', 'minuti')} in meno. ` : ''}${delta(x.d)}</p></div><p class="ing">${x.m.ids
          .filter(z => z != 'olio')
          .slice(0, 5)
          .map(short)
          .join(
            ', '
          )}${x.casa.length ? `<b>${ic('disp')}Hai già: ${x.casa.map(short).join(', ')}</b>` : ''}</p><button class="btn" id="sc${n}" data-a="scegli" data-v="${n}" aria-label="Scegli ${title(x.m)}">Scegli</button></article>`
    ).join('') ||
    `<p class="note">${AL.f == 'pref' ? 'Nessuna preferita adatta a questo pasto. Tocca il cuore sulle ricette che ti piacciono.' : AL.f == 'casa' ? 'Nessuna ricetta adatta usa quello che resta in dispensa.' : { eco: 'Con i vincoli attuali non esiste una ricetta che faccia spendere meno di questa.', prot: 'Con i vincoli attuali non esiste una ricetta più proteica di questa.', veloce: 'Con i vincoli attuali non esiste una ricetta più veloce di questa.' }[AL.f] || 'Con i vincoli attuali non trovo alternative.'}</p>`
  }
  ${L.length && L.length < 3 ? `<p class="soft">Con questo filtro ${L.length == 1 ? 'ne trovo solo una' : 'ne trovo solo due'}.</p>` : ''}`);
}

/* ---------- Preferite ed escluse ---------- */
const GN = {
  pref: ['Preferite', 'Le ripropongo più spesso, senza esagerare.'],
  giu: ['Mi piacciono meno', 'Le propongo di rado.'],
  vie: ['Da non proporre', 'Non tornano finché non le riabiliti.']
};
function vPrefe() {
  return `${testa('Le mie ricette')}${Object.keys(GN)
    .map(
      k =>
        `<section class="dsez"><h2>${GN[k][0]}</h2><p class="soft">${GIU[k].length ? GN[k][1] : k == 'pref' ? 'Tocca il cuore su una ricetta per trovarla qui.' : 'Nessuna.'}</p>${GIU[k].map((m, i) => `<div class="lotto rc" style="--tint:${CK[m.k] || 'var(--g)'}"><i class="dish">${arte(m, 0)}</i><span><b>${title(m)}</b><small>${MEAL[m.k]?.[0] || ''}</small></span><button class="sw" id="g${k}${i}" data-a="gtogli" data-v="${k},${i}" aria-label="${k == 'vie' ? 'Riabilita' : 'Togli'}: ${title(m)}">${k == 'vie' ? 'Riabilita' : 'Togli'}</button></div>`).join('')}</section>`
    )
    .join('')}`;
}

/* ---------- Storico ---------- */
const vale = m => {
  try {
    return T[m.t] && m.ids.length == T[m.t].i.length && m.ids.every(x => I[x]) && title(m) == m.n;
  } catch (e) {
    return false;
  }
};
/* fotografia della settimana che si chiude */
function archivia() {
  if (!plan || plan.miss || !plan.meals.length) return;
  const s = plan.s,
    b = Object.keys(plan.buy || {}).length;
  if (s.start > oggi() && !b && !plan.meals.some(m => m.cot || m.ok)) return;
  const t = totali();
  STO = STO.filter(w => w.s0 != s.start);
  STO.unshift({
    u: uid(),
    s0: s.start,
    cost: t.menu,
    extra: t.extra,
    eff: plan.eff ?? null,
    s: Object.fromEntries(STORICO_S.map(k => [k, s[k]])),
    meals: plan.meals.map(m => ({
      t: m.t,
      ids: m.ids,
      g: m.g,
      k: m.k,
      day: m.day,
      n: title(m),
      ...(m.ok && { ok: 1 }),
      ...(m.cot && { cot: 1 }),
      ...(m.from != null && { from: m.from }),
      ...(m.to != null && { to: m.to })
    }))
  });
  STO.sort((a, b) => (a.s0 < b.s0 ? 1 : -1));
  STO = STO.slice(0, 26);
  EXTRA = EXTRA.filter(x => !x.ok);
}
const mang = w => `${w.meals.filter(m => m.ok).length} di ${uno(w.meals.length, 'pasto mangiato', 'pasti mangiati')}`;
function vSto() {
  return `${testa('Le mie settimane')}
  ${plan && !plan.miss ? `<section class="dsez"><h2>${finita() ? 'Ultima settimana' : 'In corso'}</h2><button class="lotto" data-a="nav" data-v="piano"><span><b>${cap(periodo(plan.s.start))}</b><small class="n">${eur(totali().menu)}, ${mang(plan)}</small></span>${ic('back')}</button></section>` : ''}
  <section class="dsez"><h2>Precedenti</h2>${STO.length ? STO.map(w => `<button class="lotto" id="w-${w.u}" data-a="sett" data-v="${w.u}"><span><b>${cap(periodo(w.s0))}</b><small class="n">${w.eff != null ? 'Spesi ' + eur(w.eff) : 'Stima ' + eur(w.cost)}, ${mang(w)}</small></span>${ic('back')}</button>`).join('') : '<p class="soft">Quando inizi una nuova settimana, quella di prima resta qui.</p>'}</section>
  <button class="btn" id="gen" data-a="edit" data-v="0" style="width:100%;margin-top:16px">Genera una nuova settimana</button><p class="ft">Per non ripetermi tengo conto delle ultime quattro settimane. Gli avanzi programmati non contano come ripetizioni. Conservo fino a 26 settimane su questo telefono.</p>`;
}
function sett(u) {
  const w = STO.find(x => x.u == u);
  if (!w) return;
  const s = w.s;
  foglio(`<div><h2 id="dlgt">${cap(periodo(w.s0))}</h2><p class="soft">${mang(w)}</p></div>
  <dl class="n conto3"><div><dt>Spesa stimata</dt><dd>${eur(w.cost)}</dd></div>${w.extra ? `<div><dt>Prodotti extra</dt><dd>${eur(w.extra)}</dd></div>` : ''}<div><dt>Budget</dt><dd>${eur(s.budget)}</dd></div></dl>
  <div><label class="soft" for="weff">Spesa effettiva</label><div class="camp"><input id="weff" data-w="${u}" inputmode="decimal" enterkeyhint="done" placeholder="Facoltativa" value="${w.eff != null ? num(w.eff.toFixed(2)) : ''}"><span>€</span></div></div>
  <div class="scelte"><b class="soft">Riutilizza questa settimana</b><div class="tre">${[
    ['oggi', 'Da oggi'],
    ['domani', 'Da domani'],
    ['lun', 'Da lunedì']
  ]
    .map(([k, t]) => chip('riusa', u + ',' + k, t, false))
    .join('')}</div><small class="soft">Le ricette che ora escludi vengono sostituite.</small></div>
  ${apri(
    'x-wr',
    'Ricette',
    uno(w.meals.length, 'pasto', 'pasti'),
    [0, 1, 2, 3, 4, 5, 6]
      .map(d => {
        const L = w.meals.filter(m => m.day == d);
        return L.length
          ? `<p class="gg"><b>${DAYS[(gs(w.s0) + d) % 7]}</b><br>${L.map(m => `${m.ok ? '✓ ' : ''}${esc(m.n)}${m.from != null ? ' (avanzo)' : ''}`).join('<br>')}</p>`
          : '';
      })
      .join('')
  )}
  ${apri('x-wp', 'Preferenze usate', uno(s.people, 'persona', 'persone'), `<p class="gg">${[DIET.find(d => d[0] == s.diet)[1], `tempo indicato ${s.time} minuti`, s.nut ? `${int(s.kcal)} kcal al giorno` : 'porzioni ' + (s.por || 'normali'), evitati(s).length && 'evitati: ' + evitati(s).join(', ').toLowerCase(), sgraditi(s).length && 'non graditi: ' + esc(sgraditi(s).join(', '))].filter(Boolean).join('<br>')}</p>`)}
  <button class="btn sec" data-a="wvia" data-v="${u}">Elimina dallo storico</button>`);
}
/* quali giorni rifare */
let GG = [];
function sgiorni() {
  foglio(
    `<h2 id="dlgt">Quali giorni rifaccio?</h2><p class="soft">Restano al loro posto le ricette bloccate, preparate o mangiate.</p><div class="sette">${[0, 1, 2, 3, 4, 5, 6].map(d => `<button class="chip" id="gg${d}" data-a="gg" data-v="${d}" aria-pressed="${GG.includes(d)}" ${plan.meals.some(m => m.day == d) ? '' : 'disabled'}><small>${SD[gs(piu(plan.s.start, d))]}</small><b>${dataDi(piu(plan.s.start, d)).getDate()}</b></button>`).join('')}</div><button class="btn" id="rifai" data-a="rifai" ${GG.length ? '' : 'disabled'}>${GG.length == 1 ? 'Rifai un giorno' : `Rifai ${GG.length} giorni`}</button><button class="btn sec" data-a="edit" data-v="0">Nuova settimana</button>`
  );
}
function sposto(i) {
  const m = plan.meals[i];
  foglio(
    `<h2 id="dlgt">In quale giorno la sposto?</h2><p class="soft">Se quel giorno c’è già ${{ c: 'una colazione', p: 'un pranzo', s: 'uno spuntino', d: 'una cena' }[m.k]}, li scambio.</p><div class="sette">${[
      0, 1, 2, 3, 4, 5, 6
    ]
      .map(d => {
        const z = plan.meals.find(x => x.day == d && x.k == m.k);
        return `<button class="chip" id="sg${d}" data-a="spd" data-v="${i},${d}" ${d == m.day || (z && (z.cot || z.ok)) || piu(plan.s.start, d) < oggi() ? 'disabled' : ''}><small>${SD[gs(piu(plan.s.start, d))]}</small><b>${dataDi(piu(plan.s.start, d)).getDate()}</b></button>`;
      })
      .join('')}</div>`
  );
}
const riga = x => `<li><span>${x}</span></li>`;
/* conservazione del pranzo cucinato la sera prima: indicazioni diverse per tipo di piatto (ricette.js, guida) */
function conserva(m, pronto) {
  const g = guida(m),
    L = pronto
      ? [
          ['Frigo', g.frigo],
          ['Se lo porti fuori', g.trasporto],
          ['Riscaldamento', g.scalda]
        ]
      : [
          ['Raffreddamento', g.raffredda],
          ['Frigo', g.frigo],
          ['Se lo porti fuori', g.trasporto]
        ];
  return `<div class="how cons"><h3>${pronto ? 'Prima di mangiarlo' : 'Per il pranzo di domani'}</h3><dl>${L.map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}${g.fresco.length ? `<dt>A parte</dt><dd>${cap(g.fresco.map(bare).join(', '))}: ${g.fresco.length > 1 ? 'aggiungili' : 'aggiungilo'} solo al momento di mangiare.</dd>` : ''}</dl><p class="soft">In gravidanza, con bambini piccoli, anziani o difese basse è più prudente cucinare al momento.</p></div>`;
}
function apriRicetta(i) {
  const m = plan.meals[i],
    r = T[m.t],
    s = plan.s,
    v = val(m),
    n = s.people,
    ban = bans(s),
    D = $('dlg'),
    fr = m.from != null && plan.meals[m.from],
    to = m.to != null && plan.meals[m.to],
    C = m.cot ? null : conti().cov[i],
    tot = m.ids.map((_, k) => (m.g[k] + (to ? to.g[k] : 0)) * n);
  const ingrediente = (id, k) => {
    const dubbio = daVerificare(id, ban),
      z = sostituto(m, k);
    return `<li><span>${cap(bare(id))}${PESO[id] ? ` <small class="soft">${PESO[id]}</small>` : ''}${C && C[id] > 0.001 ? ` <small class="ce">${C[id] > 0.999 ? 'già in casa' : 'in parte in casa'}</small>` : ''}${z ? `<small class="eti sost">${segnoSost(z)}</small>` : ''}${dubbio.length ? `<small class="eti">${segnoVer(dubbio)}</small>` : ''}</span><b>${qty(id, tot[k])}${volte > 1 ? `<small>a persona${to ? ' e pasto' : ''}: ${gr(id, m.g[k])}</small>` : ''}</b></li>`;
  };
  const volte = n * (to ? 2 : 1),
    perChi = n == 1 ? 'una persona' : n + ' persone',
    euro = m.ids.reduce((a, id, k) => a + (price(id, S) / cf(id)) * m.g[k], 0);
  const dosi = to ? `dosi per 2 pasti${n > 1 ? ' e ' + n + ' persone' : ''}` : n == 1 ? '1 porzione' : n + ' porzioni';
  const valori = libero(s)
    ? `<p class="soft n">A porzione: circa ${eur(euro)} di ingredienti usati.</p>`
    : `<p class="soft n">A porzione: ${int(kc(m))} kcal, ${MAC.map((q, j) => `${int(v[j] / q[1])} g ${q[0].toLowerCase()}`).join(', ')}, circa ${eur(euro)} di ingredienti usati.</p>${STIME}`;
  D.style.setProperty('--tint', CK[m.k]);
  D.innerHTML = `<div class="dt">${arte(m, fr)}<div><small>${nome(m.day)}, ${MEAL[m.k][0].toLowerCase()}</small><h2 id="dlgt" tabindex="-1" autofocus>${title(m)}</h2><p class="n">${tm(m)} minuti${fr ? ' per scaldare' : ''}, ${dosi}</p></div></div>${cu(m, 'd')}<button class="rnd x" data-a="close" aria-label="Chiudi">${ic('x')}</button>
  <div class="db"><div>${to ? `<p class="how">Prepari anche il pranzo di ${dn(to)}: a fine cottura dividi in due parti uguali e metti da parte ${n > 1 ? 'la metà' : 'una porzione'}.</p>` : ''}<h2>Ingredienti totali per ${perChi}${to ? ' e 2 pasti' : ''}</h2><ul class="n">${m.ids.map(ingrediente).join('')}${r.q && !fr ? `<li><span>${cap(r.q)}</span><b>q.b.</b></li>` : ''}</ul>${valori}<p class="soft">Per allergie e intolleranze controlla sempre le etichette.</p></div>
  <div><h2>Preparazione</h2>${fr ? conserva(m, 1) : `<ol>${steps(m).map(riga).join('')}</ol>${to ? conserva(m) : ''}`}</div>${imprevisti(m, i)}</div>
  <div class="act piede">${acts(m, i).replace(/id="/g, 'id="d')}<button class="sw ${m.lock ? 'on' : ''}" id="dlk${i}" data-a="lock" data-v="${i}" aria-pressed="${!!m.lock}">${ic(m.lock ? 'pin' : 'pinno')}${m.lock ? 'Bloccata' : 'Blocca'}</button></div>`;
  if (!D.open) D.showModal();
  D.scrollTop = 0;
}
/* cambi di programma: nascosti finché non servono */
function imprevisti(m, i) {
  if (m.ok) return '';
  const og = giorni(oggi(), piu(plan.s.start, m.day)) == 0,
    b = (a, i2, t, d, v = i) =>
      `<button class="riga2" id="im-${a}" data-a="${a}" data-v="${v}">${ic(i2)}<span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></button>`,
    k = chiave(m),
    giu = GIU.giu.some(x => chiave(x) == k);
  return apri(
    'x-imp',
    'Cambio di programma',
    'Mangi fuori, la sposti o non ti piace',
    b('fuori', 'x', og ? 'Oggi mangio fuori' : 'Mangio fuori', 'La tolgo e ricalcolo la spesa') +
      (m.day < 6
        ? b(
            'domani',
            'cal',
            'Sposta a domani',
            plan.meals.some(x => x.day == m.day + 1 && x.k == m.k)
              ? 'Si scambia con ' + title(plan.meals.find(x => x.day == m.day + 1 && x.k == m.k))
              : ''
          ) + b('spost', 'riga', 'Scegli un altro giorno', '')
        : b('spost', 'riga', 'Sposta in un altro giorno', '')) +
      b('mah', 'giu', giu ? 'Mi va bene di nuovo' : 'Non mi piace', giu ? 'La ripropongo normalmente' : 'La propongo di rado') +
      b('mai', 'no', 'Non propormela più', 'La sostituisco e non torna finché non la riabiliti') +
      (m.cot && !m.cot.da ? b('scuoci', 'undo', 'Non l’ho preparata', 'Rimetto gli ingredienti in dispensa') : '')
  );
}
