(() => {
  const C = window.BOONY_BETA;
  if (!C) return;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const Q = new URLSearchParams(location.search);
  /* la provenienza si legge dall'indirizzo della pagina: niente cookie, niente memoria del browser */
  const PROV = { referrer: document.referrer };
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(k => (PROV[k] = Q.get(k) || ''));
  let timbro = '', completa = null;

  const evento = e => {
    if (!C.conta) return;
    const b = new Blob([JSON.stringify({ evento: e, ...PROV })], { type: 'application/json' });
    if (!navigator.sendBeacon || !navigator.sendBeacon(C.api + 'evento', b)) fetch(C.api + 'evento', { method: 'POST', body: b, keepalive: true }).catch(() => {});
  };

  function mostra(s) {
    completa = s.completa;
    const frase = s.completa ? 'La prima beta è completa' : `Beta gratuita — ${s.rimasti} ${s.rimasti == 1 ? 'posto rimasto' : 'posti rimasti'} su ${s.capacita}`;
    $$('.bb-frase').forEach(e => (e.textContent = frase));
    $$('.bb-ultimi').forEach(e => (e.hidden = !s.ultimi));
    $$('[data-bb]').forEach(e => (e.hidden = (e.dataset.bb == 'completa') != s.completa));
    /* pulsanti di Divi: il testo originale resta da parte e torna se si aprono altri posti */
    $$('a.bn-cta-beta, .bn-cta-beta a').forEach(e => {
      const t = [...e.childNodes].find(n => n.nodeType == 3 && n.data.trim()) || e;
      e.dataset.prima ??= t.textContent;
      t.textContent = s.completa ? 'Entra in lista d’attesa ' : e.dataset.prima;
    });
  }
  const aggiorna = async () => {
    try {
      const r = await fetch(C.api + 'posti', { cache: 'no-store', credentials: 'omit' });
      if (!r.ok) return;
      const s = await r.json();
      timbro ||= s.timbro;
      mostra(s);
    } catch { /* resta il numero scritto dal server */ }
  };
  aggiorna();
  setInterval(() => document.hidden || aggiorna(), 45000);
  document.addEventListener('visibilitychange', () => document.hidden || aggiorna());

  evento('visita');
  document.addEventListener('click', e => {
    if (e.target.closest('a.bn-cta-beta, .bn-cta-beta a')) evento('click_cta');
    else if (e.target.closest('a.bn-app, .bn-app a')) evento('click_app');
  });

  $$('.bb-modulo').forEach(m => {
    const f = m.querySelector('form'), fatto = m.querySelector('.bb-fatto'), stato = m.querySelector('.bb-stato'), via = m.querySelector('.bb-invia');
    const campo = k => f.querySelector(`[data-campo="${k}"]`);
    const errore = (k, testo) => {
      const c = campo(k), p = c && c.querySelector('.bb-err');
      if (!p) return;
      c.classList.toggle('errato', !!testo);
      p.hidden = !testo;
      p.textContent = testo || '';
      c.querySelectorAll('input:not([type=radio]),textarea').forEach(i => i.setAttribute('aria-invalid', !!testo));
    };
    let iniziato = false;
    f.addEventListener('input', e => {
      if (!iniziato) { iniziato = true; evento('inizio_form'); }
      const c = e.target.closest('[data-campo]');
      if (c) errore(c.dataset.campo, '');
      if (e.target.name == 'evitare') {
        const vuoto = !e.target.value.trim();
        campo('evitare_consenso').hidden = vuoto;
        if (vuoto) { f.evitare_consenso.checked = false; errore('evitare_consenso', ''); }
      }
    });
    const controllaEmail = () => {
      const v = f.email.value.trim();
      return !v ? 'Scrivi il tuo indirizzo email.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && f.email.validity.valid ? '' : 'Controlla l’indirizzo: sembra incompleto o scritto male.';
    };
    f.email.addEventListener('blur', () => f.email.value.trim() && errore('email', controllaEmail()));
    const avviso = t => { stato.hidden = !t; stato.textContent = t || ''; };
    const primoErrore = () => {
      const c = f.querySelector('.errato');
      if (c) { c.scrollIntoView({ block: 'center' }); c.querySelector('input,textarea').focus({ preventScroll: true }); }
    };

    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (via.getAttribute('aria-busy') == 'true') return;
      avviso('');
      errore('email', controllaEmail());
      errore('privacy', f.privacy.checked ? '' : 'Per iscriverti devi accettare l’informativa privacy.');
      errore('evitare_consenso', f.evitare.value.trim() && !f.evitare_consenso.checked ? 'Per salvare questa informazione serve il tuo consenso. In alternativa svuota il campo.' : '');
      if (f.querySelector('.errato')) return primoErrore();
      via.setAttribute('aria-busy', 'true');
      try {
        if (!timbro) await aggiorna();
        const r = await fetch(C.api + 'iscrizione', {
          method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...Object.fromEntries(new FormData(f)), ...PROV, timbro })
        });
        const x = await r.json();
        if (x.timbro) timbro = x.timbro;
        if (x.posti) mostra(x.posti);
        if (x.esito == 'errori') {
          Object.entries(x.errori).forEach(([k, t]) => errore(k, t));
          primoErrore();
        } else if (x.esito == 'duplicata') avviso('Sei già in lista. Ti avviseremo appena apriamo la beta.');
        else if (x.esito == 'reserved' || x.esito == 'waitlist') {
          const dentro = x.esito == 'reserved';
          fatto.querySelector('h3').textContent = dentro ? 'Sei dentro. Il tuo posto beta è riservato.' : 'Sei in lista d’attesa. Ti avviseremo appena si libera un posto.';
          fatto.querySelector('.bb-dettaglio').textContent = dentro ? '' : `Sei al numero ${x.posizione} della lista.`;
          fatto.querySelector('.bb-accesso').textContent = dentro ? 'Ti scriviamo quando puoi iniziare a usare Boony.' : 'Ti scriviamo quando arriva il tuo turno.';
          f.reset();
          f.hidden = true;
          fatto.hidden = false;
          fatto.focus({ preventScroll: true });
          m.scrollIntoView({ block: 'start' });
        } else avviso(x.messaggio || 'Non siamo riusciti a inviare il modulo. Riprova tra poco.');
      } catch {
        avviso('Connessione assente o instabile. I dati sono ancora qui: riprova tra poco.');
      }
      via.removeAttribute('aria-busy');
    });
  });
})();
