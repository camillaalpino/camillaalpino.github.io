/* percorso del brief dall'inizio alla fine, toccando i comandi veri. Uso: node flusso.js larghezza altezza */
const { server, apri, tocca, chromium } = require('./base');
const [, , w = 390, h = 844] = process.argv;
(async () => {
  const s = await server(),
    b = await chromium.launch(),
    p = await apri(b, s, { w: +w, h: +h, ctx: +w > 800 ? { isMobile: false, hasTouch: false } : {} }),
    t = x => tocca(p, x),
    ev = (f, a) => p.evaluate(f, a);
  let si = 0,
    no = 0;
  const ok = (n, c) => (c ? si++ : (no++, console.log(`NO ${w}: ${n}`)));
  const foto = () => ev(() => JSON.stringify([plan.meals, plan.s, S.budget, S.mac, S.time, totali().tot]));
  await t('#next');
  await t('[id="people+"]');
  await t('#next');
  await p.fill('#bud', '80');
  await p.keyboard.press('Enter');
  await t('#next');
  await t('#next');
  await t('#x-ev summary');
  await t('#all-glutine');
  await t('#all-lattosio');
  await p.fill('#find-ev', 'gamberetti');
  ok('sinonimo: gamberetti trova i gamberi', await p.isVisible('#ev-gamb'));
  await p.fill('#find-ev', 'celiachia');
  ok('famiglia già scelta non riproposta', !(await p.isVisible('#fam-glutine')));
  await p.fill('#find-ev', 'Coriandolo');
  await t('#mio-ev');
  ok('esclusione libera aggiunta', (await ev(() => S.lib.join())) == 'coriandolo');
  await t('#x-no summary');
  for (const [q, id] of [['tonno', 'tonno'], ['funghi', 'fung']]) {
    await p.fill('#find-no', q);
    await t('#no-' + id);
  }
  await t('#next');
  await t('#time-15');
  ok('tempo spiegato come massimo', /massimo per ogni pasto/.test(await p.textContent('.sub')));
  await t('#x-nut summary');
  await t('#nut');
  await t('#goal1');
  ok('grammi di partenza', (await p.inputValue('#mg0')) == '150' && (await p.textContent('#mo0')) == '30%');
  await p.fill('#mg0', '140');
  ok('percentuale dal vivo', (await p.textContent('#mo0')) == '28%');
  await p.keyboard.press('Tab');
  ok('somma sempre 100', Math.abs((await ev(() => sum(S.mac))) - 100) < 0.01);
  await t('#goal1');
  await t('#next');
  await p.waitForSelector('#ri-problemi-tieni', { timeout: 60000 });
  const X = await ev(() => ({ n: RM.problemi.L.length, P: problemi(), L: RM.problemi.L.map(o => [o.nome, o.tot, o.pro, o.max]) }));
  console.log(`${w}px menù: ${X.P.tot.toFixed(2)} €, ${X.P.pro.toFixed(0)} g; compromessi: ${X.L.map(x => `${x[0]} [${x[1].toFixed(2)} €, ${x[2].toFixed(0)} g, ${x[3]} min]`).join(' | ')}`);
  ok('2 o 3 compromessi', X.n >= 2 && X.n <= 3);
  const prima = await foto();
  for (const i of ['0', '1', 'tieni']) {
    const pr = await ev(i => {
      const o = i == 'tieni' ? RM.problemi.tieni : RM.problemi.L[i];
      return [o.tot, o.pro, o.max];
    }, i);
    await t('#ri-problemi-' + i);
    const d = await ev(() => problemi());
    ok(`compromesso ${i}: numeri mantenuti`, Math.abs(d.tot - pr[0]) < 0.01 && Math.abs(d.pro - pr[1]) < 0.01 && d.max == pr[2]);
    ok(`compromesso ${i}: nessun problema resta`, !d.costo && !d.prot && !d.cal && !d.tempo);
    ok(`compromesso ${i}: esclusioni rispettate`, await ev(() => !plan.meals.some(fuoriRegola)));
    await t('#toast button');
    ok(`compromesso ${i}: annulla riporta tutto`, (await foto()) == prima);
    await t('#nav-piano');
    if (await p.isVisible('#cercarim')) await t('#cercarim');
    await p.waitForSelector('#ri-problemi-tieni', { timeout: 60000 });
  }
  /* cambio ricetta e annulla */
  await t('#nav-oggi');
  await t('#sw1');
  await p.waitForSelector('#filtro-eco');
  for (const f of ['eco', 'prot', 'veloce']) {
    await t('#filtro-' + f);
    const r = await ev(f => ({ L: AL.L.map(x => [x.d, x.dp, x.dt]), x: $('dlg').textContent }), f);
    ok('filtro ' + f, r.L.length ? r.L.every(([d, dp, dt]) => (f == 'eco' ? d < 0 : f == 'prot' ? dp >= 1 : dt < 0)) : /non esiste una ricetta/.test(r.x));
  }
  await t('#filtro-tutte');
  await t('#sc0');
  const cambiato = await foto();
  ok('ricetta cambiata', cambiato != prima);
  await t('#toast button');
  ok('cambio annullato', (await foto()) == prima);
  /* spesa */
  await t('#nav-spesa');
  ok('avviso budget leggibile', /oltre il budget/.test(await p.textContent('.pill.no')) && (await p.isVisible('.tot2 .bar.sforo')));
  const due = await ev(() => Object.values(conti().R).filter(x => !x.casa && giri(x)[1]).map(x => [x.id, ...giri(x), x.n]));
  ok('due giri di spesa', due.length && /Compra a metà settimana/.test(await p.textContent('main')) && /METÀ SETTIMANA/.test(await ev(() => testo())));
  const y = due.find(x => x[1] && x[2]) || due[0];
  await t(y[1] ? '#k-' + y[0] : '#k2-' + y[0]);
  ok('una spunta prende solo quel giro', (await ev(id => plan.cart[id].n, y[0])) == (y[1] || y[2]));
  ok('progresso', /Presi 1 di/.test(await p.textContent('.t2')));
  await t('#c-' + y[0]);
  await t('#riduci');
  await p.waitForSelector('#ri-costo-tieni', { timeout: 60000 });
  const c0 = await ev(() => totali().tot);
  ok('riduci costo propone qualcosa', await p.isVisible('#ri-costo-0'));
  await t('#ri-costo-0');
  ok('il costo scende', (await ev(() => totali().tot)) < c0);
  /* ricarica */
  const fine = await foto();
  await p.reload();
  await p.waitForSelector('#splash', { state: 'detached' });
  ok('dopo la ricarica è tutto uguale', (await foto()) == fine);
  ok('esclusione libera salvata', (await ev(() => S.lib.join() + plan.s.lib.join())) == 'coriandolocoriandolo');
  for (const v of ['oggi', 'piano', 'spesa', 'preferenze']) {
    await t('#nav-' + v);
    ok('niente scorrimento orizzontale: ' + v, await ev(() => document.documentElement.scrollWidth <= innerWidth));
  }
  ok('nessun errore JavaScript', !p.err.filter(x => !/Playwright/.test(x)).length);
  console.log(`#flusso ${w}x${h}: ${si} superate, ${no} non superate`);
  await b.close();
  s.close();
  process.exitCode = no ? 1 : 0;
})().catch(e => {
  console.log('INTERROTTO', e.message);
  process.exit(2);
});
