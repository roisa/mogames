// The first set of ten (Dec 27), kept for reference.
// The ten App Store scenes (and one extra plain screen). file = captioned name, raw = plain name.
// Order matters: the first three show in App Store search results.
const T0=Date.parse('2026-12-24T03:10:00Z');            // 10:10 in Malang: no prayer time
const PRAY='2026-12-24T04:33:00Z';                       // Dhuhr in Malang: the prayer card
const typeAnswer=()=>{const q=document.querySelector('.mot-card');if(!q)return;const m=q.textContent.match(/(\d+)\s*×\s*(\d+)/);if(!m)return;
  for(const d of String(m[1]*m[2]))[...document.querySelectorAll('.mot-key')].find(k=>k.textContent.trim()===d)?.click()};
module.exports=[
 {name:'games',file:'01-games',url:'',final:()=>{const y=document.getElementById('games').getBoundingClientRect().top+scrollY-8;scrollTo({top:y,behavior:'instant'})},
  cap:['25 games in one happy app','25 game dalam satu aplikasi']},
 {name:'bismillah',file:'02-bismillah',url:'MoBubbleShot/',steps:[{eval:()=>startGame('adv',4),wait:1800}],
  cap:['Every game starts with Bismillah','Setiap game dimulai dengan Bismillah']},
 {name:'prayer-pause',file:'03-pray',url:'MoArchery/',time:PRAY,keepLock:true,wait:3200,
  cap:['Play pauses at prayer time','Game berhenti saat waktu salat']},
 {name:'block-crush',file:'04-block-crush',url:'MoBlockPop/',steps:[{press:'#goCrush',wait:1800},{press:'#bismBtn',wait:2200}],
  cap:['Match the sweets, win the stars','Cocokkan permen, raih bintang']},
 {name:'bubble-shot',file:'05-bubble-shot',url:'MoBubbleShot/',steps:[{eval:()=>startGame('adv',4),wait:1800},{press:'#bismBtn',wait:2200}],
  cap:['Aim, shoot and pop the bubbles','Bidik dan letuskan gelembung']},
 {name:'journey',file:'06-journey',url:'MoJourney/',wait:2600,
  cap:['Walk with Baby Mo to the masjid','Jalan bersama Baby Mo ke masjid']},
 {name:'color',file:'07-color',url:'MoColorAndDraw/',steps:[{press:'#goColor',wait:2200}],
  cap:['Colour the masjid, Ramadan and more','Warnai masjid, Ramadan, dan lainnya']},
 {name:'block-go',file:'08-block-go',url:'MoBlockGo/',steps:[{press:'#howOk',wait:800},{eval:()=>startGame('adv',12),wait:1800},{press:'#bismBtn',wait:2200}],
  cap:['Puzzles that make them think','Teka-teki yang melatih berpikir']},
 {name:'snakes-and-ladders',file:'09-snakes-and-ladders',url:'SnakesAndLadders/',steps:[{press:'#vsCom',wait:1500},{press:'#playBtn',wait:2000},{press:'#howOk',wait:1500},{press:'#bismBtn',wait:1500},{press:'#dice',wait:5000},{wait:6000},{press:'#dice',wait:5000},{wait:6000}],
  cap:['Game night for the whole family','Seru bermain sekeluarga']},
 {name:'play-time-limit',file:'10-play-time',url:'MoBubbleShot/',storage:{moTimeRun:{used:3700,extra:0,last:T0-2000,w10:1,w5:1}},
  steps:[{eval:()=>startGame('adv',4),wait:1500},{press:'#bismBtn',wait:1500},{tick:3000,wait:1500},{eval:typeAnswer,wait:600}],
  cap:['No ads. Parents set the play time','Tanpa iklan. Orang tua atur waktu main']},
 {name:'home',url:''},
];
