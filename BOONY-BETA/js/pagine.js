/* ---------- Pagine di Preferenze: installazione, dati, privacy, informazioni ---------- */
/* Da compilare prima della pubblicazione: chi gestisce Boony e come contattarlo (vedi REVISIONE-PRIVACY.md) */
const CONTATTO = '';
const testa = t =>
  `<div class="tl pg"><button class="rnd" id="esci" data-a="esci" aria-label="Indietro">${ic('back')}</button><h1 id="h" tabindex="-1">${t}</h1></div>`;
const paragrafo = (t, ...p) => `<section class="box pagina"><h2>${t}</h2>${p.map(x => (x.startsWith('<') ? x : `<p>${x}</p>`)).join('')}</section>`;
const passi = a => `<ol class="passi">${a.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`;

function vInstalla() {
  if (installata()) return testa('Installa Boony') + paragrafo('Già installata', 'Stai usando Boony come app. Funziona anche senza rete.');
  const iphone = paragrafo(
      'iPhone',
      passi([
        'Apri Boony in Safari.',
        'Tocca il pulsante Condividi, il quadrato con la freccia in su.',
        'Scegli “Aggiungi alla schermata Home”.',
        'Tocca “Aggiungi”.'
      ]),
      'L’app installata su iPhone parte di solito vuota, separata da Safari. Se hai già un menù, esporta prima i dati e importali nell’app.'
    ),
    android = paragrafo(
      'Android',
      invito ? '<button class="btn" id="installa" data-a="installa">Installa adesso</button>' : '',
      passi([
        'Apri Boony in Chrome.',
        'Tocca i tre puntini in alto a destra.',
        'Scegli “Installa app” oppure “Aggiungi a schermata Home”.',
        'Conferma.'
      ]),
      'Il menù che hai già resta al suo posto.'
    );
  return `${testa('Installa Boony')}${/iPhone|iPad|iPod/.test(navigator.userAgent) ? iphone + android : android + iphone}
  <p class="ft">Dopo la prima apertura completa Boony funziona anche senza rete.</p>`;
}

function vDati() {
  const kb = Math.max(1, Math.round(JSON.stringify(fotografia()).length / 1024));
  return `${testa('Gestione dei dati')}
  ${salvabile ? '' : '<p class="note" role="alert"><b>In questo momento il salvataggio non funziona.</b> Esporta i dati per non perderli.</p>'}
  ${paragrafo('Esporta i miei dati', `Salva un file con menù, preferenze, dispensa, spesa, ricette e storico (circa ${kb} kB). Tienilo come copia o usalo su un altro telefono.`, `<button class="btn" id="esporta" data-a="esporta">Esporta i miei dati</button>`)}
  ${paragrafo('Importa i miei dati', 'Scegli un file esportato da Boony. Prima lo controllo e ti dico cosa contiene, poi decidi se sostituire i dati di adesso.', `<button class="btn sec" id="importa" data-a="importa">Importa i miei dati</button><input type="file" id="filedati" accept=".json,application/json" hidden>`)}
  ${paragrafo('Cancella tutti i miei dati', 'Elimina tutto da questo telefono e ricomincia da capo. Non si può annullare.', `<button class="btn rosso" id="cancella" data-a="cancella">Cancella tutti i miei dati</button>`)}`;
}

function vPrivacy() {
  return `${testa('Privacy')}
  ${paragrafo('In breve', 'Boony non ha account, pubblicità, statistiche o cookie. Quello che scrivi resta nella memoria del browser di questo telefono: non viene inviato a chi gestisce Boony.')}
  ${paragrafo('Che cosa salvo', 'Preferenze (persone, budget, pasti, dieta, tempi), allergie e ingredienti che escludi, calorie e nutrienti scelti, menù e ricette, dispensa, lista della spesa e prezzi, fino a 26 settimane passate. C’è anche una copia di sicurezza, sempre qui.', 'Dieta e allergie possono dire qualcosa sulla tua salute: se il telefono è condiviso, chi lo usa può vederle.')}
  ${paragrafo('Che cosa esce dal telefono', 'Per aprire l’app il telefono scarica i file dal sito che la ospita, che come ogni sito può registrare l’indirizzo IP e l’ora della visita.', 'Esportazione e lista della spesa escono solo quando le condividi tu. Il file esportato non è protetto da password.', 'I collegamenti alle fonti aprono siti esterni, con le loro regole.')}
  ${paragrafo('Come cancellare', 'In Gestione dei dati puoi esportare o cancellare tutto. I dati spariscono anche se cancelli quelli del browser o, di solito, se togli l’app. Safari può eliminarli se non apri il sito per più di una settimana: installare l’app o esportare i dati riduce il rischio.')}
  ${paragrafo('Contatti', CONTATTO ? esc(CONTATTO) : 'Il contatto di chi gestisce questa versione di prova non è ancora stato indicato.', 'Questo testo descrive come funziona l’app e non è ancora stato rivisto da un professionista.')}`;
}

function vInfo() {
  return `${testa('Informazioni su Boony')}
  ${paragrafo('Che cos’è', 'Boony prepara il menù della settimana, le ricette e la spesa in base al tuo budget. È una versione di prova.')}
  ${paragrafo('Allergie ed esclusioni', PRUDENZA, 'Se di un prodotto mi manca un’informazione, te lo segnalo nella ricetta e nella spesa. Nel dubbio lascio fuori gli ingredienti che spesso contengono ciò che eviti.')}
  ${paragrafo('Valori nutrizionali e prezzi', STIME, 'Valori, dosi e prezzi sono medie inserite a mano e non sono stati validati da un professionista.')}
  ${paragrafo('Avanzi', 'Propongo il pranzo già pronto solo per piatti che si scaldano per intero. Insalate fredde, pesce, tofu e soia si cucinano al momento.', 'Le indicazioni si basano su queste fonti, da ricontrollare insieme a un esperto:', `<ul class="fonti">${FONTI.map(f => `<li><a href="${f[1]}" target="_blank" rel="noopener noreferrer">${f[0]}</a></li>`).join('')}</ul>`)}
  ${paragrafo('Versione', `<p>${VERSIONE}, formato dati ${DATI}.</p>`, 'Caratteri Outfit e Figtree, licenza SIL Open Font License.')}`;
}
const PAGINE = { dispensa: vDisp, storico: vSto, preferite: vPrefe, installa: vInstalla, dati: vDati, privacy: vPrivacy, info: vInfo };

/* ---------- Esporta, importa, cancella ---------- */
async function esporta() {
  const nomeFile = `boony-dati-${oggi()}.json`,
    f = new File([esportazione()], nomeFile, { type: 'application/json' });
  /* su iPhone il foglio Condividi è il modo più sicuro per salvare un file, soprattutto dall'app installata */
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) {
    try {
      await navigator.share({ files: [f] });
      return toast('Dati esportati');
    } catch (e) {
      if (e.name == 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(f);
  a.download = nomeFile;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  toast('File pronto: lo trovi tra i download');
}
const PESO_MASSIMO = 5e6;
async function importa(campo) {
  const f = campo.files[0];
  campo.value = '';
  if (!f) return;
  const errore = x => chiedi('File non importato', `${x} I tuoi dati non sono cambiati.`, [['Ho capito', () => {}]]);
  if (f.size > PESO_MASSIMO) return errore('Il file è troppo grande per essere un’esportazione di Boony.');
  let t;
  try {
    t = await f.text();
  } catch (e) {
    return errore('Non riesco a leggere il file.');
  }
  const { r, errore: x, creato } = leggiFile(t);
  if (x) return errore(x);
  const dentro = [
    r.plan && !r.plan.miss ? `il menù ${periodo(r.plan.s.start)}` : 'nessun menù',
    uno(r.disp.length, 'prodotto in dispensa', 'prodotti in dispensa'),
    uno(r.sto.length, 'settimana passata', 'settimane passate'),
    uno(r.giu.pref.length, 'ricetta preferita', 'ricette preferite')
  ].join(', ');
  chiedi(
    'Sostituisco i dati?',
    `Il file${dataOk(creato) ? ' del ' + gm(creato) : ''} contiene ${dentro}.${r.scartati ? ` ${uno(r.scartati, 'voce non valida verrà ignorata', 'voci non valide verranno ignorate')}.` : ''} Prende il posto di quello che c’è ora.`,
    [
      ['Sostituisci', () => sostituisci(r)],
      ['Annulla', () => {}]
    ]
  );
}
function sostituisci(r) {
  const prima = snap(),
    nuovo = !plan;
  edit = false;
  back = null;
  bloccato = false;
  usa(r);
  sistemaDopoLettura();
  if (!nuovo) ricorda('Importazione', prima);
  pag = null;
  view = 'oggi';
  step = plan ? null : 0;
  const ok = save();
  draw(1);
  toast(ok ? 'Dati importati' : 'Dati importati, ma non riesco a salvarli su questo telefono', nuovo ? null : 1);
}
function chiediCancella() {
  chiedi('Cancello tutto?', 'Menù, dispensa, preferenze, ricette e storico spariscono da questo telefono. Se vuoi una copia, esportala prima.', [
    ['Tieni i miei dati', () => {}],
    [
      'Sì, cancella tutto',
      () => {
        cancellaTutto();
        PILA.length = 0;
        bloccato = edit = pers = more = false;
        back = pag = null;
        aperti.clear();
        cercato = { ev: '', no: '' };
        step = -1;
        view = 'oggi';
        try {
          history.replaceState(null, '', location.pathname);
        } catch (e) {}
        draw(1);
        toast('Dati cancellati');
      }
    ]
  ]);
}
