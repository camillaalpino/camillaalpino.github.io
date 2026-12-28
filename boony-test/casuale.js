/* azioni a caso sull'app vera, con controlli dopo ogni passo. Uso: node casuale.js finestre azioni */
const { server, apri, chromium } = require('./base');
const [, , seedN = '3', ops = '120'] = process.argv;
(async () => {
  const b = await chromium.launch(),
    srv = await server();
  const err = [];
  const R = await Promise.all(
    Array.from({ length: +seedN }, async (_, k) => {
      const p = await apri(b, srv, { h: 800 });
      return p
        .evaluate(
          async ([k, ops]) => {
            const bad = [],
              cnt = {};
            let last = '';
            const ri = n => Math.floor(Math.random() * n),
              pick = a => a[ri(a.length)];
            const chk = () => {
              const E = m => bad.push(last + ': ' + m);
              if (!plan || plan.miss) return;
              const M = plan.meals;
              DISP.forEach(x => {
                if (!(x.g > 0)) E('lotto negativo ' + x.id + x.g);
              });
              if (M.length != plan.L.length) E('L');
              M.forEach((m, i) => {
                const L = plan.L[i];
                if (L.k != m.k || L.day != m.day) E('L fuori posto');
                if (m.to != null) {
                  const z = M[m.to];
                  if (!z || z.from != i || z.ids.join() != m.ids.join() || z.g.join() != m.g.join()) E('avanzo rotto');
                  if (!m.cot && z.day != m.day + 1) E('avanzo giorno');
                  if (m.cot && z.day - m.day > giorniFrigo(m.ids) && z.day != m.day + 1) E('avanzo troppo vecchio');
                  if (!riusabile(m.t, m.ids)) E('avanzo non ammesso');
                }
                if (m.from != null && M[m.from]?.to != i) E('from rotto');
                if (m.ok && !m.cot) E('mangiato non preparato');
                if (m.cot?.da && m.from != null && !M[m.from].cot) E('pranzo pronto senza cena');
              });
              if (new Set(M.map(m => m.u)).size != M.length) E('uid doppi');
              for (let d = 0; d < 7; d++) for (const q of 'cpsd') if (plan.s.grid[d][q] != M.filter(m => m.day == d && m.k == q).length) E('griglia');
              const { R } = conti(),
                need = {},
                st = {};
              M.forEach(m => {
                if (!m.cot) m.ids.forEach((id, j) => (need[id] = (need[id] || 0) + m.g[j] * plan.s.people));
              });
              DISP.filter(lottoOk).forEach(x => (st[x.id] = (st[x.id] || 0) + x.g));
              if (Object.keys(R).sort().join() != Object.keys(need).sort().join()) E('voci');
              for (const id in R) {
                const x = R[id];
                if (Math.abs(x.need - need[id]) > 0.01) E('need ' + id);
                if (x.casa) continue;
                if (x.have > (st[id] || 0) + 0.01) E('usa più del disponibile ' + id);
                if (x.cart > (plan.cart[id]?.g || 0) + 0.01) E('usa più del carrello');
                if (Math.abs(x.have + x.cart + x.miss - x.need) > 0.01) E('somma ' + id);
                if (x.n != Math.ceil(x.miss / cf(id) - 1e-9)) E('conf ' + id);
                if (x.res < -0.01) E('residuo negativo');
                if (Math.abs(x.e - x.n * price(id, S)) > 0.001) E('costo');
              }
              const t = totali();
              if (Math.abs(t.menu + t.extra - t.tot) > 0.001 || Math.abs(t.presi + t.mancanti - t.tot) > 0.001) E('totali');
              if (!isFinite(t.tot)) E('nan');
              const V = new Set(GIU.vie.map(chiave));
              M.forEach(m => {
                if (V.has(chiave(m)) && !m.cot && !cnt.senza) E('esclusa ricomparsa ' + title(m));
              });
              const o = JSON.parse(localStorage.boony);
              if (JSON.stringify(o.plan) != JSON.stringify(plan) || JSON.stringify(o.disp) != JSON.stringify(DISP)) E('non salvato');
            };
            const tot = id => DISP.filter(x => x.id == id).reduce((a, x) => a + x.g, 0),
              stato0 = () => JSON.stringify([plan, DISP, GIU, STO, EXTRA, S]);
            const cbs = () => {
              let n = 0;
              while ($('dlg').open && CB.length && n++ < 4) {
                const f = pick(CB);
                CB = [];
                $('dlg').close();
                f();
              }
            };
            const attendi = async () => {
              while (lavoro) await new Promise(r => setTimeout(r, 20));
              if (step == 'pronto') {
                step = null;
                draw();
              }
            };
            step = 4;
            await build();
            await attendi();
            chk();
            const OPS = {
              agg: () => {
                nuovo(pick(IDS));
                FD.q = String(1 + ri(5) * 100);
                FD.un = pick(unita(FD.id))[0];
                if (ri(2)) FD.scad = piu(oggi(), ri(9) - 1);
                FD.prima = ri(3) == 0;
                FD.sempre = ri(12) == 0;
                AZ.dsalva();
              },
              agg2: () => {
                const u = pick(Object.keys(conti().R));
                if (!u) return;
                nuovo(u);
                FD.q = '300';
                FD.un = 'g';
                if (!unita(u).some(x => x[0] == 'g')) FD.un = 'ml';
                AZ.dsalva();
              },
              mod: () => {
                if (!DISP.length) return;
                modifica(pick(DISP).u);
                FD.q = '2';
                AZ.dsalva();
              },
              via: () => {
                if (!DISP.length || ri(3)) return;
                modifica(pick(DISP).u);
                AZ.dvia();
              },
              prendi: () => {
                for (let i = 0; i < 4; i++) {
                  const id = pick(Object.keys(conti().R));
                  if (id) {
                    const g0 = plan.cart[id]?.g || 0,
                      x = conti().R[id].n * cf(id);
                    fai('p', () => prendi(id), null);
                    fai('p', () => prendi(id), null);
                    if (!S.home.includes(id) && Math.abs((plan.cart[id]?.g || 0) - g0 - x) > 0.01) bad.push('doppio tocco carrello');
                  }
                }
              },
              riponi: () => AZ.riponi(),
              rendi: () => {
                const id = pick(Object.keys(plan.buy));
                if (id) fai('r', () => rendi(id), null);
              },
              cot: () => {
                const i = ri(plan.meals.length),
                  m = plan.meals[i];
                if (m.cot || m.from != null) return;
                const N = serve(i),
                  pr = scoperti(i),
                  b0 = Object.fromEntries(Object.keys(N).map(id => [id, giaIn(id)]));
                prepara(i);
                cbs();
                if (!plan.meals[i].cot) return bad.push('non preparata');
                if (!pr.length)
                  for (const id in N) if (!S.home.includes(id) && Math.abs(b0[id] - giaIn(id) - N[id]) > 0.05) bad.push('scalato male ' + id);
                const s = JSON.stringify(DISP);
                prepara(i);
                cbs();
                fai('x', () => cuoci(i), null);
                if (JSON.stringify(DISP) != s) bad.push('preparata due volte');
              },
              scuoci: () => {
                const i = plan.meals.findIndex(m => m.cot && !m.cot.da && ri(2));
                if (i < 0) return;
                const m = plan.meals[i],
                  b0 = {};
                m.cot.uso.forEach(([l, g]) => (b0[l.id] ??= tot(l.id)));
                const q = {};
                m.cot.uso.forEach(([l, g]) => (q[l.id] = (q[l.id] || 0) + g));
                AZ.scuoci(i);
                for (const id in q) if (Math.abs(tot(id) - b0[id] - q[id]) > 0.01) bad.push('ripristino ' + id);
                $('dlg').close();
              },
              eat: () => {
                const i = plan.meals.findIndex(m => m.cot && ri(2));
                if (i >= 0) AZ.eat(i);
              },
              fuori: () => {
                const i = ri(plan.meals.length);
                if (plan.meals[i]?.ok || ri(2)) return;
                const d = JSON.stringify(DISP);
                AZ.fuori(i);
                cbs();
                if (JSON.stringify(DISP) != d) bad.push('fuori tocca dispensa');
              },
              rimetti: async () => {
                const x = pick(plan.fuori || []);
                if (x) {
                  AZ.rimetti(x.day + x.k);
                  await attendi();
                }
              },
              domani: () => {
                const i = ri(plan.meals.length);
                if (plan.meals[i]?.ok) return;
                const d = JSON.stringify(DISP);
                AZ.domani(i);
                cbs();
                if (JSON.stringify(DISP) != d) bad.push('sposta tocca dispensa');
              },
              spd: () => {
                const i = ri(plan.meals.length);
                if (plan.meals[i]?.ok) return;
                AZ.spd(i + ',' + ri(7));
                cbs();
              },
              cambia: async () => {
                const i = ri(plan.meals.length),
                  m = plan.meals[i];
                if (m.lock || m.ok || m.cot) return;
                await altre(i);
                if (AL.L.length) {
                  const c0 = totali().menu,
                    x = pick(AL.L);
                  const j = AL.L.indexOf(x);
                  if (new Set(AL.L.map(z => z.m.t)).size != AL.L.length) bad.push('alternative uguali');
                  AZ.scegli(j);
                  const c1 = totali().menu;
                  if (Math.abs(c1 - c0 - x.d) > 0.011) bad.push('variazione spesa ' + (c1 - c0).toFixed(2) + ' detta ' + x.d.toFixed(2));
                } else $('dlg').close();
              },
              lock: () => AZ.lock(ri(plan.meals.length)),
              cuore: () => AZ.cuore(pick(plan.meals).u),
              mah: () => AZ.mah(ri(plan.meals.length)),
              mai: () => {
                if (ri(3)) return;
                const n0 = GIU.vie.length;
                AZ.mai(ri(plan.meals.length));
                cbs();
              },
              prezzo: () => {
                const id = pick(IDS);
                fai('z', () => setS('price', { ...S.price, [id]: 1 + ri(5) }), null);
              },
              fmt: () => {
                const id = pick(IDS);
                fai('z', () => setS('fmt', { ...S.fmt, [id]: 100 + ri(9) * 50 }), null);
              },
              extra: () => {
                extra('');
                FX.n = 'Sapone';
                FX.e = '2,5';
                AZ.xsalva();
                AZ.xsalva();
              },
              spunta: () => {
                const x = pick(EXTRA);
                if (x)
                  fai(
                    'e',
                    () => {
                      x.ok = !x.ok;
                    },
                    null
                  );
              },
              giorni: async () => {
                if (ri(4)) return;
                const f = JSON.stringify(plan.meals.filter(m => m.cot || m.lock).map(m => [m.u, m.ids, m.g, m.day])),
                  D = [0, 1, 2, 3, 4, 5, 6].filter(() => ri(2)),
                  o = JSON.stringify(plan.meals.filter(m => !D.includes(m.day)).map(m => [m.u, m.day, m.ids]));
                if (!D.length) return;
                await build({ giorni: D });
                await attendi();
                if (JSON.stringify(plan.meals.filter(m => m.cot || m.lock).map(m => [m.u, m.ids, m.g, m.day])) != f)
                  bad.push('giorni: fermi cambiati');
                if (JSON.stringify(plan.meals.filter(m => !D.includes(m.day)).map(m => [m.u, m.day, m.ids])) != o) bad.push('giorni: toccati altri');
              },
              tutto: async () => {
                if (ri(6)) return;
                nuovaSett({});
                cbs();
                await attendi();
              },
              nuova: async () => {
                if (ri(6)) return;
                const v = plan;
                plan.s.start = piu(plan.s.start, -7);
                save();
                const s0 = plan.s.start,
                  n = STO.length;
                nuovaSett({ start: oggi(), when: 'oggi' });
                cbs();
                await attendi();
                if (plan.s.start != oggi()) bad.push('nuova data');
                if (!STO.some(w => w.s0 == s0)) bad.push('non archiviata');
                if (Object.keys(plan.cart).length) bad.push('carrello non vuoto');
              },
              riusa: async () => {
                if (!STO.length || ri(4)) return;
                const w = pick(STO);
                AZ.riusa(w.u + ',domani');
                cbs();
                await attendi();
              },
              annulla: () => annulla()
            };
            for (let n = 0; n < ops; n++) {
              const k = pick(Object.keys(OPS));
              last = k;
              cnt[k] = (cnt[k] || 0) + 1;
              const s = stato0(),
                l = (PILA.length = 0);
              try {
                await OPS[k]();
              } catch (e) {
                bad.push(k + ' ECC ' + e.message + (e.stack || '').split('\n')[1]);
              }
              CB = [];
              $('dlg').close();
              chk();
              if (k != 'annulla' && PILA.length == l + 1 && ri(4) == 0 && !['nuova'].includes(k)) {
                annulla();
                if (stato0() != s) bad.push('annulla ' + k + ' non identico');
                chk();
              }
              if (plan.miss || !plan.meals.length) {
                GIU.vie = [];
                S.home = ['olio'];
                S.start = oggi();
                plan = null;
                await build();
                await attendi();
              }
            }
            return {
              cnt: JSON.stringify(cnt),
              bad: [...new Set(bad)].slice(0, 15),
              n: bad.length,
              vie: GIU.vie.length,
              sto: STO.length,
              disp: DISP.length
            };
          },
          [k, +ops]
        )
        .then(r => {
          err.push(...p.err.filter(x => !/Playwright/.test(x)));
          return r;
        });
    })
  );
  console.log(JSON.stringify(R, null, 1));
  console.log([...new Set(err)]);
  await b.close();
  srv.close();
  process.exitCode = R.some(r => r.n) || err.length ? 1 : 0;
})();
