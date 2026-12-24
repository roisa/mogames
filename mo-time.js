/* Mo Games: play time limiter, shared by the home page and every game.
   Play time is 60 minutes unless a parent changes it in the home page Settings. This file counts the
   time a Mo Games page is on screen (all games share one count), shows a banner when 10 and when 5
   minutes are left, and when the time is used up covers the page with one multiplication question that
   a parent answers by typing. Correct answers open the extra-time choices and the game carries on where it was.
   It is not a daily limit: the count belongs to one play session, and a new session starts after
   Mo Games has not been played for REST_MS.
   Saved on this device only (localStorage): moTimeLimit = minutes (missing = 60, 0 = off),
   moTimeRun = {used: seconds, extra: seconds added by a parent, last: time of the last counted
   second, w10 / w5: reminders already shown}. */
(function(){
'use strict';
if(window.MoTime)return;
var SRC=(document.currentScript&&document.currentScript.getAttribute('src'))||'mo-time.js';
var IS_HOME=!/^\.\.\//.test(SRC);
var KL='moTimeLimit',KR='moTimeRun',DEF=60,MAXMIN=600,REST_MS=2*60*60*1000,NQ=1,Z=2147483600;

function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function limit(){var v=g(KL);if(v===null||v==='')return DEF;var n=parseInt(v,10);return n>0?Math.min(n,MAXMIN):0}
function fresh(){return {used:0,extra:0,last:0,w10:0,w5:0}}
function run(){var o=null;try{o=JSON.parse(g(KR))}catch(e){}
  if(!o||typeof o.used!=='number')return fresh();
  if(o.last&&Date.now()-o.last>REST_MS)return fresh();   /* rested long enough: a new session */
  return o}
function save(o){s(KR,JSON.stringify(o))}
function allow(o){return limit()*60+(o.extra||0)}
function leftOf(o){return limit()?allow(o)-o.used:Infinity}
function reflag(o){var r=leftOf(o);o.w10=r>600?0:1;o.w5=r>300?0:1}
function fire(n){try{window.dispatchEvent(new CustomEvent('motime:'+n))}catch(e){}}

/* Language: a page that has switched itself to Indonesian wins; otherwise the language picked on the
   home page (moLang), which most games share; otherwise English. Every page starts with
   lang="en" in its markup, so "en" there says nothing. */
function isId(){if((document.documentElement.lang||'').toLowerCase().indexOf('id')===0)return true;
  var m=g('moLang');return m==='id'}
var TX={
 w10:['10 minutes left to play','Waktu bermain tinggal 10 menit'],
 w5:['5 minutes left to play','Waktu bermain tinggal 5 menit'],
 w5s:['Finish your game, then take a rest.','Selesaikan permainanmu, lalu istirahat ya.'],
 w10s:['Almost time for a rest.','Sebentar lagi waktunya istirahat.'],
 upT:["Time's up!",'Waktu bermain habis!'],
 upP:['Time to rest your eyes. To keep playing, ask a parent to type the answer.','Saatnya mengistirahatkan mata. Untuk lanjut bermain, minta orang tua mengetik jawabannya.'],
 gT:['Parents only','Khusus orang tua'],
 gP:['Type the answer to change the play time.','Ketik jawabannya untuk mengubah waktu bermain.'],
 qN:['Question {i} of {n}','Pertanyaan {i} dari {n}'],gL:['For parents','Untuk orang tua'],
 gQ:['What is {a} × {b}?','Berapa {a} × {b}?'],
 bad:['Not quite. A new question in a moment…','Belum tepat. Pertanyaan baru sebentar lagi…'],
 ok:['OK','OK'],cancel:['Cancel','Batal'],
 addT:['Correct! Add play time','Benar! Tambah waktu bermain'],
 a15:['+15 minutes','+15 menit'],a30:['+30 minutes','+30 menit'],a60:['+60 minutes','+60 menit']};
function t(k){return TX[k][isId()?1:0]}

/* ---------- look ---------- */
var CSS='.mot,.mot *{box-sizing:border-box}'+
'.mot{font-family:"Baloo 2","Fredoka","Nunito",system-ui,-apple-system,"Segoe UI",sans-serif;color:#2e1c0a;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;line-height:1.3}'+
'.mot-toast{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:'+Z+';transform:translate(-50%,-160%);width:max-content;max-width:min(92vw,440px);display:flex;align-items:center;gap:12px;padding:10px 18px 10px 12px;border-radius:999px;background:#fff8ee;border:3px solid #ff6a00;box-shadow:0 10px 28px rgba(0,0,0,.28);pointer-events:none;transition:transform .5s cubic-bezier(.2,1.3,.4,1)}'+
'.mot-toast.on{transform:translate(-50%,0)}'+
'.mot-toast svg{flex:none;width:44px;height:44px}'+
'.mot-toast b{display:block;font-size:18px;font-weight:800;line-height:1.15}'+
'.mot-toast small{display:block;font-size:14px;font-weight:700;line-height:1.2;color:#6b4a28;margin-top:2px}'+
'.mot-lock,.mot-gate{position:fixed;inset:0;display:flex;padding:16px;overflow:auto;overscroll-behavior:contain}'+
'.mot-lock{z-index:'+(Z+1)+';background:linear-gradient(160deg,rgba(0,150,14,.96),rgba(5,120,50,.97) 55%,rgba(8,90,68,.97))}'+
'.mot-gate{z-index:'+(Z+2)+';background:rgba(20,12,4,.66)}'+
'.mot-card{margin:auto;width:min(100%,400px);padding:20px 18px 18px;border-radius:30px;background:#fff8ee;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.35)}'+
'.mot-card svg.big{width:84px;height:84px;margin:0 auto 2px;display:block}'+
'.mot-card h2{margin:0 0 6px;font-size:26px;font-weight:800;line-height:1.12;color:#00780a}'+
'.mot-gate .mot-card h2{font-size:22px;color:#8a4a00}'+
'.mot-card p{margin:0 0 12px;font-size:16.5px;font-weight:700;color:#3d2a12}'+
'.mot-quiz{padding:12px 12px 14px;border-radius:22px;background:#fff;box-shadow:0 0 0 2px rgba(90,55,15,.14)}'+
'.mot-quiz small{display:block;font-size:13.5px;font-weight:800;letter-spacing:.02em;color:#8a4a00}'+
'.mot-quiz b{display:block;margin:2px 0 10px;font-size:25px;font-weight:800}'+
'.mot-quiz .msg{min-height:1.3em;margin:8px 0 0;font-size:14.5px;font-weight:800;color:#c23a00}'+
'.mot-row{display:flex;gap:10px;justify-content:center;align-items:stretch}'+
'.mot-ans{width:150px;margin:0 auto 10px;padding:4px 10px;border-radius:18px;border:3px solid #00aa0c;background:#fff8ee;font-size:30px;font-weight:800;line-height:1.3;color:#2e1c0a;letter-spacing:.06em}'+
'.mot-ans.e{color:#c9b79e;border-color:#e2d4bf}'+
'.mot-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:270px;margin:0 auto}'+
'.mot-pad.off{opacity:.45;pointer-events:none}'+
'.mot-key{appearance:none;-webkit-appearance:none;border:0;cursor:pointer;font:inherit;font-size:24px;font-weight:800;color:#5a3300;min-height:52px;border-radius:18px;background:linear-gradient(#fffdf8,#ffe9c7);box-shadow:inset 0 -2px 0 rgba(255,255,255,.7),0 4px 0 #e0b77c;touch-action:manipulation}'+
'.mot-key:focus{outline:0}.mot-key:focus-visible{outline:3px solid #ff6a00;outline-offset:2px}.mot-pad{width:100%}'+
'.mot-key:active{transform:translateY(3px);box-shadow:0 1px 0 #e0b77c}'+
'.mot-key svg{width:28px;height:28px;vertical-align:middle}'+
'.mot-key.del{color:#c23a00}'+
'.mot-key.ok{font-size:19px;color:#fff;background:linear-gradient(#45dc50,#00aa0c 62%,#009c0b);box-shadow:inset 0 3px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.1),0 5px 0 #00700a,0 9px 14px rgba(0,70,0,.22);text-shadow:0 2px 0 rgba(0,70,0,.3)}'+
'.mot-key.ok:active{box-shadow:inset 0 3px 0 rgba(255,255,255,.45),0 2px 0 #00700a}'+
'.mot-btn{appearance:none;-webkit-appearance:none;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:17px;padding:12px 22px;border-radius:999px;color:#fff;background:linear-gradient(#ffaa45,#ff6a00 62%,#f45f00);box-shadow:inset 0 3px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.1),0 5px 0 #b84a00,0 9px 14px rgba(120,50,0,.22);text-shadow:0 2px 0 rgba(120,40,0,.3);min-height:52px}'+
'.mot-btn:active{transform:translateY(3px);box-shadow:inset 0 3px 0 rgba(255,255,255,.45),0 2px 0 #b84a00}'+
'.mot-btn.q{margin-top:14px;background:linear-gradient(#fff,#fff1dc);color:#6b3d00;box-shadow:inset 0 -2px 0 rgba(224,183,124,.35),0 4px 0 #e0b77c,0 8px 12px rgba(120,60,0,.15);text-shadow:none;font-size:15.5px;min-height:44px;padding:9px 22px}.mot-btn.q:active{box-shadow:0 1px 0 #e0b77c}'+
'.mot-btn.g{background:linear-gradient(#45dc50,#00aa0c 62%,#009c0b);box-shadow:inset 0 3px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.1),0 5px 0 #00700a,0 9px 14px rgba(0,70,0,.22);text-shadow:0 2px 0 rgba(0,70,0,.3)}.mot-btn.g:active{box-shadow:inset 0 3px 0 rgba(255,255,255,.45),0 2px 0 #00700a}'+
'.mot-btn[disabled]{opacity:.45;pointer-events:none}'+
'.mot-col{display:flex;flex-direction:column;gap:10px}'+
'.mot-card.bad{animation:motShake .35s}'+
'@keyframes motShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}'+
'@media (max-height:520px){.mot-card{width:min(100%,560px);padding:12px 16px 12px}.mot-card svg.big{display:none}.mot-card h2{font-size:21px;margin-bottom:2px}.mot-card p{font-size:14.5px;margin-bottom:8px}.mot-quiz b{font-size:21px;margin-bottom:6px}.mot-quiz{padding:8px 10px 10px}.mot-col{flex-direction:row}.mot-col .mot-btn{flex:1;padding:10px 6px;font-size:15.5px}.mot-quiz{display:grid;grid-template-columns:1fr 1fr;column-gap:12px;align-items:center}.mot-quiz>small,.mot-quiz>b,.mot-quiz>.mot-ans,.mot-quiz>.msg{grid-column:1}.mot-quiz>.mot-pad{grid-column:2;grid-row:1/5;gap:6px}.mot-key{min-height:40px;font-size:20px;border-radius:14px}.mot-ans{margin-bottom:0;font-size:26px}}';
/* mo-gloss */CSS+='.mot-btn{background:radial-gradient(15px 6px at 30px 32%,rgba(255,255,255,.95),rgba(255,255,255,.55) 55%,rgba(255,255,255,0) 100%),radial-gradient(3.5px 3.5px at 17px 52%,rgba(255,255,255,.9),rgba(255,255,255,0) 100%),linear-gradient(180deg,#ffa361 0%,#ff6a00 58%,#d65900 100%);border:3px solid #8c3a00;border-radius:999px;box-shadow:inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 4px 0 #8c3a00,0 8px 14px rgba(0,0,0,.22);text-shadow:0 2px 0 #8c3a00,0 0 2px #8c3a00}.mot-btn:active{transform:translateY(3px);box-shadow:inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 1px 0 #8c3a00}.mot-btn.g{background:radial-gradient(15px 6px at 30px 32%,rgba(255,255,255,.95),rgba(255,255,255,.55) 55%,rgba(255,255,255,0) 100%),radial-gradient(3.5px 3.5px at 17px 52%,rgba(255,255,255,.9),rgba(255,255,255,0) 100%),linear-gradient(180deg,#61ca68 0%,#00aa0c 58%,#008f0a 100%);border:3px solid #005e07;border-radius:999px;box-shadow:inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 4px 0 #005e07,0 8px 14px rgba(0,0,0,.22);text-shadow:0 2px 0 #005e07,0 0 2px #005e07}.mot-btn.g:active{transform:translateY(3px);box-shadow:inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 1px 0 #005e07}.mot-btn.q{background:radial-gradient(15px 6px at 30px 32%,rgba(255,255,255,.95),rgba(255,255,255,.55) 55%,rgba(255,255,255,0) 100%),radial-gradient(3.5px 3.5px at 17px 52%,rgba(255,255,255,.9),rgba(255,255,255,0) 100%),linear-gradient(180deg,#ffffff 0%,#ffffff 58%,#d6d6d6 100%);border:3px solid #d6c2a2;border-radius:999px;box-shadow:inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 4px 0 #d6c2a2,0 8px 14px rgba(0,0,0,.22);text-shadow:none;color:#3d2a12}.mot-btn.q:active{transform:translateY(3px);box-shadow:inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 1px 0 #d6c2a2}.mot-key.ok{background:radial-gradient(15px 6px at 30px 32%,rgba(255,255,255,.95),rgba(255,255,255,.55) 55%,rgba(255,255,255,0) 100%),radial-gradient(3.5px 3.5px at 17px 52%,rgba(255,255,255,.9),rgba(255,255,255,0) 100%),linear-gradient(180deg,#61ca68 0%,#00aa0c 58%,#008f0a 100%);border:3px solid #005e07;border-radius:999px;box-shadow:inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 4px 0 #005e07,0 8px 14px rgba(0,0,0,.22);text-shadow:0 2px 0 #005e07,0 0 2px #005e07}.mot-key.ok:active{transform:translateY(3px);box-shadow:inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 1px 0 #005e07}';
var cssDone=false;
function css(){if(cssDone)return;cssDone=true;var e=document.createElement('style');e.textContent=CSS;(document.head||document.documentElement).appendChild(e)}
var CLOCK='<circle cx="32" cy="34" r="24" fill="#fff" stroke="#ff6a00" stroke-width="6"/><path d="M32 20v15l9 6" fill="none" stroke="#00aa0c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 13l8-7M53 13l-8-7" stroke="#ff6a00" stroke-width="6" stroke-linecap="round"/>';
function svg(cls){return '<svg'+(cls?' class="'+cls+'"':'')+' viewBox="0 0 64 64" aria-hidden="true">'+CLOCK+'</svg>'}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function root(){return document.body||document.documentElement}
/* nothing typed, tapped or scrolled on a cover reaches the game underneath */
function shield(e){['pointerdown','pointerup','pointermove','click','dblclick','contextmenu','touchstart','touchmove','touchend','mousedown','mouseup','mousemove','keydown','keyup','keypress','wheel'].forEach(function(n){e.addEventListener(n,function(ev){ev.stopPropagation()})})}

/* ---------- sound: a soft chime ---------- */
var AC=null;
function chime(){try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=AC||new C();if(AC.state==='suspended')AC.resume();
  var n=AC.currentTime+.02;[[784,0],[1047,.18],[1319,.36]].forEach(function(p){var o=AC.createOscillator(),v=AC.createGain();o.type='sine';o.frequency.value=p[0];
    v.gain.setValueAtTime(.0001,n+p[1]);v.gain.exponentialRampToValueAtTime(.22,n+p[1]+.03);v.gain.exponentialRampToValueAtTime(.0001,n+p[1]+.7);
    o.connect(v);v.connect(AC.destination);o.start(n+p[1]);o.stop(n+p[1]+.75)})}catch(e){}}

/* ---------- reminder banner ---------- */
var toastEl=null,toastT=0;
function toast(min){css();if(toastEl)toastEl.remove();
  toastEl=el('div','mot mot-toast',svg()+'<span><b>'+t(min===10?'w10':'w5')+'</b><small>'+t(min===10?'w10s':'w5s')+'</small></span>');
  toastEl.setAttribute('role','status');toastEl.setAttribute('aria-live','polite');root().appendChild(toastEl);
  requestAnimationFrame(function(){requestAnimationFrame(function(){if(toastEl)toastEl.classList.add('on')})});
  chime();clearTimeout(toastT);toastT=setTimeout(function(){if(!toastEl)return;toastEl.classList.remove('on');var e=toastEl;setTimeout(function(){e.remove();if(toastEl===e)toastEl=null},600)},7000)}

/* ---------- the parent question: one multiplication sum (NQ in a row), answered on a number pad ----------
   The answer has two or three digits, so tapping at random does not get through. A wrong answer starts
   again from the first question with new sums after a short wait. The pad is part of the card: no system
   keyboard is needed (in the iOS app the keyboard only opens on a direct tap), so the card stays centred.
   A computer keyboard still works. */
function quiz(card,done){var box=el('div','mot-quiz'),n=0,busy=false,lastQ='',c=0,val='';
  var cnt=el('small'),q=el('b'),scr=el('div','mot-ans'),msg=el('div','msg'),pad=el('div','mot-pad');
  scr.setAttribute('role','status');scr.setAttribute('aria-live','polite');
  box.appendChild(cnt);box.appendChild(q);box.appendChild(scr);box.appendChild(pad);box.appendChild(msg);
  function show(){scr.textContent=val||'?';scr.classList.toggle('e',!val)}
  function key(k){if(busy)return;if(k==='del')val=val.slice(0,-1);else if(k==='ok'){check();return}else if(val.length<3)val+=k;show()}
  ['1','2','3','4','5','6','7','8','9','del','0','ok'].forEach(function(k){
    var b=el('button','mot-key'+(k==='ok'?' ok':k==='del'?' del':''),k==='del'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M11.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>':k==='ok'?t('ok'):k);
    b.type='button';if(k==='del')b.setAttribute('aria-label','Delete');b.addEventListener('click',function(){key(k)});pad.appendChild(b)});
  /* a two-digit number times a one-digit number, such as 15 x 6 */
  function ask(){var a,b;do{a=12+Math.floor(Math.random()*8);b=3+Math.floor(Math.random()*7)}while(a+'x'+b===lastQ);lastQ=a+'x'+b;c=a*b;
    cnt.textContent=NQ>1?t('qN').replace('{i}',n+1).replace('{n}',NQ):t('gL');q.textContent=t('gQ').replace('{a}',a).replace('{b}',b);val='';show()}
  function check(){if(busy||!val)return;
    if(parseInt(val,10)===c){n++;msg.textContent='';if(n>=NQ){document.removeEventListener('keydown',kb,true);done()}else ask()}
    else{busy=true;n=0;msg.textContent=t('bad');card.classList.remove('bad');void card.offsetWidth;card.classList.add('bad');pad.classList.add('off');
      setTimeout(function(){busy=false;msg.textContent='';pad.classList.remove('off');ask()},4000)}}
  function kb(e){if(!box.isConnected){document.removeEventListener('keydown',kb,true);return}
    if(/^[0-9]$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('del');else if(e.key==='Enter')key('ok');else return;e.preventDefault()}
  document.addEventListener('keydown',kb,true);
  ask();return box}
/* a pop-up version, for changing the setting on the home page */
function gate(done,title,text){css();var p=el('div','mot mot-gate');shield(p);
  var card=el('div','mot-card','<h2>'+(title||t('gT'))+'</h2><p>'+(text||t('gP'))+'</p>');
  card.appendChild(quiz(card,function(){p.remove();done()}));
  var no=el('button','mot-btn q',t('cancel'));no.type='button';no.onclick=function(){p.remove()};card.appendChild(no);
  p.appendChild(card);root().appendChild(p)}

/* ---------- time's up: covers the page, the game stays where it was ---------- */
/* Games that pause themselves when the app goes to the background are told the page is hidden while
   the cover is up, so they stop and go quiet. Games that do not listen keep running underneath. */
var visD=null;try{visD=Object.getOwnPropertyDescriptor(Document.prototype,'visibilityState')}catch(e){}
function reallyHidden(){try{return (visD&&visD.get?visD.get.call(document):document.visibilityState)==='hidden'}catch(e){return false}}
function pretendHidden(on){if(IS_HOME)return;try{
  if(on){Object.defineProperty(document,'visibilityState',{configurable:true,get:function(){return 'hidden'}});Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true}})}
  else{delete document.visibilityState;delete document.hidden}
  document.dispatchEvent(new Event('visibilitychange'))}catch(e){}}
var lockEl=null,locked=false;
function lock(quiet){if(locked)return;locked=true;css();
  if(toastEl){toastEl.remove();toastEl=null}
  lockEl=el('div','mot mot-lock');lockEl.setAttribute('role','alertdialog');lockEl.setAttribute('aria-modal','true');shield(lockEl);
  var card=el('div','mot-card',svg('big')+'<h2>'+t('upT')+'</h2><p>'+t('upP')+'</p>');lockEl.appendChild(card);
  card.appendChild(quiz(card,function(){card.innerHTML=svg('big')+'<h2>'+t('addT')+'</h2>';var col=el('div','mot-col');
    [[15,'a15'],[30,'a30'],[60,'a60']].forEach(function(m){var b=el('button','mot-btn g',t(m[1]));b.type='button';b.onclick=function(){addTime(m[0])};col.appendChild(b)});
    card.appendChild(col)}));
  root().appendChild(lockEl);try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}catch(e){}
  if(!quiet){chime();pretendHidden(true);fire('lock')}}
/* the home page calls this after its language button is used */
function relang(){if(locked&&lockEl){lockEl.remove();lockEl=null;locked=false;lock(true)}}
function unlock(){if(!locked)return;locked=false;if(lockEl){lockEl.remove();lockEl=null}pretendHidden(false);last=Date.now();fire('unlock')}

/* ---------- changes ---------- */
function refresh(){if(leftOf(run())>0)unlock();else lock();fire('change')}
/* a new limit starts a new count */
function setLimit(min){min=parseInt(min,10);min=min>0?Math.min(min,MAXMIN):0;s(KL,String(min));var o=fresh();reflag(o);save(o);refresh()}
function addTime(min){var o=run();if(o.used>allow(o))o.used=allow(o);o.extra=(o.extra||0)+min*60;o.last=Date.now();reflag(o);save(o);refresh()}
function state(){var o=run(),l=limit(),r=leftOf(o);return {limit:l,used:Math.round(o.used),left:r===Infinity?null:Math.max(0,Math.round(r)),locked:locked}}

/* ---------- the clock: counts only while the page is on screen ---------- */
var last=Date.now();
function tick(){var now=Date.now(),dt=Math.min((now-last)/1000,5);last=now;
  if(reallyHidden()||dt<=0)return;
  if(!limit()){if(locked)unlock();return}
  var o=run();
  if(leftOf(o)<=0){lock();return}
  if(locked)unlock();
  o.used+=dt;o.last=now;var r=leftOf(o),A=allow(o);
  if(r<=300){if(!o.w5){o.w5=1;o.w10=1;if(A>300&&r>20)toast(5)}}
  else if(r<=600){if(!o.w10){o.w10=1;if(A>600)toast(10)}}
  save(o);if(r<=0)lock();fire('tick')}
document.addEventListener('visibilitychange',function(){last=Date.now()});
window.addEventListener('pageshow',function(){last=Date.now();start()});
function start(){if(limit()&&leftOf(run())<=0)lock()}

window.MoTime={relang:relang,limit:limit,setLimit:setLimit,addTime:addTime,state:state,gate:gate,max:MAXMIN,isHome:IS_HOME};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
setInterval(tick,1000);
})();
