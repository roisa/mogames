const roll=[];for(let k=0;k<8;k++)roll.push({press:'#dice',wait:4200},{wait:3500});
const base=[{press:'#vsFam',wait:1200},{eval:'S.n=4;drawPick()',wait:800},{press:'#playBtn',wait:2000},{press:'#howOk',wait:1500},{press:'#bismBtn',wait:1500},...roll];
module.exports=[
 {name:'fam-a',url:'SnakesAndLadders/',steps:[...base,{press:'#dice',wait:1800}]},
 {name:'fam-b',url:'SnakesAndLadders/',steps:[...base,{press:'#dice',wait:2800}]},
 {name:'fam-c',url:'SnakesAndLadders/',steps:[...base,{press:'#dice',wait:3600}]},
];
