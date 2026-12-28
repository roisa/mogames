module.exports=[
 {name:'nur-play',url:'NurConnect/',steps:[{press:'#bIntroPlay',wait:1500},{press:'#stys > :nth-child(2)',wait:1500},{press:'#worlds > *',wait:1800},{press:'#mapPath .node.cur, #mapScroll .node.cur',wait:2500}]},
 {name:'color-fill',url:'MoColorAndDraw/',steps:[{press:'#goColor',wait:1800},{eval:"[...document.querySelectorAll('button,.cat,[data-cat]')].find(e=>/masjid/i.test(e.textContent))?.click()",wait:1800},{eval:"[...document.querySelectorAll('button,.page,[data-page]')].find(e=>/big masjid/i.test(e.textContent))?.click()",wait:2500}]},
 {name:'ar-1aim',url:'MoArchery/',steps:[{eval:'startGame(1)',wait:2500},{press:'#bism #bismBtn',wait:2500},{pull:[.1,.72,-.0,.84],wait:800}]},
 {name:'stack-2',url:'MoStack/',steps:[{press:'#modeIce',wait:2200},{tap:[.5,.5],wait:2200},{tap:[.5,.5],wait:2200}]},
];
