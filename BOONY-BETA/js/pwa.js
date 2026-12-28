/* ---------- App installabile: funzionamento senza rete, aggiornamenti, installazione ---------- */
let invito = null /* richiesta di installazione offerta da Android: si usa solo se la persona la chiede */,
  nuovaVersione = null;
const installata = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  invito = e;
  if (pag == 'installa') draw();
});
addEventListener('appinstalled', () => {
  invito = null;
  toast('Boony è sul tuo telefono');
});
async function proponiInstallazione() {
  if (!invito) return;
  invito.prompt();
  await invito.userChoice;
  invito = null;
  draw();
}
/* la nuova versione si scarica in silenzio e parte solo quando la persona lo decide, o alla prossima apertura */
function avvisaVersione(w) {
  nuovaVersione = w;
  toast('C’è una nuova versione di Boony', ['Aggiorna', 'aggiorna']);
}
function aggiornaApp() {
  if (!nuovaVersione || lavoro) return;
  save();
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  nuovaVersione.postMessage('aggiorna');
}
async function avviaPwa() {
  if (!('serviceWorker' in navigator) || !isSecureContext) return;
  try {
    const r = await navigator.serviceWorker.register('service-worker.js');
    const osserva = w =>
      w?.addEventListener('statechange', () => {
        if (w.state == 'installed' && navigator.serviceWorker.controller) avvisaVersione(w);
      });
    if (r.waiting && navigator.serviceWorker.controller) avvisaVersione(r.waiting);
    osserva(r.installing);
    r.addEventListener('updatefound', () => osserva(r.installing));
    /* un'app lasciata aperta per giorni controlla gli aggiornamenti quando torna in primo piano */
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) r.update().catch(() => {});
    });
  } catch (e) {
    /* senza service worker Boony funziona lo stesso, ma solo con la rete */
  }
  /* chiede al browser di non eliminare i dati quando lo spazio scarseggia, solo da app installata */
  if (installata()) navigator.storage?.persist?.().catch(() => {});
}
