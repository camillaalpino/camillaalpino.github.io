/* ---------- Ricette modello ----------
 L'ordine conta: i menù salvati indicano la ricetta con la sua posizione. Aggiungere solo in fondo, mai spostare o togliere.
 m: pasti (c colazione, p pranzo, d cena, s spuntino) · k: tipologia (vedi TIPI) · o: icona · t: minuti
 i: [alternative, grammi base a porzione, ruolo]; "id:60" dà a quell'alternativa una base diversa
 ruoli: P proteine, C carboidrati, F grassi, V verdura, frutta e aromi
 ok: abbinamenti ammessi · b: regge bene fino al pranzo dopo · v: solo per chi evita uova o latte
 n, t, o e s possono dipendere dagli ingredienti scelti (x)
 {0} nome, {a0} con articolo, {d0} con "di" articolato */
const pz = (x, k) => (x[k] == 'bosco' ? `{a${k}} già bolliti` : `{a${k}} a pezzi`);
const T = [
  /* --- colazioni --- */
  {
    m: 'c',
    k: 'col',
    o: 'bowl',
    t: 10,
    n: 'Porridge di {0} con {2} e {3}',
    i: [
      ['avena', 50, 'C'],
      ['latte', 250, 'P'],
      ['ban/mela/pera/bosco:100', 120, 'V'],
      ['mand/noci', 15, 'F']
    ],
    q: 'cannella',
    s: x => [
      'Scalda {a1} in un pentolino con {a0}.',
      'Cuoci a fuoco dolce per 5 minuti, mescolando, finché diventa cremoso. Se si addensa troppo aggiungi un goccio d’acqua.',
      `Completa con ${pz(x, 2)}, {a3} e un pizzico di cannella.`
    ]
  },
  {
    m: 'c',
    k: 'col',
    o: 'bowl',
    t: 10,
    n: 'Porridge al cacao con {2} e {3}',
    i: [
      ['avena', 50, 'C'],
      ['latte', 250, 'P'],
      ['ban/pera', 120, 'V'],
      ['mand/noci', 15, 'F'],
      ['cacao', 5, 'V']
    ],
    s: [
      'Mescola {a4} con un goccio {d1} in un pentolino, finché non ci sono grumi.',
      'Aggiungi il resto {d1} e {a0} e cuoci a fuoco dolce per 5 minuti, mescolando.',
      'Completa con {a2} a pezzi e {a3}.'
    ]
  },
  {
    m: 'c',
    k: 'col',
    o: 'yogurt',
    t: 7,
    n: 'Coppa di {0} con {1}, {2} e {3}',
    i: [
      ['yog', 170, 'P'],
      ['ban/bosco:100/kiwi/pera/mela', 120, 'V'],
      ['avena', 40, 'C'],
      ['mand/noci', 15, 'F'],
      ['miele', 7, 'C']
    ],
    s: x => [
      'Tosta {a2} in padella per 3 minuti, senza grassi.',
      `Versa {a0} in una ciotola e aggiungi ${pz(x, 1)}.`,
      'Finisci con {a2}, {a3} e {a4}.'
    ]
  },
  {
    m: 'c',
    k: 'col',
    o: 'bowl',
    t: 5,
    n: 'Porridge freddo di {0} con {3}',
    i: [
      ['avena', 45, 'C'],
      ['latte', 100, 'P'],
      ['yog', 170, 'P'],
      ['bosco:100/ban/kiwi', 120, 'V'],
      ['chia', 10, 'F']
    ],
    s: x => [
      'La sera prima mescola {a0}, {a1}, {a2} e {a4} in un barattolo.',
      'Chiudi e lascia in frigo tutta la notte.',
      `Al mattino aggiungi ${pz(x, 3)} e mangia freddo.`
    ]
  },
  {
    m: 'c',
    k: 'col',
    o: 'toast',
    t: 10,
    n: 'Pane tostato con {1} e {2}',
    i: [
      ['pane', 80, 'C'],
      ['uova', 55, 'P'],
      ['avoc', 75, 'F'],
      ['pomo', 50, 'V']
    ],
    q: 'sale, pepe',
    s: [
      'Tosta {a0}.',
      'Rompi {a1} in una padella antiaderente e mescola a fuoco dolce, finché il composto è ben rappreso.',
      'Schiaccia {a2} sul pane con sale e pepe e aggiungi le uova.',
      'Accompagna con {a3}.'
    ]
  },
  {
    m: 'c',
    k: 'col',
    o: 'toast',
    t: 7,
    n: 'Pane tostato con {1}, {2} e {3}',
    i: [
      ['pane', 80, 'C'],
      ['ricotta/fiocchi', 75, 'P'],
      ['pera/bosco:50/mela', 160, 'V'],
      ['noci/mand', 10, 'F'],
      ['miele', 7, 'C']
    ],
    s: x => ['Tosta {a0}.', 'Distribuisci {a1} sulle fette.', `Aggiungi ${x[2] == 'bosco' ? '{a2} già bolliti' : '{a2} a fettine'}, {a3} e {a4}.`]
  },
  {
    m: 'c',
    k: 'col',
    o: x => (x[1] == 'fond' ? 'choc' : 'toast'),
    t: 5,
    n: 'Pane tostato con {1} e {2}',
    i: [
      ['pane', 80, 'C'],
      ['arach/fond', 20, 'F'],
      ['ban/mela/pera', 120, 'V']
    ],
    s: x => [
      'Tosta {a0}.',
      x[1] == 'arach' ? 'Spalma {a1} sulle fette ancora calde.' : 'Distribuisci {a1} sul pane ancora caldo.',
      'Copri con {a2} a fettine sottili.'
    ]
  },
  {
    m: 'c',
    k: 'col',
    o: 'pancake',
    t: 15,
    n: 'Pancake di banana e {0} con {3}',
    i: [
      ['avena', 50, 'C'],
      ['uova', 55, 'P'],
      ['ban', 120, 'C'],
      ['bosco:50/kiwi', 80, 'V'],
      ['miele', 7, 'C'],
      ['latte', 50, 'P']
    ],
    s: x => [
      'Frulla {a0} con {a1}, {a2} e {a5} fino a ottenere una pastella liscia.',
      'Cuoci piccole porzioni in una padella antiaderente, 2 minuti per lato, finché sono asciutte al centro.',
      `Servi con ${pz(x, 3)} e {a4}.`
    ]
  },
  {
    m: 'c',
    k: 'col',
    o: 'toast',
    t: 7,
    n: 'Pane tostato con {1} e {2}',
    i: [
      ['pane', 80, 'C'],
      ['avoc', 75, 'F'],
      ['pomo', 100, 'V'],
      ['olio', 5, 'F'],
      ['szucca', 10, 'F']
    ],
    q: 'limone, sale, pepe',
    s: ['Tosta {a0}.', 'Schiaccia {a1} con {a3}, qualche goccia di limone, sale e pepe e spalma la crema sul pane.', 'Copri con {a2} a metà e {a4}.']
  },
  {
    m: 'c',
    k: 'col',
    o: 'pan',
    v: 1,
    t: 12,
    n: 'Tofu strapazzato con {2} su pane tostato',
    i: [
      ['tofu', 125, 'P'],
      ['pane', 80, 'C'],
      ['spin/pomo/fung', 100, 'V'],
      ['olio', 5, 'F']
    ],
    q: 'curcuma, sale, pepe',
    s: x => [
      'Sbriciola {a0} con una forchetta.',
      `Fai saltare ${x[2] == 'fung' ? '{a2} a fettine' : '{a2}'} con {a3} per 3 minuti.`,
      'Unisci il tofu, un pizzico di curcuma, sale e pepe e cuoci altri 4 minuti.',
      'Tosta {a1} e servi tutto sopra.'
    ]
  },
  {
    m: 'c',
    k: 'col',
    o: 'drink',
    t: 5,
    n: 'Frullato di {1}, {2} e {3}',
    i: [
      ['latte', 250, 'P'],
      ['ban/bosco:100/pera', 120, 'V'],
      ['avena', 40, 'C'],
      ['arach/mand', 15, 'F']
    ],
    s: x => [`Metti nel frullatore {a0}, ${pz(x, 1)}, {a2} e {a3}.`, 'Frulla per un minuto e bevi subito.']
  },
  {
    m: 'c',
    k: 'col',
    o: 'tazza',
    t: 5,
    n: '{0}, pane, marmellata e {3}',
    i: [
      ['latte', 200, 'P'],
      ['pane', 80, 'C'],
      ['marm', 20, 'C'],
      ['mand/noci', 10, 'F']
    ],
    s: ['Scalda {a0}; se ti va, aggiungi il caffè.', 'Tosta {a1} e spalma {a2}.', 'Accompagna con {a3}.']
  },
  {
    m: 'c',
    k: 'col',
    o: 'yogurt',
    t: 5,
    n: '{0} con pane, marmellata e {3}',
    i: [
      ['yog', 170, 'P'],
      ['pane', 80, 'C'],
      ['marm', 20, 'C'],
      ['noci/mand', 10, 'F']
    ],
    s: ['Tosta {a1} e spalma {a2}.', 'Servi con {a0} e {a3}.']
  },
  /* --- spuntini --- */
  {
    m: 's',
    k: 'spu',
    o: 'fruit',
    t: 3,
    n: '{0} e {1}',
    i: [
      ['mela/pera/ban/aran/kiwi', 160, 'C'],
      ['mand/noci/szucca', 20, 'F']
    ],
    s: ['Lava o sbuccia {a0}.', 'Mangia insieme con {a1}.']
  },
  {
    m: 's',
    k: 'spu',
    o: 'yogurt',
    t: 3,
    n: '{0} con {1} e {2}',
    i: [
      ['yog', 170, 'P'],
      ['bosco:100/kiwi/pera/ban', 120, 'C'],
      ['mand/noci/chia:5', 10, 'F']
    ],
    s: x => ['Versa {a0} in una coppetta.', `Aggiungi ${pz(x, 1)} e {a2}.`]
  },
  {
    m: 's',
    k: 'spu',
    o: x => (x[0] == 'gallette' ? 'galle' : 'toast'),
    t: 5,
    n: '{0} con {1} e {2}',
    i: [
      ['gallette:24/pane', 40, 'C'],
      ['ricotta/fiocchi', 50, 'P'],
      ['pomo/cetr', 50, 'V'],
      ['olio', 5, 'F']
    ],
    q: 'origano, sale',
    s: x => ['Distribuisci {a1} sopra {a0}.', `Aggiungi ${x[2] == 'pomo' ? '{a2} a metà' : '{a2} a rondelle'}, {a3}, origano e un pizzico di sale.`]
  },
  {
    m: 's',
    k: 'spu',
    o: x => (x[0] == 'gallette' ? 'galle' : 'toast'),
    t: 4,
    n: '{0} con {1} e {2}',
    i: [
      ['gallette:24/pane', 40, 'C'],
      ['bres/tonno', 40, 'P'],
      ['rucola:25/pomo', 50, 'V'],
      ['olio', 5, 'F']
    ],
    ok: x => (x[1] == 'bres' ? x[2] == 'rucola' : x[2] == 'pomo'),
    s: ['Sistema {a1} sopra {a0}.', 'Completa con {a2} e {a3}.']
  },
  {
    m: 's',
    k: 'spu',
    o: 'bowl',
    t: 8,
    n: 'Hummus di {0} con {2}',
    i: [
      ['ceci/cann', 80, 'P'],
      ['tahin', 10, 'F'],
      ['caro/finoc/cetr', 120, 'V']
    ],
    q: 'limone, cumino, sale',
    s: [
      'Frulla {a0} con {a1}, succo di limone, cumino, sale e un goccio d’acqua, fino a ottenere una crema.',
      'Taglia {a2} a bastoncini e servi insieme.'
    ]
  },
  {
    m: 's',
    k: 'spu',
    o: 'bowl',
    v: 1,
    t: 8,
    n: '{0} al sale con {1}',
    i: [
      ['edam', 100, 'P'],
      ['gallette', 24, 'C']
    ],
    q: 'sale',
    s: ['Lessa {a0} in acqua bollente per 4 minuti e scola.', 'Condisci con il sale e accompagna con {a1}.']
  },
  {
    m: 's',
    k: 'spu',
    o: 'egg',
    t: 15,
    n: 'Uova sode con {1} e {2}',
    i: [
      ['uova', 55, 'P'],
      ['caro/finoc/pomo', 80, 'V'],
      ['pane/gallette:16', 40, 'C'],
      ['olio', 5, 'F']
    ],
    q: 'sale, pepe',
    s: x => [
      'Cuoci {a0} per 9 minuti dal bollore, poi raffredda sotto l’acqua fredda e sguscia.',
      `Taglia {a1} ${x[1] == 'pomo' ? 'a metà' : 'a bastoncini'} e condisci con {a3}, sale e pepe.`,
      'Accompagna con {a2}.'
    ]
  },
  {
    m: 's',
    k: 'spu',
    o: 'cheese',
    t: 3,
    n: '{0} e {1}',
    i: [
      ['parm/granav!', 25, 'P'],
      ['pera/mela', 160, 'C']
    ],
    s: ['Taglia {a0} a scaglie e {a1} a spicchi.']
  },
  {
    m: 's',
    k: 'spu',
    o: 'toast',
    t: 5,
    n: 'Pane e pomodoro',
    i: [
      ['pane', 40, 'C'],
      ['pomo', 100, 'V'],
      ['olio', 10, 'F']
    ],
    q: 'origano, sale',
    s: ['Tosta {a0}.', 'Schiaccia sopra {a1} e condisci con {a2}, origano e sale.']
  },
  {
    m: 's',
    k: 'spu',
    o: 'choc',
    t: 3,
    n: '{0} e {1}',
    i: [
      ['fond', 15, 'F'],
      ['ban/pera/aran', 160, 'C']
    ],
    s: ['Sbuccia o lava {a1}.', 'Mangia insieme con {a0} a quadretti.']
  },
  {
    m: 's',
    k: 'spu',
    o: 'drink',
    t: 5,
    n: 'Frullato di {1}',
    i: [
      ['latte', 200, 'P'],
      ['ban/bosco:100/pera', 120, 'C']
    ],
    s: x => [`Metti nel frullatore {a0} e ${pz(x, 1)}.`, 'Frulla per un minuto e bevi subito.']
  },
  {
    m: 's',
    k: 'spu',
    o: 'toast',
    t: 3,
    n: 'Pane, {1} e miele',
    i: [
      ['pane', 40, 'C'],
      ['ricotta', 50, 'P'],
      ['miele', 7, 'C']
    ],
    s: ['Tosta {a0}, se ti piace croccante.', 'Spalma {a1} e finisci con {a2}.']
  },
  /* --- primi --- */
  {
    m: 'p',
    k: 'primo',
    o: 'pasta',
    t: 25,
    n: '{0} con {1} e {2}',
    i: [
      ['pasta/pastaint', 90, 'C'],
      ['tonno/sgom/gamb:100', 56, 'P'],
      ['pomo/zucch', 150, 'V'],
      ['olio', 10, 'F'],
      ['olive', 15, 'F']
    ],
    ok: x => x[1] != 'sgom' || x[2] == 'pomo',
    q: 'aglio, prezzemolo, peperoncino, sale',
    s: x => [
      'Porta a bollore l’acqua salata e lessa {a0}.',
      `Scalda {a3} con l’aglio e un po’ di peperoncino, unisci {a2} ${x[2] == 'pomo' ? 'a metà' : 'a rondelle'} e cuoci 6 minuti.`,
      x[1] == 'gamb' ? 'Aggiungi {a1} e {a4} e cuoci 4–5 minuti, finché i gamberi sono rosa e sodi.' : 'Aggiungi {a1} e {a4} e scalda per 2 minuti.',
      'Scola la pasta nella padella, salta un minuto e finisci con il prezzemolo.'
    ]
  },
  {
    m: 'pd',
    k: 'primo',
    o: 'pasta',
    b: 1,
    t: 40,
    n: '{0} al ragù di {1}',
    i: [
      ['pasta/pastaint', 80, 'C'],
      ['manzo:100/lent:160/soiag:30', 100, 'P'],
      ['pass', 150, 'V'],
      ['caro', 40, 'V'],
      ['cip', 30, 'V'],
      ['olio', 10, 'F']
    ],
    q: 'alloro, sale, pepe',
    s: x => [
      x[1] == 'soiag' && 'Ammolla {a1} per 10 minuti in acqua calda, poi strizza bene.',
      'Trita {a3} e {a4} e fai appassire con {a5} per 5 minuti.',
      x[1] == 'manzo' ? 'Unisci {a1} e rosola finché non è più rosa.' : 'Unisci {a1} e lascia insaporire 2 minuti.',
      `Versa {a2}, aggiungi alloro, sale e pepe, copri e cuoci ${x[1] == 'manzo' ? 25 : 15} minuti a fuoco basso.`,
      'Lessa {a0} in acqua salata, scola e condisci.'
    ]
  },
  {
    m: 'p',
    k: 'primo',
    o: 'pot',
    t: 25,
    n: '{0} e {1} al rosmarino',
    i: [
      ['pasta/pastaint', 70, 'C'],
      ['ceci/cann/bor', 160, 'P'],
      ['pass', 50, 'V'],
      ['olio', 10, 'F'],
      ['parm', 10, 'P']
    ],
    q: 'rosmarino, aglio, sale',
    s: [
      'Frulla un terzo {d1} con un po’ d’acqua.',
      'Scalda {a3} con aglio e rosmarino, unisci il resto {d1}, la crema e {a2}. Aggiungi due bicchieri d’acqua e porta a bollore.',
      'Sala, versa {a0} e cuoci direttamente nella pentola, mescolando spesso.',
      'Finisci con {a4}.'
    ]
  },
  {
    m: 'p',
    k: 'primo',
    o: 'pasta',
    t: 25,
    n: '{0} con {1}, {2} e {3}',
    i: [
      ['pasta/pastaint', 80, 'C'],
      ['ricotta', 75, 'P'],
      ['spin:150/zucch/brocc', 200, 'V'],
      ['noci', 10, 'F'],
      ['olio', 10, 'F']
    ],
    q: 'aglio, pepe, sale',
    s: x => [
      `Fai saltare {a2}${x[2] == 'brocc' ? ' a cimette piccole, già lessate 4 minuti,' : x[2] == 'zucch' ? ' a rondelle' : ''} con {a4} e aglio per ${x[2] == 'spin' ? 4 : 8} minuti.`,
      'Lessa {a0} in acqua salata e tieni da parte un po’ d’acqua di cottura.',
      'Mescola {a1} con due cucchiai di quell’acqua e condisci la pasta insieme alle verdure.',
      'Completa con {a3} a pezzetti e pepe.'
    ]
  },
  {
    m: 'p',
    k: 'primo',
    o: 'pasta',
    t: 40,
    n: 'Pasta alla Norma con ricotta fresca',
    i: [
      ['pasta/pastaint', 80, 'C'],
      ['melan', 150, 'V'],
      ['pass', 150, 'V'],
      ['ricotta', 50, 'P'],
      ['olio', 15, 'F']
    ],
    q: 'basilico, aglio, sale',
    s: [
      'Taglia {a1} a cubetti e cuoci in padella con {a4} per 12 minuti, mescolando.',
      'Unisci l’aglio, {a2} e il sale e cuoci altri 10 minuti.',
      'Lessa {a0} in acqua salata, scola e condisci.',
      'Completa con {a3} a fiocchi e il basilico.'
    ]
  },
  {
    m: 'p',
    k: 'primo',
    o: 'pasta',
    t: 20,
    n: '{0} al pesto di {1} e {2}',
    i: [
      ['pasta/pastaint', 80, 'C'],
      ['rucola/spin', 50, 'V'],
      ['noci/mand', 15, 'F'],
      ['parm', 20, 'P'],
      ['olio', 10, 'F'],
      ['pomo', 100, 'V']
    ],
    q: 'aglio, sale',
    s: [
      'Lessa {a0} in acqua salata e tieni da parte un po’ d’acqua di cottura.',
      'Frulla {a1} con {a2}, {a3}, {a4}, poco aglio e due cucchiai di quell’acqua.',
      'Condisci la pasta con il pesto e aggiungi {a5} a metà.'
    ]
  },
  {
    m: 'p',
    k: 'primo',
    o: 'pasta',
    t: 25,
    n: '{0} e piselli',
    i: [
      ['pasta/pastaint', 80, 'C'],
      ['piselli', 150, 'P'],
      ['cip', 30, 'V'],
      ['parm', 20, 'P'],
      ['olio', 10, 'F']
    ],
    q: 'pepe, menta, sale',
    s: [
      'Trita {a2} e fai appassire con {a4}. Aggiungi {a1}, il sale e mezzo bicchiere d’acqua e cuoci 10 minuti.',
      'Lessa {a0} in acqua salata e scola un minuto prima.',
      'Finisci la cottura nella padella e manteca con {a3}, pepe e menta.'
    ]
  },
  {
    m: 'p',
    k: 'primo',
    o: 'pasta',
    t: 20,
    n: '{0} al pomodoro e basilico',
    i: [
      ['pasta/pastaint', 90, 'C'],
      ['pass', 200, 'V'],
      ['parm', 25, 'P'],
      ['olio', 10, 'F']
    ],
    q: 'aglio, basilico, sale',
    s: [
      'Scalda {a3} con l’aglio, versa {a1}, sala e cuoci 12 minuti.',
      'Intanto lessa {a0} in acqua salata.',
      'Scola, condisci e finisci con {a2} e il basilico.'
    ]
  },
  {
    m: 'p',
    k: 'primo',
    o: 'pasta',
    t: 20,
    n: '{0} con {1} e {2}',
    i: [
      ['pasta/pastaint', 80, 'C'],
      ['mozz', 100, 'P'],
      ['pomo', 200, 'V'],
      ['olio', 10, 'F']
    ],
    q: 'basilico, aglio, sale',
    s: [
      'Scalda {a3} con l’aglio, aggiungi {a2} a metà e il sale e cuoci 8 minuti.',
      'Lessa {a0} in acqua salata e scola.',
      'Unisci la pasta al sugo e, a fuoco spento, aggiungi {a1} a cubetti e il basilico.'
    ]
  },
  {
    m: 'p',
    k: 'primo',
    o: 'pasta',
    t: 25,
    n: '{0} con {1}',
    i: [
      ['pasta/pastaint', 90, 'C'],
      ['brocc', 200, 'V'],
      ['parm', 20, 'P'],
      ['olio', 15, 'F']
    ],
    q: 'aglio, peperoncino, sale',
    s: [
      'Lessa {a1} a cimette in acqua salata per 6 minuti e scola con una schiumarola.',
      'Cuoci {a0} nella stessa acqua.',
      'Scalda {a3} con aglio e peperoncino, unisci i broccoli e schiaccia con una forchetta.',
      'Salta la pasta nella padella e finisci con {a2}.'
    ]
  },
  {
    m: 'pd',
    k: 'primo',
    o: 'rice',
    t: 35,
    n: 'Risotto con {1} e {2}',
    i: [
      ['carn', 80, 'C'],
      ['zucca/fung/zucch/spin:150', 200, 'V'],
      ['parm', 25, 'P'],
      ['cip', 30, 'V'],
      ['olio', 10, 'F']
    ],
    q: 'sale, pepe',
    s: x => [
      `Trita {a3} e fai appassire con {a4}, poi unisci {a1}${x[1] == 'spin' ? '' : ' a pezzetti'} e cuoci 5 minuti.`,
      'Aggiungi {a0} e tosta 2 minuti.',
      'Cuoci per circa 18 minuti aggiungendo acqua calda poco alla volta. Regola di sale e pepe.',
      'Spegni e manteca con {a2}.'
    ]
  },
  {
    m: 'd',
    k: 'primo',
    o: 'bowl',
    t: 20,
    n: 'Gnocchi con {1} e {2}',
    i: [
      ['gnocchi', 200, 'C'],
      ['pomo:150/zucch', 200, 'V'],
      ['mozz/gamb', 100, 'P'],
      ['olio', 10, 'F']
    ],
    ok: x => (x[1] == 'pomo') == (x[2] == 'mozz'),
    q: 'basilico, aglio, sale',
    s: x => [
      `Scalda {a3} con l’aglio e cuoci {a1} ${x[1] == 'pomo' ? 'a metà' : 'a rondelle'} per 7 minuti con un po’ di sale.`,
      x[2] == 'gamb' && 'Unisci {a2} e cuoci 4–5 minuti, finché i gamberi sono rosa e sodi.',
      'Lessa {a0} in acqua salata e scola quando vengono a galla.',
      x[2] == 'gamb'
        ? 'Salta tutto insieme un minuto e aggiungi il basilico.'
        : 'Salta gli gnocchi nel sugo e, a fuoco spento, aggiungi {a2} a cubetti e il basilico.'
    ]
  },
  {
    m: 'd',
    k: 'primo',
    o: 'bowl',
    t: 25,
    n: 'Gnocchi al pomodoro',
    i: [
      ['gnocchi', 250, 'C'],
      ['pass', 200, 'V'],
      ['cip', 30, 'V'],
      ['parm', 20, 'P'],
      ['olio', 10, 'F']
    ],
    q: 'basilico, sale',
    s: [
      'Trita {a2} e fai appassire con {a4}. Versa {a1}, sala e cuoci 12 minuti.',
      'Lessa {a0} in acqua salata e scola quando vengono a galla.',
      'Condisci con il sugo, {a3} e il basilico.'
    ]
  },
  /* --- insalate e piatti unici --- */
  {
    m: 'pd',
    k: 'insalata',
    o: 'salad',
    b: 1,
    t: 30,
    n: 'Insalata di {0} con {1}, {2} e {3}',
    i: [
      ['riso/farro/quinoa', 80, 'C'],
      ['tonno:112/ceci/uova:110/feta:75/edam:100', 120, 'P'],
      ['pomo/fagiol/pepe:100', 100, 'V'],
      ['cetr/rucola:25/caro', 80, 'V'],
      ['olio', 10, 'F']
    ],
    q: 'limone, basilico, sale',
    s: x => [
      'Lessa {a0} in acqua salata seguendo i tempi della confezione, scola e lascia intiepidire.',
      x[1] == 'uova' && 'Rassoda {a1} per 9 minuti dal bollore, raffredda e taglia a spicchi.',
      x[1] == 'edam' && 'Lessa {a1} per 4 minuti e scola.',
      x[2] == 'fagiol' ? 'Lessa {a2} per 8 minuti e taglia a pezzetti.' : 'Taglia {a2} a pezzetti.',
      `Unisci tutto con {a3}${x[3] == 'rucola' ? '' : ' a rondelle'}${x[1] == 'uova' ? '' : ' e {a1}' + (x[1] == 'feta' ? ' a cubetti' : '')}.`,
      'Condisci con {a4}, succo di limone e basilico.'
    ]
  },
  {
    m: 'pd',
    k: 'insalata',
    o: 'rice',
    b: 1,
    t: x => (x[1] == 'pollo' || x[1] == 'gamb' ? 20 : 15),
    n: '{0} con {1}, {2} e {3}',
    i: [
      ['cous', 80, 'C'],
      ['pollo:100/ceci:120/gamb:100/feta:75', 100, 'P'],
      ['zucch/pepe', 100, 'V'],
      ['pomo/caro', 80, 'V'],
      ['olio', 10, 'F']
    ],
    q: 'cumino, paprika, menta, sale',
    s: x => [
      'Prepara {a0} seguendo la confezione, poi sgrana con una forchetta.',
      'Taglia {a2} e {a3} a cubetti piccoli e fai saltare con {a4}, cumino, paprika e sale per 6 minuti.',
      x[1] == 'pollo'
        ? 'Unisci {a1} a cubetti e cuoci altri 7–8 minuti, finché è cotto al cuore.'
        : x[1] == 'gamb'
          ? 'Unisci {a1} e cuoci 4–5 minuti, finché sono rosa e sodi.'
          : x[1] == 'ceci'
            ? 'Unisci {a1} e scalda 2 minuti.'
            : null,
      `Mescola tutto${x[1] == 'feta' ? ' con {a1} a cubetti' : ''} e profuma con la menta.`
    ]
  },
  {
    m: 'pd',
    k: 'insalata',
    o: 'rice',
    t: 30,
    n: 'Bowl di {0} con {1}, {2} e {3}',
    i: [
      ['riso/quinoa', 80, 'C'],
      ['salmone/tofu:125/pollo:100/gamb:100', 125, 'P'],
      ['cavolo/caro/cetr', 100, 'V'],
      ['avoc', 75, 'F'],
      ['olio', 5, 'F']
    ],
    q: 'lime, zenzero, sale',
    s: x => [
      'Lessa {a0} in acqua salata e lascia intiepidire.',
      `Cuoci {a1}${x[1] == 'gamb' ? '' : ' a cubetti'} in padella con {a4}, zenzero e sale per ${x[1] == 'gamb' ? 5 : 8} minuti, ${x[1] == 'tofu' ? 'finché è dorato' : 'fino a cottura completa'}.`,
      'Affetta sottile {a2} e taglia {a3} a fettine.',
      'Componi la ciotola e condisci con succo di lime.'
    ]
  },
  {
    m: 'pd',
    k: 'insalata',
    o: 'salad',
    t: x => (x[1] == 'uova' ? 15 : 10),
    n: 'Insalatona con {0}, {1} e {4}',
    i: [
      ['ceci/lent/cann', 120, 'P'],
      ['uova:55/feta:50/tonno:112/sgom', 90, 'P'],
      ['insal', 50, 'V'],
      ['pomo/cetr/finoc', 100, 'V'],
      ['olive', 15, 'F'],
      ['olio', 10, 'F'],
      ['pane', 80, 'C']
    ],
    ok: x => (x[1] == 'sgom' ? x[0] == 'cann' : x[1] != 'uova' || x[0] != 'cann'),
    q: 'limone, sale',
    s: x => [
      x[1] == 'uova' && 'Rassoda {a1} per 9 minuti dal bollore, raffredda e taglia a spicchi.',
      'Sciacqua {a0} e mescola con {a2} e {a3} a pezzi.',
      'Aggiungi {a1} e {a4}, poi condisci con {a5}, limone e sale.',
      'Servi con {a6}.'
    ]
  },
  {
    m: 'pd',
    k: 'insalata',
    o: 'salad',
    t: 20,
    n: 'Insalata di pollo con {2} e {3}',
    i: [
      ['pollo', 150, 'P'],
      ['insal', 50, 'V'],
      ['pomo', 100, 'V'],
      ['parm', 20, 'P'],
      ['olio', 15, 'F'],
      ['pane', 80, 'C']
    ],
    q: 'limone, sale, pepe',
    s: [
      'Cuoci {a0} a fettine in padella con un terzo {d4}, 4 minuti per lato, finché è cotto al cuore.',
      'Mescola {a1} e {a2} a metà e aggiungi il pollo a striscioline.',
      'Condisci con il resto {d4}, limone, sale e pepe.',
      'Completa con {a3} a scaglie e servi con {a5}.'
    ]
  },
  {
    m: 'pd',
    k: 'insalata',
    o: 'salad',
    b: 1,
    t: 35,
    n: 'Insalata di patate, {1} e {2}',
    i: [
      ['patate', 300, 'C'],
      ['uova:110/tonno:112/cann', 160, 'P'],
      ['fagiol', 150, 'V'],
      ['olio', 15, 'F'],
      ['olive', 15, 'F']
    ],
    q: 'prezzemolo, limone, sale',
    s: x => [
      'Taglia {a0} a tocchetti e lessa per 15 minuti; negli ultimi 8 aggiungi {a2}. Scola e lascia intiepidire.',
      x[1] == 'uova' ? 'Rassoda {a1} per 9 minuti dal bollore, raffredda e taglia a spicchi.' : 'Scola {a1}.',
      'Mescola tutto con {a4} e condisci con {a3}, limone, prezzemolo e sale.'
    ]
  },
  {
    m: 'pd',
    k: 'insalata',
    o: 'cheese',
    t: 10,
    n: 'Caprese con pane',
    i: [
      ['mozz', 125, 'P'],
      ['pomo', 200, 'V'],
      ['pane', 80, 'C'],
      ['olio', 10, 'F']
    ],
    q: 'basilico, origano, sale',
    s: ['Taglia {a0} a fette e {a1} a metà.', 'Condisci con {a3}, basilico, origano e sale.', 'Servi con {a2}.']
  },
  {
    m: 'pd',
    k: 'insalata',
    o: x => (x[0] == 'sgom' ? 'pesce' : x[0] == 'bres' ? 'carne' : 'bowl'),
    t: 10,
    n: '{0} con {1}, {2} e pane',
    i: [
      ['bres:60/fiocchi:150/sgom', 90, 'P'],
      ['rucola:50/insal:50/finoc', 125, 'V'],
      ['pomo/aran/cetr', 150, 'V'],
      ['pane', 80, 'C'],
      ['olio', 15, 'F']
    ],
    ok: x => ['bres,rucola,pomo', 'fiocchi,insal,cetr', 'fiocchi,insal,pomo', 'sgom,finoc,aran', 'sgom,insal,pomo'].includes(x.slice(0, 3).join()),
    q: 'limone, pepe, sale',
    s: x => [
      `Disponi nel piatto {a1}${x[1] == 'finoc' ? ' a fettine sottili' : ''} e {a2}${x[2] == 'aran' ? ' a spicchi' : x[2] == 'pomo' ? ' a metà' : ' a rondelle'}.`,
      'Aggiungi {a0} e condisci con {a4}, limone, sale e pepe.',
      'Servi con {a3}.'
    ]
  },
  /* --- piadine e panini --- */
  {
    m: 'pd',
    k: 'panino',
    o: 'wrap',
    t: x => (x[1] == 'pollo' ? 18 : 10),
    n: '{0} con {1}, {2} e {3}',
    i: [
      ['piad', 120, 'C'],
      ['bres:50/mozz/ricotta/pollo', 100, 'P'],
      ['rucola:25/insal', 50, 'V'],
      ['pomo', 100, 'V'],
      ['olio', 5, 'F']
    ],
    s: x => [
      x[1] == 'pollo' && 'Cuoci {a1} a fettine sottili in padella con {a4}, 4 minuti per lato, finché è cotto al cuore.',
      'Scalda {a0} in padella un minuto per lato.',
      `Farcisci con {a1}, {a2} e {a3} a metà${x[1] == 'pollo' ? '' : ', condisci con {a4}'} e chiudi.`
    ]
  },
  {
    m: 'pd',
    k: 'panino',
    o: 'wrap',
    t: 12,
    n: '{0} con crema di {1} e {2}',
    i: [
      ['piad', 120, 'C'],
      ['ceci/cann/bor', 120, 'P'],
      ['pepe/caro/cavolo:50', 80, 'V'],
      ['insal', 50, 'V'],
      ['olio', 10, 'F']
    ],
    q: 'limone, paprika, sale',
    s: [
      'Schiaccia {a1} con {a4}, limone, paprika e sale fino a ottenere una crema.',
      'Taglia {a2} a strisce sottili.',
      'Scalda {a0} un minuto per lato, spalma la crema, aggiungi {a2} e {a3} e arrotola.'
    ]
  },
  {
    m: 'pd',
    k: 'panino',
    o: 'panino',
    t: x => (x[1] == 'uova' ? 15 : x[1] == 'tofu' ? 12 : 8),
    n: 'Panino con {1}, {2} e {3}',
    i: [
      ['pane', 120, 'C'],
      ['tonno:112/bres:50/mozz/uova:110/tofu:125', 100, 'P'],
      ['insal:50/rucola', 25, 'V'],
      ['pomo/cetr', 100, 'V'],
      ['olio', 10, 'F']
    ],
    ok: x => (x[1] == 'mozz' || x[1] == 'bres' ? x[3] == 'pomo' : true),
    q: 'origano, sale',
    s: x => [
      x[1] == 'uova' && 'Rassoda {a1} per 9 minuti dal bollore, raffredda e taglia a fette.',
      x[1] == 'tofu' && 'Taglia {a1} a fette e dora in padella per 5 minuti.',
      'Tosta leggermente {a0}.',
      'Farcisci con {a1}, {a2} e {a3} a fettine e condisci con {a4}, origano e sale.'
    ]
  },
  {
    m: 'pd',
    k: 'panino',
    o: 'panino',
    t: 10,
    n: 'Panino con hummus di {1} e {2}',
    i: [
      ['pane', 120, 'C'],
      ['ceci/cann', 120, 'P'],
      ['pepe/caro/pomo', 80, 'V'],
      ['rucola:25/insal', 50, 'V'],
      ['tahin', 10, 'F'],
      ['olio', 5, 'F']
    ],
    q: 'limone, cumino, sale',
    s: [
      'Frulla {a1} con {a4}, {a5}, limone, cumino, sale e un goccio d’acqua.',
      'Tosta leggermente {a0} e spalma la crema.',
      'Farcisci con {a2} a fettine sottili e {a3}.'
    ]
  },
  /* --- secondi --- */
  {
    m: 'd',
    k: 'secondo',
    o: 'pan',
    t: 25,
    n: '{0} in padella con {1} e {2}',
    i: [
      ['pollo/tacch/maiale/seitan', 150, 'P'],
      ['brocc/zucch/fagiol/spin:150', 200, 'V'],
      ['pane', 80, 'C'],
      ['olio', 15, 'F']
    ],
    q: 'limone, salvia, sale',
    s: x => [
      `Lessa {a1}${x[1] == 'brocc' ? ' a cimette' : x[1] == 'zucch' ? ' a rondelle' : ''} in acqua salata per ${x[1] == 'spin' ? 2 : x[1] == 'zucch' ? 4 : 7} minuti e scola.`,
      `Scalda metà {d3} con la salvia e cuoci {a0} a fettine 4 minuti per lato${x[0] == 'seitan' ? '' : ', fino a cottura completa'}.`,
      'Condisci tutto con il limone e il resto {d3} e servi con {a2}.'
    ]
  },
  {
    m: 'd',
    k: 'secondo',
    o: 'oven',
    b: 1,
    t: 50,
    n: '{0} al forno con {1} e {2}',
    i: [
      ['pollo/salmone/merl/tofu:125', 150, 'P'],
      ['patate/patdol', 300, 'C'],
      ['pepe/finoc/brocc/pomo', 200, 'V'],
      ['olio', 15, 'F']
    ],
    q: 'rosmarino, paprika, sale',
    s: x => [
      'Scalda il forno a 200 °C.',
      x[0] == 'merl' && 'Lascia scongelare {a0} in frigo e asciuga bene.',
      'Taglia {a1} a spicchi piccoli, condisci con metà {d3}, rosmarino e sale e inforna per 20 minuti.',
      `Aggiungi {a2} a pezzi e {a0}${x[0] == 'salmone' ? '' : ' a tocchi'} con il resto {d3} e la paprika.`,
      `Cuoci altri ${x[0] == 'pollo' ? 20 : 15} minuti, finché tutto è ${x[0] == 'tofu' ? 'dorato' : 'cotto al cuore'}.`
    ]
  },
  {
    m: 'd',
    k: 'secondo',
    o: x => (x[0] == 'ceci' ? 'pot' : 'pesce'),
    t: 30,
    n: '{0} al pomodoro con {2}',
    i: [
      ['merl/gamb/ceci:160', 150, 'P'],
      ['pass', 150, 'V'],
      ['olive', 15, 'F'],
      ['pane', 80, 'C'],
      ['olio', 10, 'F'],
      ['insal', 50, 'V']
    ],
    q: 'aglio, origano, sale',
    s: x => [
      'Scalda {a4} con l’aglio, versa {a1}, aggiungi origano e sale e cuoci 8 minuti.',
      `Unisci {a0} e {a2} e cuoci ${x[0] == 'merl' ? '12 minuti, finché il pesce si sfalda' : x[0] == 'gamb' ? '5–6 minuti, finché sono rosa e sodi' : '10 minuti a fuoco dolce'}.`,
      'Servi con {a3} per la scarpetta e {a5} di contorno.'
    ]
  },
  {
    m: 'd',
    k: 'secondo',
    o: 'egg',
    b: 1,
    t: 25,
    n: 'Frittata con {1} e {2}',
    i: [
      ['uova', 110, 'P'],
      ['zucch:200/spin/cip:120/fung', 150, 'V'],
      ['parm', 15, 'P'],
      ['pane', 80, 'C'],
      ['olio', 10, 'F'],
      ['insal/pomo:100', 50, 'V']
    ],
    q: 'sale, pepe',
    s: x => [
      `Fai saltare {a1}${x[1] == 'spin' ? '' : ' a fettine'} con {a4} per ${x[1] == 'cip' ? 10 : 6} minuti.`,
      'Sbatti {a0} con {a2}, sale e pepe e versa nella padella.',
      'Copri e cuoci 5 minuti, gira e finisci altri 3, finché è ben rappresa.',
      'Servi con {a3} e {a5}.'
    ]
  },
  {
    m: 'd',
    k: 'secondo',
    o: 'egg',
    t: 20,
    n: 'Uova al pomodoro con pane',
    i: [
      ['uova', 110, 'P'],
      ['pass', 200, 'V'],
      ['cip', 30, 'V'],
      ['pane', 80, 'C'],
      ['olio', 10, 'F'],
      ['parm', 10, 'P']
    ],
    q: 'basilico, sale',
    s: [
      'Trita {a2} e fai appassire con {a4}. Versa {a1}, sala e cuoci 8 minuti.',
      'Rompi {a0} nel sugo, copri e cuoci 5–6 minuti, finché albume e tuorlo sono rappresi.',
      'Completa con {a5} e basilico e servi con {a3}.'
    ]
  },
  {
    m: 'd',
    k: 'secondo',
    o: 'pan',
    t: 35,
    n: 'Farinata in padella con {1}, {2} e pomodorini',
    i: [
      ['fceci', 90, 'P'],
      ['cip:60/zucch/pepe', 100, 'V'],
      ['insal:50/rucola', 25, 'V'],
      ['olio', 15, 'F'],
      ['pomo', 100, 'V']
    ],
    q: 'rosmarino, sale, pepe',
    s: [
      'Mescola {a0} con il doppio del suo peso in acqua, sale e rosmarino. Lascia riposare 15 minuti.',
      'Taglia {a1} a fettine e fai saltare con metà {d3} per 5 minuti.',
      'Versa la pastella nella padella e cuoci 5–6 minuti per lato, finché è asciutta e dorata.',
      'Servi con {a2} e {a4}, conditi con il resto {d3} e il pepe.'
    ]
  },
  {
    m: 'd',
    k: 'secondo',
    o: 'pan',
    t: 30,
    n: 'Scaloppine di {0} al limone con patate',
    i: [
      ['tacch/pollo/maiale', 150, 'P'],
      ['patate', 300, 'C'],
      ['fagiol/spin/zucch:200', 150, 'V'],
      ['olio', 15, 'F']
    ],
    q: 'limone, sale, pepe',
    s: x => [
      `Taglia {a1} a tocchetti e lessa per 15 minuti; negli ultimi ${x[2] == 'spin' ? 2 : x[2] == 'zucch' ? 4 : 8} aggiungi {a2}${x[2] == 'zucch' ? ' a rondelle' : ''}.`,
      'Cuoci {a0} a fettine sottili con metà {d3}, 3–4 minuti per lato, fino a cottura completa.',
      'Sfuma con il succo di limone.',
      'Condisci patate e verdura con il resto {d3}, sale e pepe e servi.'
    ]
  },
  {
    m: 'd',
    k: 'secondo',
    o: 'pot',
    b: 1,
    t: 45,
    n: 'Pollo alla cacciatora con patate',
    i: [
      ['pollo', 150, 'P'],
      ['patate', 250, 'C'],
      ['pass', 150, 'V'],
      ['olive', 15, 'F'],
      ['caro', 40, 'V'],
      ['cip', 30, 'V'],
      ['olio', 10, 'F']
    ],
    q: 'rosmarino, aglio, sale',
    s: [
      'Trita {a5} e {a4} e fai appassire con {a6} e l’aglio.',
      'Aggiungi {a0} a bocconi e rosola 5 minuti.',
      'Unisci {a1} a cubetti, {a2}, rosmarino, sale e un bicchiere d’acqua. Copri e cuoci 25 minuti, finché pollo e patate sono cotti al cuore.',
      'Aggiungi {a3} negli ultimi 5 minuti.'
    ]
  },
  {
    m: 'd',
    k: 'secondo',
    o: 'pot',
    b: 1,
    t: 45,
    n: 'Polpette al sugo',
    i: [
      ['manzo', 100, 'P'],
      ['parm', 15, 'P'],
      ['pass', 200, 'V'],
      ['pane', 80, 'C'],
      ['olio', 10, 'F'],
      ['insal', 50, 'V']
    ],
    q: 'prezzemolo, aglio, sale',
    s: [
      'Ammorbidisci un quarto {d3} in acqua e strizza bene.',
      'Impasta con {a0}, {a1}, prezzemolo e sale e forma delle polpette piccole.',
      'Rosola con {a4} e l’aglio per 5 minuti, versa {a2} e cuoci coperto 20 minuti, finché sono cotte al cuore.',
      'Servi con il resto {d3} e {a5}.'
    ]
  },
  {
    m: 'd',
    k: 'secondo',
    o: 'pesce',
    t: 40,
    n: '{0} in umido con patate',
    i: [
      ['merl', 150, 'P'],
      ['patate', 300, 'C'],
      ['pomo/pass', 150, 'V'],
      ['olive', 15, 'F'],
      ['olio', 15, 'F']
    ],
    q: 'aglio, prezzemolo, sale',
    s: [
      'Scalda {a4} con l’aglio, aggiungi {a1} a fettine, {a2}, sale e un bicchiere d’acqua. Copri e cuoci 18 minuti.',
      'Unisci {a0} e {a3} e cuoci altri 12 minuti, finché il pesce si sfalda.',
      'Finisci con il prezzemolo.'
    ]
  },
  {
    m: 'd',
    k: 'secondo',
    o: 'oven',
    b: 1,
    t: 60,
    n: 'Parmigiana leggera di melanzane',
    i: [
      ['melan', 300, 'V'],
      ['pass', 200, 'V'],
      ['mozz', 100, 'P'],
      ['parm', 20, 'P'],
      ['olio', 10, 'F'],
      ['pane', 80, 'C']
    ],
    q: 'basilico, sale',
    s: [
      'Scalda il forno a 200 °C.',
      'Griglia {a0} a fette in padella, 3 minuti per lato.',
      'Alterna in una teglia con {a1}, {a2} a fettine, {a3}, basilico e sale, poi condisci con {a4}.',
      'Inforna per 25 minuti e servi con {a5}.'
    ]
  },
  /* --- zuppe e piatti unici caldi --- */
  {
    m: 'd',
    k: 'zuppa',
    o: 'pot',
    b: 1,
    t: x => (x[2] == 'farro' ? 45 : 35),
    n: 'Zuppa di {0} con {1} e {2}',
    i: [
      ['lent/bor/cann/ceci', 160, 'P'],
      ['spin:100/zucca:200/caro', 80, 'V'],
      ['patate:150/farro', 40, 'C'],
      ['pass', 50, 'V'],
      ['cip', 30, 'V'],
      ['olio', 10, 'F'],
      ['pane', 40, 'C']
    ],
    q: 'alloro, rosmarino, pepe, sale',
    s: x => [
      'Trita {a4} e fai appassire con metà {d5}.',
      x[2] == 'farro'
        ? `Aggiungi {a2}${x[1] == 'spin' ? '' : ', {a1} a pezzetti'}, {a3}, alloro, rosmarino, sale e acqua a coprire. Cuoci per il tempo indicato sulla confezione, di solito 25–30 minuti.`
        : `Aggiungi {a2}${x[1] == 'spin' ? '' : ' e {a1}'} a pezzetti, {a3}, alloro, rosmarino, sale e acqua a coprire. Cuoci 20 minuti, finché le patate sono tenere.`,
      `Unisci {a0}${x[1] == 'spin' ? ' e {a1}' : ''} e cuoci altri 5 minuti.`,
      'Servi con {a6} tostato, pepe e il resto {d5}.'
    ]
  },
  {
    m: 'd',
    k: 'unico',
    o: 'pot',
    b: 1,
    t: 35,
    n: 'Stufato speziato di {0} con {1} e riso',
    i: [
      ['ceci/lent/tofu:125/pollo:150', 160, 'P'],
      ['spin/zucca/melan/brocc', 150, 'V'],
      ['riso', 70, 'C'],
      ['pass', 100, 'V'],
      ['cip', 30, 'V'],
      ['olio', 10, 'F']
    ],
    q: 'curcuma, cumino, zenzero, sale',
    s: x => [
      'Lessa {a2} in acqua salata.',
      'Trita {a4} e fai appassire con {a5}, curcuma, cumino e zenzero per 4 minuti.',
      `Unisci {a0}${x[0] == 'tofu' || x[0] == 'pollo' ? ' a cubetti' : ''}${x[1] == 'spin' ? '' : ' e {a1} a pezzi piccoli'} e fai insaporire 3 minuti.`,
      `Versa {a3}, sala, copri e cuoci ${x[0] == 'pollo' || x[1] != 'spin' ? 20 : 12} minuti${x[0] == 'pollo' ? ', finché il pollo è cotto al cuore' : ''}.${x[1] == 'spin' ? ' Negli ultimi 3 minuti aggiungi {a1}.' : ''}`,
      'Servi con il riso.'
    ]
  },
  {
    m: 'd',
    k: 'unico',
    o: 'rice',
    t: 30,
    n: 'Polenta morbida con {1} e {2}',
    i: [
      ['mais', 70, 'C'],
      ['manzo:100/bor', 160, 'P'],
      ['fung/spin', 150, 'V'],
      ['pass', 100, 'V'],
      ['parm', 15, 'P'],
      ['olio', 10, 'F']
    ],
    q: 'rosmarino, aglio, sale',
    s: x => [
      `${x[1] == 'manzo' ? 'Rosola {a1} con {a5}, aglio e rosmarino, finché non è più rosa' : 'Scalda {a5} con aglio e rosmarino e aggiungi {a1}'}.`,
      `Unisci {a2}${x[2] == 'fung' ? ' a fettine' : ''}, {a3} e sale e cuoci 15 minuti.`,
      'Versa {a0} a pioggia in acqua salata bollente (circa quattro volte il suo peso) e mescola per il tempo indicato sulla confezione.',
      'Servi la polenta con il condimento e {a4}.'
    ]
  },
  {
    m: 'd',
    k: 'unico',
    o: 'pan',
    t: 25,
    n: 'Riso saltato con {0}, {1} e {4}',
    i: [
      ['gamb/pollo/tofu:125/tempeh:100/seitan', 150, 'P'],
      ['caro/pepe/brocc/cavolo', 160, 'V'],
      ['riso', 80, 'C'],
      ['olio', 10, 'F'],
      ['mand/szucca', 10, 'F']
    ],
    q: 'zenzero, lime, sale',
    s: x => [
      'Lessa {a2} in acqua salata e scola.',
      `Taglia {a1} ${x[1] == 'brocc' ? 'a cimette piccole' : 'a strisce sottili'} e fai saltare con {a3} e zenzero a fuoco vivo per 5 minuti.`,
      `Aggiungi {a0}${x[0] == 'gamb' ? '' : ' a pezzetti'} e cuoci ${x[0] == 'pollo' ? '8 minuti, finché è cotto al cuore' : x[0] == 'gamb' ? '5 minuti, finché sono rosa e sodi' : 'altri 5 minuti'}.`,
      'Unisci il riso, salta un minuto e finisci con {a4}, lime e sale.'
    ]
  },
  {
    m: 'd',
    k: 'unico',
    o: 'rice',
    b: 1,
    t: 30,
    n: 'Riso e lenticchie',
    i: [
      ['riso', 80, 'C'],
      ['lent', 160, 'P'],
      ['caro', 40, 'V'],
      ['cip', 30, 'V'],
      ['pass', 50, 'V'],
      ['olio', 10, 'F'],
      ['parm', 10, 'P']
    ],
    q: 'alloro, rosmarino, sale',
    s: [
      'Trita {a3} e {a2} e fai appassire con {a5}.',
      'Aggiungi {a1}, {a4}, alloro, rosmarino, sale e tre bicchieri d’acqua a persona e porta a bollore.',
      'Versa {a0} e cuoci 15–18 minuti, mescolando.',
      'Servi con {a6}.'
    ]
  },
  {
    m: 'd',
    k: 'zuppa',
    o: 'pot',
    b: 1,
    t: 45,
    n: 'Minestrone con {1} e {0}',
    i: [
      ['cann/bor', 120, 'P'],
      ['farro/pasta', 50, 'C'],
      ['caro', 40, 'V'],
      ['zucch', 100, 'V'],
      ['patate', 100, 'C'],
      ['cip', 30, 'V'],
      ['pass', 50, 'V'],
      ['olio', 10, 'F'],
      ['parm', 15, 'P']
    ],
    q: 'rosmarino, alloro, sale',
    s: x => [
      'Taglia a cubetti {a2}, {a3}, {a4} e {a5} e fai insaporire con {a7} per 5 minuti.',
      x[1] == 'farro'
        ? 'Aggiungi {a1}, {a6}, rosmarino, alloro, sale e acqua a coprire e cuoci 30 minuti.'
        : 'Aggiungi {a6}, rosmarino, alloro, sale e acqua a coprire e cuoci 20 minuti.',
      x[1] == 'farro' ? 'Unisci {a0} e cuoci altri 5 minuti.' : 'Unisci {a0} e {a1} e cuoci finché la pasta è pronta.',
      'Servi con {a8}.'
    ]
  },
  /* --- veloci e proteiche: pronte in un quarto d'ora anche senza glutine e senza lattosio --- */
  {
    m: 'pd',
    k: 'secondo',
    o: 'pan',
    t: 15,
    n: 'Straccetti di {0} con {1} e {2}',
    i: [
      ['pollo/tacch/maiale', 150, 'P'],
      ['rucola:25/insal', 50, 'V'],
      ['pomo/cetr/caro:120', 150, 'V'],
      ['pane', 80, 'C'],
      ['olio', 15, 'F']
    ],
    q: 'limone, sale',
    s: x => [
      'Taglia {a0} a striscioline sottili.',
      'Scalda metà {d4} in una padella larga e cuoci la carne a fiamma vivace per 7–8 minuti, girandola spesso, finché è cotta al cuore.',
      `Servi con {a1}, {a2} ${x[2] == 'pomo' ? 'a metà' : 'a fettine sottili'} e {a3}. Condisci con il resto {d4}, limone e sale.`
    ]
  },
  {
    m: 'pd',
    k: 'insalata',
    o: 'insalata',
    t: 15,
    n: '{0} e {1} in insalata con {2}',
    i: [
      ['pollo/tacch', 100, 'P'],
      ['ceci/cann/lent', 160, 'P'],
      ['pomo/finoc:125/caro:80', 100, 'V'],
      ['insal', 50, 'V'],
      ['olio', 15, 'F']
    ],
    q: 'limone, sale',
    s: x => [
      'Taglia {a0} a striscioline e cuoci con metà {d4} per 7–8 minuti, girando spesso, finché è cotta al cuore.',
      'Sciacqua e scola bene {a1}, poi scalda un minuto nella stessa padella.',
      `Unisci {a3} e {a2} ${x[2] == 'pomo' ? 'a metà' : 'a fettine sottili'} e condisci con il resto {d4}, limone e sale.`
    ]
  },
  {
    m: 'pd',
    k: 'secondo',
    o: 'pan',
    t: 15,
    n: 'Hamburger di {0} con {1} e {2}',
    i: [
      ['manzo', 150, 'P'],
      ['insal/rucola:25', 50, 'V'],
      ['pomo/cetr', 150, 'V'],
      ['pane', 80, 'C'],
      ['olio', 10, 'F']
    ],
    q: 'rosmarino, sale',
    s: [
      'Impasta {a0} con sale e rosmarino tritato e forma hamburger alti un dito.',
      'Cuoci in padella con metà {d4} per 5 minuti per lato, finché l’interno non è più rosa.',
      'Servi con {a1}, {a2} a pezzi e {a3} e condisci con il resto {d4}.'
    ]
  },
  {
    m: 'd',
    k: 'unico',
    o: 'pot',
    t: 15,
    n: 'Polenta veloce con {1} al pomodoro',
    i: [
      ['mais', 60, 'C'],
      ['manzo:100/lent/bor', 160, 'P'],
      ['pass', 150, 'V'],
      ['olio', 10, 'F'],
      ['parm', 10, 'P']
    ],
    q: 'rosmarino, sale',
    s: x => [
      x[1] == 'manzo'
        ? 'Rosola {a1} con {a3} per 4 minuti, sgranando bene.'
        : 'Sciacqua e scola {a1} e fai insaporire con {a3} e rosmarino per 2 minuti.',
      `Versa {a2}, aggiungi ${x[1] == 'manzo' ? 'rosmarino e ' : ''}sale e cuoci ${x[1] == 'manzo' ? '9 minuti, finché la carne non è più rosa' : '8 minuti'}.`,
      'Intanto versa {a0} a pioggia in acqua bollente salata, circa quattro volte il suo peso, e mescola per il tempo scritto sulla confezione.',
      'Servi la polenta con il sugo e {a4}.'
    ]
  },
  {
    m: 'c',
    k: 'col',
    o: 'pan',
    t: 10,
    n: 'Uova strapazzate con {1} e {2}',
    i: [
      ['uova', 110, 'P'],
      ['pane', 60, 'C'],
      ['pomo/spin/avoc:75', 100, 'V'],
      ['olio', 5, 'F']
    ],
    q: 'sale',
    s: x => [
      x[2] == 'spin' ? 'Fai appassire {a2} in padella con {a3} per 2 minuti.' : 'Scalda {a3} in una padella.',
      'Versa {a0} sbattute con un pizzico di sale e mescola piano per 3–4 minuti, finché sono rapprese.',
      x[2] == 'spin' ? 'Servi con {a1} tostato.' : 'Servi con {a1} tostato e {a2} a pezzi.'
    ]
  }
];
/* prepara le alternative: [[id, grammi base]], ruolo e se può essere sostituita */
T.forEach(
  r =>
    (r.i = r.i.map(([a, g, ro]) => ({
      a: a
        .replace('!', '')
        .split('/')
        .map(x => {
          const [id, h] = x.split(':');
          return [id, +(h || g)];
        }),
      ro,
      fix: a.includes('!')
    })))
);
/* ---------- Dosi: tutto ciò che un professionista può rivedere sta qui ----------
 id: [passo, minimo, massimo] in grammi per porzione */
const LIM = {
  pasta: [10, 60, 120],
  pastaint: [10, 60, 120],
  pastasg: [10, 60, 110],
  riso: [10, 60, 110],
  carn: [10, 60, 110],
  farro: [10, 30, 100],
  cous: [10, 60, 100],
  quinoa: [10, 60, 100],
  mais: [10, 50, 90],
  gnocchi: [50, 150, 250],
  pane: [40, 40, 80],
  panesg: [30, 30, 90],
  piad: [120, 120, 120],
  tort: [40, 80, 160],
  avena: [10, 30, 80],
  saraceno: [10, 30, 80],
  gallette: [8, 16, 40],
  fceci: [10, 60, 110],
  patate: [50, 100, 400],
  patdol: [50, 150, 350],
  pollo: [50, 100, 200],
  tacch: [50, 100, 200],
  manzo: [50, 100, 150],
  maiale: [50, 100, 200],
  bres: [10, 30, 80],
  salmone: [125, 125, 125],
  merl: [50, 100, 200],
  tonno: [56, 56, 112],
  sgom: [45, 45, 90],
  gamb: [50, 100, 200],
  uova: [55, 55, 165],
  tofu: [25, 75, 200],
  tempeh: [50, 50, 150],
  seitan: [50, 100, 200],
  ceci: [40, 80, 240],
  lent: [40, 80, 240],
  cann: [40, 80, 240],
  bor: [40, 80, 240],
  edam: [50, 50, 150],
  piselli: [50, 100, 200],
  soiag: [10, 20, 50],
  yog: [170, 170, 170],
  yogsl: [170, 170, 170],
  yogsoia: [50, 100, 250],
  yogcoc: [50, 100, 200],
  ricotta: [25, 50, 125],
  fiocchi: [50, 50, 200],
  mozz: [25, 75, 125],
  feta: [25, 50, 100],
  latte: [50, 50, 300],
  lattesl: [50, 50, 300],
  bsoia: [50, 50, 300],
  briso: [50, 50, 300],
  parm: [5, 5, 35],
  granav: [5, 5, 35],
  lievito: [5, 5, 15],
  olio: [5, 5, 20],
  arach: [5, 10, 30],
  mand: [5, 10, 30],
  noci: [5, 10, 30],
  szucca: [5, 10, 30],
  chia: [5, 5, 15],
  tahin: [5, 5, 20],
  avoc: [75, 75, 75],
  olive: [5, 10, 30],
  fond: [5, 10, 30],
  cacao: [5, 5, 10],
  marm: [10, 10, 40],
  miele: [7, 7, 14],
  acero: [7, 7, 14],
  zucch: [100, 100, 300],
  pomo: [50, 50, 250],
  pass: [50, 50, 250],
  spin: [50, 50, 200],
  rucola: [25, 25, 50],
  insal: [50, 50, 100],
  brocc: [50, 100, 250],
  pepe: [100, 100, 200],
  caro: [40, 40, 160],
  melan: [150, 150, 300],
  fung: [50, 50, 200],
  zucca: [50, 100, 250],
  finoc: [125, 125, 250],
  cetr: [50, 50, 200],
  cavolo: [50, 50, 150],
  fagiol: [50, 100, 200],
  cip: [30, 30, 120],
  ban: [120, 120, 120],
  mela: [170, 170, 170],
  pera: [160, 160, 160],
  bosco: [50, 50, 150],
  aran: [180, 180, 180],
  kiwi: [80, 80, 160]
};
/* tipologia: peso totale del piatto (ingredienti da crudi) e limiti che sostituiscono quelli generali */
const LEG = 'ceci lent cann bor';
const TIPI = {
  col: { nome: 'Colazione', peso: [150, 600], max: { olio: 10 } },
  spu: { nome: 'Spuntino', peso: [60, 400], max: { 'latte lattesl bsoia briso': 250, pane: 80, panesg: 60, uova: 110, [LEG]: 120, olio: 10 } },
  primo: { nome: 'Primo', peso: [200, 620], max: { [LEG]: 200 } },
  insalata: { nome: 'Insalata o piatto freddo', peso: [200, 700], max: { [LEG]: 200 } },
  panino: { nome: 'Panino o piadina', peso: [220, 560], min: { pane: 80, panesg: 60 }, max: { pane: 120, panesg: 120, [LEG]: 160 } },
  secondo: { nome: 'Secondo con contorno', peso: [280, 850] },
  zuppa: { nome: 'Zuppa', peso: [350, 850], min: { 'pasta pastaint pastasg quinoa': 30 }, max: { pane: 80, panesg: 60 } },
  unico: { nome: 'Piatto unico caldo', peso: [280, 700] }
};
for (const k in TIPI)
  for (const q of ['min', 'max']) {
    const o = {};
    for (const a in TIPI[k][q] || {}) a.split(' ').forEach(id => (o[id] = TIPI[k][q][a]));
    TIPI[k][q] = o;
  }
/* [passo, minimo, massimo] di un ingrediente in una ricetta; minimo e massimo cadono sempre su un passo */
const LC = {};
const lim = (t, id) =>
  (LC[T[t].k + id] ??= (() => {
    const [p, a, b] = LIM[id],
      y = TIPI[T[t].k];
    return [p, Math.ceil((y.min[id] ?? a) / p) * p, Math.floor((y.max[id] ?? b) / p) * p];
  })());

/* ---------- Avanzi: raffreddamento, frigo, trasporto, riscaldamento ----------
 Fonti (consultate tramite gli estratti pubblicati nei motori di ricerca, da ricontrollare: vedi REVISIONE-NUTRIZIONALE.md) */
const FONTI = [
  [
    'Istituto Superiore di Sanità, avanzi delle feste',
    'https://www.iss.it/en/-/gli-avanzi-delle-feste-dieci-suggerimenti-per-conservarli-in-sicurezza-riducendo-gli-sprechi'
  ],
  ['Food Standards Agency, riso e avanzi', 'https://www.food.gov.uk/safety-hygiene/home-food-fact-checker'],
  ['Food Standards Agency, frigo e congelatore', 'https://www.food.gov.uk/safety-hygiene/how-to-chill-freeze-and-defrost-food-safely'],
  ['USDA FSIS, avanzi', 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety'],
  ['FoodSafety.gov, pranzo al sacco', 'https://www.foodsafety.gov/blog/todays-lesson-prepare-safe-lunches'],
  ['ANSES, Bacillus cereus', 'https://www.anses.fr/en/content/what-is-Bacillus-cereus-and-how-to-protect-against-it'],
  [
    'Regione Emilia-Romagna, frutti di bosco surgelati ed epatite A',
    'https://salute.regione.emilia-romagna.it/normativa-e-documentazione/materiale-informativo/locandine/archivio/epatite_a.pdf'
  ]
];
/* Il pranzo da avanzi è automatico solo se il piatto si scalda per intero e la sua categoria ha un'indicazione istituzionale:
   fuori le insalate fredde (cereali, uova, tonno e verdure crude insieme), pesce e crostacei, tofu e soia. */
const SENZA_GUIDA = new Set('tofu tempeh seitan soiag edam'.split(' '));
const riusabile = (t, ids) => !!T[t].b && T[t].k != 'insalata' && !ids.some(x => SENZA_GUIDA.has(x) || /pesce|crostacei/.test(I[x][6]));
/* giorni in frigo dopo la cottura: riso uno solo, gli altri piatti due */
const contiene = (ids, elenco) => elenco.split(' ').some(x => ids.includes(x));
const giorniFrigo = ids => (contiene(ids, 'riso carn') ? 1 : 2);
/* parti che si servono fresche e non vanno nel contenitore */
const FRESCHI = { frittata: 'pane panesg insal pomo', polpette: 'pane panesg insal', parmigiana: 'pane panesg', zuppa: 'pane panesg' };
function guida(m) {
  const r = T[m.t],
    ids = m.ids,
    riso = contiene(ids, 'riso carn'),
    brodo = r.k == 'zuppa',
    uova = contiene(ids, 'uova'),
    pasta = contiene(ids, 'pasta pastaint pastasg farro mais quinoa cous'),
    carne = contiene(ids, 'pollo tacch manzo maiale'),
    formaggio = contiene(ids, 'mozz ricotta feta'),
    nome = r.n.toLowerCase(),
    f = Object.keys(FRESCHI).find(k => nome.startsWith(k)),
    fresco = f ? ids.filter(x => FRESCHI[f].split(' ').includes(x)) : [];
  const tempo = riso
    ? 'In frigo entro un’ora: il riso cotto non deve restare a temperatura ambiente.'
    : 'In frigo appena smette di fumare, al massimo entro due ore; entro un’ora se fa molto caldo.';
  const modo = brodo
    ? 'Una pentola piena si raffredda piano: dividi subito la zuppa in contenitori bassi.'
    : riso
      ? 'Allarga subito la porzione in un contenitore basso.'
      : carne
        ? 'Taglia i pezzi grossi e metti la porzione in un contenitore basso.'
        : 'Metti subito la porzione in un contenitore basso.';
  const scalda = brodo
    ? 'Riportala a bollore, mescolando.'
    : uova
      ? 'Tagliala a pezzi e scaldala coperta, girandola a metà.'
      : riso || pasta
        ? 'Aggiungi un goccio d’acqua, copri e mescola a metà.'
        : formaggio
          ? 'Coprila, così si scalda anche al centro e non solo in superficie.'
          : carne
            ? 'Aggiungi un cucchiaio d’acqua, copri e gira i pezzi a metà.'
            : 'Copri e mescola a metà.';
  return {
    fresco,
    giorni: giorniFrigo(ids),
    raffredda: modo + ' ' + tempo,
    frigo: `Contenitore chiuso, frigo tra 0 e 5 °C. ${riso ? 'Mangiala entro 24 ore: poi buttala.' : 'Mangiala il giorno dopo, mai oltre due giorni.'}`,
    trasporto: 'In una borsa termica con due panetti refrigeranti. Senza freddo, non più di due ore.',
    scalda: scalda + ' Dev’essere fumante anche al centro (circa 75 °C). Una volta sola: quello che resta si butta.'
  };
}
