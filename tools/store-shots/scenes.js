// The ten App Store scenes (and extra plain screens). file = captioned name, raw = plain name.
// Order matters: the first three show in App Store search results. Use free levels only.
// Third set: built on the second set (candidates-set2.js), with Bismillah, family play and Archery as a Sunnah sport.
// badge = a picture laid over the top of the device frame in the captioned picture (compose.html).
// capture only: a lighter backdrop behind the prayer and time cards, so the game behind them shows (the app's own is 90-96% solid)
const PRAY='2026-12-24T04:33:00Z';
const see=()=>{const st=document.createElement('style');st.textContent='#mpLock{background:rgba(8,40,20,.5)!important;backdrop-filter:blur(2px)}.mot-lock{background:linear-gradient(160deg,rgba(0,150,14,.55),rgba(8,90,68,.6))!important;backdrop-filter:blur(2px)}';document.head.appendChild(st)};
const S2=require('./candidates-set2.js');const by=n=>S2.find(s=>s.name===n);
const re=(n,file,more={})=>Object.assign({},by(n),{file},more);
module.exports=[
 re('home','01-home'),
 {name:'bismillah',file:'02-bismillah',url:'MoBubbleShot/',steps:[{eval:"startGame('adv',4)",wait:1800},{eval:"if(innerHeight/innerWidth>1.6)document.querySelector('#bismBtn').click()",wait:2500},{eval:"if(innerHeight/innerWidth>1.6)ov('bism',true)",wait:1200}],
  final:()=>{if(innerHeight/innerWidth>1.6){const b=document.querySelector('#bism .box');b.style.transform='translateY(22vh)'}},  // phone: the card sits over the top rows, so lower it (capture only)
  // phone: the card covers the top rows, so press Bismillah, open the same card again and lower it (iPad shows the rows already)
  cap:['Every game starts with Bismillah','Setiap game dimulai dengan Bismillah']},
 // the prayer card over Mo Stack's ice cream, a few scoops stacked
 re('prayer-pause','03-pray',{url:'MoStack/',time:undefined,patch:by('ice-cream').patch,wait:0,steps:[{press:'#modeIce',wait:2500},...by('ice-cream').steps.slice(1,5),{jump:PRAY,wait:3000}],final:see}),
 // the time's-up question over Block Crush (Match the sweets)
 re('play-time-limit','04-play-time',{url:'MoBlockPop/',steps:[{press:'#goCrush',wait:1800},{press:'#bismBtn',wait:1800},{tick:3000,wait:1500},{eval:by('play-time-limit').steps.at(-1).eval,wait:600}],final:see}),
 // Play with Family, four players (Baby Mo, Baby Ais, Adam, Hawa), caught while a piece moves
 {name:'family',file:'05-family',url:'SnakesAndLadders/',steps:[{press:'#vsFam',wait:1200},{eval:'S.n=4;drawPick()',wait:800},{press:'#playBtn',wait:2000},{press:'#howOk',wait:1500},{press:'#bismBtn',wait:1500},
   ...Array.from({length:8},()=>[{press:'#dice',wait:4200},{wait:3500}]).flat(),{press:'#dice',wait:2800}],
  cap:['Fun for the whole family','Seru bermain bersama sekeluarga']},
 // the in-game shot (aim line, prize) with the game icon as a badge
 re('archery','06-archery',{badge:'home/ic/moarchery.webp',cap:['Archery, a Sunnah sport for kids','Memanah, olahraga sunnah untuk anak']}),
 re('nur-connect','07-nur-connect'),
 re('color','08-color'),
 re('block-pop','09-block-pop'),
 re('games','10-games',{cap:['Puzzles, music, colouring and more','Puzzle, musik, mewarnai, dan lainnya']}),
 // plain screens only (no caption)
 re('ice-cream',undefined),re('piano',undefined),re('block-crush',undefined),re('archery','',{name:'archery-home',steps:undefined,final:undefined,wait:2500}),
];
module.exports.forEach(s=>{if(!s.file)delete s.file});
