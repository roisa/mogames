// Candidates for the second set (Nur Connect, Color & Draw page, Block Pop Adventure, Archery, Music piano, Mo Stack).
module.exports=[
 {name:'nur-a',url:'NurConnect/',steps:[{press:'#bIntroPlay',wait:2000}]},
 {name:'nur-b',url:'NurConnect/',steps:[{press:'#bIntroPlay',wait:1500},{eval:'newLevel()',wait:2500}]},
 {name:'color-page',url:'MoColorAndDraw/',steps:[{press:'#goColor',wait:1800},{eval:"[...document.querySelectorAll('button,.cat,[data-cat]')].find(e=>/masjid/i.test(e.textContent))?.click()",wait:1800}]},
 {name:'bp-adv5',url:'MoBlockPop/',steps:[{eval:"startGame('adv',5)",wait:1500},{press:'#bismBtn',wait:2000}]},
 {name:'bp-adv8',url:'MoBlockPop/',steps:[{eval:"startGame('adv',8)",wait:1500},{press:'#bismBtn',wait:2000}]},
 {name:'ar-home',url:'MoArchery/'},
 {name:'ar-8',url:'MoArchery/',steps:[{eval:'startGame(8)',wait:2500},{press:'#bism #bismBtn',wait:2500}]},
 {name:'ar-8aim',url:'MoArchery/',steps:[{eval:'startGame(8)',wait:2500},{press:'#bism #bismBtn',wait:2500},{pull:[.1,.72,.03,.79],wait:800}]},
 {name:'piano',url:'BabyMoMusic/',steps:[{press:'#bismBtn',wait:1200},{eval:"openInst('piano')",wait:2000},{eval:"document.querySelector('#bism.on #bismBtn,#bismBtn')?.click()",wait:1500}]},
 {name:'stack-ice',url:'MoStack/',steps:[{press:'#modeIce',wait:2000},{tap:[.5,.5],wait:1400},{tap:[.5,.5],wait:1400},{tap:[.5,.5],wait:1400},{tap:[.5,.5],wait:1400},{tap:[.5,.5],wait:1600}]},
];
