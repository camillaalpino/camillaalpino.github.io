/* ---------- Spesa ---------- */
const REP = [...A, 'Casa e altro'],
  pct = (a, b) => (b ? Math.min(100, (a / b) * 100) : 0),
  etto = (id, e) => eur((e / cf(id)) * 1000) + (ML.has(id) ? ' al litro' : ' al kg');
const dett = (id, x) =>
  [
    `Serve ${gr(id, Math.round(x.need))}`,
    x.have > 0 && `hai ${gr(id, Math.round(x.have))}`,
    x.res >= 1 && `${x.n ? 'avanza' : 'resta'} ${gr(id, Math.round(x.res))}`
  ]
    .filter(Boolean)
    .join(', ')
    .replace(/(\d) (?=[gkml])/g, '$1\u00a0');
function vShop() {
  const c = conti(),
    t = totali(c),
    s = plan.s,
    d = s.budget - t.tot,
    P = REP.map(() => []),
    P2 = REP.map(() => []);
  let tolti = 0;
  const ban = bans(s),
    sost = Object.fromEntries(sostituiti().map(z => [z.id, z])),
    etichetta = id =>
      (sost[id] ? `<em class="eti sost">${segnoSost(sost[id])}</em>` : '') + (L => (L.length ? `<em class="eti">${segnoVer(L)}</em>` : ''))(daVerificare(id, ban));
  const nm = id => cap(bare(id)),
    riga = (k, on, n, sm, e, a, v) =>
      `<div class="it ${on ? 'preso' : ''}"><label><input type="checkbox" id="${k}" ${a}="${v}" ${on ? 'checked' : ''}><span><i class="nm">${n}</i><small class="n">${sm}</small></span></label>${e}</div>`,
    pz = (id, e, g) => `<button class="eu n" id="e${g ? '2' : ''}-${id}" data-a="item" data-v="${id}" aria-label="${nm(id)}, ${eur(e)}: dettagli">${eur(e)}</button>`;
  const voceSpesa = (x, n, giro) => {
    const due = n < x.n,
      cons = conservaFresco(x, giro);
    return riga(
      (giro ? 'k2-' : 'k-') + x.id,
      0,
      nm(x.id),
      `<b>${pack(x.id, n).replace(/(\d) (?=(g|kg|ml|l)$)/, '$1\u00a0')}</b><br>${due ? `${giro ? 'La parte' : 'Solo la parte'} per ${giro ? 'la seconda metà' : 'i primi giorni'}, in tutto serve ${gr(x.id, Math.round(x.need))}` : dett(x.id, x)}${cons ? `<em class="cons2">${ic('disp')}${cons}</em>` : ''}${etichetta(x.id)}`,
      pz(x.id, n * price(x.id, S), giro),
      `data-q="${n}" data-k`,
      x.id
    );
  };
  Object.values(c.R)
    .filter(x => !x.casa && x.n)
    .sort((a, b) => bare(a.id).localeCompare(bare(b.id)))
    .forEach(x => {
      const [n1, n2] = giri(x);
      if (n1) P[I[x.id][5]].push(voceSpesa(x, n1, 0));
      if (n2) P2[I[x.id][5]].push(voceSpesa(x, n2, 1));
    });
  EXTRA.filter(x => !x.ok).forEach(x => P[x.rep].push(rx(x)));
  function rx(x) {
    return riga(
      'x-' + x.u,
      x.ok,
      esc(x.n),
      `${x.q > 1 ? x.q + ' pezzi, ' : ''}fuori dal menù`,
      `<button class="eu n" data-a="extra" data-v="${x.u}" id="xe-${x.u}" aria-label="${x.e ? eur(x.e * x.q) : 'Prezzo'}, modifica ${esc(x.n)}">${x.e ? eur(x.e * x.q) : 'Prezzo'}</button>`,
      'data-x',
      x.u
    );
  }
  const presi = (o, dove, k) =>
    Object.keys(o || {}).forEach(id => {
      tolti++;
      if (!S.nas) P[I[id][5]].push(riga(k + id, 1, nm(id), `${pack(id, o[id].n)}, ${dove}`, pz(id, o[id].e), k == 'c-' ? 'data-c' : 'data-b', id));
    });
  presi(plan.cart, 'nel carrello', 'c-');
  presi(plan.buy, 'in dispensa', 'b-');
  EXTRA.filter(x => x.ok).forEach(x => {
    tolti++;
    if (!S.nas) P[x.rep].push(rx(x));
  });
  const H = Object.values(c.R).filter(x => x.casa || (!x.n && x.have > 0)),
    nc = Object.keys(plan.cart).length,
    sez = Q =>
      S.rep
        .filter(i => Q[i].length)
        .map(i => `<section><h2>${REP[i]}</h2>${Q[i].join('')}</section>`)
        .join(''),
    due = P2.some(x => x.length),
    presiN = tolti,
    tuttiN = tolti + Object.values(c.R).filter(x => !x.casa && x.n && !plan.cart[x.id] && !plan.buy[x.id]).length + EXTRA.filter(x => !x.ok).length;
  return `<div class="hd1"><h1 id="h" tabindex="-1">Spesa</h1><button class="btn alt" id="vdisp" data-a="pag" data-v="dispensa">${ic('disp')}Dispensa</button></div>
  <details class="tot2" id="x-tot" ${aperti.has('x-tot') ? 'open' : ''}><summary><div class="t1"><span><b class="n">${eur(t.tot)}</b><small>su ${s.budget.toLocaleString('it-IT')}&nbsp;€</small><em class="pill ${d < -0.005 ? 'no' : ''}">${oltre(d)}</em></span>${ic('giu')}</div>${barraBudget(t.tot, s.budget)}<div class="t2 n"><span>Presi <b>${presiN} di ${tuttiN}</b></span><span>Mancano <b>${eur(t.mancanti)}</b></span></div></summary>
  <dl class="n"><div><dt>Budget</dt><dd>${eur(s.budget)}</dd></div><div><dt>Spesa prevista dal menù</dt><dd>${eur(t.menu)}</dd></div><div><dt>Prodotti extra</dt><dd>${eur(t.extra)}</dd></div><div class="f"><dt>Totale complessivo</dt><dd>${eur(t.tot)}</dd></div><div><dt>${d < 0 ? 'Oltre il budget' : 'Sotto il budget'}</dt><dd>${eur(Math.abs(d))}</dd></div></dl></details>
  ${d < -0.005 ? `<button class="btn riduci" id="riduci" data-a="riduci">Riduci costo</button>` : ''}
  <div class="barra"><button class="sw" id="addx" data-a="extra" data-v="">${ic('piu')}Aggiungi prodotto</button><button class="sw" id="cond" data-a="condividi">${ic('share')}Condividi</button></div>
  ${due ? `<div class="giro"><h2>Compra subito</h2><p class="soft">Dispensa e freschi dei primi giorni.</p></div>` : ''}
  <div class="shop">${sez(P) || `<p class="note">${due ? 'Per i primi giorni hai già tutto.' : tolti ? 'Hai preso tutto.' : 'Non serve comprare niente: hai già tutto in casa.'}</p>`}</div>
  ${due ? `<div class="giro"><h2>Compra a metà settimana</h2><p class="soft">Da ${nome(META).toLowerCase()} ${gm(piu(s.start, META))}: sono freschi che non durano fino al giorno in cui servono.</p></div><div class="shop">${sez(P2)}</div>` : ''}
  ${tolti ? `<button class="tgl nas" id="nas" data-a="nas" role="switch" aria-checked="${S.nas}"><span><b>Nascondi i prodotti già presi</b><small class="soft">${uno(tolti, 'prodotto preso', 'prodotti presi')}</small></span><i class="sw2"></i></button>` : ''}
  ${nc ? `<div class="note riponi"><p><b>Hai finito la spesa?</b> Metto in dispensa ${nc == 1 ? 'il prodotto' : `i ${nc} prodotti`} nel carrello, così li scalo quando cucini.</p><button class="btn" id="riponi" data-a="riponi">Metti in dispensa</button></div>` : ''}
  ${H.length ? apri('x-hai', 'Ce l’hai già', uno(H.length, 'ingrediente che non devi comprare', 'ingredienti che non devi comprare'), H.map(x => `<div class="it"><span>${nm(x.id)}<small class="n">${x.casa ? 'Sempre disponibile, serve ' + gr(x.id, x.need) : dett(x.id, x)}</small></span><button class="eu" id="h-${x.id}" data-a="item" data-v="${x.id}">Dettagli</button></div>`).join('')) : ''}
  ${apri('x-opz', 'Altre opzioni', 'Copia, ordine dei reparti, spesa effettiva', `<div class="barra"><button class="sw" id="copy" data-a="copy">${ic('copia')}Copia la lista</button><button class="sw" id="ord" data-a="reparti">${ic('riga')}Ordina i reparti</button></div><label class="soft lab" for="eff" style="display:block">Quanto hai speso davvero?</label><div class="camp"><input id="eff" inputmode="decimal" enterkeyhint="done" placeholder="Facoltativo" value="${plan.eff != null ? num(plan.eff.toFixed(2)) : ''}"><span>€</span></div><p class="soft">Resta nello storico accanto alla stima.</p>`)}
  <p class="ft">${(w => (w >= 0.5 ? `Prodotti freschi che avanzano nelle confezioni: circa ${eur(w)}. ` : ''))(Object.values(c.R).reduce((a, x) => a + (FRESH[IX[x.id]] && x.n ? (x.n - x.miss / cf(x.id)) * price(x.id, S) : 0), 0))}I prezzi sono medie indicative: tocca un prezzo per correggerlo, anche nel formato, e lo ricordo le settimane dopo. Sale, spezie, erbe, aglio e limone non sono conteggiati.</p>`;
}
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
  num = x => String(x).replace('.', ','),
  /* numeri scritti all'italiana: 12,5 e 1.234,50. Il punto da solo vale come virgola */
  leggi = x => {
    let t = String(x).replace(/[\s€]/g, '');
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    return /^\d*\.?\d*$/.test(t) && /\d/.test(t) ? parseFloat(t) : NaN;
  },
  intero = x => parseInt(String(x).replace(/\D/g, ''), 10);
function foglio(x) {
  const D = $('dlg');
  D.innerHTML = `<div class="sheet">${x.replace('id="dlgt"', 'id="dlgt" tabindex="-1" autofocus')}</div><button class="rnd x" style="background:var(--bg)" data-a="close" aria-label="Chiudi">${ic('x')}</button>`;
  if (!D.open) {
    D.showModal();
    D.scrollTop = 0;
  }
}
let CB = [];
function chiedi(t, x, B) {
  CB = B.map(b => b[1]);
  foglio(
    `<h2 id="dlgt">${t}</h2><p class="soft">${x}</p><div class="scelte">${B.map((b, i) => `<button class="btn ${i ? 'sec' : ''}" data-a="cb" data-v="${i}">${b[0]}</button>`).join('')}</div>`
  );
}
/* scheda di un ingrediente: il conto completo, il formato e il prezzo */
function item(id) {
  const c = conti(),
    x = c.R[id] || { need: 0, have: 0, cart: 0, miss: 0, n: 0, res: giaIn(id) },
    casa = S.home.includes(id),
    W = [...new Set(plan.meals.filter(m => m.ids.includes(id)).map(title))],
    R = (a, b, f) => `<div class="${f || ''}"><dt>${a}</dt><dd>${b}</dd></div>`,
    G = g => gr(id, Math.round(g)),
    pre = plan.cart[id] || plan.buy[id];
  foglio(`<h2 id="dlgt">${cap(bare(id))}</h2><dl class="n conto3">${R('Quantità necessaria', G(x.need))}${casa ? R('Già in casa', 'sempre') : R('Già in dispensa', G(x.have))}${x.cart ? R('Nel carrello', G(x.cart)) : ''}${casa ? '' : R('Quantità mancante', G(x.miss)) + (x.n ? R('Da acquistare', pack(id, x.n), 'f') : '') + R('Quantità residua prevista', G(x.res))}</dl>
  ${casa ? '' : `<div class="due2c"><div><label class="soft" for="pr">Prezzo a confezione</label><div class="camp"><input id="pr" data-p="${id}" inputmode="decimal" enterkeyhint="done" value="${num(price(id, S).toFixed(2))}"><span>€</span></div></div><div><label class="soft" for="fo">Formato</label><div class="camp"><input id="fo" data-fo="${id}" inputmode="decimal" enterkeyhint="done" value="${num(cf(id))}"><span>${ML.has(id) ? 'ml' : 'g'}</span></div></div></div><p class="soft n">${etto(id, price(id, S))}${pre ? '. Il prodotto già preso mantiene il prezzo di quando l’hai preso' : ''}.</p>`}
  ${CONSERVA[id] ? `<p class="soft"><b style="color:var(--ink);font-weight:600">Conservazione</b><br>${x.need ? conservaFresco(x, 0) : CONSERVA[id]}.</p>` : ''}${(L => (L.length ? `<p class="soft"><b style="color:var(--ink);font-weight:600">Non verificato: controlla l’etichetta</b><br>${cap(motiviHtml(id, L))}.</p>` : ''))(daVerificare(id, bans(plan.s)))}
  <button class="btn sec" data-a="nuovo" data-v="${id}">${ic('disp')}Ne ho già in casa</button>${tgl2('home', id, casa, 'Sempre disponibile', 'Non lo compro e non lo scalo mai')}
  ${W.length ? `<p class="soft"><b style="color:var(--ink);font-weight:600">Serve per</b><br>${W.join('<br>')}</p>` : ''}<button class="btn" data-a="close">Fatto</button>`);
}
const tgl2 = (a, v, on, t, d) =>
  `<button class="tgl" id="${a}-${v}" data-a="${a}" data-v="${v}" role="switch" aria-checked="${!!on}"><span><b>${t}</b><small class="soft">${d}</small></span><i class="sw2"></i></button>`;
/* prodotti extra */
let FX = null;
function extra(u) {
  const x = EXTRA.find(x => x.u == u);
  if (u !== undefined) FX = x ? { ...x } : { n: '', e: '', q: 1, rep: 5 };
  const f = FX,
    sug = f.u
      ? []
      : Object.keys(S.xp)
          .filter(n => !EXTRA.some(x => x.n == n))
          .slice(-6);
  foglio(`<h2 id="dlgt">${f.u ? 'Modifica prodotto' : 'Aggiungi prodotto'}</h2><p class="soft">Qualsiasi cosa fuori dal menù, anche non alimentare.</p>${sug.length ? `<div class="chips">${sug.map(n => `<button class="chip" data-a="xsug" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}
  <div><label class="soft" for="xn">Nome</label><div class="camp"><input id="xn" maxlength="40" enterkeyhint="done" autocomplete="off" placeholder="Per esempio detersivo" value="${esc(f.n)}"></div></div>
  <div class="due2c"><div><label class="soft" for="xe">Prezzo l’uno</label><div class="camp"><input id="xe" inputmode="decimal" enterkeyhint="done" placeholder="Facoltativo" value="${f.e ? num(f.e) : ''}"><span>€</span></div></div><div><span class="soft">Quantità</span>${stp('xq', f.q, 1, 20, 'Quantità')}</div></div>
  <div><span class="soft">Reparto</span><div class="chips" style="margin-top:6px">${REP.map((r, i) => `<button class="chip" id="xr-${i}" data-a="xrep" data-v="${i}" aria-pressed="${f.rep == i}">${r}</button>`).join('')}</div></div>
  <button class="btn" data-a="xsalva">Salva</button>${f.u ? '<button class="btn sec" data-a="xvia">Elimina</button>' : ''}`);
}
function reparti() {
  foglio(
    `<h2 id="dlgt">Ordina i reparti</h2><p class="soft">Come li incontri nel tuo supermercato.</p><div>${S.rep.map((r, i) => `<div class="it"><span>${REP[r]}</span><button class="rnd" id="ru${r}" data-a="rmuovi" data-v="${i},-1" ${i ? '' : 'disabled'} aria-label="${REP[r]}: su">${ic('su')}</button><button class="rnd" id="rg${r}" data-a="rmuovi" data-v="${i},1" ${i < 5 ? '' : 'disabled'} aria-label="${REP[r]}: giù">${ic('giu')}</button></div>`).join('')}</div><button class="btn" data-a="close">Fatto</button>`
  );
}
/* testo della lista: solo ciò che manca, nell'ordine dei reparti scelto e diviso nei due giri di spesa */
function testo() {
  const G = [REP.map(() => []), REP.map(() => [])];
  Object.values(conti().R)
    .filter(x => !x.casa && x.n)
    .forEach(x => giri(x).forEach((n, g) => n && G[g][I[x.id][5]].push(`- ${cap(bare(x.id))}: ${pack(x.id, n)}`)));
  EXTRA.filter(x => !x.ok).forEach(x => G[0][x.rep].push(`- ${x.n}${x.q > 1 ? ': ' + x.q : ''}`));
  const [a, b] = G.map(P =>
    S.rep
      .filter(i => P[i].length)
      .map(i => REP[i].toUpperCase() + '\n' + P[i].sort().join('\n'))
      .join('\n\n')
  );
  return b ? [a && 'COMPRA SUBITO\n\n' + a, `COMPRA A METÀ SETTIMANA (da ${nome(META).toLowerCase()} ${gm(piu(plan.s.start, META))})\n\n` + b].filter(Boolean).join('\n\n\n') : a;
}
async function copy() {
  const s = testo();
  if (!s) return toast('Non manca niente da comprare');
  try {
    await navigator.clipboard.writeText(s);
  } catch (e) {
    const t = document.createElement('textarea');
    t.value = s;
    document.body.append(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    if (!ok) return toast('Copia non riuscita');
  }
  toast('Lista copiata');
}
async function condividi() {
  const s = testo();
  if (!s) return toast('Non manca niente da comprare');
  if (!navigator.share) return copy();
  try {
    await navigator.share({ title: 'Lista della spesa', text: s });
  } catch (e) {
    if (e.name != 'AbortError') copy();
  }
}
