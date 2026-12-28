/* percorsi completi con tocchi veri. Uso: node funzioni.js [uso|dati|pwa|varie] */
const { server, apri, tocca, crea, chromium } = require('./base');
const fs = require('fs'),
  os = require('os'),
  path = require('path');
const R = path.join(__dirname, '..');
let no = 0,
  si = 0;
const ok = (n, c, x = '') => {
  c ? si++ : no++;
  console.log(c ? 'OK ' : 'NO ', n, c ? '' : x);
};
const attesi = /Playwright|ERR_INTERNET_DISCONNECTED|Failed to load resource/;
const puliti = (p, n) =>
  ok(
    n + ': nessun errore JavaScript, nessuna richiesta esterna',
    !p.err.filter(x => !attesi.test(x)).length && !p.est.length,
    JSON.stringify([p.err, p.est])
  );
/* confronto che ignora l'ordine dei campi */
const stato = p =>
  p.evaluate(() =>
    JSON.stringify([S, plan, DISP, GIU, STO, EXTRA], (k, v) =>
      v && typeof v == 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort((a, b) => (a[0] < b[0] ? -1 : 1))) : v
    )
  );
const diff = (a, b) => {
  let i = 0;
  while (a[i] == b[i] && i < a.length) i++;
  return a.slice(i - 60, i + 60) + ' <> ' + b.slice(i - 60, i + 60);
};
const importa = async (p, testo) => {
  await p.evaluate(() => {
    $('dlg').close();
    pag = 'dati';
    if (step != null) {
      step = null;
    }
    draw();
  });
  await p.setInputFiles('#filedati', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(testo) });
  await p.waitForSelector('#dlg[open]');
  return p.textContent('#dlg');
};
const PROVE = {
  async uso(b, s) {
    const p = await apri(b, s),
      t = x => tocca(p, x);
    ok('primo accesso: benvenuto', await p.isVisible('text=Basta chiedersi cosa cucinare'));
    await t('#next');
    await t('[aria-label="Aumenta persone"], #piu-people, .stp button:last-of-type');
    ok('persone: 2', (await p.evaluate(() => S.people)) == 2);
    await t('#next');
    ok('allergie: secondo passo, tutte in vista', (await p.isVisible('#all-solfiti')) && (await p.textContent('#next')) == 'Nessuna, avanti');
    await t('#next');
    await p.fill('#bud', '95,50');
    await p.press('#bud', 'Enter');
    ok(
      'budget con la virgola: 95,50',
      (await p.evaluate(() => S.budget)) == 95.5 && (await p.inputValue('#bud')) == '95,5',
      await p.inputValue('#bud')
    );
    await t('#next');
    ok('calorie: passo dedicato subito dopo il budget', await p.isVisible('#kcal'));
    await t('#next');
    await t('#g-0c');
    ok('pasto tolto', (await p.evaluate(() => S.grid[0].c)) == 0);
    await t('#next');
    await t('#diet3');
    ok('dieta vegetariana', (await p.evaluate(() => S.diet)) == 'veg');
    await t('#next');
    await t('#next');
    await p.waitForSelector('#vm');
    ok('menù creato, 27 pasti', (await p.evaluate(() => plan.meals.length)) == 27);
    await t('#vm');
    await p.waitForTimeout(300);
    await t('#op0');
    ok('ricetta aperta', await p.isVisible('#dlg h2 >> text=Preparazione'));
    ok('fuoco sul titolo della ricetta', (await p.evaluate(() => document.activeElement.id)) == 'dlgt');
    await t('#dlk0');
    ok('ricetta bloccata', await p.evaluate(() => plan.meals[0].lock));
    await t('#dlk0');
    const u = await p.evaluate(() => plan.meals[0].u);
    await t('#dcu-' + u);
    ok('preferita salvata', (await p.evaluate(() => GIU.pref.length)) == 1);
    await t('#dlg [data-a=close]');
    await p.waitForTimeout(50);
    ok('fuoco tornato al pulsante', (await p.evaluate(() => document.activeElement.id)) == 'op0', await p.evaluate(() => document.activeElement.id));
    const v = await p.evaluate(() => title(plan.meals[1]));
    await t('#op1');
    await t('#dlg .piede [data-a=altre]');
    await p.waitForSelector('#sc0');
    await t('#sc0');
    ok('ricetta sostituita', (await p.evaluate(() => title(plan.meals[1]))) != v);
    await t('#toast button');
    ok('annulla la sostituzione', (await p.evaluate(() => title(plan.meals[1]))) == v);
    await t('#nav-spesa');
    const id = await p.evaluate(() => Object.values(conti().R).find(x => x.n && !x.casa).id);
    await t('#e-' + id);
    await p.fill(`[data-p=${id}]`, '3,35');
    await p.press(`[data-p=${id}]`, 'Tab');
    ok('prezzo modificato: 3,35', (await p.evaluate(i => S.price[i], id)) == 3.35);
    await p.evaluate(() => $('dlg').close());
    await t(`label:has(#k-${id})`);
    ok('prodotto nel carrello', await p.evaluate(i => !!plan.cart[i], id));
    await t('[data-a=riponi]');
    ok('spesa in dispensa', await p.evaluate(i => DISP.some(x => x.id == i), id));
    await t('#nav-preferenze');
    await t('#pg-dispensa');
    const quanta = await p.evaluate(() => DISP.filter(x => x.id == 'pasta').reduce((a, x) => a + x.g, 0));
    await p.fill('#dcerca', 'pasta');
    await t('#dris button');
    await p.fill('#dqt', '1,5');
    await p.evaluate(() => {
      FD.un = 'kg';
      scheda();
    });
    await t('[data-a=dsalva]');
    ok(
      'dispensa: 1,5 kg di pasta',
      (await p.evaluate(q => DISP.filter(x => x.id == 'pasta').reduce((a, x) => a + x.g, 0) - q, quanta)) == 1500,
      await p.evaluate(() => JSON.stringify(DISP))
    );
    await p.evaluate(() => {
      const i = plan.meals.findIndex(m => m.from == null);
      prepara(i);
      if (CB.length) {
        const f = CB[1];
        CB = [];
        $('dlg').close();
        f();
      }
    });
    ok('pasto preparato', await p.evaluate(() => plan.meals.some(m => m.cot)));
    await p.evaluate(() => {
      plan.s.start = piu(plan.s.start, -7);
      save();
      nuovaSett({ start: oggi(), when: 'oggi' });
      if (CB.length) {
        const f = CB[0];
        CB = [];
        $('dlg').close();
        f();
      }
    });
    await p.waitForSelector('#vm');
    await t('#vm');
    ok('settimana passata nello storico', (await p.evaluate(() => STO.length)) == 1);
    /* esporta, cancella, importa, riapri */
    await t('#nav-preferenze');
    await t('#pg-dati');
    const prima = await stato(p);
    const [d] = await Promise.all([p.waitForEvent('download'), t('#esporta')]);
    const f = fs.readFileSync(await d.path(), 'utf8');
    ok(
      'file esportato: nome e formato',
      /^boony-dati-\d{4}-\d\d-\d\d\.json$/.test(d.suggestedFilename()) && JSON.parse(f).versione == 'Boony Beta 1.1.2'
    );
    await t('#cancella');
    await t('#dlg .btn:first-of-type');
    ok('cancellazione: il primo pulsante tiene i dati', (await stato(p)) == prima);
    await t('#cancella');
    await t('text=Sì, cancella tutto');
    ok('cancellazione completa', await p.evaluate(() => Object.keys(localStorage).length == 0 && step == -1 && !plan));
    await p.reload();
    await p.waitForSelector('#splash', { state: 'detached' });
    ok('dopo la cancellazione riparte dal benvenuto', await p.isVisible('text=Basta chiedersi'));
    const x = await importa(p, f);
    ok('riassunto prima di importare', /contiene il menù/.test(x) && (await p.evaluate(() => !plan)), x);
    await t('text=Sostituisci');
    {
      const y = await stato(p);
      ok('dati importati identici', y == prima, diff(y, prima));
    }
    const q = await p.context().newPage();
    await q.goto(s.url);
    await q.waitForSelector('#splash', { state: 'detached' });
    ok('riapertura: dati identici', (await stato(q)) == prima);
    /* due finestre */
    await q.evaluate(() => {
      setS('nas', !S.nas);
      save();
    });
    await p.waitForTimeout(700);
    ok('seconda finestra: la prima si riallinea', (await p.evaluate(() => S.nas)) == (await q.evaluate(() => S.nas)));
    puliti(p, 'uso');
  },
  async dati(b, s) {
    let p = await apri(b, s);
    await crea(p);
    const buoni = await p.evaluate(() => localStorage.boony),
      prima = await stato(p);
    const file = await p.evaluate(() => esportazione());
    for (const [n, t, r] of [
      ['non JSON', 'ciao', /non è leggibile/],
      ['tagliato a metà', file.slice(0, 900), /non è leggibile/],
      ['JSON di altro', '{"a":1}', /non è un’esportazione/],
      ['versione futura', JSON.stringify({ ...JSON.parse(file), dati: 99 }), /più recente/],
      ['struttura rotta', '{"app":"boony","dati":11,"contenuto":{"S":5}}', /struttura/],
      ['troppo grande', 'x'.repeat(5000001), /troppo grande/]
    ]) {
      const x = await importa(p, t);
      ok('importazione respinta: ' + n, r.test(x) && (await stato(p)) == prima && (await p.evaluate(() => localStorage.boony)) == buoni, x);
    }
    const cattivo = JSON.parse(file);
    Object.assign(cattivo.contenuto, {
      disp: [
        { u: '"><img src=x onerror=alert(1)>', id: 'pasta', g: 100 },
        { id: '__proto__', g: 1 },
        { id: 'pasta', g: -5 }
      ],
      extra: [{ u: 'a', n: '<img src=x onerror="window.colpita=1">', e: 1, q: 1, rep: 2 }]
    });
    cattivo.contenuto.S.budget = 1e99;
    cattivo.contenuto.S.no = ['constructor', 'fung'];
    await importa(p, JSON.stringify(cattivo));
    await tocca(p, 'text=Sostituisci');
    await tocca(p, '#nav-spesa');
    await p.waitForTimeout(200);
    ok(
      'file manomesso: valori impossibili scartati, niente codice eseguito',
      await p.evaluate(() => DISP.length == 1 && /^[a-z0-9]+$/.test(DISP[0].u) && S.budget == 60 && S.no.join() == 'fung' && !window.colpita)
    );
    await p.context().close();
    p = await apri(b, s, { dati: buoni.slice(0, 700) });
    ok(
      'dati rovinati senza copia: messaggio e nessun blocco',
      /danneggiati/.test(await p.textContent('#dlg')) && (await p.evaluate(() => !!localStorage['boony-danneggiato']))
    );
    await p.context().close();
    p = await apri(b, s, { dati: buoni });
    await p.evaluate(() => localStorage.setItem('boony', '{rotto'));
    await p.reload();
    await p.waitForSelector('#splash', { state: 'detached' });
    ok('dati rovinati con copia: ripresi', (await stato(p)) == prima && /ultima copia/.test(await p.textContent('#dlg')));
    await p.context().close();
    p = await apri(b, s, { dati: { ...JSON.parse(buoni), dati: 99 } });
    await p.evaluate(() => save());
    ok(
      'dati di una versione più recente: non sovrascritti',
      (await p.evaluate(() => JSON.parse(localStorage.boony).dati)) == 99 && /più recente/.test(await p.textContent('#dlg'))
    );
    await p.context().close();
    p = await apri(b, s, { dati: buoni });
    await p.evaluate(() => {
      const f = Storage.prototype.setItem;
      let n = 0;
      Storage.prototype.setItem = function (k, v) {
        if (localStorage['boony-copia']) throw new DOMException('x', 'QuotaExceededError');
        return f.call(this, k, v);
      };
      fai('x', () => setS('budget', 77), null);
    });
    ok('memoria piena: libera la copia e salva', (await p.evaluate(() => JSON.parse(localStorage.boony).S.budget)) == 77);
    await p.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('x', 'QuotaExceededError');
      };
      fai('x', () => setS('budget', 88), null);
    });
    await p.waitForTimeout(100);
    ok('memoria piena senza rimedio: avviso', /Non riesco a salvare/.test(await p.textContent('#toast')));
    await p.context().close();
    const c = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    await c.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('no', 'SecurityError');
        }
      })
    );
    p = await c.newPage();
    p.err = [];
    p.on('pageerror', e => p.err.push(e.message));
    await p.goto(s.url);
    await p.waitForSelector('#splash', { state: 'detached' });
    ok('memoria vietata: avviso', /non mi lascia salvare/.test(await p.textContent('#dlg')));
    await p.evaluate(() => $('dlg').close());
    await crea(p);
    ok('memoria vietata: il menù si crea lo stesso', !p.err.length, p.err);
    await c.close();
    /* passaggio dalla versione della fase 3, con i suoi dati veri */
    const h = await server(path.join(R, 'boony'), '/vecchia/'),
      v = h.dir;
    const c3 = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, locale: 'it-IT', timezoneId: 'Europe/Rome' });
    await c3.route(/googleapis|gstatic/, r => r.abort());
    const p3 = await c3.newPage();
    await p3.goto(h.url + 'boony-fase3.html');
    await p3.waitForSelector('#splash', { state: 'detached' });
    await p3.evaluate(async () => {
      step = 4;
      await build();
      DISP.push({ u: 'aaa1', id: 'pasta', g: 300 });
      setS('price', { pasta: 3 });
      cuoci(plan.meals.findIndex(m => m.to != null));
      save();
    });
    const d3 = await p3.evaluate(() => localStorage.boony);
    await c3.close();
    h.close();
    p = await apri(b, s, { dati: d3 });
    const o3 = JSON.parse(d3);
    ok(
      'dati della fase 3 conservati',
      await p.evaluate(
        ([m, d]) => JSON.stringify(plan.meals.map(x => [x.ids, x.g, x.day, x.k])) == m && JSON.stringify(DISP) == d && S.price.pasta == 3,
        [JSON.stringify(o3.plan.meals.map(x => [x.ids, x.g, x.day, x.k])), JSON.stringify(o3.disp)]
      )
    );
    puliti(p, 'fase 3');
    await p.context().close();
    p = await apri(b, s, {
      dati: {
        S: {
          budget: 70,
          people: 2,
          diet: 'veg',
          all: ['noci'],
          kcal: 1800,
          mac: [20, 50, 30],
          home: ['olio'],
          price: { riso: 2 },
          time: 20,
          grid: []
        },
        plan: { v: 7, meals: [], L: [] }
      }
    });
    ok(
      'dati della prima versione online: preferenze conservate, menù ricreato',
      await p.evaluate(
        () => S.budget == 70 && S.people == 2 && S.diet == 'veg' && S.all[0] == 'noci' && S.price.riso == 2 && plan.meals.length > 20 && plan.v == VER
      )
    );
    puliti(p, 'versione 7');
    /* esclusione aggiunta dopo: il menù la segnala e la corregge */
    await p.evaluate(() => {
      $('dlg').close();
      const m = plan.meals.find(m => m.ids.includes('parm')) || plan.meals[0];
      plan.s.ev = [m.ids[0]];
      S.ev = [m.ids[0]];
      day = m.day;
      draw();
    });
    await tocca(p, '#sistema');
    await p.waitForFunction(() => !lavoro && document.querySelector('.meals'));
    ok('ingrediente ora escluso: pasti sostituiti', await p.evaluate(() => !plan.meals.some(fuoriRegola)));
  },
  async pwa(b) {
    const D = fs.mkdtempSync(path.join(os.tmpdir(), 'boony-'));
    fs.cpSync(path.join(R, 'BOONY-BETA'), D, { recursive: true });
    const s = await server(D, '/boony/');
    let p = await apri(b, s, { sw: true });
    await p.evaluate(() => navigator.serviceWorker.ready);
    const cdp = await p.context().newCDPSession(p);
    const m = await cdp.send('Page.getAppManifest');
    ok('manifest valido', !m.errors.length && JSON.parse(m.data).display == 'standalone', JSON.stringify(m.errors));
    const e = (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter(x => x.errorId != 'in-incognito');
    ok('installabile secondo Chromium', !e.length, JSON.stringify(e));
    await crea(p);
    const prima = await stato(p);
    await p.waitForFunction(async () => (await caches.keys()).length == 1);
    s.dir = '/inesistente';
    await p.context().setOffline(true);
    await p.reload();
    await p.waitForSelector('#splash', { state: 'detached' });
    {
      const y = await stato(p);
      ok('offline: riapre con gli stessi dati', y == prima, diff(y, prima));
    }
    await tocca(p, '#op0');
    ok('offline: ricetta', await p.isVisible('text=Preparazione'));
    await p.evaluate(() => $('dlg').close());
    await p.evaluate(() => {
      cambiato = plan.meals[0].u;
      return build();
    });
    ok('offline: nuovo menù', await p.evaluate(() => plan.meals[0].u != cambiato && !!operaio));
    ok(
      'offline: caratteri disponibili',
      await p.evaluate(() => document.fonts.check('16px Outfit') && [...document.fonts].every(f => f.status == 'loaded'))
    );
    await p.goto(s.url + 'index.html#spesa');
    await p.waitForSelector('#splash', { state: 'detached' });
    ok('offline: indirizzo con index.html', (await p.evaluate(() => view)) == 'spesa' || (await p.evaluate(() => !!plan)));
    /* aggiornamento */
    const dopo = await stato(p);
    s.dir = D;
    await p.context().setOffline(false);
    const f = path.join(D, 'service-worker.js');
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('beta-1.1.2', 'beta-1.1.3'));
    const g = path.join(D, 'js/archivio.js');
    fs.writeFileSync(g, fs.readFileSync(g, 'utf8').replace('Boony Beta 1.1.2', 'Boony Beta 1.1.3'));
    await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
    await p.waitForFunction(() => !$('toast').hidden && /nuova versione/.test($('toast').textContent));
    ok('aggiornamento: avviso, versione ferma finché non si tocca', (await p.evaluate(() => VERSIONE)) == 'Boony Beta 1.1.2');
    await Promise.all([p.waitForNavigation(), tocca(p, '#toast button')]);
    await p.waitForSelector('#splash', { state: 'detached' });
    ok('aggiornamento: nuova versione e dati intatti', (await p.evaluate(() => VERSIONE)) == 'Boony Beta 1.1.3' && (await stato(p)) == dopo);
    ok('aggiornamento: tolti i file vecchi', (await p.evaluate(() => caches.keys())).join() == 'boony-file-beta-1.1.3');
    /* pubblicazione incompleta */
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('beta-1.1.3', 'beta-1.1.4').replace("'./',", "'./', 'manca.js',"));
    await p.evaluate(() =>
      navigator.serviceWorker
        .getRegistration()
        .then(r => r.update())
        .catch(() => {})
    );
    await p.waitForTimeout(800);
    await p.context().setOffline(true);
    await p.reload();
    await p.waitForSelector('#splash', { state: 'detached' });
    ok('pubblicazione incompleta: resta la versione buona', (await p.evaluate(() => VERSIONE)) == 'Boony Beta 1.1.3');
    puliti(p, 'pwa');
    s.close();
    fs.rmSync(D, { recursive: true });
  },
  async varie(b, s) {
    let p = await apri(b, s, { ctx: { reducedMotion: 'reduce' } });
    await p.keyboard.press('Tab');
    await p.evaluate(() => $('next').focus());
    await p.keyboard.press('Enter');
    ok('tastiera: Invio avvia', (await p.evaluate(() => step)) == 0);
    await p.evaluate(() => document.querySelector('[role=radio][aria-checked=true]').focus());
    await p.evaluate(() => {
      ult = -1e9;
    });
    const a = await p.evaluate(() => S.when);
    await p.keyboard.press('ArrowDown');
    ok('tastiera: frecce nelle scelte', (await p.evaluate(() => S.when)) != a);
    await crea2(p);
    ok('movimento ridotto: nessuna animazione', (await p.evaluate(() => document.getAnimations().length)) == 0);
    await tocca(p, '#vm');
    await p.evaluate(() => $('op0').focus());
    await p.keyboard.press('Enter');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(80);
    ok(
      'tastiera: Esc chiude e il fuoco torna',
      await p.evaluate(() => !$('dlg').open && document.activeElement.id == 'op0'),
      await p.evaluate(() => document.activeElement.id)
    );
    puliti(p, 'tastiera');
    await p.context().close();
    /* senza Web Worker, direttamente dal disco */
    const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    p = await c.newPage();
    p.err = [];
    p.on('pageerror', e => p.err.push(e.message));
    await p.goto('file://' + path.join(R, 'BOONY-BETA/index.html'));
    await p.waitForSelector('#splash', { state: 'detached' });
    await crea(p);
    ok('aperta dal disco: il menù si crea senza Web Worker', (await p.evaluate(() => !operaio && plan.meals.length == 28)) && !p.err.length, p.err);
    await c.close();
    /* telefono lento: la pagina deve restare viva mentre calcola */
    for (const w of [1, 0]) {
      p = await apri(b, s);
      if (!w)
        await p.evaluate(() => {
          operaio = false;
        });
      const d = await p.context().newCDPSession(p);
      await d.send('Emulation.setCPUThrottlingRate', { rate: 6 });
      const r = await p.evaluate(async () => {
        step = 6;
        let u = performance.now(),
          m = 0,
          via = 1;
        const f = () => {
          const n = performance.now();
          m = Math.max(m, n - u);
          u = n;
          via && setTimeout(f, 0);
        };
        f();
        const t = performance.now();
        await build();
        via = 0;
        return [Math.round(performance.now() - t), Math.round(m)];
      });
      ok(`telefono 6 volte più lento, ${w ? 'con' : 'senza'} Web Worker: menù in ${r[0]} ms, blocco più lungo ${r[1]} ms`, r[1] < 400, '');
      await p.context().close();
    }
    /* impossibile: tutto escluso */
    p = await apri(b, s);
    await p.evaluate(async () => {
      S.no = Object.keys(I).filter(x => !['ban', 'mela'].includes(x));
      step = 6;
      await build();
    });
    ok(
      'configurazione impossibile: messaggio, nessuna esclusione ignorata',
      (await p.evaluate(() => !!plan.miss && S.no.length > 70)) && (await p.isVisible('text=Qui non ci riesco'))
    );
    await tocca(p, '#mpasti');
    ok('configurazione impossibile: si può correggere', (await p.evaluate(() => step)) == 4);
    puliti(p, 'impossibile');
    await p.context().close();
    /* budget troppo basso */
    p = await apri(b, s);
    await p.evaluate(async () => {
      S.budget = 10;
      S.bt = true;
      step = 6;
      await build();
    });
    ok('budget troppo basso: dichiarato', /oltre il budget/.test(await p.textContent('#app')));
    await p.context().close();
    p = await apri(b, s, {
      ctx: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1' },
      dati: undefined
    });
    await p.evaluate(() => {
      step = null;
      plan = null;
      pag = 'installa';
      draw();
    });
    ok('istruzioni: prima iPhone su iPhone', (await p.textContent('.pagina h2')) == 'iPhone');
  }
};
const crea2 = async p => {
  for (let i = 0; i < 7; i++) await tocca(p, '#next');
  await p.waitForSelector('#vm');
};
(async () => {
  const s = await server(),
    b = await chromium.launch(),
    k = process.argv[2] ? [process.argv[2]] : Object.keys(PROVE);
  for (const x of k)
    try {
      await PROVE[x](b, s);
    } catch (e) {
      no++;
      console.log('NO  interrotta', x, e.stack.split('\n').slice(0, 9).join('\n'));
    }
  console.log(`#${k}: ${si} superate, ${no} non superate`);
  await b.close();
  s.close();
  process.exit(no ? 1 : 0);
})();
