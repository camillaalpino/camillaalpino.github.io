{
  document.documentElement.classList.add('js');
  const titoli = document.querySelectorAll('h1 span, .maxi span, h2:not(.maxi):not([data-bb] h2), .bn-vant h3');
  const vista = new IntersectionObserver(v => v.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('ok'); vista.unobserve(e.target); }
  }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  titoli.forEach(t => { t.classList.add('riv'); vista.observe(t); });

  /* pulsante fisso: compare dopo la prima schermata, sparisce davanti al modulo e alla chiusura */
  const fisso = document.querySelector('.bn-fisso'), coperti = new Set();
  const zone = new IntersectionObserver(v => {
    v.forEach(e => coperti[e.isIntersecting ? 'add' : 'delete'](e.target));
    fisso.classList.toggle('su', !coperti.size);
  });
  document.querySelectorAll('.bn-hero .bn-btn, .bn-beta, .bn-fine').forEach(x => zone.observe(x));
}
