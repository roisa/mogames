/* Mo Games: every game, and every sub game inside a game, plays full screen on phones and tablets.
   A browser only lets a page go full screen in answer to a touch, and it leaves full screen whenever
   a new page loads, so this asks again on the first touch of each page and after the player has
   dropped out of full screen. Nothing happens on a computer with a mouse, in the Mo Games app or an installed app (they
   already have no browser bars; in the iOS app, web full screen adds a system X button and a typing warning), or in a browser without full screen for pages (Safari on iPhone). */
(function(){
'use strict';
if(window.MoFull)return;window.MoFull=true;
var d=document,el=d.documentElement;
function isFull(){return !!(d.fullscreenElement||d.webkitFullscreenElement)}
function isApp(){try{return !!window.MoGamesApp||navigator.standalone===true||matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches}catch(e){return false}}
function isTouch(){try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}}
function go(e){
  if(isFull()||isApp()||!isTouch())return;
  /* a touch on a link is about to load another page, which would drop full screen straight away */
  var t=e&&e.target;if(t&&t.closest&&t.closest('a[href]'))return;
  var f=el.requestFullscreen||el.webkitRequestFullscreen;if(!f)return;
  try{var r=f.call(el,{navigationUI:'hide'});if(r&&r.catch)r.catch(function(){})}catch(x){}
}
['pointerup','touchend','click'].forEach(function(n){addEventListener(n,go,{capture:true,passive:true})});
/* On every game page: no "Save / Copy / Share" menu when a finger rests on a picture, no text selection and no
   grey tap flash. In the app, whose page scrolling is on for the home and info pages, a game page never scrolls
   (a page that must scroll, like the Mo Pipe menu, sets data-scroll on <html>). */
var css='html{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}'+
  'img{-webkit-user-drag:none}input,textarea,select,[contenteditable]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}';
if(window.MoGamesApp)css+='html:not([data-scroll]),html:not([data-scroll]) body{overflow:hidden;overscroll-behavior:none}';
var st=d.createElement('style');st.textContent=css;(d.head||el).appendChild(st);
/* iOS app only: the web view lets sound play without a tap, but every game starts its sound and music from the
   first touch (the website needs that). So when the page opens, and when the app comes back to the front, send one
   touchend to the document: on game pages only the sound starters listen for it there (each game's audio unlock,
   mo-voice.js), so nothing in the game moves. Not on the website or an installed web app, where a real tap is needed. */
if(window.MoGamesApp||location.protocol==='mogames:'){
  var wake=function(){if(d.hidden)return;try{d.dispatchEvent(new Event('touchend',{bubbles:true}))}catch(x){}};
  if(d.readyState==='complete')setTimeout(wake,60);else addEventListener('load',function(){setTimeout(wake,60)});
  d.addEventListener('visibilitychange',function(){setTimeout(wake,60)});addEventListener('pageshow',function(e){if(e.persisted)setTimeout(wake,60)});
}
})();
