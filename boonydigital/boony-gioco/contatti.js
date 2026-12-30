(function(){
function riempi(){
if(location.hash.indexOf('#bozza=')!==0)return;
var b;try{b=JSON.parse(decodeURIComponent(location.hash.slice(7)))}catch(e){return}
var a=document.querySelector('input[data-original_id="attivita"]'),m=document.querySelector('textarea[data-original_id="messaggio"]');
if(a&&!a.value&&typeof b.a==='string')a.value=b.a.slice(0,60);
if(m&&!m.value&&typeof b.m==='string')m.value=b.m.slice(0,300);
history.replaceState(null,'',location.pathname);
var f=a&&a.closest('.et_pb_contact');if(f)setTimeout(function(){f.scrollIntoView({block:'center'})},300);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',riempi);else riempi();
})();
