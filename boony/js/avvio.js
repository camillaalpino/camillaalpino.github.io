/* ---------- Avvio ---------- */
/* dati appena letti o importati: completa ciò che richiede il motore */
function sistemaDopoLettura() {
  if (S.start < oggi() && !plan) {
    S.start = oggi();
    S.when = 'oggi';
  }
  if (stale) {
    /* menù creato con un calcolo precedente */
    plan = solve(conDati(settimana(S)));
    if (!plan.miss) Object.assign(plan, { cart: {}, buy: {} });
    AVVISI.push('Ho ricreato il menù con le ricette aggiornate.');
    stale = false;
  }
  if (VEC) {
    for (const id in VEC) if (VEC[id] && Object.hasOwn(I, id)) prendi(id);
    VEC = null;
  }
  if (plan) day = oggiIx();
}
const daSalvare = stale || VEC;
sistemaDopoLettura();
if (daSalvare) save();
if (primo) step = -1;
if (plan) {
  step = null;
  const h = location.hash.slice(1);
  if (NAV.some(n => n[0] == h)) view = h;
  if (Object.hasOwn(PAGINE, h)) pag = h;
}
draw();
app.inert = true;
let gone = false;
const enter = () => {
  if (gone) return;
  gone = true;
  app.inert = false;
  $('splash').classList.add('off');
  setTimeout(() => $('splash').remove(), 250);
  $('h')?.focus({ preventScroll: true });
  if (AVVISI.length) chiedi('Un avviso sui tuoi dati', AVVISI.splice(0).join(' '), [['Ho capito', () => {}]]);
};
$('splash').onclick = enter;
setTimeout(enter, primo ? 1250 : calm ? 300 : 500);

/* chiusura improvvisa: si salva quello che era in attesa */
addEventListener('pagehide', () => {
  if (attesa && !altrove) save();
  clearTimeout(attesa);
});
/* Boony aperta due volte: chi resta indietro rilegge i dati invece di sovrascriverli */
addEventListener('storage', e => {
  if (e.key != CHIAVE && e.key !== null) return;
  altrove = true;
  if (!document.hidden && !lavoro) location.reload();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && altrove && !lavoro) location.reload();
});
avviaPwa();
