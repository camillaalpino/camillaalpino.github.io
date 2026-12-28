const http = require('http'),
  fs = require('fs'),
  path = require('path');
const { chromium } = require('playwright');
const R = process.env.RADICE || path.join(__dirname, '..', 'BOONY-BETA');
const TIPI = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  webmanifest: 'application/manifest+json',
  png: 'image/png',
  svg: 'image/svg+xml',
  woff2: 'font/woff2'
};
exports.server = (dir = R, sub = '/boony/') =>
  new Promise(ok => {
    const s = http.createServer((q, r) => {
      let u = decodeURIComponent(q.url.split('?')[0]);
      if (s.vuoto || u == '/vuoto.html') {
        r.writeHead(200, { 'content-type': 'text/html' });
        return r.end('<title>v</title>');
      }
      if (!u.startsWith(sub)) {
        r.writeHead(404);
        return r.end();
      }
      let f = path.join(s.dir, u.slice(sub.length) || 'index.html');
      s.log.push(u);
      fs.readFile(f, (e, d) => {
        if (e) {
          r.writeHead(404);
          return r.end();
        }
        r.writeHead(200, { 'content-type': TIPI[f.split('.').pop()] || 'text/plain', 'cache-control': 'max-age=600' });
        r.end(d);
      });
    });
    s.dir = dir;
    s.log = [];
    s.listen(0, () => {
      s.url = `http://localhost:${s.address().port}${sub}`;
      s.base = s.url.slice(0, -sub.length);
      ok(s);
    });
  });
exports.apri = async (b, s, { w = 390, h = 844, dati, sw = false, ctx = {} } = {}) => {
  const c = await b.newContext({
    viewport: { width: w, height: h },
    hasTouch: true,
    isMobile: true,
    locale: 'it-IT',
    timezoneId: 'Europe/Rome',
    serviceWorkers: sw ? 'allow' : 'block',
    acceptDownloads: true,
    ...ctx
  });
  const p = await c.newPage();
  p.err = [];
  p.est = [];
  p.setDefaultTimeout(8000);
  p.on('pageerror', e => p.err.push('ERR ' + e.message));
  p.on('console', m => {
    if (['error', 'warning'].includes(m.type())) p.err.push(m.text());
  });
  p.on('request', r => {
    if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) p.est.push(r.url());
  });
  if (dati !== undefined) {
    await p.goto(s.base + '/vuoto.html');
    await p.evaluate(d => localStorage.setItem('boony', typeof d == 'string' ? d : JSON.stringify(d)), dati);
  }
  await p.goto(s.url);
  await p.waitForSelector('#splash', { state: 'detached' });
  return p;
};
exports.tocca = async (p, sel) => {
  await p.evaluate(() => {
    ult = -1e9;
  });
  await p.click(sel);
};
exports.chromium = chromium;
exports.crea = async p => {
  const t = x => exports.tocca(p, x);
  await t('#next');
  for (let i = 0; i < 7; i++) await t('#next');
  await p.waitForSelector('#vm', { timeout: 30000 });
};
