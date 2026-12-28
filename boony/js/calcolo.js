/* ---------- Calcolo in secondo piano ----------
   Il lavoro pesante va in un Web Worker. Se non è disponibile (file aperto dal disco, browser vecchio, errore)
   lo stesso motore gira qui, a piccoli passi, senza bloccare la schermata. */
let operaio = null,
  numeroLavoro = 0;
const inCorso = new Map();
const respira = () => new Promise(r => setTimeout(r));
function avviaOperaio() {
  if (operaio !== null) return operaio;
  try {
    operaio = new Worker('js/lavoro.js');
    operaio.onmessage = ({ data }) => {
      const x = inCorso.get(data.n);
      if (!x) return;
      if (data.fase) return x.fase?.(data.fase);
      inCorso.delete(data.n);
      if (data.errore) x.no(new Error(data.errore));
      else x.si(data.esito);
    };
    operaio.onerror = e => {
      e.preventDefault?.();
      operaio = false;
      inCorso.forEach(x => x.no(new Error('worker')));
      inCorso.clear();
    };
  } catch (e) {
    operaio = false;
  }
  return operaio;
}
const affida = (tipo, q, fase) =>
  new Promise((si, no) => {
    const w = avviaOperaio();
    if (!w) return no(new Error('worker'));
    const n = ++numeroLavoro;
    inCorso.set(n, { si, no, fase });
    w.postMessage({ n, tipo, q });
  });
/* crea il menù; fase(n) segue i passaggi veri del calcolo */
async function creaMenu(s, keep, fase) {
  try {
    return await affida('menu', { s, keep }, fase);
  } catch (e) {
    const g = solveG(s, keep);
    let r,
      f = 0,
      t = performance.now();
    while (!(r = g.next()).done) {
      if (r.value > f) {
        fase((f = r.value));
        t = 0;
      }
      if (performance.now() - t > 24) {
        await respira();
        t = performance.now();
      }
    }
    return r.value;
  }
}
async function cercaAlternative(i) {
  const q = richiesta(i);
  try {
    return await affida('alternative', q);
  } catch (e) {
    return alternative(q);
  }
}
