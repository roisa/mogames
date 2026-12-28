const T0=Date.parse('2026-12-24T03:10:00Z');
const hide=()=>{for(const e of document.querySelectorAll('body *'))if(e.children.length<3&&/Changed your mind|Tidak jadi/i.test(e.textContent)&&e.getBoundingClientRect().height<160)e.style.visibility='hidden'};
module.exports=[
 {name:'a-home',url:'MoArchery/',wait:2500},
 {name:'a-fly1',url:'MoArchery/',steps:[{eval:'startGame(1)',wait:2500},{press:'#bism #bismBtn',wait:2500},{drag:[.1,.72,0,.84],wait:450}],final:hide},
 {name:'a-fly2',url:'MoArchery/',steps:[{eval:'startGame(1)',wait:2500},{press:'#bism #bismBtn',wait:2500},{drag:[.1,.72,0,.84],wait:900}],final:hide},
 {name:'a-fly3',url:'MoArchery/',steps:[{eval:'startGame(1)',wait:2500},{press:'#bism #bismBtn',wait:2500},{drag:[.1,.72,0,.84],wait:1500}],final:hide},
 {name:'bism-crush',url:'MoBlockPop/',steps:[{press:'#goCrush',wait:2500}]},
 {name:'bism-pop',url:'MoBlockPop/',steps:[{eval:"startGame('adv',5)",wait:2500}]},
];
