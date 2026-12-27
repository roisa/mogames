/* mo-store.js: the "Unlock all levels" purchase. App only.
   On the website this file does nothing: every level of every game stays open, as before.
   Inside the iOS app (the native side adds the message handler "moStore", see ios/MoStore.swift):
   - every game opens for free; games with levels keep their first half free,
   - a game asks  MoStore.paid(n, free)  before it starts level n (free = how many levels are free in that game),
     and calls  MoStore.open()  when the answer is true: a parent question, then the purchase card,
   - it talks to the App Store through the handler: {cmd:'state'|'buy'|'restore'}.
   The native side answers with  MoStore.set({owned:true|false, price:'$7.99'})  and  MoStore.fail('cancel'|'pending'|'none'|text).
   To try it in a browser: open the home page with ?store=demo (no real purchase; "buy" just opens the levels).
   The demo stays on while you move between games in that tab; ?store=off ends it. */
(function(){
'use strict';
var BASE=((document.currentScript&&document.currentScript.src)||'').replace(/mo-store\.js.*$/,'');
var PRIVACY=(location.protocol==='mogames:'||window.MoGamesApp)?'https://babymo.id/mogames/privacy/?app=1':BASE+'privacy/',   /* the app opens web links in a Safari sheet */
    TERMS='https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
var bridge=null;try{bridge=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.moStore||null}catch(e){}
var q=new URLSearchParams(location.search),ss={};try{ss=window.sessionStorage}catch(e){}
try{if(q.get('store')==='demo'){ss.moStoreDemo='1';ss.moStorePrice=q.get('price')||'$7.99';ss.moStoreGate=q.get('gate')==='0'?'0':'1';if(q.get('owned')==='0')localStorage.setItem('moUnlocked','0')}
  if(q.get('store')==='off'){delete ss.moStoreDemo}}catch(e){}
var demo=!bridge&&ss.moStoreDemo==='1';
if(!bridge&&!demo)return;

var owned=false,price=demo?(ss.moStorePrice||'$7.99'):'',busy=false,sheet=null,msg='',noPrice=false,waitT=0;
try{owned=localStorage.getItem('moUnlocked')==='1'}catch(e){}
function id(){return (document.documentElement.lang||'en').slice(0,2)==='id'}
var TX={
 title:['Unlock all levels','Buka semua level'],
 lead:['The first levels of every game are free. One purchase opens all the levels in every game.','Level-level awal di setiap game gratis. Satu kali beli membuka semua level di setiap game.'],
 p1:['Pay once, yours forever','Bayar sekali, milikmu selamanya'],
 p2:['No ads, no subscription','Tanpa iklan, tanpa langganan'],
 p3:['Works with Family Sharing','Bisa dengan Keluarga Berbagi'],
 buy:['Unlock for {p}','Buka seharga {p}'],
 wait:['Loading the price…','Memuat harga…'],retry:['Try again','Coba lagi'],
  noprice:['The App Store did not answer. Check the internet connection and try again.','App Store belum menjawab. Periksa koneksi internet lalu coba lagi.'],
 restore:['Restore purchase','Pulihkan pembelian'],later:['Not now','Nanti saja'],
 privacy:['Privacy Policy','Kebijakan Privasi'],terms:['Terms of Use','Ketentuan Penggunaan'],
 gT:['For parents','Untuk orang tua'],gP:['Answer the question to see the purchase.','Jawab soal ini untuk melihat pembelian.'],
 done:['Alhamdulillah! All levels are open.','Alhamdulillah! Semua level sudah terbuka.'],
 none:['No earlier purchase was found for this Apple Account.','Tidak ada pembelian sebelumnya untuk Akun Apple ini.'],
 pending:['The purchase is waiting for approval.','Pembelian menunggu persetujuan.'],
 err:['The purchase did not go through. Please try again.','Pembelian belum berhasil. Silakan coba lagi.'],
 set:['Unlock all levels','Buka semua level'],setOk:['All levels are unlocked','Semua level sudah terbuka']};
function t(k){return TX[k][id()?1:0]}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function send(cmd){
  if(bridge){try{bridge.postMessage({cmd:cmd})}catch(e){}return}
  /* browser demo: pretend the App Store answered */
  if(cmd==='buy')setTimeout(function(){api.set({owned:true})},700);
  if(cmd==='restore')setTimeout(function(){busy=false;msg=t('none');draw()},700)}

var css=document.createElement('style');css.textContent=
'._msS{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:max(14px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));background:rgba(30,16,4,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow:auto;font-family:Fredoka,system-ui,sans-serif;text-transform:none;letter-spacing:0}'+
'._msC{position:relative;width:min(400px,100%);margin:auto;border-radius:30px;background:#fff8ee;color:#2e1c0a;text-align:center;padding:0 20px 16px;box-shadow:0 8px 0 rgba(150,80,0,.35),0 24px 50px rgba(0,0,0,.4);border:4px solid #fff}'+
'._msH{margin:0 -20px;border-radius:26px 26px 0 0;height:150px;background:linear-gradient(160deg,#ffb23a,#ff6a00);position:relative;overflow:hidden}'+
'._msH:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(255,255,1,.55),transparent 45%),radial-gradient(circle at 85% 80%,rgba(0,170,12,.5),transparent 50%)}'+
'._msH img{position:absolute;left:50%;bottom:-8px;height:150px;transform:translateX(-50%);filter:drop-shadow(0 6px 8px rgba(80,30,0,.35))}'+
'._msC h2{margin:14px 0 4px;font-size:27px;line-height:1.1;font-weight:700;color:#c14a00}'+
'._msC p{margin:0 auto;font-size:16px;line-height:1.35;max-width:32ch}'+
'._msC ul{list-style:none;margin:12px auto 0;padding:0;display:grid;gap:6px;text-align:left;width:max-content;max-width:100%;font-size:16px;font-weight:500}'+
'._msC li{display:flex;gap:8px;align-items:center}._msC li:before{content:"";flex:none;width:22px;height:22px;border-radius:50%;background:#00aa0c url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M6 12.5l4 4 8-9\' fill=\'none\' stroke=\'%23fff\' stroke-width=\'3.2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E") center/70% no-repeat}'+
'._msB{display:block;width:100%;margin-top:14px;min-height:58px;border:0;border-radius:999px;color:#fff;font:700 21px/1.1 Fredoka,system-ui,sans-serif;background:linear-gradient(#45dc50,#00aa0c 62%,#009c0b);box-shadow:inset 0 3px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.1),0 5px 0 #00700a,0 9px 14px rgba(0,70,0,.22);text-shadow:0 2px 0 rgba(0,70,0,.3);cursor:pointer;padding:8px 12px}'+
'._msB:active{transform:translateY(3px);box-shadow:inset 0 3px 0 rgba(255,255,255,.45),0 2px 0 #00700a}._msB:disabled{opacity:.6;cursor:default}'+
'._msR{display:flex;gap:8px;margin-top:10px}._msR button{flex:1;min-height:46px;border-radius:16px;border:2px solid #f0d9b4;background:#fff;color:#6b3d00;font:600 15px/1.1 Fredoka,system-ui,sans-serif;cursor:pointer;padding:4px 8px}'+
'._msM{min-height:1.3em;margin-top:8px;font-size:14.5px;font-weight:600;color:#b5370b}'+
'._msF{margin-top:4px;font-size:13px}._msF a{color:#6b4a22;text-decoration:underline;margin:0 6px}'+
'._msT{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom,0px));font-family:Fredoka,system-ui,sans-serif;transform:translateX(-50%);z-index:2147482001;background:#00aa0c;color:#fff;font:700 17px/1.2 Fredoka,system-ui,sans-serif;padding:12px 20px;border-radius:99px;box-shadow:0 5px 0 #007a09;text-align:center;max-width:90vw}'+
/* mo-gloss */'._msB{background:radial-gradient(15px 6px at 30px 32%,rgba(255,255,255,.95),rgba(255,255,255,.55) 55%,rgba(255,255,255,0) 100%),radial-gradient(3.5px 3.5px at 17px 52%,rgba(255,255,255,.9),rgba(255,255,255,0) 100%),linear-gradient(180deg,#61ca68 0%,#00aa0c 58%,#008f0a 100%);border:3px solid #005e07;border-radius:999px;box-shadow:inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 4px 0 #005e07,0 8px 14px rgba(0,0,0,.22);text-shadow:0 2px 0 #005e07,0 0 2px #005e07}._msB:active{transform:translateY(3px);box-shadow:inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 1px 0 #005e07}'+
'@media (max-height:620px){._msH{height:96px}._msH img{height:100px}._msC h2{font-size:23px;margin-top:10px}._msC ul{display:none}}';
document.head.appendChild(css);

function paint(){var b=document.getElementById('_msSet');if(b){b.textContent=owned?t('setOk'):t('set');b.disabled=owned}}

function draw(){if(!sheet)return;
  sheet.querySelector('._msC').innerHTML='<div class="_msH"><img src="'+BASE+'home/mo-present.webp" alt=""></div>'+
   '<h2>'+t('title')+'</h2><p>'+t('lead')+'</p>'+
   '<ul><li>'+t('p1')+'</li><li>'+t('p2')+'</li><li>'+t('p3')+'</li></ul>'+
   (price?'<button class="_msB" type="button" data-a="buy"'+(busy?' disabled':'')+'>'+esc(t('buy').replace('{p}',price))+'</button>'
    :noPrice&&!busy?'<button class="_msB" type="button" data-a="state">'+t('retry')+'</button>'
    :'<button class="_msB" type="button" disabled>'+t('wait')+'</button>')+
   '<div class="_msR"><button type="button" data-a="restore"'+(busy?' disabled':'')+'>'+t('restore')+'</button><button type="button" data-a="x">'+t('later')+'</button></div>'+
   '<div class="_msM" role="status">'+esc(msg||(noPrice&&!price&&!busy?t('noprice'):''))+'</div>'+
   '<div class="_msF"><a href="'+PRIVACY+'" target="_blank" rel="noopener">'+t('privacy')+'</a><a href="'+TERMS+'" target="_blank" rel="noopener">'+t('terms')+'</a></div>'}
function open(){if(sheet||owned)return;msg='';busy=false;sheet=document.createElement('div');sheet.className='_msS';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label',t('title'));
  sheet.innerHTML='<div class="_msC"></div>';document.body.appendChild(sheet);draw();if(!price)askPrice();
  sheet.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(e.target===sheet||(b&&b.dataset.a==='x'))return close();if(!b||busy)return;
    busy=true;msg='';if(b.dataset.a==='state'){noPrice=false;busy=false;draw();askPrice();return}draw();send(b.dataset.a)})}
function askPrice(){noPrice=false;clearTimeout(waitT);waitT=setTimeout(function(){if(!price){noPrice=true;busy=false;draw()}},15000);send('state')}
function close(){if(sheet){sheet.remove();sheet=null}}
function ask(){if(owned)return;var go=function(){open()};if(demo&&ss.moStoreGate==='0')return go();
  if(window.MoTime&&MoTime.gate)MoTime.gate(go,t('gT'),t('gP'));else go()}
function toast(s){var e=document.createElement('div');e.className='_msT';e.setAttribute('role','status');e.textContent=s;document.body.appendChild(e);setTimeout(function(){e.remove()},3200)}

function tell(){try{window.dispatchEvent(new Event('mostore:change'))}catch(e){}}
var api=window.MoStore={
  active:true,
  /* is level n (counting from 1) behind the purchase, in a game whose first `free` levels are free? */
  paid:function(n,free){return !owned&&n>free},
  set:function(o){o=o||{};if(typeof o.price==='string'&&o.price){price=o.price;noPrice=false;clearTimeout(waitT)}
     if(o.available===false&&!price){noPrice=true;clearTimeout(waitT)}
    if(typeof o.owned==='boolean'){var was=owned;owned=o.owned;try{localStorage.setItem('moUnlocked',owned?'1':'0')}catch(e){}
      if(owned&&!was){close();toast(t('done'))}if(owned!==was)tell()}
    busy=false;paint();draw()},
  fail:function(why){busy=false;msg=why==='cancel'?'':why==='pending'?t('pending'):why==='none'?t('none'):t('err');draw()},
  open:ask,owned:function(){return owned}};

function settings(){var p=document.querySelector('#st .stp');if(!p||document.getElementById('_msSet'))return;
  var b=document.createElement('button');b.id='_msSet';b.type='button';b.style.cssText='display:block;width:100%;margin:14px 0 2px;min-height:48px;border:0;border-radius:16px;background:#00aa0c;color:#fff;font:700 17px Fredoka,system-ui,sans-serif;box-shadow:0 4px 0 #007a09';
  b.onclick=ask;var h=p.querySelector('h2');h&&h.after?h.after(b):p.appendChild(b)}
function start(){settings();paint();send('state');
  new MutationObserver(function(){paint()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
