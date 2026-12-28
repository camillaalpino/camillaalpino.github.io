/* ---------- Icone ---------- */
const P = {
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 8v.01',
  scudo: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6ZM8.500 12l2.500 2.500 4.500-5',
  tel: 'M8 2.500h8a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2ZM11 18.500h2',
  dati: 'M5 6c0-1.500 3-3 7-3s7 1.500 7 3-3 3-7 3-7-1.500-7-3ZM5 6v12c0 1.500 3 3 7 3s7-1.500 7-3V6M5 12c0 1.500 3 3 7 3s7-1.500 7-3',
  avanti: 'm9 5 7 7-7 7',
  disp: 'M5 3h14v18H5ZM5 10h14M9 6v1.500M9 13v3',
  sto: 'M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4.500l3 2',
  share: 'M12 15V3M8 6.500 12 3l4 3.500M7 11H5v10h14V11h-2',
  su: 'm6 15 6-6 6 6',
  undo: 'M4 9h10a5.500 5.500 0 0 1 0 11H8M4 9l4-4M4 9l4 4',
  cuore: 'M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3-2 6.500-9 11.500Z',
  gente:
    'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.700 3.500 2.700 3.500 5.500',
  tempo: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.500 2',
  tutto: 'M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 21v-7h-2V7c0-2.500 1-4 2-4Z',
  pesce: 'M3 12c3-5 9-6 13-2l5-3.500v11L16 14c-4 4-10 3-13-2ZM8 11.500v.01M12 9q2 3 0 6',
  carne: 'M13.500 4a6 6 0 0 1 5.500 8c-1 3-4 4-7 4l-2-2c0-3-1-9 3.500-10ZM10 14l-4 4m0 0a2 2 0 1 0-2 1 2 2 0 1 0 3 1c0-1-1-2-1-2',
  carota: 'M14.500 9.500C17 12 9 18 3.500 20.500 6 15 12 7 14.500 9.500ZM14.500 9.500 20 4M15 9V4M15 9h5M9 13l2 2M7 17l1 1',
  foglia: 'M5 19C3 9 10 4 20 4c0 10-5 17-15 15ZM5 19 14 10',
  no: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6ZM9 9l6 6M15 9l-6 6',
  cal: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 10h18M8 3v4M16 3v4M8 15l2.500 2.500L16 13',
  goal: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 12v.01',
  soldi: 'M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM4 7a2 2 0 0 1 2-3h10v3M16 13.500v.01',
  c: 'M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4ZM16 10h1.500a2.500 2.500 0 0 1 0 5H16M8 3v3M12 3v3',
  p: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 1.800v2M12 20.200v2M1.800 12h2M20.200 12h2M4.800 4.800l1.400 1.400M17.800 17.800l1.400 1.400M4.800 19.200l1.400-1.400M17.800 6.200l1.400-1.400',
  d: 'M20 14A8.500 8.500 0 0 1 10 4a8.500 8.500 0 1 0 10 10Z',
  s: 'M12 8c-3-3-8-1-8 4 0 4 3 9 6 9 1 0 1-.500 2-.500s1 .500 2 .500c3 0 6-5 6-9 0-5-5-7-8-4ZM12 8c0-3 1-5 3-5',
  ok: 'm5 12.500 4.500 4.500L19 7',
  back: 'm15 5-7 7 7 7',
  giu: 'm6 9 6 6 6-6',
  x: 'M6 6l12 12M18 6 6 18',
  meno: 'M5 12h14',
  piu: 'M12 5v14M5 12h14',
  cerca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l5 5',
  swap: 'M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5',
  pin: 'M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  pinno: 'M6 11h12v9H6ZM8.500 11V7a3.500 3.500 0 0 1 6.800-1',
  cart: 'M3 4h2.500l2.300 11h10L20 8H6.500M9 20v.01M17 20v.01',
  pref: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500v5M8 14.500v5',
  copia: 'M9 9h11v12H9ZM5 15H4V3h11v2',
  bil: 'M12 4v16M7 20h10M5 8h14M5 8l-3 6h6ZM19 8l-3 6h6Z',
  forza: 'M3 10v4M6 7v10M6 12h12M18 7v10M21 10v4',
  bowl: 'M3 11h18c0 5-3.500 9-9 9s-9-4-9-9ZM6 11a3 3 0 0 1 5-2 3.500 3.500 0 0 1 7 2M9 5V3M14 4V2',
  toast: 'M7 20V11C3 10 4 4 9 4h6c5 0 6 6 2 7v9ZM11 9.500h.01M14 13h.01M11 16h.01',
  pancake: 'M4 10c0-2 4-3 8-3s8 1 8 3-4 3-8 3-8-1-8-3ZM4 10v4c0 2 4 3 8 3s8-1 8-3v-4M2 19c5 2 15 2 20 0M10 7V5h4v2',
  drink: 'M6 8h12l-1.500 13h-9ZM5 8h14M12 8l2-6h3M7 13h10',
  fruit: 'M12 8c-3-3-8-1-8 4 0 4 3 9 6 9 1 0 1-.500 2-.500s1 .500 2 .500c3 0 6-5 6-9 0-5-5-7-8-4ZM12 8c0-3 1-5 4-5 0 3-2 4-4 5',
  pasta: 'M3 13h18c0 4-3.500 7-9 7s-9-3-9-7ZM5 13c0-6 6-6 6 0M9 13c0-7 7-7 7 0M14 13c0-4 5-4 5 0M20 3 13 9',
  salad: 'M3 12h18c0 5-3.500 8-9 8s-9-3-9-8ZM6 12C4 7 8 5 10 7c1-4 6-4 6 0 3-1 4 2 3 5M10 7v5M16 7l-2 5',
  wrap: 'M8 21 4 9c0-3 16-3 16 0l-4 12ZM4 9c2 3 14 3 16 0M7 7c0-3 3-4 5-2 2-2 5-1 5 2M9 15l5 6',
  pot: 'M5 9h14v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4ZM3 9h18M2 13h3M19 13h3M9 6V4M12 6V3M15 6V4',
  pan: 'M3 9h13v3a6.500 6.500 0 0 1-13 0ZM16 10.500 22 8M7 5.500V4M11 5.500V3M2 21h15',
  oven: 'M4 4h16v16H4ZM4 9h16M8 6.500h.01M12 6.500h.01M7 12h10v5H7Z',
  panino:
    'M4 10c0-4 4-6 8-6s8 2 8 6ZM4 17h16c0 2-1 3-3 3H7c-2 0-3-1-3-3ZM3 13.500c2-1.500 3 1.500 5 0s3 1.500 5 0 3 1.500 5 0 2 .500 3 0M9 7h.01M13 6.500h.01',
  galle:
    'M4 7c0-1.500 4-2.500 8-2.500s8 1 8 2.500-4 2.500-8 2.500S4 8.500 4 7ZM4 7v5c0 1.500 4 2.500 8 2.500s8-1 8-2.500V7M4 12v5c0 1.500 4 2.500 8 2.500s8-1 8-2.500v-5',
  yogurt: 'M6 9h12l-1.500 11h-9ZM5 9h14M9 9c0-3 2-4 4-4M14 9l4-7M9 14h6',
  egg: 'M4 13c0-5 3-9 7-9 3 0 3 2 6 3 4 2 4 8 1 11-3 2-5 0-8 2-4 1-6-3-6-7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  cheese: 'M3 12 15 5c4 0 6 3 6 7ZM3 12v7h18v-7M8 15.500h.01M14 16h.01M17 9h.01',
  tazza: 'M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4ZM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16M8 3v3M12 3v3',
  box: 'M4 10h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM3 7h18v3H3ZM9 14h6',
  choc: 'M5 4h14v16H5ZM5 9.300h14M5 14.700h14M12 4v16',
  riga: 'M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01',
  rice: 'M3 12h18c0 5-3.500 8-9 8s-9-3-9-8ZM5 12c1-8 13-8 14 0M9 9h.01M12 8h.01M15 9.500h.01'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const LOGO = '<span class="logo" role="img" aria-label="Boony">b<i></i><i></i>ny</span>';
const kind = m => {
  const o = T[m.t].o;
  return typeof o == 'function' ? o(m.ids) : o;
};

/* ---------- Illustrazioni: ogni piatto è disegnato con i suoi ingredienti ---------- */
const co = (r, f, x = 0, y = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,
  pa = (d, f) => `<path d="${d}" fill="${f}"/>`,
  li = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const re = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const dots = (r, f, o = '') =>
  [
    [-5, -3],
    [2, -6],
    [6, 1],
    [-1, 2],
    [-6, 5],
    [4, 7]
  ]
    .map(p => co(r, f, p[0], p[1]) + (o ? co(r * 0.35, o, p[0] - r * 0.25, p[1] - r * 0.25) : ''))
    .join('');
const foglia = (a, b) => pa('M-9 6C-10-5-1-10 9-9 10 2 3 10-9 6Z', a) + li('M-6 4 4-5', b, 1.4),
  rond = (a, b, c) =>
    co(8, a) +
    co(6.2, b) +
    [
      [0, -3],
      [2.7, 1.6],
      [-2.7, 1.6]
    ]
      .map(p => co(1, c, p[0], p[1]))
      .join('');
const fetta = (a, b) =>
  pa('M-11-3C-14-11-6-12 0-12S14-11 11-3V9a3 3 0 0 1-3 3H-8a3 3 0 0 1-3-3Z', a) +
  pa('M-8-3.500C-10-9-5-9 0-9S10-9 8-3.500V8a1 1 0 0 1-1 1H-7a1 1 0 0 1-1-1Z', b);
const carne = (a, b) => pa('M-13 3C-14-6-5-10 4-9S15-1 12 5 2 10-4 9-12 8-13 3Z', a) + li('M-7 4-1-5M-1 6 5-4M5 6 9-1', b, 2),
  filetto = (a, b) => pa('M-14 2C-10-8 4-10 14-5 13 5 2 10-8 8Z', a) + li('M-7 1q3 2 3 5M-1-3q4 3 4 8M6-5q3 3 3 7', b, 1.6);
const cubi = (a, b) =>
    [
      [-9, -6],
      [1, -8],
      [-4, 2],
      [6, 1]
    ]
      .map(p => re(p[0] - 1, p[1] - 1, 10, 10.5, 2.5, b) + re(p[0], p[1], 8, 7, 1.8, a))
      .join(''),
  bric = (a, b) =>
    [
      [-6, -4],
      [1, -6],
      [6, 0],
      [-2, 2],
      [-7, 4],
      [4, 6]
    ]
      .map((p, i) => pa(`M${p[0] - 3} ${p[1]}l2-3 4 1 1 3-3 2Z`, i % 2 ? a : b))
      .join('');
/* disegni degli ingredienti, centrati in 0,0 e larghi circa 20 */
const G = {
  pomo:
    co(8.5, '#d9432b') +
    co(6.5, '#f0694f') +
    [
      [0, -3],
      [2.7, 1.7],
      [-2.7, 1.7]
    ]
      .map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="1.300" ry="1.900" fill="#ffd9a0"/>`)
      .join(''),
  brocc:
    pa('M-2.500 1h5l1.500 8h-8Z', '#a8cf7d') +
    co(5.5, '#3b8a4b', -5, -1) +
    co(5.5, '#3b8a4b', 5, -1) +
    co(6.5, '#4a9d57', 0, -5) +
    co(1.4, '#7fc27c', -1.5, -7) +
    co(1.2, '#7fc27c', 4, -3),
  spin: foglia('#3f8f4a', '#8cc98a'),
  rucola: pa('M-1 10C-2 6-8 7-8 3-4 3-7-2-5-4-2-3-4-9 0-11 4-9 2-3 5-4 7-2 4 3 8 3 8 7 2 6 1 10Z', '#4f9f48') + li('M0 9V-6', '#a3d594', 1.3),
  insal: pa('M-10 4C-12-2-8-4-7-7-3-7-1-10 3-9 5-7 10-6 10-1 11 4 6 5 5 9 0 8-6 10-10 4Z', '#8cc65a') + li('M-6 4Q0 0 5-5M-1 1 3 5', '#d9f0b4', 1.5),
  caro: co(7.5, '#ef8327') + co(4.3, '#f9a95c'),
  zucch: rond('#5f9f3f', '#e3f0bd', '#b9d68b'),
  cetr: rond('#3f8f4a', '#e6f5cf', '#bfe0a8'),
  melan: co(8.5, '#53306a') + co(6.8, '#f1e6c8') + co(1, '#cdb98a', -2, -1) + co(1, '#cdb98a', 2, 1) + co(1, '#cdb98a', 0, 3),
  pepe: li('M-8 4Q-5-7 6-6', '#e23f2c', 5) + li('M-5 8Q-1 1 8 1', '#f6b92f', 4.5),
  fung: pa('M-9 0C-9-11 9-11 9 0 9 2 4 2 3.500 2V8H-3.500V2C-4 2-9 2-9 0Z', '#d9b98f') + pa('M-3.500 2h7V8h-7Z', '#f4e6cf'),
  zucca: pa('M-10-4Q0 9 10-4L7-8Q0 1-7-8Z', '#f08a24') + li('M-10-4Q0 9 10-4', '#3f8f4a', 2.2),
  finoc: pa('M-7 8C-9 0-3-2-3-9H3C3-2 9 0 7 8 3 11-3 11-7 8Z', '#e4f1cf') + li('M0-8V7M-3 7Q-4 1-1-3M3 7Q4 1 1-3', '#b4d692', 1.3),
  cavolo: pa('M-9 5C-10-5-2-10 7-8 11 0 6 9-3 9Z', '#8d4a9c') + li('M-5 5Q-3-3 5-5M0 6Q1 0 7-1', '#e0b6e8', 1.6),
  fagiol: li('M-9-1Q0 5 9-3M-8-6Q1 0 8-8M-7 5Q1 9 9 4', '#4a9d57', 3.3),
  cip: '',
  piselli: dots(3.5, '#6cb84a', '#b9e59a'),
  edam: dots(3.8, '#8ccb5e', '#d4f0b4'),
  ceci: dots(3.8, '#e3b45f', '#f7dda0'),
  lent: dots(3, '#9b5f32', '#c98f58') + co(3, '#b0713f', 0, -1),
  cann: dots(3.7, '#f3e4c4', '#fff'),
  bor: dots(3.7, '#c97f72', '#f1cdbf'),
  uova:
    `<ellipse rx="8" ry="10.500" fill="#fff"/><ellipse rx="8" ry="10.500" fill="none" stroke="#eadfc4"/>` +
    co(4.8, '#f9b52a', 0, 1.5) +
    co(1.5, '#ffd982', -1.5, 0),
  mozz: co(9, '#fff') + `<circle r="9" fill="none" stroke="#e6dcc3"/>` + li('M-4-4Q0-7 4-5', '#e6dcc3', 1.5),
  feta: cubi('#fff', '#e8e0cc'),
  ricotta: pa('M-10 4C-11-1-7-3-5-3-5-8 3-10 5-5 10-5 11 2 9 5 5 8-6 8-10 4Z', '#fff') + li('M-4 2Q0-1 4 1', '#e3dac2', 1.6),
  fiocchi: dots(4, '#fff', '#e8e0cc'),
  parm: pa('M-10 6 8-8Q12-1 10 6Z', '#f7cf5d') + pa('M-10 6H10V9H-10Z', '#dfa93a') + co(1, '#dfa93a', 4, -1) + co(0.9, '#dfa93a', 0, 3),
  lievito: '',
  pollo: carne('#eab56f', '#b9742f'),
  tacch: carne('#f0c795', '#c48a4d'),
  maiale: carne('#eab08c', '#b96f4a'),
  manzo: bric('#8a4a30', '#a9603f'),
  soiag: bric('#a9743c', '#c08d50'),
  bres: pa('M-10 3C-12-6 0-11 8-7S11 6 3 8-9 8-10 3Z', '#8f2438') + li('M-6 2Q-2-5 5-4', '#d9808a', 1.5),
  salmone: filetto('#f58a66', '#ffd0b8'),
  merl: filetto('#fffaf0', '#e4d3b8'),
  tonno: pa('M-11 3-6-7 6-8 12 0 6 8-6 8Z', '#d99a86') + li('M-6 3 1-4M0 5 7-3', '#f3cdbd', 1.6),
  sgom: filetto('#b9c4cc', '#5f7685'),
  gamb: li('M7-6C-3-11-11-2-6 4-3 8 3 8 5 5', '#f58266', 6) + li('M-4-5-1-2M-7 1-3 1', '#ffd0c0', 1.4) + pa('M4 3l7-1-3 7Z', '#e0603f'),
  tofu: cubi('#fff', '#cfae6a'),
  tempeh: cubi('#d9b27a', '#a97b42'),
  seitan: carne('#b77a48', '#83502a'),
  avoc:
    pa('M0-12C5-12 9-1 9 3A9 8.500 0 0 1-9 3C-9-1-5-12 0-12Z', '#4b8a3a') +
    pa('M0-9.500C4-9 7-1 7 3A7 6.500 0 0 1-7 3C-7-1-4-9 0-9.500Z', '#dcea9a') +
    co(3.6, '#8a5630', 0, 3.5),
  olive: [
    [-5, -3],
    [5, -2],
    [0, 5]
  ]
    .map(p => co(4, '#46503a', p[0], p[1]) + co(1.5, '#d8e0b8', p[0], p[1]))
    .join(''),
  patate: pa('M-9 2-5-7 5-8 9 0 4 8-6 8Z', '#f3cf73') + pa('M-9 2 0 0 9 0 4 8-6 8Z', '#dfae4a'),
  patdol: pa('M-9 2-5-7 5-8 9 0 4 8-6 8Z', '#f39a4a') + pa('M-9 2 0 0 9 0 4 8-6 8Z', '#d97a2c'),
  ban:
    co(7.5, '#f6d25a') +
    co(6.2, '#fff3c9') +
    [
      [0, -2],
      [1.8, 1.2],
      [-1.8, 1.2]
    ]
      .map(p => co(0.9, '#cfa64a', p[0], p[1]))
      .join(''),
  mela:
    pa('M0-7C-3-11-11-9-10-1-9 7-4 11 0 9 4 11 9 7 10-1 11-9 3-11 0-7Z', '#d9432b') +
    pa('M0-4.500C-3-8-8-6-7.500-1-7 5-3 8 0 6.500 3 8 7 5 7.500-1 8-6 3-8 0-4.500Z', '#fdf3d6') +
    li('M0-7Q0-11 3-12', '#6a4327', 1.8) +
    `<ellipse cx="-2" cy="1" rx="1" ry="1.800" fill="#6a4327"/><ellipse cx="2" cy="1" rx="1" ry="1.800" fill="#6a4327"/>`,
  pera:
    pa('M0-12C5-11 3-4 6-1 11 5 6 10 0 10S-11 5-6-1C-3-4-5-11 0-12Z', '#a9c64a') +
    pa('M0-9C2-8 1-3 4 0 8 5 4 8 0 8S-8 5-4 0C-1-3-2-8 0-9Z', '#fbf6d8') +
    co(1.2, '#6a4327', -1.5, 3) +
    co(1.2, '#6a4327', 1.5, 3),
  bosco:
    co(4.5, '#5a4fa3', -5, -3) +
    co(4.5, '#d63a5e', 4, -4) +
    co(4.5, '#7a2f6d', 0, 4) +
    co(3.8, '#4a62b8', 7, 4) +
    co(1.2, '#b9b2ec', -6, -4) +
    co(1.2, '#ffb3c4', 3, -5),
  aran: co(9, '#f08a24') + co(7.2, '#fbb85c') + li('M0-6V6M-5-3 5 3M5-3-5 3', '#fff0d2', 1.3),
  kiwi:
    co(8.5, '#8a6a3a') +
    co(7.3, '#8cc63f') +
    co(2.5, '#f3f8d8') +
    [0, 1, 2, 3, 4, 5].map(i => co(0.8, '#33401c', Math.round(43 * Math.cos(i * 1.047)) / 10, Math.round(43 * Math.sin(i * 1.047)) / 10)).join(''),
  mand: [
    [-4, -3, 20],
    [5, 0, -30],
    [-2, 6, 70]
  ]
    .map(
      p =>
        `<path transform="translate(${p[0]} ${p[1]}) rotate(${p[2]})" d="M0-6C5-3 4 5 0 5S-5-3 0-6Z" fill="#b06b35"/><path transform="translate(${p[0]} ${p[1]}) rotate(${p[2]})" d="M0-3V3" stroke="#dca873" stroke-linecap="round"/>`
    )
    .join(''),
  noci: pa('M-8 0C-8-8-1-8 0-5 1-8 8-8 8 0 8 7 1 8 0 5-1 8-8 7-8 0Z', '#c08a4d') + li('M0-4V4M-5-2q2 1 1 4M5-2q-2 1-1 4', '#8a5a2a', 1.5),
  szucca: [
    [-5, -3],
    [3, -5],
    [5, 3],
    [-2, 4]
  ]
    .map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="2" ry="3.600" fill="#6f9a4a"/>`)
    .join(''),
  chia: [
    [-5, -3],
    [2, -5],
    [5, 2],
    [-2, 3],
    [0, -1],
    [-6, 3]
  ]
    .map(p => co(1.2, '#4a4a50', p[0], p[1]))
    .join(''),
  fond:
    re(-9, -9, 18, 18, 2.5, '#5a3220') +
    re(-7.5, -7.5, 6.8, 6.8, 1, '#744530') +
    re(0.7, -7.5, 6.8, 6.8, 1, '#744530') +
    re(-7.5, 0.7, 6.8, 6.8, 1, '#744530') +
    re(0.7, 0.7, 6.8, 6.8, 1, '#744530')
};
G.granav = G.parm;
G.manzop = co(8, '#7d412a') + co(5.5, '#9a5638', -1, -1.5);
G.soiagp = co(8, '#8f5f30') + co(5.5, '#b27c44', -1, -1.5);
G.panef = fetta('#a9692f', '#e9c48a');
G.gall =
  co(10, '#f1e2bd') +
  co(10 * 0.72, '#faf1d8') +
  [
    [-3, -3],
    [3, -2],
    [0, 3],
    [-4, 3],
    [4, 4]
  ]
    .map(p => co(1.2, '#dcc68e', p[0], p[1]))
    .join('');
const at = (g, x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${g}</g>`;
/* fondi: ciò che riempie il piatto sotto gli altri ingredienti */
const PEN = [
  [30, 40, 20],
  [44, 31, -40],
  [60, 36, 30],
  [66, 52, 80],
  [54, 64, -20],
  [24, 42, 35],
  [72, 46, -30],
  [34, 72, -10],
  [60, 24, 60],
  [36, 62, 50],
  [48, 48, 0],
  [28, 53, -60],
  [58, 48, -65],
  [42, 56, -15],
  [38, 33, 70],
  [52, 40, 60],
  [46, 70, 10],
  [62, 62, -50]
];
const fondo = {
  pasta: c => PEN.map(p => at(re(-7, -2.8, 14, 5.6, 2, c[0]) + li('M-4.500-.5H4.500', c[1], 1.3), ...p.slice(0, 2), 1, p[2])).join(''),
  riso: c =>
    co(27, c[0], 48, 49) +
    PEN.map(
      (p, i) =>
        at(`<ellipse rx="3.200" ry="1.500" fill="${c[1]}"/>`, p[0], p[1], 1, p[2]) +
        at(`<ellipse rx="3.200" ry="1.500" fill="${c[1]}"/>`, 96 - p[0], p[1] - 4, 1, -p[2])
    ).join(''),
  gnoc: () =>
    PEN.map(p =>
      at(`<ellipse rx="6.500" ry="4.600" fill="#f6dfa4"/>` + li('M-2.500-2.500V2.500M1-2.800V2.800', '#dcbb70', 1.2), p[0], p[1], 1, p[2])
    ).join('')
};
const PASTE = { pasta: ['#f4cb62', '#fff0b8'], pastaint: ['#c58c4b', '#e6bd86'], pastasg: ['#f4cb62', '#fff0b8'] },
  GRANI = {
    riso: ['#fffdf3', '#e6dcbf'],
    carn: ['#fdf3d3', '#e2cf97'],
    farro: ['#d9b27a', '#a97b42'],
    cous: ['#f4d27c', '#dba83f'],
    quinoa: ['#ead9ae', '#b9965a'],
    mais: ['#f8cf55', '#fbe08e'],
    avena: ['#efdcb4', '#d1b27a'],
    saraceno: ['#d8c3a0', '#a98b62']
  };
const SALTA = new Set([
  'olio',
  'cip',
  'lievito',
  'miele',
  'acero',
  'latte',
  'lattesl',
  'bsoia',
  'briso',
  'pass',
  'marm',
  'arach',
  'tahin',
  'cacao',
  'yog',
  'yogsl',
  'yogsoia',
  'yogcoc',
  'fceci',
  'pane',
  'panesg',
  'piad',
  'tort',
  'gallette',
  'gnocchi',
  ...Object.keys(PASTE),
  ...Object.keys(GRANI)
]);
const POSTI = [
    [48, 31],
    [64, 58],
    [32, 58],
    [62, 38],
    [48, 66],
    [34, 39],
    [48, 49]
  ],
  POCHI = [
    [48, 34],
    [62, 57],
    [34, 57]
  ];
/* m: pasto; box: true se è un avanzo già pronto */
function arte(m, box) {
  const id = m.ids,
    h = x => id.includes(x),
    una = (...a) => a.find(h),
    r = T[m.t],
    k = kind(m),
    nome = r.n + '',
    top = id.filter(x => !SALTA.has(x) && G[x]);
  let s = '';
  const pp = una('pane', 'panesg'),
    fr = ['ban', 'mela', 'pera', 'bosco', 'aran', 'kiwi'].find(h),
    yo = una('yog', 'yogsl', 'yogsoia', 'yogcoc'),
    lat = una('latte', 'lattesl', 'bsoia', 'briso');
  const sparsi = (tp, P = POSTI, z = 1.05) => {
    if (!tp.length) return '';
    const n = tp.length == 1 ? Math.min(5, P.length) : P.length,
      o = [];
    for (let i = 0; i < n; i++) {
      const g = tp[i % tp.length];
      o.push(at(G[g], P[i][0], P[i][1], z, ((i * 47) % 70) - 35));
    }
    return o.join('');
  };
  const piatto = c => co(43, '#fff', 48, 49) + co(34, c || '#f4efdf', 48, 49),
    ciotola = (c, b = '#1b6b3e') => co(43, b, 48, 49) + co(37.5, '#fff', 48, 49) + co(34.5, c, 48, 49);
  const wrap = x => `<svg class="art" viewBox="0 0 96 96" aria-hidden="true">${x}</svg>`;
  if (k == 'drink') {
    const c = h('bosco') ? '#c9678f' : h('cacao') ? '#a97650' : h('kiwi') ? '#b9d67a' : h('ban') ? '#fbe7a6' : '#fbf0d2';
    return wrap(
      li('M56 34 66 8h8', '#1b6b3e', 4) +
        pa('M24 26H72L66 84a5 5 0 0 1-5 4H35a5 5 0 0 1-5-4Z', '#fff') +
        pa('M27.500 36H68.500L63.500 81a3 3 0 0 1-3 3H35.500a3 3 0 0 1-3-3Z', c) +
        `<ellipse cx="48" cy="36" rx="20.500" ry="5" fill="#fff" opacity=".55"/>` +
        (fr ? at(G[fr], 68, 27, 1.15, 10) : '') +
        (h('avena') || h('saraceno') ? at(G.panef && dots(2, '#d1b27a'), 42, 35, 0.9) : '')
    );
  }
  if (k == 'panino' || /^Panino/.test(nome)) {
    const c = [...top].slice(0, 4);
    return wrap(
      re(9, 24, 78, 20, 8, '#a9692f') +
        re(12, 27, 72, 15, 6, '#e0b070') +
        re(9, 64, 78, 20, 8, '#a9692f') +
        re(12, 66, 72, 15, 6, '#e0b070') +
        [
          [24, 33],
          [40, 36],
          [57, 32],
          [72, 36],
          [30, 73],
          [50, 75],
          [68, 72]
        ]
          .map(p => co(1.3, '#c08a4d', p[0], p[1]))
          .join('') +
        (h('tahin') || h('ceci') ? re(10, 58, 76, 7, 3.5, '#ecc57c') : '') +
        re(9, 43, 78, 8, 4, h('rucola') ? '#4f9f48' : h('insal') || h('spin') ? '#8cc65a' : '#f3dba8') +
        c.map((g, i) => at(G[g], 20 + i * (56 / Math.max(1, c.length - 1 || 1)), 54, 0.95, i * 20 - 20)).join('')
    );
  }
  if (k == 'wrap') {
    return wrap(
      pa('M6 60A42 42 0 0 1 90 60Q48 74 6 60Z', '#e9c987') +
        sparsi(
          top,
          [
            [20, 40],
            [36, 28],
            [54, 26],
            [70, 34],
            [80, 46]
          ],
          1.05
        ) +
        pa('M4 64A44 40 0 0 1 92 64 6 6 0 0 1 88 72H8A6 6 0 0 1 4 64Z', '#f6dfa9') +
        [
          [26, 56],
          [46, 46],
          [64, 58],
          [74, 52],
          [40, 63]
        ]
          .map(p => co(2.6, '#d9ac62', p[0], p[1]))
          .join('')
    );
  }
  if (k == 'tazza') {
    return wrap(
      at(G.panef, 70, 28, 1.5, 14) +
        (h('marm') ? at(pa('M-7-3Q0-8 7-3 8 5 0 6-8 5-7-3Z', '#d63a4e'), 70, 29, 1.25, 14) : '') +
        li('M62 52h7a9 9 0 0 1 0 18h-7', '#1b6b3e', 6) +
        pa('M12 40H66V66A18 18 0 0 1 48 84H30A18 18 0 0 1 12 66Z', '#1b6b3e') +
        `<ellipse cx="39" cy="40" rx="27" ry="8" fill="#fff"/><ellipse cx="39" cy="40.500" rx="23" ry="5.600" fill="${lat == 'bsoia' ? '#f1dfb4' : '#f7ecd9'}"/>` +
        (top.length ? at(G[top[0]], 80, 76, 1) : '')
    );
  }
  if (k == 'pancake') {
    return wrap(
      co(43, '#fff', 48, 49) +
        [66, 56, 46]
          .map(
            (y, i) =>
              `<ellipse cx="48" cy="${y}" rx="${30 - i}" ry="13" fill="#b9742f"/><ellipse cx="48" cy="${y - 3}" rx="${30 - i}" ry="12" fill="#eab765"/>`
          )
          .join('') +
        (fr ? at(G[h('bosco') ? 'bosco' : fr], 42, 40, 1.1) + at(G[h('bosco') ? 'bosco' : fr], 56, 43, 1, 40) : '')
    );
  }
  /* pane tostato, gallette e pane con qualcosa sopra */
  if ((k == 'toast' || k == 'galle' || (k == 'choc' && pp) || (h('gallette') && !h('edam') && !h('uova'))) && (pp || h('gallette'))) {
    const gl = h('gallette'),
      cr = h('arach') ? '#c98a4a' : una('ricotta') ? '#fff' : h('avoc') ? '#cfe08a' : h('marm') ? '#d63a4e' : '',
      f = (x, y, z, r) =>
        at(
          (gl ? G.gall : G.panef) + (cr ? (gl ? co(6.8, cr) : pa('M-6.500-3C-8-7.500-4-7.500 0-7.500S8-7.500 6.500-3V6Q0 8-6.500 6Z', cr)) : ''),
          x,
          y,
          z,
          r
        ),
      tp = top.filter(x => x != 'ricotta');
    return wrap(
      co(43, '#fff', 48, 49) +
        f(34, 40, 1.85, -10) +
        f(62, 60, 1.85, 12) +
        (tp.length
          ? at(G[tp[0]], 33, 42, 1.2) + at(G[tp[1] || tp[0]], 62, 61, 1.2, 20) + (tp[2] ? at(G[tp[2]], 70, 32, 0.95) : '')
          : h('miele')
            ? li('M26 40q5-6 9 0t9-1M54 60q5-6 9 0t8-1', '#e79a1e', 3.5)
            : '')
    );
  }
  if ((m.k == 's' && k == 'egg') || (k == 'cheese' && m.k == 's') || k == 'fruit' || k == 'choc') {
    const z = top.length == 1 ? [top[0], top[0]] : top;
    return wrap(
      piatto() +
        at(G[z[0]], 36, 42, 1.9, -10) +
        at(G[z[1]], 61, 56, 1.7, 12) +
        (z[2] ? at(G[z[2]], 62, 32, 1.1) : h('gallette') ? at(G.gall, 62, 30, 1.1) : pp ? at(G.panef, 64, 30, 1.1, 15) : '')
    );
  }
  if (yo || (/orridge/.test(nome) && m.k != 's')) {
    const o = una('avena', 'saraceno'),
      c = yo ? '#fffdf6' : h('cacao') ? '#b98a63' : '#efdcb4';
    return wrap(
      ciotola(c, '#1b6b3e') +
        (yo
          ? li('M28 50q10-12 20 0t20-2', '#ece3cd', 3)
          : PEN.map(p => at(`<ellipse rx="3.400" ry="2.200" fill="${h('cacao') ? '#9a6c48' : '#d9bd86'}"/>`, p[0], p[1], 1, p[2])).join('')) +
        (h('marm') ? at(pa('M-10-3Q0-10 10-4 11 7 0 8-11 6-10-3Z', '#d63a4e'), 46, 48, 1.3) : '') +
        (yo && o ? at(dots(2.6, '#d1b27a', '#f2ddb0'), 36, 60, 1.2) : '') +
        sparsi(
          top,
          top.length > 1
            ? [
                [37, 37],
                [60, 56],
                [56, 36],
                [38, 60]
              ]
            : POCHI,
          1.15
        ) +
        (pp ? at(G.panef, 76, 22, 1.25, 18) : '')
    );
  }
  const past = id.find(x => PASTE[x]),
    gr = id.find(x => GRANI[x]),
    zup = k == 'pot' || r.k == 'zuppa',
    rosso = h('pass');
  let b = '',
    tp = top,
    P = POSTI;
  if (past) b = (rosso ? co(33, '#e4593c', 48, 49) : h('rucola') && /pesto/.test(nome) ? co(33, '#a9c96a', 48, 49) : '') + fondo.pasta(PASTE[past]);
  else if (h('gnocchi')) b = (rosso ? co(33, '#e4593c', 48, 49) : '') + fondo.gnoc();
  else if (gr) b = (rosso ? co(33, '#e4593c', 48, 49) : '') + fondo.riso(GRANI[gr]);
  else if (rosso) b = co(33, '#e4593c', 48, 49) + co(3, '#f0826a', 36, 34) + co(2.5, '#f0826a', 64, 62);
  else if (zup) b = co(33, '#edbf6c', 48, 49);
  else if (h('fceci')) b = co(29, '#e0a83f', 48, 49) + co(25, '#f2c75f', 48, 49);
  else if (/^Frittata/.test(nome)) {
    b = co(30, '#e0a83f', 48, 49) + co(26.5, '#f9cf5c', 48, 49);
    tp = top.filter(x => x != 'uova');
  }
  if ((past && tp.length == 1 && tp[0] == 'parm') || (tp.length == 1 && rosso)) P = POCHI;
  if (/^Caprese/.test(nome)) {
    return wrap(
      piatto() +
        [
          [30, 36],
          [44, 31],
          [58, 34],
          [68, 45],
          [66, 59],
          [54, 67],
          [39, 66],
          [29, 54]
        ]
          .map((p, i) => at(G[i % 2 ? 'mozz' : 'pomo'], p[0], p[1], 1.15))
          .join('') +
        (pp ? at(G.panef, 78, 20, 1.2, 18) : '')
    );
  }
  if (/^Polpette/.test(nome)) tp = tp.map(x => (x == 'manzo' || x == 'soiag' ? x + 'p' : x));
  const princ = ['pollo', 'tacch', 'maiale', 'salmone', 'merl', 'seitan'].find(h);
  const pieno =
    princ && !gr && !past && r.k != 'insalata' && !zup
      ? b +
        sparsi(
          tp.filter(x => x != princ),
          [
            [30, 40],
            [34, 60],
            [50, 68],
            [66, 62],
            [42, 29]
          ],
          1.05
        ) +
        at(G[princ], 54, 44, 1.75, -12)
      : b + sparsi(tp, past || h('gnocchi') ? P.slice(0, 6) : P, past || h('gnocchi') ? 0.92 : 1.1);
  if (box)
    return wrap(
      re(5, 12, 86, 74, 15, '#1b6b3e') +
        re(10.5, 17.5, 75, 63, 10, '#fff') +
        `<g transform="translate(6 7) scale(.875)">${pieno}</g>` +
        re(26, 6, 44, 9, 4.5, '#d6ea87')
    );
  return wrap(
    (past || zup || r.k == 'zuppa' || r.k == 'insalata' || h('gnocchi') || k == 'bowl' || k == 'rice' || k == 'pot'
      ? ciotola(b ? '#f7f0dc' : h('insal') || h('rucola') ? '#dff0bd' : '#f7f0dc')
      : piatto()) +
      pieno +
      (pp ? at(G.panef, 78, 20, 1.25, 18) : '')
  );
}
