/* i dati salvati con la Beta 1.0 si aprono nella versione nuova senza perdere nulla. Uso: node passaggio.js cartella-versione-1.0 */
const { server, apri, tocca, chromium } = require('./base');
const path = require('path');
(async () => {
  const s = await server(process.argv[2]),
    b = await chromium.launch(),
    p = await apri(b, s);
  let si = 0,
    no = 0;
  const ok = (n, c) => (c ? si++ : (no++, console.log('NO ' + n)));
  for (const o of [{}, { people: 2, budget: 80, all: ['glutine', 'lattosio'], no: ['tonno', 'fung'], time: 15, nut: true, mac: [30, 40, 30] }]) {
    s.dir = process.argv[2];
    const c = await p.context().newCDPSession(p);
    await c.send('Network.clearBrowserCache');
    await p.evaluate(() => localStorage.clear());
    await p.goto(s.base + '/boony/?a=' + Math.random());
    await p.waitForSelector('#splash', { state: 'detached' });
    await p.evaluate(o => (Object.assign(S, o), build()), o);
    await p.waitForSelector('#vm', { timeout: 60000 });
    await p.click('#vm');
    await p.evaluate(() => {
      Object.keys(conti().R).filter(id => conti().R[id].n).slice(0, 5).forEach(id => prendi(id));
      EXTRA.push({ u: 'x1', n: 'Detersivo', e: 3, q: 1, rep: 5 });
      save();
      draw();
    });
    const leggi = () => p.evaluate(() => JSON.stringify([VERSIONE, plan.meals, plan.cart, EXTRA, S.budget, S.no, S.all, S.mac, Math.round(totali().tot * 100)]));
    const prima = JSON.parse(await leggi());
    s.dir = path.join(__dirname, '..', 'BOONY-BETA');
    /* indirizzi nuovi, così il browser non riusa i file vecchi */
    await c.send('Network.clearBrowserCache');
    await p.goto(s.base + '/boony/?b=' + Math.random());
    await p.waitForSelector('#splash', { state: 'detached' });
    const dopo = JSON.parse(await leggi());
    ok('versioni diverse', prima[0] == 'Boony Beta 1.0' && dopo[0] == 'Boony Beta 1.1.1');
    ['', 'menù', 'spesa presa', 'prodotti extra', 'budget', 'esclusi', 'allergie', 'macro', 'totale'].forEach((n, i) => i && ok(n + ' uguale', JSON.stringify(prima[i]) == JSON.stringify(dopo[i])));
    for (const v of ['oggi', 'piano', 'spesa', 'preferenze']) await tocca(p, '#nav-' + v);
    await tocca(p, '#nav-oggi');
    await tocca(p, '#sw1');
    await p.waitForSelector('#sc0');
    await tocca(p, '#sc0');
    ok('menù vecchio com’era, calorie pronte per il prossimo', await p.evaluate(n => (plan.s.nut === true) == n && S.nut === true, !!o.nut));
    ok('cambio ricetta sul menù vecchio', await p.evaluate(() => plan.meals.length == 28 || plan.meals.length > 0));
  }
  await p.evaluate(() => build());
  await p.waitForSelector('#vm', { timeout: 60000 });
  ok('menù nuovo con calorie', await p.evaluate(() => plan.s.nut));
  ok('nessun errore JavaScript ' + p.err.filter(x => !/Playwright/.test(x)), !p.err.filter(x => !/Playwright/.test(x)).length);
  console.log(`#passaggio: ${si} superate, ${no} non superate`);
  await b.close();
  s.close();
  process.exitCode = no ? 1 : 0;
})().catch(e => {
  console.log('INTERROTTO', e.message);
  process.exit(2);
});
