(function(){
var R=document.getElementById('bozza');if(!R||R.dataset.ok)return;R.dataset.ok=1;
var q=function(s){return R.querySelector(s)},qq=function(s){return Array.prototype.slice.call(R.querySelectorAll(s))};
var fermo=matchMedia('(prefers-reduced-motion:reduce)').matches;
var F='fill="currentColor"',L='fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="7"';
var T={
ristorante:{n:'Ristorante',t:'Il tavolo è già pronto.',l:'Tagliatelle al ragù|12 €|Menù del giorno|14 €',o:'Aperto fino alle 23',a:'Prenota un tavolo',d:'<circle cx="50" cy="50" r="33" '+L+'/><circle cx="50" cy="50" r="17" '+F+' opacity=".45"/><path d="M6 20v18q0 7 5 7t5-7V20M11 45v38M91 83V20q-9 8-7 34h7" '+L+' stroke-width="5"/>'},
bar:{n:'Bar o pasticceria',t:'Il cornetto è ancora caldo.',l:'Cappuccino e cornetto|2,80 €|Torta su ordinazione|28 €',o:'Aperto dalle 6.30',a:'Ordina una torta',d:'<path d="M18 42h52v20q0 20-20 20H38q-20 0-20-20z" '+F+'/><path d="M70 48h8q10 0 10 10t-10 10h-9M32 30q-6-7 0-13t0-12M50 30q-6-7 0-13t0-12" '+L+'/>'},
salone:{n:'Salone',t:'Esci e ti guardano tutti.',l:'Taglio e piega|35 €|Colore|45 €',o:'Primo posto: giovedì 15.30',a:'Prenota un orario',d:'<circle cx="26" cy="74" r="14" '+L+'/><circle cx="74" cy="74" r="14" '+L+'/><path d="M34 62 70 10M66 62 30 10" '+L+'/>'},
estetica:{n:'Centro estetico',t:'Un’ora solo per te.',l:'Pulizia viso|50 €|Manicure|22 €',o:'Aperto fino alle 19.30',a:'Prenota un orario',d:'<path d="M50 84Q18 62 50 14q32 48 0 70z" '+F+'/><path d="M50 84Q8 86 8 42q26 2 36 26M50 84q42 2 42-42-26 2-36 26" '+L+'/>'},
negozio:{n:'Negozio',t:'Entra, ti aiuto a scegliere.',l:'Nuovi arrivi|da 19 €|Buoni regalo|da 25 €',o:'Aperto fino alle 19.30',a:'Chiedi se c’è',d:'<path d="M18 34h64l6 54H12z" '+F+'/><path d="M34 44V28q0-16 16-16t16 16v16" '+L+'/>'},
palestra:{n:'Palestra',t:'Comincia da una prova.',l:'Lezione di prova|gratis|Mensile|45 €',o:'Aperto dalle 7 alle 22',a:'Prenota la prova',d:'<path d="M22 24h12v52H22zM66 24h12v52H66z" '+F+'/><path d="M12 38v24M88 38v24M34 50h32" '+L+'/>'},
officina:{n:'Officina',t:'La lasci al mattino, la riprendi la sera.',l:'Tagliando|da 120 €|Cambio gomme|40 €',o:'Aperto fino alle 18.30',a:'Chiama l’officina',d:'<path d="M84 26 70 40 60 30 74 16A22 22 0 0 0 46 44L14 76q-4 5 1 10t10 0l32-31a22 22 0 0 0 27-29z" '+F+'/>'},
artigiano:{n:'Artigiano',t:'Fatto a mano, su misura.',l:'Sopralluogo|gratis|Preventivo|in 2 giorni',o:'Rispondo entro sera',a:'Chiedi un preventivo',d:'<path d="M20 16h46q14 0 18 18H66v-4H20z" '+F+'/><path d="M43 34v54" '+L+' stroke-width="12"/>'},
studio:{n:'Studio',t:'Spiegato bene, senza paroloni.',l:'Primo incontro|gratis|Consulenza|60 €',o:'Ricevo anche online',a:'Fissa un incontro',d:'<path d="M12 16h76v48H46L28 82V64H12z" '+F+'/><path d="M30 34h40M30 47h24" fill="none" stroke="var(--m)" stroke-width="6" stroke-linecap="round"/>'}};
var C={rosso:'#b3261e',arancione:'#ff8a3d',giallo:'#ffc933',verde:'#1f6b43',blu:'#1f4fc4',viola:'#6b3a8f',nero:'#17181c'},CH={arancione:1,giallo:1};
var S={el:'Elegante',de:'Deciso',ac:'Accogliente'};
var d={tipo:'ristorante',nome:'',colore:'rosso',stile:'de'},passo=0,P=qq('.bz-p');
function metti(e,t){e.textContent=t}
function disegna(salta){
var t=T[d.tipo],s=q('.bz-s'),n=d.nome||'La tua attività',v=t.l.split('|');
s.className='bz-s '+d.stile;s.style.setProperty('--m',C[d.colore]);s.style.setProperty('--su',CH[d.colore]?'#17181c':'#fff');s.style.setProperty('--t',CH[d.colore]?'#17181c':C[d.colore]);
metti(q('.bz-su b'),n);metti(q('.bz-su strong'),t.t);metti(q('.bz-az'),t.a);
metti(q('.bz-url'),(n.normalize('NFD').replace(/[^a-zA-Z0-9]/g,'').toLowerCase()||'latuaattivita')+'.it');
q('.bz-dis').innerHTML='<svg viewBox="0 0 100 100">'+t.d+'</svg>';
var l=q('.bz-lis');l.textContent='';
for(var i=0;i<6;i+=2){var r=document.createElement('div'),a=document.createElement('span'),b=document.createElement('span');metti(a,i<4?v.at(i):t.o);metti(b,i<4?v.at(i+1):'●');if(i==4)r.className='bz-ora';r.appendChild(a);r.appendChild(b);l.appendChild(r)}
qq('.bz-scelte button').forEach(function(b){var k=b.parentNode.dataset.k;b.setAttribute('aria-pressed',b.dataset.v==d[k]&&(passo>{tipo:0,colore:2,stile:3}[k]))});
var testo='SITO. Ho provato la bozza sul sito: '+t.n.toLowerCase()+', colore '+d.colore+', carattere '+S[d.stile].toLowerCase()+'.';
q('#bz-manda').href=q('#bz-manda').getAttribute('href').split('#').shift()+'#bozza='+encodeURIComponent(JSON.stringify({a:d.nome,m:testo}));
if(salta&&!fermo){var c=q('.bz-corpo');c.classList.add('bz-salta');setTimeout(function(){c.classList.remove('bz-salta')},180)}
}
function festa(){if(fermo)return;var z=q('.bz-tel');for(var i=0;i<22;i++){var e=q('.bz-ast').cloneNode(true);e.setAttribute('class','bz-pezzo');z.appendChild(e);var a=Math.random()*6.28,r=170+Math.random()*210;e.animate([{transform:'translate(-50%,-50%) scale(.2)'},{transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) rotate(300deg) scale(1.3)',opacity:1,offset:.6},{transform:'translate('+Math.cos(a)*r*1.1+'px,'+(Math.sin(a)*r+150)+'px) rotate(560deg) scale(.5)',opacity:0}],{duration:1500+Math.random()*700,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=function(){this.remove()}.bind(e)}}
function vai(n,muovi){n=Math.max(0,Math.min(4,n));passo=n;P.forEach(function(p,i){p.hidden=i!=n});qq('.bz-barra i').forEach(function(b,i){b.classList.toggle('si',i<n)});q('#bz-indietro').hidden=!n;
if(n==4){metti(q('#bz-d5'),(d.nome?'Ecco '+d.nome+', online.':'Ecco il tuo sito.'));if(muovi)festa()}
disegna();if(muovi){var f=n==1?q('#bz-nome'):P.at(n).querySelector('.bz-dom');f.focus({preventScroll:true})}}
function crea(k,o,et,col){var z=q('[data-k='+k+']');Object.keys(o).forEach(function(v){var b=document.createElement('button');b.type='button';b.dataset.v=v;if(col){b.style.setProperty('--c',o[v]);b.setAttribute('aria-label',v)}else metti(b,et?o[v].n:o[v]);
b.addEventListener('click',function(){d[k]=v;b.setAttribute('aria-pressed','true');disegna(true);b.setAttribute('aria-pressed','true');var qui=passo;setTimeout(function(){if(passo==qui)vai(qui+1,true)},fermo?0:620)});z.appendChild(b)})}
crea('tipo',T,1);crea('colore',C,0,1);crea('stile',S);
q('#bz-nome').addEventListener('input',function(){d.nome=this.value.trim();disegna()});
P.at(1).addEventListener('submit',function(e){e.preventDefault();vai(2,true)});
q('#bz-indietro').addEventListener('click',function(){vai(passo-1,true)});
q('#bz-caso').addEventListener('click',function(){var s=function(o,x){var k=Object.keys(o).filter(function(y){return y!=x});return k.at(Math.floor(Math.random()*k.length))};d.colore=s(C,d.colore);d.stile=s(S,d.stile);disegna(true)});
var c=q('.bz-corpo');if(!fermo&&matchMedia('(hover:hover)').matches)R.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--ry',((e.clientX-r.left-r.width/2)/innerWidth*22).toFixed(1)+'deg');c.style.setProperty('--rx',(-(e.clientY-r.top-r.height/2)/innerHeight*12).toFixed(1)+'deg')});
vai(0);
})();
