// node iap-promo.js  ->  store/iap-promo-1024.png (In-App Purchase picture). Needs the :8765 server on the repo root.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:1024},deviceScaleFactor:1});
 await p.goto('http://localhost:8765/tools/store-shots/iap-promo.html');await p.waitForSelector('body[data-ready]');await p.waitForTimeout(300);
 await p.screenshot({path:path.resolve(__dirname,'../../store/iap-promo-1024.png')});await b.close();console.log('store/iap-promo-1024.png')})();
