/* ---------- Testi, quantità e date ---------- */
const gr = (id, g) =>
  g >= 1000
    ? (g / 1000).toLocaleString('it-IT', { maximumFractionDigits: 3 }) + (ML.has(id) ? ' l' : ' kg')
    : g.toLocaleString('it-IT') + (ML.has(id) ? ' ml' : ' g');
/* quantità pratica con l'equivalente in grammi: è la stessa usata per spesa e nutrienti */
function qty(id, g) {
  const u = UN[id];
  if (!u) return gr(id, g);
  const [w, a, b, f, cc] = u;
  let l;
  if (cc) {
    const n = Math.floor(g / w),
      c = (g - n * w) / cc,
      q = [n && n + ' ' + (n == 1 ? a : b), c && c + ' ' + (c == 1 ? 'cucchiaino' : 'cucchiaini')].filter(Boolean);
    l = q.join(' e ');
  } else {
    const n = g / w,
      i = Math.floor(n),
      r = n - i,
      mz = f ? 'mezza' : 'mezzo';
    if (r == 0) l = i + ' ' + (i == 1 ? a : b);
    else if (r == 0.5) l = i ? i + ' ' + (i == 1 ? a : b) + ' e ' + mz : mz + ' ' + a;
    else if (!i && r == 0.25) l = 'un quarto di ' + a;
    else if (!i && r == 0.75) l = 'tre quarti di ' + a;
    else return gr(id, g);
  }
  return l + ' (' + gr(id, g) + ')';
}

const $ = s => document.getElementById(s);
const bare = id => I[id][0].replace(/^(il|lo|la|i|gli|le) |^l'/, '').replace(/'/g, '’'),
  art = id => I[id][0].replace(/'/g, '’');
const short = id =>
  id == 'soiag'
    ? 'soia'
    : bare(id).replace(/ (surgelat|lessat)[oie]| al naturale| reggiano| parzialmente scremato|^(petto|filetto|macinato magro) di /g, '');
const cap = s => s[0].toUpperCase() + s.slice(1),
  eur = x => x.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €',
  int = x => Math.round(x).toLocaleString('it-IT');
/* preposizione "di" articolata: del, dello, della, dell', dei, degli, delle */
const di = id =>
  art(id).replace(
    /^(il|lo|la|i|gli|le) |^l’/,
    x => ({ 'il ': 'del ', 'lo ': 'dello ', 'la ': 'della ', 'i ': 'dei ', 'gli ': 'degli ', 'le ': 'delle ', 'l’': 'dell’' })[x]
  );
const breve = x => x.replace(/ (surgelat|lessat)[oie]| al naturale| reggiano| extravergine d’oliva| parzialmente scremato/, '');
/* pane e pasta scritti per esteso in titoli e passaggi: se la versione usata è senza glutine, il testo lo dice */
const preciso = (x, ids) =>
  ['pane', 'pasta'].reduce((a, w) => (ids.includes(w + 'sg') ? a.replace(new RegExp(`\\b(${w})\\b(?! senza glutine)`, 'gi'), '$1 senza glutine') : a), x);
const txt = (s, ids) => cap(preciso(s.replace(/\{([ad]?)(\d)\}/g, (_, a, k) => (a == 'a' ? breve(art(ids[k])) : a ? breve(di(ids[k])) : bare(ids[k]))), ids));
const steps = m => {
  const x = T[m.t].s;
  const passi = (typeof x == 'function' ? x(m.ids) : x).filter(Boolean),
    b = m.ids.indexOf('bosco');
  /* i frutti di bosco surgelati non si mangiano crudi (Ministero della Salute) */
  if (b >= 0) passi.unshift(`Fai bollire {a${b}} per almeno 2 minuti, anche se la confezione non lo dice, e lascia raffreddare.`);
  return passi.map(z => txt(z, m.ids));
};
const title = m => cap(preciso(T[m.t].n.replace(/\{(\d)\}/g, (_, k) => short(m.ids[k])), m.ids)),
  kc = m => sum(val(m));
const pack = (id, n) => {
  const [g, l] = K[id];
  if (S.fmt?.[id]) return n + (n == 1 ? ' confezione da ' : ' confezioni da ') + gr(id, cf(id));
  if (!l) return int(n * g) + ' g';
  if (n == 1) return '1 ' + l;
  const w = l in PLU ? l : l.split(' ')[0];
  return n + ' ' + l.replace(w, PLU[w] || w);
};
/* ---------- Esclusioni scritte a mano ----------
   Valgono anche per ciò che non è in catalogo (spezie, erbe, aglio): una ricetta che nomina la parola nel titolo,
   negli ingredienti o nei passaggi viene scartata. Singolare e plurale contano allo stesso modo. */
const piano = x =>
  x
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/’/g, "'")
    .toLowerCase()
    .trim();
const radice = w => {
  if (w.length < 4) return w;
  const r = w.replace(/h?[aeiou]{1,2}$/, '');
  return r.length < 3 ? w.replace(/[aeiou]$/, '') + '[aeiou]?' : r + 'h?[aeiou]{0,2}';
};
const parola = x => new RegExp('(^|[^a-z])' + piano(x).split(/[^a-z0-9]+/).filter(Boolean).map(radice).join("[^a-z0-9]+") + '(?![a-z])');
const parole = s => [...(s.lib || []), ...(s.lno || [])].map(parola);
const nomina = (m, R) => {
  if (!R.length) return false;
  const x = piano([title(m), T[m.t].q || '', ...m.ids.map(bare), ...steps(m)].join(' . '));
  return R.some(r => r.test(x));
};
/* date: sempre AAAA-MM-GG nel fuso del telefono */
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const dataDi = i => {
    const [y, m, d] = i.split('-').map(Number);
    return new Date(y, m - 1, d);
  },
  iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const piu = (i, n) => {
    const d = dataDi(i);
    d.setDate(d.getDate() + n);
    return iso(d);
  },
  oggi = () => iso(new Date()),
  gs = i => (dataDi(i).getDay() + 6) % 7,
  gm = i => {
    const d = dataDi(i);
    return d.getDate() + ' ' + MESI[d.getMonth()];
  };
const giorni = (a, b) => Math.round((dataDi(b) - dataDi(a)) / 864e5),
  AVVIO = { oggi: () => oggi(), domani: () => piu(oggi(), 1), lun: () => piu(oggi(), 7 - gs(oggi())) };
const periodo = i => `da ${DAYS[gs(i)].toLowerCase()} ${gm(i)} a ${DAYS[gs(piu(i, 6))].toLowerCase()} ${gm(piu(i, 6))}`;
/* S.grid è per giorno della settimana (0 = lunedì); il menù è per giorno del periodo (0 = data di inizio) */
const settimana = s => ({ ...s, grid: s.grid.map((_, i) => s.grid[(gs(s.start) + i) % 7]) }),
  nome = d => DAYS[(gs(plan.s.start) + d) % 7];
const oggiIx = () => {
    if (plan.miss) return 0;
    const n = giorni(plan.s.start, oggi());
    return plan.meals.some(m => m.day == n) ? n : plan.meals[0].day;
  },
  finita = () => plan && !plan.miss && giorni(plan.s.start, oggi()) > 6;
