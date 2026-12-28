// The ten App Store scenes (and extra plain screens). file = captioned name, raw = plain name.
// Order matters: the first three show in App Store search results. Use free levels only.
const T0=Date.parse('2026-12-24T03:10:00Z');            // 10:10 in Malang: no prayer time
const PRAY='2026-12-24T04:33:00Z';                       // Dhuhr in Malang: the prayer card
const typeAnswer=()=>{const q=document.querySelector('.mot-card');if(!q)return;const m=q.textContent.match(/(\d+)\s*×\s*(\d+)/);if(!m)return;
  for(const d of String(m[1]*m[2]))[...document.querySelectorAll('.mot-key')].find(k=>k.textContent.trim()===d)?.click()};
const clickText=re=>`[...document.querySelectorAll('button')].find(b=>${re}.test(b.textContent)&&b.offsetParent)?.click()`;
// Mo Stack keeps its state in a closure: this capture-only line lets a drop be lined up over the stack
const stackPatch=[["let state='menu',st=[],mv=null,","window.__ms=()=>({mv,st,CX,ang,hOf,drop});let state='menu',st=[],mv=null,"]];
const stackDrop="{const g=window.__ms();if(g.mv&&g.mv.state==='move'){const n=g.st.length;g.mv.x=n?g.CX+g.st[n-1].x+g.ang*g.hOf(n-1):g.CX;g.drop()}}";
module.exports=[
 {name:'home',file:'01-home',url:'',
  cap:['25 games in one happy app','25 game dalam satu aplikasi']},
 {name:'prayer-pause',file:'02-pray',url:'MoArchery/',time:PRAY,keepLock:true,wait:3200,
  cap:['Play pauses at prayer time','Game berhenti saat waktu salat']},
 {name:'play-time-limit',file:'03-play-time',url:'MoBubbleShot/',storage:{moTimeRun:{used:3700,extra:0,last:T0-2000,w10:1,w5:1}},
  steps:[{eval:"startGame('adv',4)",wait:1500},{press:'#bismBtn',wait:1500},{tick:3000,wait:1500},{eval:typeAnswer,wait:600}],
  cap:['No ads. Parents set the play time','Tanpa iklan. Orang tua atur waktu main']},
 {name:'nur-connect',file:'04-nur-connect',url:'NurConnect/',steps:[{press:'#bIntroPlay',wait:1500},{press:'#stys > :nth-child(2)',wait:1500},
   {eval:clickText('/claim|klaim|ambil/i'),wait:1800},{press:'#worlds > *',wait:1800},{press:'#mapPath .node.cur, #mapScroll .node.cur',wait:2500},{eval:clickText('/bismillah/i'),wait:2500}],
  cap:['Match tiles, learn about Islam','Cocokkan ubin, kenali Islam']},
 {name:'color',file:'05-color',url:'MoColorAndDraw/',steps:[{press:'#goColor',wait:1800},
   {eval:"[...document.querySelectorAll('button,.cat,[data-cat]')].find(e=>/masjid/i.test(e.textContent))?.click()",wait:1800},
   {eval:"[...document.querySelectorAll('button,.page,[data-page]')].find(e=>/big masjid|masjid besar/i.test(e.textContent))?.click()",wait:2200},
   {eval:clickText('/bismillah/i'),wait:1500},{eval:clickText('/magic|ajaib/i'),wait:3000}],
  cap:['Colour the masjid, Ramadan and more','Warnai masjid, Ramadan, dan lainnya']},
 {name:'block-pop',file:'06-block-pop',url:'MoBlockPop/',steps:[{eval:"startGame('adv',5)",wait:1500},{press:'#bismBtn',wait:2200}],
  cap:['Block puzzles full of treasure','Puzzle balok penuh harta karun']},
 {name:'block-crush',file:'07-block-crush',url:'MoBlockPop/',steps:[{press:'#goCrush',wait:1800},{press:'#bismBtn',wait:2200}],
  cap:['Match the sweets, win the stars','Cocokkan permen, raih bintang']},
 {name:'archery',file:'08-archery',url:'MoArchery/',steps:[{eval:'startGame(1)',wait:2500},{press:'#bism #bismBtn',wait:2500},{pull:[.1,.72,0,.84],wait:900}],
  final:()=>{for(const e of document.querySelectorAll('body *'))if(e.children.length<3&&/Changed your mind|Tidak jadi/i.test(e.textContent)&&e.getBoundingClientRect().height<160)e.style.visibility='hidden'},
  cap:['Aim, shoot and win the prize','Bidik, panah, dan raih hadiah']},
 {name:'piano',file:'09-piano',url:'BabyMoMusic/',steps:[{press:'#bismBtn',wait:1200},{eval:"openInst('piano')",wait:2000},{eval:"document.querySelector('#bismBtn')?.click()",wait:1500}],
  cap:['Play the piano with Baby Mo','Main piano bersama Baby Mo']},
 {name:'ice-cream',file:'10-ice-cream',url:'MoStack/',patch:stackPatch,steps:[{press:'#modeIce',wait:2500},{eval:stackDrop,wait:2600},{eval:stackDrop,wait:2600},{eval:stackDrop,wait:2600},{eval:stackDrop,wait:2000}],
  cap:['Stack the ice cream sky high','Susun es krim setinggi langit']},
 {name:'games',url:'',final:()=>{const y=document.getElementById('games').getBoundingClientRect().top+scrollY-8;scrollTo({top:y,behavior:'instant'})}},
];
