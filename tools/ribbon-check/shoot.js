// for each ribbon: screenshot without text (A) and with text but no shadow (B); python finds band and ink
const {chromium}=require('playwright');const fs=require('fs');
const J=[
 ['arch820','MoArchery',820,()=>{document.getElementById('win').classList.add('on');return '#win h3'}],
 ['arch390','MoArchery',390,()=>{document.getElementById('win').classList.add('on');return '#win h3'}],
 ['pipe','MoPipe/twist',390,()=>{document.getElementById('res').hidden=false;document.getElementById('rt').textContent='100 levels!';return '#res .rib'}],
 ['journey','MoJourney',390,()=>{const o=document.getElementById('lock');o.hidden=false;o.classList.add('on');document.getElementById('lockRib').textContent='Waktunya salat';return '#lockRib'}],
 ['nbm','MoBlockPop',390,()=>{const n=document.createElement('div');n.className='nbm';n.style.cssText='top:30%;position:fixed';n.innerHTML='<em style="animation:none">MasyaAllah,</em><b style="animation:none">Rekor baru!</b>';document.body.appendChild(n);return '.nbm b'}],
 ['ribbon','MoBlockPop',820,()=>{const a=document.createElement('div');a.className='ribbon';a.textContent='New best!';a.style.cssText='position:fixed;top:40%;left:300px;animation:none';document.body.appendChild(a);return 'body>.ribbon'}],
];
(async()=>{const b=await chromium.launch();const out={};
for(const [n,g,w,f] of J){const p=await b.newPage({viewport:{width:w,height:w<500?844:1180},deviceScaleFactor:2});await p.clock.install({time:new Date('2026-12-24T03:10:00Z')});
 await p.goto('http://localhost:8765/'+g+'/');await p.waitForTimeout(1800);const sel=await p.evaluate(f);await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});await p.evaluate(()=>{window.requestAnimationFrame=()=>0});await p.waitForTimeout(1200);
 const r=await p.evaluate(s=>{const x=document.querySelector(s).getBoundingClientRect();return {x:x.x,y:x.y,width:x.width,height:x.height}},sel);
 const svgSel=sel==='#res .rib'?'#res .rib > svg':sel+' svg';
 await p.evaluate(s=>{document.querySelectorAll(s).forEach(v=>v.style.visibility='hidden')},svgSel);await p.screenshot({path:`ms/${n}-A.png`,clip:r});
 const sh=await p.evaluate(s=>{const v=document.querySelector(s);const f=v.style.filter;v.style.visibility='visible';v.style.filter='none';return f},svgSel);await p.screenshot({path:`ms/${n}-B.png`,clip:r});
 out[n]={H:r.height,W:r.width,shadow:sh,fs:await p.evaluate(s=>document.querySelector(s+' text')&&document.querySelector(s+' text').style.fontSize,svgSel.replace(' > svg',''))};await p.close()}
fs.writeFileSync('ms/info.json',JSON.stringify(out));await b.close()})();
