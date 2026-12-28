(() => {
  const D = document, corpo = D.body;
  /* nel costruttore visuale di Divi la pagina resta ferma */
  if (corpo.classList.contains('et-fb')) return;
  const $$ = (s, r = D) => [...r.querySelectorAll(s)], $ = (s, r = D) => r.querySelector(s);
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  corpo.classList.add('js');

  /* titoli e telefoni che entrano */
  const vista = new IntersectionObserver(v => v.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('ok', 'visto'); vista.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.bn-pagina h1 span, .maxi h2 span, .bn-faq h2, .bn-fine h2, .bn-vant h3').forEach(t => { t.classList.add('bn-riv'); vista.observe(t); });
  $$('.bn-schermo').forEach(t => vista.observe(t));

  /* gli occhi seguono il puntatore; senza puntatore guardano dove si scorre */
  const occhi = $$('.bn-occhi, .bn-logo');
  const guarda = (x, y) => occhi.forEach(o => {
    const r = o.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120);
    o.style.setProperty('--ox', (dx / d * k).toFixed(2));
    o.style.setProperty('--oy', (dy / d * k).toFixed(2));
  });
  let attesa = 0, px = innerWidth * .7, py = innerHeight * .6;
  const poi = f => { if (!attesa) attesa = requestAnimationFrame(() => { attesa = 0; f(); }); };
  if (!calmo) addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; poi(() => guarda(px, py)); }, { passive: true });
  guarda(px, py);
  const sbatti = o => { o.classList.add('chiusi'); setTimeout(() => o.classList.remove('chiusi'), 170); };
  $$('.bn-occhi').forEach(o => o.addEventListener('click', () => sbatti(o)));
  if (!calmo) setInterval(() => D.hidden || $$('.bn-occhi').forEach(sbatti), 5200);

  /* telefoni dei vantaggi: salgono un po' mentre si scorre */
  const tel = $$('.bn-vant .bn-tel');
  const scorri = () => {
    if (innerWidth > 980) tel.forEach(t => {
      const r = t.closest('.bn-vant').getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) t.style.setProperty('--su', `${Math.round((r.top + r.height / 2 - innerHeight / 2) * .14)}px`);
    });
    guarda(px, py);
  };
  if (!calmo) { addEventListener('scroll', () => poi(scorri), { passive: true }); scorri(); }

  /* come funziona: su computer un solo telefono, che cambia con il passaggio scelto */
  const riga = $('.bn-passi');
  if (riga) {
    const P = $$('.bn-passo', riga), T = $$('.bn-schermo', riga);
    let i = 0, giro = 0;
    const largo = matchMedia('(min-width:981px)');
    const vai = n => { i = n; [P, T].forEach(a => a.forEach((e, k) => e.classList.toggle('on', k == n))); P.forEach((e, k) => largo.matches && e.setAttribute('aria-pressed', k == n)); };
    const fermo = () => { clearInterval(giro); giro = 0; riga.classList.remove('bn-giro'); };
    let scelto = calmo;
    const tasti = () => P.forEach(e => largo.matches ? (e.setAttribute('role', 'button'), e.tabIndex = 0) : ['role', 'tabindex', 'aria-pressed'].forEach(a => e.removeAttribute(a)));
    tasti(); largo.addEventListener('change', () => { tasti(); vai(i); });
    P.forEach((e, k) => {
      const f = () => { if (!largo.matches) return; scelto = true; fermo(); vai(k); };
      e.addEventListener('click', f);
      e.addEventListener('keydown', v => { if (v.key == 'Enter' || v.key == ' ') { v.preventDefault(); f(); } });
    });
    vai(0);
    new IntersectionObserver(v => {
      fermo();
      if (v[0].isIntersecting && !scelto && largo.matches) { riga.classList.add('bn-giro'); vai(i); giro = setInterval(() => vai((i + 1) % P.length), 5000); }
    }, { threshold: .4 }).observe(riga);
  }

  /* prova: budget, stile e giorno cambiano il menù; i risultati sono quelli veri dell'app */
  $$('.bn-prova').forEach(x => {
    const Q = JSON.parse($('script', x).textContent), cur = $('input', x), costo = $('.bn-conto b', x), prima = $$('.bn-tess img', x);
    let dieta = 'tutto', g = 0, ultimo = '', tempo = 0, ora = parseFloat(costo.textContent.replace(',', '.'));
    const conta = a => {
      const da = ora, t0 = performance.now();
      const f = t => {
        const k = Math.min(1, (t - t0) / 500), v = a + (da - a) * (1 - k) ** 3;
        ora = v;
        costo.textContent = v.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
        if (k < 1 && f.n == conta.n) requestAnimationFrame(f);
      };
      f.n = conta.n = {};
      calmo ? (ora = a, costo.textContent = a.toLocaleString('it-IT', { minimumFractionDigits: 2 }) + ' €') : requestAnimationFrame(f);
    };
    const disegna = () => {
      const b = Q.budget[cur.value], m = Q.menu[dieta + b], k = [dieta, b, g].join();
      $('.bn-soldi output', x).textContent = b;
      cur.style.setProperty('--x', cur.value / cur.max * 100 + '%');
      cur.setAttribute('aria-valuetext', b + ' euro a settimana');
      if (k == ultimo) return;
      ultimo = k;
      conta(m.c);
      $('.bn-conto s', x).style.setProperty('--quota', m.c / b);
      $('.bn-conto em', x).textContent = (b - m.c).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' € sotto il budget';
      x.classList.add('cambia');
      clearTimeout(tempo);
      tempo = setTimeout(() => {
        $$('li', x).forEach((li, n) => {
          const [t, min, p] = m.g[g][n];
          $('b', li).textContent = t;
          $('small', li).textContent = Q.pasti[n] + ', ' + (min ? min + ' min' : 'già pronto');
          $('img', li).src = prima[n].src = `${Q.img}p${p}.webp`;
        });
        x.classList.remove('cambia');
      }, calmo ? 0 : 240);
    };
    const usata = () => x.classList.remove('invito');
    cur.addEventListener('input', () => { usata(); disegna(); });
    $$('[data-dieta]', x).forEach(t => t.addEventListener('click', () => { dieta = t.dataset.dieta; $$('[data-dieta]', x).forEach(o => o.setAttribute('aria-pressed', o == t)); disegna(); }));
    $$('[data-g]', x).forEach(t => t.addEventListener('click', () => { g = +t.dataset.g; $$('[data-g]', x).forEach(o => o.setAttribute('aria-pressed', o == t)); disegna(); }));
    ultimo = [dieta, Q.budget[cur.value], g].join();
    disegna();
    new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { x.classList.add('invito'); o.disconnect(); } }, { threshold: .4 }).observe(cur);
  });

  /* pulsante fisso: compare dopo la prima schermata, sparisce davanti al modulo e alla chiusura */
  const fisso = $('.bn-fisso');
  if (fisso) {
    const coperti = new Set();
    const zone = new IntersectionObserver(v => { v.forEach(e => coperti[e.isIntersecting ? 'add' : 'delete'](e.target)); fisso.classList.toggle('su', !coperti.size); });
    $$('.bn-hero, .bn-beta, .bn-fine, .bn-piede').forEach(z => zone.observe(z));
  }
})();
