// Captioned App Store pictures from the plain captures: node compose.js <rawDir> <outDir> <device iphone|ipad|duo|duo2 (iPhone Duo 2007x2853 | 1398x2034, both from the duo captures)> <lang en|id>
// Served by the same :8765 server (repo root), so the raw folder must be inside the repo.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [rawDir,outDir,device,lang]=process.argv.slice(2);const SC=require('./scenes.js').filter(s=>s.file);
const COL=[['#ffc25d','#ff7405'],['#b98bff','#6a3df0'],['#7fe07a','#14a33c'],['#ff9ac8','#ee4c86'],['#62d6f5','#1f86e0'],
 ['#b4e86a','#3aa83a'],['#cf9bff','#8a46ec'],['#79b4ff','#3b5bdb'],['#ffbd59','#ff6a00'],['#3fcf55','#00a00c']];
const root=path.resolve(__dirname,'../..');
(async()=>{const b=await chromium.launch();fs.mkdirSync(outDir,{recursive:true});
 const [W,H,K]={ipad:[2064,2752,2],iphone:[1320,2868,2],duo:[2007,2853,3],duo2:[1398,2034,2]}[device];const p=await b.newPage({viewport:{width:W/K,height:H/K},deviceScaleFactor:K});
 for(const [i,s] of SC.entries()){if(!fs.existsSync(path.resolve(rawDir,s.name+'.png'))){console.log(s.file,'skipped (no raw)');continue}const img='/'+path.relative(root,path.resolve(rawDir,s.name+'.png'));
  const u=`http://localhost:8765/tools/store-shots/compose.html?d=${device}&a=${encodeURIComponent(COL[i][0])}&b=${encodeURIComponent(COL[i][1])}&cap=${encodeURIComponent(s.cap[lang==='id'?1:0])}&img=${encodeURIComponent(img)}${s.badge?'&badge='+encodeURIComponent(s.badge):''}`;
  await p.goto(u);await p.waitForSelector('body[data-ready]',{timeout:20000});await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));await p.waitForTimeout(150);
  await p.screenshot({path:path.join(outDir,s.file+'.png')});console.log(s.file)}
 await b.close()})();
