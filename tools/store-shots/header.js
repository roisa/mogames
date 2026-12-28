// node header.js  ->  store/header-5244x2950.png and store/header-3840x1646.png (App Store product page header / search art)
// plus store/header-preview.png with the crops marked. Needs the :8765 server on the repo root.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();
 for(const [w,h] of [[5244,2950],[3840,1646]]){const p=await b.newPage({viewport:{width:w/2,height:h/2},deviceScaleFactor:2});
  await p.goto('http://localhost:8765/tools/store-shots/header.html');await p.waitForSelector('body[data-ready]');await p.waitForTimeout(300);
  const out=path.resolve(__dirname,`../../store/header-${w}x${h}.png`);await p.screenshot({path:out.replace(/png$/,'jpg'),type:'jpeg',quality:92});console.log(out);await p.close()}
 await b.close()})();
