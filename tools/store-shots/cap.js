// Mo Games App Store captures. Runs every page in app mode (window.MoGamesApp), so the website-only
// "Coming soon on the App Store" badge and the install buttons never appear.
// usage: node cap.js <scenes.js> <outDir> <device> <lang> [only1,only2]
//   device: iphone (440x956 @3 = 1320x2868) | ipad (1032x1376 @2 = 2064x2752) | duo (669x951 @3 = 2007x2853, iPhone Duo) | test (440x956 @1) | duotest
// Needs a local server on :8765 serving the repo root (python3 -m http.server 8765).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [scenesFile,out,device,lang,only]=process.argv.slice(2);
const DEV={iphone:{w:440,h:956,s:3},ipad:{w:1032,h:1376,s:2},test:{w:440,h:956,s:1},duo:{w:669,h:951,s:3},duotest:{w:669,h:951,s:1},ipadtest:{w:1032,h:1376,s:.6}}[device];
const SC=require(path.resolve(scenesFile));
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});fs.mkdirSync(out,{recursive:true});
 for(const sc of SC.filter(s=>!only||only.split(',').includes(s.name))){
  const ctx=await b.newContext({viewport:{width:DEV.w,height:DEV.h},deviceScaleFactor:DEV.s,isMobile:true,hasTouch:true,locale:lang==='id'?'id-ID':'en-US',
    userAgent:device.startsWith('ipad')?'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  // patch: [[find, replace]] applied to the scene's page as it loads (capture-only helpers; the game files are not changed)
  if(sc.patch)await p.route(u=>u.pathname==='/'+sc.url||u.pathname==='/'+sc.url+'index.html',async r=>{const res=await r.fetch();let t=await res.text();
    for(const [a,b] of sc.patch)t=t.replace(a,b);await r.fulfill({response:res,body:t})});
  await p.addInitScript(([l,st])=>{window.MoGamesApp={};try{localStorage.setItem('moLang',l);localStorage.setItem('bm_lang',l);
    for(const [k,v] of Object.entries(st||{}))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v))}catch(e){}},[lang,sc.storage]);
  // 10:10 in Malang: no prayer time, unless the scene asks for one
  await p.clock.install({time:new Date(sc.time||'2026-12-24T03:10:00Z')});
  try{await p.goto('http://localhost:8765/'+sc.url,{timeout:30000})}catch(e){errs.push('goto '+e.message.slice(0,60))}
  await p.waitForTimeout(sc.wait||2200);
  if(!sc.keepLock)await p.evaluate(()=>{const l=document.getElementById('mpLock');if(l)l.remove()});
  for(const st of sc.steps||[]){try{
    if(st.click)await p.locator(st.click).first().click({timeout:4000,force:st.force!==false});
    if(st.tap)await p.mouse.click(st.tap[0]*DEV.w,st.tap[1]*DEV.h);
    if(st.drag){const [x1,y1,x2,y2]=st.drag;await p.mouse.move(x1*DEV.w,y1*DEV.h);await p.mouse.down();for(let i=1;i<=12;i++)await p.mouse.move((x1+(x2-x1)*i/12)*DEV.w,(y1+(y2-y1)*i/12)*DEV.h);await p.waitForTimeout(st.hold||0);await p.mouse.up()}
    if(st.press)await p.evaluate(q=>{const e=document.querySelector(q);if(!e)throw new Error('no '+q);e.click()},st.press);
    if(st.pull){const [x1,y1,x2,y2]=st.pull;await p.mouse.move(x1*DEV.w,y1*DEV.h);await p.mouse.down();for(let i=1;i<=12;i++)await p.mouse.move((x1+(x2-x1)*i/12)*DEV.w,(y1+(y2-y1)*i/12)*DEV.h)}
    if(st.eval)await p.evaluate(st.eval);
    if(st.tick)await p.clock.runFor(st.tick);
    if(st.jump)await p.clock.setSystemTime(new Date(st.jump));   // move the clock (e.g. to prayer time) after setting a scene up
    await p.waitForTimeout(st.wait||700)}catch(e){errs.push('step '+JSON.stringify(st).slice(0,60)+': '+e.message.split('\n')[0].slice(0,80))}}
  if(sc.final)await p.evaluate(sc.final);await p.waitForTimeout(400);
  const bad=await p.evaluate(()=>!!document.getElementById('asb'));if(bad)errs.push('COMING-SOON BADGE VISIBLE');
  await p.screenshot({path:path.join(out,sc.name+'.png'),timeout:30000}).catch(e=>errs.push('shot '+e.message.slice(0,60)));
  console.log(sc.name,errs.length?errs.join(' | '):'ok');await ctx.close()}
 await b.close()})();
