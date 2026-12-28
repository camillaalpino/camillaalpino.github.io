/* Web Worker: calcola menù e alternative senza bloccare la pagina. Riceve e restituisce solo dati. */
let S = { fmt: {} };
importScripts('ingredienti.js', 'ricette.js', 'motore.js', 'testi.js');
onmessage = ({ data: { n, tipo, q } }) => {
  try {
    S = { fmt: q.s.fmt || {} };
    if (tipo == 'alternative') return postMessage({ n, esito: alternative(q) });
    const g = solveG(q.s, q.keep);
    let r,
      fase = 0;
    while (!(r = g.next()).done) if (r.value > fase) postMessage({ n, fase: (fase = r.value) });
    postMessage({ n, esito: r.value });
  } catch (e) {
    postMessage({ n, errore: String(e) });
  }
};
