(function(){
var R=document.getElementById('bozza');if(!R||R.dataset.ok)return;R.dataset.ok=1;
var q=function(s){return R.querySelector(s)},base=R.dataset.foto;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* tipo: articolo, esempio, paese, frase, invito, carattere (famiglia, stile, maiuscole, spaziatura, altezza massima) */
var T={
salone:{v:'Taglio e piega|35 €|Colore|45 €|Barba|15 €',o:'Martedì-sabato, 9-19',o2:'Lunedì chiuso',k:'#7a4a2c',p:'#f6eee4',n:'un salone',e:'Luce',c:'Lodi',t:'Taglio, colore e piega su appuntamento',a:'Prenota un orario',f:'BZ Italiana',l:'0'},
ristorante:{v:'Tagliatelle al ragù|12 €|Menù del giorno|14 €|Torta della casa|5 €',o:'Oggi 12-15 e 19-23',o2:'Mercoledì chiuso',k:'#8a2f1d',p:'#f8efe4',n:'un ristorante',e:'Da Rina',c:'Crema',t:'Cucina di casa, a pranzo e a cena',a:'Prenota un tavolo',f:'BZ Cormorant',l:'-.04em'},
bar:{v:'Cappuccino e cornetto|2,80 €|Torta a fette|4,50 €|Torta su ordinazione|28 €',o:'Tutti i giorni, 6.30-20',o2:'Domenica dalle 7.30',k:'#5a3a22',p:'#f5ece1',n:'un bar',e:'Centrale',c:'Pavia',t:'Colazioni dalle 6.30, torte su ordinazione',a:'Ordina una torta',f:'BZ DM Serif',s:'italic',l:'-.025em'},
estetica:{v:'Pulizia viso|50 €|Manicure|22 €|Massaggio, un’ora|60 €',o:'Lunedì-sabato, 9-19.30',o2:'Giovedì fino alle 21',k:'#5f6147',p:'#f1efe6',n:'un centro estetico',e:'Alba',c:'Monza',t:'Viso, corpo e mani, un’ora solo per te',a:'Prenota un trattamento',f:'BZ Cormorant',s:'italic',l:'-.035em'},
boutique:{v:'Maglia in lana|89 €|Borsa in pelle|140 €|Buono regalo|da 25 €',o:'Oggi 9.30-19.30',o2:'Domenica 15-19',k:'#7b3f26',p:'#f5efe7',n:'una boutique',e:'Nora',c:'Como',t:'Capi scelti uno per uno',a:'Scopri i nuovi arrivi',f:'BZ Bodoni',l:'-.045em'},
palestra:{v:'Lezione di prova|gratis|Mensile|45 €|Annuale|390 €',o:'Lunedì-venerdì, 7-22',o2:'Sabato 9-18',k:'#b3261e',p:'#eeeeef',n:'una palestra',e:'Spinta',c:'Lecco',t:'Sala pesi e corsi, dalle 7 alle 22',a:'Prova una lezione',f:'BZ Anton',u:1,l:'-.01em'},
studio:{v:'Primo incontro|gratis|Consulenza|60 €|Pratica completa|da 180 €',o:'Lunedì-venerdì, 9-18',o2:'Anche in videochiamata',k:'#23405f',p:'#eef0f0',n:'uno studio',e:'Ferri',c:'Varese',t:'Consulenze chiare, senza paroloni',a:'Fissa un incontro',f:'BZ Garamond',l:'-.04em'},
bb:{v:'Camera doppia|85 €|Camera sul verde|110 €|Colazione|compresa',o:'Arrivo dalle 15 alle 20',o2:'Aperto tutto l’anno',k:'#3e5a34',p:'#f0f0e6',n:'un B&B',e:'Il Glicine',c:'Bellagio',t:'Poche camere, colazione vista valle',a:'Guarda le camere',f:'BZ Gilda',l:'-.035em'}};
var S=q('#bz-tipo'),N=q('#bz-nome'),C=q('#bz-citta'),big=q('.bz-nome'),tipo='salone',prima='',pronte={};
Object.keys(T).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=T[k].n;S.appendChild(o)});
function carica(k,n){var u=base+k+'-'+n+'.webp';if(!pronte[u]){var i=new Image();i.src=u;pronte[u]=i.decode().then(function(){return u},function(){return u})}return pronte[u]}
function foto(z,k,n,ritardo){return carica(k,n).then(function(u){
if(k!==tipo)return;var w=document.createElement('div'),i=document.createElement('img');w.className='bz-foto';i.src=u;i.alt='';w.appendChild(i);z.appendChild(w);
var via=function(){while(z.firstElementChild!==w)z.firstElementChild.remove()};
if(calmo||z.children.length<2){via();return}
i.animate([{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:2200,delay:ritardo,easing:'cubic-bezier(.16,.8,.2,1)',fill:'backwards'});
w.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:1150,delay:ritardo,easing:'cubic-bezier(.7,0,.15,1)',fill:'backwards'}).onfinish=via})}
function misura(){
big.style.transition='none';var g=big.style.fontSize;big.style.fontSize='100px';var w=big.offsetWidth,h=big.offsetHeight,W=q('.bz-giu').clientWidth,H=q('.bz-scena').clientHeight;
var largo=innerWidth>980,limite=largo?W-235:W,mis=Math.min(limite/w,H*(largo?.5:.46)/h)*100;
big.style.fontSize=g||mis+'px';big.offsetWidth;big.style.transition='';big.style.fontSize=mis.toFixed(1)+'px'}
function nome(tutto){
var n=N.value.trim()||T[tipo].e,riga=n.split(' ');
/* i nomi lunghi vanno su due righe equilibrate */
if(n.length>11&&riga.length>1){var m=1,b=99;for(var i=1;i<riga.length;i++){var d=Math.abs(riga.slice(0,i).join(' ').length-riga.slice(i).join(' ').length);if(d<b){b=d;m=i}}riga=Array.of(riga.slice(0,m).join(' '),riga.slice(m).join(' '))}else riga=Array.of(n);
var chiave=riga.join('\n');if(chiave===prima&&!tutto)return;
var uguali=0;if(!tutto)while(uguali<chiave.length&&chiave.charAt(uguali)===prima.charAt(uguali))uguali++;
big.textContent='';var k=0;riga.forEach(function(r){var s=document.createElement('span');Array.from(r).forEach(function(x){var i=document.createElement('i');i.textContent=x;if(k<uguali)i.style.animation='none';else i.style.animationDelay=(tutto?250+(k*45):0)+'ms';s.appendChild(i);k++});k++;big.appendChild(s)});
prima=chiave;var t=T[tipo];big.style.fontFamily='"'+t.f+'",Georgia,serif';big.style.fontStyle=t.s||'normal';big.style.textTransform=t.u?'uppercase':'none';big.style.letterSpacing=t.l;
q('.bz-su span').textContent=n;var st=q('.bz-alto strong');st.textContent=n;st.style.cssText=big.style.cssText;st.style.fontSize=(n.length>12?26:n.length>7?34:46)+'px';q('.bz-barra span').textContent=(n.normalize('NFD').replace(/[^a-zA-Z0-9]/g,'').toLowerCase()||'latuaattivita')+'.it';misura();
var att=chiave;if(document.fonts)document.fonts.load((t.s||'normal')+' 100px "'+t.f+'"').then(function(){if(prima===att)misura()})}
function testi(){
var t=T[tipo],c=C.value.trim();S.value=tipo;q('.bz-tipo b').textContent=t.n;
N.previousElementSibling.textContent=N.value||N.placeholder;C.previousElementSibling.textContent=C.value||C.placeholder;
q('.bz-riga').textContent=t.t+(c?', '+c:'');
var a=q('.bz-ok');a.href=a.getAttribute('href').split('#').shift()+'#bozza='+encodeURIComponent(JSON.stringify({a:demo?'':N.value.trim(),m:'SITO. Ho '+t.n+(c&&!demo?' a '+c:'')+'. Ho provato la foto e il nome sul sito, vorrei vedere la bozza vera.'}))}
function voci(z,t,n){z.textContent='';var v=t.v.split('|');for(var i=0;i<n*2;i+=2){var r=document.createElement('div'),b=document.createElement('b');r.className='bz-voce';r.appendChild(document.createElement('span')).textContent=v.at(i);b.textContent=v.at(i+1);r.appendChild(b);z.appendChild(r)}}
function pagina(){var t=T[tipo];R.style.setProperty('--k',t.k);R.style.setProperty('--p',t.p);voci(q('.bz-lista'),t,3);voci(q('.bz-mini'),t,2);q('.bz-ore b').textContent=t.o;q('.bz-ore span').textContent=t.o2;R.querySelectorAll('.bz-az').forEach(function(a){a.textContent=t.a})}
function cambia(k){tipo=k;pagina();foto(q('.bz-tfoto'),k,1,120);foto(q('.bz-fondo'),k,1,0);foto(q('.bz-due'),k,2,220);nome(true);testi()}
/* finché nessuno tocca, la frase si compila da sola con qualche esempio; poi si ferma */
var demo=!calmo,vista=false,giro=0,timer=0;
function scrivi(k){var t=T[k];N.value='';C.value=t.c;cambia(k);var i=0;(function l(){if(!demo)return;N.value=t.e.slice(0,++i);testi();if(i<t.e.length)timer=setTimeout(l,85)})()}
function avanti(){if(!demo)return;var ks=Object.keys(T);if(vista&&!document.hidden){if(++giro>5)return;scrivi(ks[giro%ks.length])}timer=setTimeout(avanti,4300)}
function basta(){if(!demo)return;demo=false;clearTimeout(timer);N.value='';C.value='';nome(false);testi()}
R.addEventListener('pointerdown',function(e){if(e.target.closest('.bz-c'))basta()});
R.addEventListener('focusin',function(e){if(e.target.closest('.bz-c'))basta()});
S.addEventListener('change',function(){var v=S.value;basta();cambia(v)});
N.addEventListener('input',function(){nome(false);testi()});C.addEventListener('input',testi);
Array.of(N,C).forEach(function(i){i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();i===N?C.focus():C.blur()}})});
function largo(){R.style.setProperty('--vw',document.documentElement.clientWidth+'px');misura()}
largo();addEventListener('resize',largo);
if(demo)C.value=T[tipo].c;pagina();nome(true);testi();
new IntersectionObserver(function(v,o){if(v.some(function(e){return e.isIntersecting})){o.disconnect();foto(q('.bz-fondo'),tipo,1,0);foto(q('.bz-tfoto'),tipo,1,0);foto(q('.bz-due'),tipo,2,0)}},{rootMargin:'600px'}).observe(R);
new IntersectionObserver(function(v){v.forEach(function(e){vista=e.isIntersecting});if(vista){if(!giro&&demo&&!timer)timer=setTimeout(avanti,3200);if(!R.dataset.pre){R.dataset.pre=1;Object.keys(T).reduce(function(p,k){return p.then(function(){return carica(k,1)}).then(function(){return carica(k,2)})},Promise.resolve())}}},{threshold:.35}).observe(R);
if(!calmo&&matchMedia('(hover:hover)').matches){var z=q('.bz-tel');R.addEventListener('pointermove',function(e){z.style.setProperty('--dx',((.5-e.clientX/innerWidth)*18).toFixed(1)+'px');z.style.setProperty('--dy',((.5-e.clientY/innerHeight)*18).toFixed(1)+'px')})}
})();
