module.exports=[
 {name:'ar-play',url:'MoArchery/',steps:[{eval:()=>startGame(4),wait:2500},{press:'#bism #bismBtn',wait:3000}]},
 {name:'journey-play',url:'MoJourney/',steps:[{tap:[.5,.6],wait:2500},{tap:[.5,.6],wait:2500}]},
 {name:'color-pages',url:'MoColorAndDraw/',steps:[{press:'#goColor',wait:2000}]},
 {name:'draw',url:'MoColorAndDraw/',steps:[{press:'#goDraw',wait:2000}]},
 {name:'music-piano',url:'BabyMoMusic/',steps:[{eval:()=>{const b=[...document.querySelectorAll('button,.card,a')].find(e=>/piano/i.test(e.textContent));b&&b.click()},wait:2500}]},
 {name:'fruit-play',url:'MoFruitMerge/',steps:[{tap:[.3,.4],wait:900},{tap:[.6,.4],wait:900},{tap:[.45,.4],wait:900},{tap:[.7,.4],wait:900},{tap:[.2,.4],wait:900},{tap:[.5,.4],wait:2500}]},
 {name:'nur-play',url:'NurConnect/',steps:[{eval:()=>{const b=document.querySelector('#play,.play,[data-t=play]');b&&b.click()},wait:2500}]},
 {name:'snl-play',url:'SnakesAndLadders/',steps:[{press:'#vsCom',wait:2500}]},
 {name:'puzzle-jig',url:'MoPuzzle/',steps:[{eval:()=>{const b=[...document.querySelectorAll('button')].find(e=>/jigsaw/i.test(e.textContent));b&&b.click()},wait:2500}]},
 {name:'bg-play',url:'MoBlockGo/',steps:[{press:'#howOk',wait:800},{eval:()=>startGame('adv',6),wait:1500},{press:'#bismBtn',wait:1800}]},
 {name:'factory-play',url:'MoFactory/',steps:[{press:'#goPlay',wait:1500},{press:'.wcard',wait:1500},{eval:()=>{const b=document.querySelector('.lvnode,.node,.lv');b&&b.click()},wait:2500}]},
];
