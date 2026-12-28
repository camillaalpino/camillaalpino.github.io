# Revisione privacy

Boony Beta 1.1. Questo documento descrive come si comporta l'app e che cosa manca. **Non è un parere legale e non dichiara la conformità al GDPR.**

## 1. Che cosa fa davvero l'app

### Memoria del telefono

Tutto è in `localStorage`, nel browser. Nessun cookie, `sessionStorage` o IndexedDB.

| Chiave | Contenuto | Quando sparisce |
|---|---|---|
| `boony` | Preferenze, dieta, esclusioni (anche scritte a mano), calorie, menù, dispensa, spesa, prezzi, ricette preferite ed escluse, fino a 26 settimane passate, prodotti extra scritti a mano | Con “Cancella tutti i miei dati” o cancellando i dati del browser |
| `boony-copia` | Copia dell'ultima apertura riuscita | Come sopra, o se lo spazio finisce |
| `boony-danneggiato` | Dati illeggibili messi da parte, solo se succede | Come sopra, o se lo spazio finisce |

Il service worker conserva i file dell'app (`boony-file-…`), non i dati della persona.

I dati **non sono cifrati** dall'app. Chi usa lo stesso telefono, o un'altra pagina sullo stesso dominio, può leggerli.

### Che cosa esce dal telefono

| Situazione | Che cosa esce | Verso chi |
|---|---|---|
| Apertura e aggiornamento | Richiesta dei file: indirizzo IP, ora, tipo di browser | Chi ospita il sito |
| Esporta i miei dati | File JSON non protetto, con tutti i dati | Dove sceglie la persona |
| Condividi la spesa | Testo della lista | L'app scelta dalla persona |
| Tocco su una fonte | Apertura del sito; Boony non invia l'indirizzo di provenienza | L'ente che gestisce il sito |

Nelle prove non è partita nessuna richiesta verso altri siti. Google Fonts, presente nelle versioni precedenti, è stato tolto: i caratteri sono nella cartella dell'app. Una regola di sicurezza della pagina blocca il caricamento di risorse esterne.

### Dati delicati

Allergie, intolleranze, dieta e obiettivi calorici possono rivelare informazioni sulla salute. Restano sul telefono, ma un professionista deve valutare come presentarli e se serva altro.

## 2. Da completare

- [ ] Chi gestisce Boony: nome o ragione sociale, indirizzo
- [ ] Contatto per la privacy (da scrivere anche in `js/pagine.js`)
- [ ] Servizio che ospita il sito, paese, durata dei registri di accesso
- [ ] Contratto con chi ospita il sito, se necessario
- [ ] Età minima delle persone che possono usare l'app
- [ ] Data dell'informativa e modo di comunicare le modifiche

## 3. Domande per il professionista

1. Se i dati restano solo sul telefono, chi gestisce Boony li “tratta”? Che cosa cambia per i registri di chi ospita il sito?
2. La memoria usata è solo quella necessaria al servizio: serve comunque un avviso alla prima apertura?
3. Il testo nell'app basta, o serve un'informativa completa collegata dalla pagina iniziale?
4. Per i test con persone reali servono un consenso o un'informativa separata, se vengono raccolti commenti?
5. Il file esportato contiene possibili dati sulla salute: basta l'avviso che non è protetto?

## 4. Bozza di informativa

> **Bozza da completare e far rivedere. Le parti tra parentesi quadre mancano.**
>
> **Chi gestisce Boony.** [Nome, indirizzo, contatto].
>
> **Quali dati usa l'app.** Le preferenze e gli ingredienti che escludi, il budget, il menù, la dispensa, la spesa, le ricette salvate e le settimane passate. Li inserisci tu o li calcola l'app.
>
> **Dove restano.** Nella memoria del browser del tuo telefono. Non li riceviamo e non possiamo leggerli o recuperarli.
>
> **Dati di navigazione.** Quando apri il sito, [nome del servizio che ospita il sito] può registrare indirizzo IP, data, ora e tipo di browser per [finalità] e per [durata]. [Base giuridica]. [Eventuale trasferimento fuori dall'Unione europea].
>
> **Che cosa non facciamo.** Non usiamo cookie, pubblicità, statistiche o profilazione. Non vendiamo né cediamo dati.
>
> **Quando i dati escono dal telefono.** Solo se esporti i dati o condividi la lista della spesa. Il file esportato non è protetto da password.
>
> **Per quanto tempo.** Finché non li cancelli. Vengono tenute al massimo 26 settimane passate. Il browser può eliminarli, per esempio se non usi l'app per molto tempo.
>
> **Che cosa puoi fare.** In Preferenze, Gestione dei dati, puoi esportare, importare o cancellare tutto. Per i dati di navigazione puoi scrivere a [contatto]. [Diritti e reclamo all'autorità: testo da inserire].
>
> **Età.** [Da definire].
>
> **Ultimo aggiornamento.** [Data].
