const stackDrop="{const g=window.__ms();if(g.mv&&g.mv.state==='move'){const n=g.st.length;g.mv.x=n?g.CX+g.st[n-1].x+g.ang*g.hOf(n-1):g.CX;g.drop()}}";
const stackPatch=[["let state='menu',st=[],mv=null,","window.__ms=()=>({mv,st,CX,ang,hOf,drop});let state='menu',st=[],mv=null,"]];
module.exports=[
 {name:'nur-play',url:'NurConnect/',steps:[{press:'#bIntroPlay',wait:1500},{press:'#stys > :nth-child(2)',wait:1500},
   {eval:"[...document.querySelectorAll('button')].find(b=>/claim/i.test(b.textContent)&&b.offsetParent)?.click()",wait:1800},
   {eval:"[...document.querySelectorAll('.ov:not([hidden]) button')].find(b=>/close|ok|tutup|×/i.test(b.textContent||b.ariaLabel))?.click()",wait:1200},
   {press:'#worlds > *',wait:1800},{press:'#mapPath .node.cur, #mapScroll .node.cur',wait:2500},{eval:"[...document.querySelectorAll('button')].find(b=>/bismillah/i.test(b.textContent)&&b.offsetParent)?.click()",wait:2500}]},
 {name:'color-fill',url:'MoColorAndDraw/',steps:[{press:'#goColor',wait:1800},{eval:"[...document.querySelectorAll('button,.cat,[data-cat]')].find(e=>/masjid/i.test(e.textContent))?.click()",wait:1800},
   {eval:"[...document.querySelectorAll('button,.page,[data-page]')].find(e=>/big masjid/i.test(e.textContent))?.click()",wait:2200},
   {eval:"[...document.querySelectorAll('button')].find(b=>/bismillah/i.test(b.textContent)&&b.offsetParent)?.click()",wait:1500},
   {eval:"[...document.querySelectorAll('button')].find(b=>/magic/i.test(b.textContent))?.click()",wait:3000}]},
 {name:'stack-3',url:'MoStack/',patch:stackPatch,steps:[{press:'#modeIce',wait:2500},{eval:stackDrop,wait:2600},{eval:stackDrop,wait:2600},{eval:stackDrop,wait:2600},{eval:stackDrop,wait:2000}]},
];
