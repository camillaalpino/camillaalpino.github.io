/* controlli di impaginazione e accessibilità su ogni schermata. Uso: node schermate.js larghezza altezza [cartella foto] */
const { server, apri, tocca, chromium } = require('./base');
const fs = require('fs');
const [, , w = 390, h = 844, foto] = process.argv;
let AXE;
try {
  AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js', { paths: [process.env.AXE || __dirname] }), 'utf8');
} catch (e) {}
const misura = () => {
  const bad = [],
    D = document.getElementById('dlg'),
    R = D.open ? D : document.body,
    W = innerWidth,
    vis = e => {
      const r = e.getBoundingClientRect();
      return r.width && r.height && getComputedStyle(e).visibility != 'hidden' && !e.closest('[hidden]') && e.checkVisibility();
    },
    n = e => (e.id || e.className || e.tagName) + ' “' + (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 25) + '”';
  if (document.documentElement.scrollWidth > W || D.scrollWidth > D.clientWidth + 1) bad.push('scorre in orizzontale');
  const scorri = e => {
    for (let x = e.parentElement; x && x != R; x = x.parentElement) if (/auto|scroll/.test(getComputedStyle(x).overflowX)) return true;
  };
  const B = [...R.querySelectorAll('button,a,input:not([type=file]),summary')].filter(e => vis(e) && (R == D || !D.contains(e)));
  for (const e of B) {
    const t = e.type == 'checkbox' ? e.closest('label') : e.closest('.srch') || e,
      r = t.getBoundingClientRect();
    if (!scorri(e) && (r.left < -1 || r.right > W + 1)) bad.push('fuori schermo ' + n(e));
    if ((r.height < 43.5 || r.width < (W < 360 ? 35.5 : 43.5)) && e.type != 'range' && !e.id.startsWith('op'))
      bad.push(`piccolo ${Math.round(r.width)}×${Math.round(r.height)} ${n(e)}`);
    if (!(e.getAttribute('aria-label') || e.textContent.trim() || e.labels?.length)) bad.push('senza nome ' + n(e));
  }
  for (const e of R.querySelectorAll('h1,h2,h3,p,span,b,small,button,li,label,dt,dd')) {
    if (!vis(e) || !e.textContent.trim()) continue;
    const s = getComputedStyle(e);
    if (s.overflowX != 'visible' && e.scrollWidth > e.clientWidth + 1 && !/auto|scroll/.test(s.overflowX)) bad.push('testo tagliato ' + n(e));
    if (e.children.length == 0 && parseFloat(s.fontSize) < 12) bad.push('testo piccolo ' + s.fontSize + ' ' + n(e));
    const r = e.getBoundingClientRect();
    if (!scorri(e) && r.right > W + 1) bad.push('testo fuori ' + n(e));
  }
  const X = B.filter(e => !e.closest('nav,.piede,.foot') && e.type != 'range' && !e.id.startsWith('op'));
  X.forEach((a, i) =>
    X.slice(i + 1).forEach(b => {
      if (a.contains(b) || b.contains(a) || (a.closest('label') == b.closest('label') && a.closest('label'))) return;
      const p = a.getBoundingClientRect(),
        q = b.getBoundingClientRect(),
        x = Math.min(p.right, q.right) - Math.max(p.left, q.left),
        y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
      if (x > 3 && y > 3 && !scorri(a)) bad.push('sovrapposti ' + n(a) + ' / ' + n(b));
    })
  );
  /* il pulsante del titolo copre tutta la scheda del pasto: qui conta solo che il testo non finisca sotto il cuore */
  R.querySelectorAll('.meal').forEach(m => {
    const o = m.querySelector('[id^=op]'),
      c = m.querySelector('.cuore').getBoundingClientRect(),
      g = document.createRange();
    g.selectNodeContents(o);
    for (const q of g.getClientRects())
      if (q.right > c.left + 8 && q.top < c.bottom - 8 && q.bottom > c.top + 8) bad.push('titolo sotto il cuore ' + n(o));
  });
  return [...new Set(bad)];
};
const coperto = () => {
  /* scorrendo in fondo, l'ultimo comando deve restare sopra la barra */
  const D = document.getElementById('dlg'),
    R = D.open ? D : document.scrollingElement;
  R.scrollTop = 1e6;
  const barra = (D.open ? D : document).querySelector(D.open ? '.piede' : 'nav,.foot');
  if (!barra) return '';
  /* su schermi larghi il menù è di lato e non copre nulla */
  if (barra.tagName == 'NAV' && barra.getBoundingClientRect().height > innerHeight / 2) return '';
  const e = [...(D.open ? D : document.getElementById('app')).querySelectorAll('button,p,input')]
    .filter(e => !barra.contains(e) && !e.closest('.x,nav,.side') && e.checkVisibility())
    .at(-1);
  const g = e && e.getBoundingClientRect().bottom - barra.getBoundingClientRect().top;
  return g > 1 ? `coperto dalla barra di ${Math.round(g)}px: ${e.textContent.slice(0, 30)}` : '';
};
(async () => {
  const s = await server(),
    b = await chromium.launch(),
    p = await apri(b, s, { w: +w, h: +h, ctx: { bypassCSP: true, deviceScaleFactor: foto ? 2 : 1 } }),
    t = x => tocca(p, x);
  let tot = 0,
    n = 0;
  const viste = [];
  const ck = async nome => {
    n++;
    viste.push(nome);
    await p.waitForTimeout(260);
    if (foto) await p.screenshot({ path: `${foto}/${w}x${h}-${String(n).padStart(2, '0')}-${nome}.png` });
    const e = await p.evaluate(misura),
      c = await p.evaluate(coperto);
    if (c) e.push(c);
    if (AXE) {
      await p.evaluate(x => window.axe || (0, eval)(x), AXE);
      (
        await p.evaluate(() =>
          axe
            .run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'], rules: { 'meta-viewport': { enabled: true } } })
            .then(r =>
              r.violations.map(
                v =>
                  'axe ' +
                  v.id +
                  ': ' +
                  v.nodes
                    .slice(0, 3)
                    .map(n => n.target.join(' ') + ' ' + (n.any[0]?.message || ''))
                    .join(' | ')
              )
            )
        )
      ).forEach(x => e.push(x));
    }
    await p.evaluate(() => {
      ($('dlg').open ? $('dlg') : document.scrollingElement).scrollTop = 0;
    });
    tot += e.length;
    e.forEach(x => console.log(`${w}x${h} ${nome}: ${x}`));
  };
  await ck('benvenuto');
  await t('#next');
  for (const x of ['persone', 'allergie', 'budget', 'calorie', 'pasti', 'dieta', 'tempo']) {
    if (x == 'allergie') {
      await ck('allergie-nessuna');
      await p.evaluate(() => {
        S.all = ['latte', 'sedano'];
        S.ev = ['fung'];
        S.lib = ['coriandolo'];
        draw();
      });
    }
    if (x == 'dieta') {
      await p.evaluate(() => {
        S.diet = 'veg';
        aperti.add('x-no');
        draw();
      });
    }
    await ck(x);
    await t('#next');
  }
  await p.waitForSelector('#vm');
  await ck('riepilogo');
  await t('#vm');
  await ck('giorno');
  await p.evaluate(() => {
    const i = plan.meals.findIndex(m => m.to != null);
    day = plan.meals[i].day;
    apriRicetta(i);
    aperti.add('x-imp');
  });
  await ck('ricetta');
  await p.evaluate(() => {
    $('dlg').close();
    apriRicetta(plan.meals.find(m => m.to != null).to);
  });
  await ck('avanzo');
  await p.evaluate(() => {
    $('dlg').close();
    altre(0);
  });
  await p.waitForSelector('#sc0');
  await ck('alternative');
  await p.evaluate(() => $('dlg').close());
  await t('#nav-piano');
  await ck('piano');
  await t('#again');
  await ck('rifai');
  await p.evaluate(() => $('dlg').close());
  await t('#nav-spesa');
  await ck('spesa');
  await p.evaluate(() => item(plan.meals[0].ids[0]));
  await ck('dettaglio-spesa');
  await p.evaluate(() => {
    $('dlg').close();
    prendi(Object.keys(conti().R)[1]);
    EXTRA.push({ u: 'x1', n: 'Detersivo per i piatti concentrato al limone', e: 12.5, q: 2, rep: 5 });
    draw();
  });
  await ck('spesa-carrello');
  await t('#nav-preferenze');
  await ck('preferenze');
  await p.evaluate(() => {
    DISP = ['pasta', 'mozz', 'uova'].map((id, i) => ({ u: 'l' + i, id, g: 200, scad: piu(oggi(), i * 2 - 1), prima: true }));
    archivia();
    cuoci(plan.meals.findIndex(m => m.to != null));
    GIU.pref = [plan.meals[0]].map(m => ({ t: m.t, ids: m.ids, g: m.g, k: m.k }));
    GIU.vie = [plan.meals[1]].map(m => ({ t: m.t, ids: m.ids, g: m.g, k: m.k }));
    draw();
  });
  for (const x of ['dispensa', 'preferite', 'storico', 'installa', 'dati', 'privacy', 'info']) {
    await t('#pg-' + x);
    await ck(x);
    if (x == 'dispensa') {
      await p.evaluate(() => modifica('l0'));
      await ck('prodotto');
      await p.evaluate(() => $('dlg').close());
    }
    await t('#esci');
  }
  /* scenario del brief: budget superato, compromessi, pasti oltre il tempo, due giri di spesa */
  await p.evaluate(() => {
    DISP = [];
    EXTRA = [];
    GIU = { pref: [], giu: [], vie: [] };
    Object.assign(S, { diet: 'tutto', people: 2, budget: 80, all: ['glutine', 'lattosio'], no: ['tonno', 'fung'], lib: ['coriandolo'], time: 15, nut: true, kcal: 2000, mac: [30, 40, 30] });
    plan = null;
    pag = null;
    return build();
  });
  await p.waitForSelector('#ri-problemi-tieni', { timeout: 60000 });
  await p.evaluate(() => {
    aperti.add('x-tass');
    $('x-tass').open = true;
  });
  await ck('riepilogo-compromessi');
  await t('#vm');
  await p.evaluate(() => {
    plan.s.time = 5;
    draw();
  });
  await ck('giorno-oltre-tempo');
  await t('.tardi .sw');
  await p.waitForSelector('#filtro-prot');
  await p.waitForFunction(() => AL?.f == 'veloce');
  await ck('piu-veloce');
  await t('#filtro-prot');
  await ck('piu-proteica');
  await p.evaluate(() => {
    $('dlg').close();
    plan.s.time = 15;
    apriRicetta(1);
  });
  await ck('ricetta-due-persone');
  await p.evaluate(() => $('dlg').close());
  await t('#nav-piano');
  await ck('piano-problemi');
  await t('#nav-spesa');
  await ck('spesa-oltre-budget');
  await t('#riduci');
  await p.waitForSelector('#ri-costo-tieni', { timeout: 60000 });
  await ck('riduci-costo');
  await p.evaluate(() => $('dlg').close());
  await p.evaluate(() => chiediCancella());
  await ck('conferma');
  await p.evaluate(() => $('dlg').close());
  await p.evaluate(() => {
    plan = { v: VER, miss: ['c', 'p'] };
    view = 'oggi';
    draw();
  });
  await ck('impossibile');
  const err = p.err.filter(x => !/Playwright/.test(x));
  console.log(
    `#${w}x${h}: ${n} schermate, ${tot} problemi, errori JS ${err.length} ${err.join(' ')}, richieste esterne ${p.est.length}, axe ${AXE ? 'sì' : 'no'}`
  );
  await b.close();
  s.close();
  process.exitCode = tot || err.length ? 1 : 0;
})().catch(e => {
  console.log('INTERROTTO', e.message);
  process.exit(2);
});
