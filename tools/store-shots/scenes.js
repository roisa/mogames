// The ten App Store scenes (and extra plain screens). file = captioned name, raw = plain name.
// Order matters: the first three show in App Store search results. Use free levels only.
// Third set: built on the second set (candidates-set2.js), with Bismillah, family play and Archery as a Sunnah sport.
// badge = a picture laid over the top of the device frame in the captioned picture (compose.html).
const S2=require('./candidates-set2.js');const by=n=>S2.find(s=>s.name===n);
const re=(n,file,more={})=>Object.assign({},by(n),{file},more);
module.exports=[
 re('home','01-home'),
 {name:'bismillah',file:'02-bismillah',url:'MoBlockPop/',steps:[{press:'#goCrush',wait:2500}],
  cap:['Every game starts with Bismillah','Setiap game dimulai dengan Bismillah']},
 re('prayer-pause','03-pray'),
 re('play-time-limit','04-play-time'),
 // Play with Family, four players (Baby Mo, Baby Ais, Adam, Hawa), caught while a piece moves
 {name:'family',file:'05-family',url:'SnakesAndLadders/',steps:[{press:'#vsFam',wait:1200},{eval:'S.n=4;drawPick()',wait:800},{press:'#playBtn',wait:2000},{press:'#howOk',wait:1500},{press:'#bismBtn',wait:1500},
   ...Array.from({length:8},()=>[{press:'#dice',wait:4200},{wait:3500}]).flat(),{press:'#dice',wait:2800}],
  cap:['Fun for the whole family','Seru bermain bersama sekeluarga']},
 {name:'archery',file:'06-archery',url:'MoArchery/',wait:2500,badge:'home/ic/moarchery.webp',
  cap:['Archery, a Sunnah sport for kids','Memanah, olahraga sunnah untuk anak']},
 re('nur-connect','07-nur-connect'),
 re('color','08-color'),
 re('block-pop','09-block-pop'),
 re('ice-cream','10-ice-cream'),
 // plain screens only (no caption)
 re('games',undefined),re('piano',undefined),re('block-crush',undefined),re('archery','',{name:'archery-play'}),
];
module.exports.forEach(s=>{if(!s.file)delete s.file});
