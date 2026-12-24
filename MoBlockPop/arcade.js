/* =================================================================
   Mo Block Pop: two more games on their own screen (#arc)
   - Block Drop : blocks fall from the top; fill a whole row to pop it
   - Block Crush: slide a block to swap it; 3 or more of one colour pop
   Uses the helpers of the main script: $, t, tf, store, sfx, tone, say,
   sprite, COLS, burst, parts, FX, cheer, confetti, fireworks, show, ov,
   nextBg, toast, age, MUS, DPR, rr, OUT.
   ================================================================= */
(()=>{
const A={mode:null};window.ARC=A;
const cv=$('#ac'),cx=cv.getContext('2d'),nv=$('#aNext'),nx=nv.getContext('2d'),wrap=$('#awrap'),arc=$('#arc');
let CW=8,RH=14,CELL=30,PAD=10,raf=0;
const abest=store.get('abest',{});
const now=()=>performance.now();
const ease=k=>1-Math.pow(1-k,3);
const paused=()=>cur!=='arc'||document.hidden||window.praying||!!document.querySelector('.ov.on');
function toScreen(x,y){const r=cv.getBoundingClientRect();return[r.left+PAD+(x+.5)*CELL,r.top+PAD+(y+.5)*CELL]}
function glowAt(sx,sy,big,delay){const t0=now()+(delay||0),s=CELL*(big?4.2:3.4);
  parts.push({img:FX.glow,x:sx,y:sy,vx:0,vy:0,g:0,s0:s*.3,s1:s*1.3,r:0,t0,life:650});
  parts.push({img:FX.burst,x:sx,y:sy,vx:0,vy:0,g:0,s0:s*.2,s1:s,r:Math.random(),spin:1.5,t0,life:600});fxDirty=true}
function bump(el){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');setTimeout(()=>el.classList.remove('bump'),180)}
function setScore(v){A.score=v;const el=$('#aScore');el.textContent=v.toLocaleString(lang==='id'?'id-ID':'en-US');bump(el)}
function sign(a,b){$('#aSignT').textContent=a;$('#aSignS').textContent=b||''}
function moYay(big){const m=$('#amo'),c=big?'mega':'yay';m.classList.remove('yay','mega');void m.offsetWidth;m.classList.add(c);setTimeout(()=>m.classList.remove(c),1200)}

/* ---------- screen size: the board takes the biggest space it can ---------- */
function layout(){
  const land=innerWidth>innerHeight*1.1;arc.classList.toggle('land',land);arc.classList.toggle('drop',A.mode==='drop');
  {const sg=$('#aSign');const home=land?(A.mode==='drop'?$('#aIn'):$('#aHud')):$('#abar');if(sg.parentNode!==home){if(land&&A.mode!=='drop')home.prepend(sg);else if(land)home.prepend(sg);else $('#abar').insertBefore(sg,$('#abar .mus'))}}
  const area=$('#aArea').getBoundingClientRect(),hud=$('#aHud'),ctl=$('#aCtl');
  const aw=area.width-20,ah=area.height-12;let bw,bh;
  $('#aIn').style.paddingTop='';
  if(land){const dr=A.mode==='drop',sideW=dr?Math.max($('#aPad').offsetWidth,$('#aSign').offsetWidth,[...hud.children].reduce((m,e)=>Math.max(m,e.offsetWidth),0),130):Math.max(hud.offsetWidth,130);bw=aw-2*sideW-56;bh=ah}
  else{bw=aw;bh=A.mode==='drop'?ah-ctl.offsetHeight-12-Math.min(aw*.2,76)*.9:ah-hud.offsetHeight-14}
  const moL=Math.round(Math.min(bh*.24,140));if(land)bh-=moL*.92;
  CELL=Math.floor(Math.max(12,Math.min(bw/(CW+.56),(bh-8)/(RH+.56),90)));PAD=Math.round(Math.max(8,CELL*.28));window.ACELL=CELL;
  const W=CELL*CW+PAD*2,H=CELL*RH+PAD*2,d=DPR();cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv.style.width=W+'px';cv.style.height=H+'px';document.documentElement.style.setProperty('--aw',Math.max(W,300)+'px');document.documentElement.style.setProperty('--moh',(land?moL:Math.round(A.mode==='drop'?Math.min(aw*.2,76):Math.min(W*.3,170,innerHeight*.14)))+'px');wrap.style.setProperty('--fb',Math.round(PAD*(A.mode==='drop'?2.6:1.9))+'px');
  document.documentElement.style.setProperty('--abs',Math.min(W,H)+'px');cx.setTransform(d,0,0,d,0,0);
  /* Block Crush on a tall screen: board in the middle of the screen, score just above it */
  if(!land&&A.mode==='crush'){const top=area.top,hh=hud.offsetHeight,gap=12,want=(innerHeight-H)/2,minTop=top+hh+gap;
    $('#aIn').style.paddingTop=Math.max(0,Math.round(Math.max(minTop,want)-minTop))+'px'}}
addEventListener('resize',()=>{if(cur==='arc')layout()});
addEventListener('orientationchange',()=>setTimeout(()=>{if(cur==='arc')layout()},250));

/* board panel: night glass with the gold rim, like the Block Pop board */
/* the deep board inside; the candy frame on top is the owner's picture (#aFrame) */
function panel(){const W=CELL*CW+PAD*2,H=CELL*RH+PAD*2;cx.clearRect(0,0,W,H);
  const bc=A.mode==='crush'&&Crush.theme?Crush.theme.b:['#3b2d93','#231868'];const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,bc[0]);g.addColorStop(1,bc[1]);
  const ip=PAD*.45;rr(cx,ip,ip,W-ip*2,H-ip*2,PAD*1.4);cx.fillStyle=g;cx.fill();
  const sh=cx.createLinearGradient(0,PAD,0,PAD+CELL*.6);sh.addColorStop(0,'rgba(0,0,0,.3)');sh.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=sh;cx.fillRect(PAD,PAD,W-PAD*2,CELL*.6);
  cx.fillStyle='rgba(255,255,255,.07)';for(let y=0;y<RH;y++)for(let x=0;x<CW;x++){rr(cx,PAD+x*CELL+CELL*.06,PAD+y*CELL+CELL*.06,CELL*.88,CELL*.88,CELL*.2);cx.fill()}}
const blk=(c,X,Y,s)=>cx.drawImage(sprite(c,s,skin),X,Y,s,s);

/* ---------- start / leave ---------- */
function start(mode){A.mode=mode;A.over=false;A.busy=true;cancelAnimationFrame(raf);
  const crush=mode==='crush';$('#aCtl').style.display='none';Drop.tutEnd(true);
  if(mode==='drop')Drop.init();else Crush.init();
  nextBg();show('arc');layout();requestAnimationFrame(layout);
  const bg=$('#bismGoal');bg.textContent=t(crush?'crushHow':'dropHow');
  if(crush){const T=Crush.theme;CRUSH_THEMES.prep(T);const NT=CRUSH_THEMES.list[Crush.lv%CRUSH_THEMES.list.length];setTimeout(()=>CRUSH_THEMES.prep(NT),3000);const row=document.createElement('div');row.className='thm';row.innerHTML=`<b>${t('th')[T.id]||T.id}</b>`;const pv=document.createElement('div');pv.className='thmT';
    Crush.cols.forEach((c,i)=>{const k=document.createElement('canvas'),s=44,d=DPR();k.width=k.height=Math.round(s*d);k.style.width=k.style.height=s+'px';const tl=CRUSH_THEMES.tile(T,i,Math.round(s*d));if(tl)k.getContext('2d').drawImage(tl,0,0);else{const im=T.img&&T.img[i];if(im)im.onload=()=>{const t2=CRUSH_THEMES.tile(T,i,Math.round(s*d));t2&&k.getContext('2d').drawImage(t2,0,0)}}pv.appendChild(k)});
    row.appendChild(pv);bg.prepend(row)}
  ov('bism',true);
  window.bismHook=()=>{A.busy=false;A.last=now();if(mode==='crush')Crush.hintAt=now();else if(!store.get('dropTut',0))setTimeout(()=>Drop.tutStart(),500)};
  raf=requestAnimationFrame(loop)}
A.start=start;
A.leave=()=>{cancelAnimationFrame(raf);Drop.tutEnd(true);A.mode=null;MUS.bpm=104;window.bismHook=null};
function loop(){raf=requestAnimationFrame(loop);if(cur!=='arc')return;(A.mode==='drop'?Drop:Crush).frame(now())}

/* ---------- the end-of-game card ---------- */
function card({title,sub,stars,score,newBest,bestN,alt,go,onAlt,onGo}){
  $('#aoT').textContent=title;$('#aoP').textContent=sub||'';
  const st=$('#aoStars');st.style.display=stars==null?'none':'';[...st.children].forEach((i,k)=>{i.className='';if(stars!=null&&k<stars)setTimeout(()=>{i.className='on';tone(880+k*220,.25,'triangle',.12)},400+k*300)});
  $('#aoScore').innerHTML=score==null?'':`${newBest?'<img class="trophy" src="art/trophy.webp" alt="">':''}<div class="bigscore">${score.toLocaleString(lang==='id'?'id-ID':'en-US')}</div>${newBest?`<div class="ribbon">${t('newBest')}</div>`:bestN!=null?`<p>${tf('best',{n:bestN})}</p>`:''}`;
  const a=$('#aoAlt');a.style.display=alt?'':'none';if(alt)a.querySelector('span').textContent=alt;a.onclick=()=>{sfx.tap();ov('arcOv',false);onAlt()};
  const g=$('#aoGo');g.querySelector('span').textContent=go;g.onclick=()=>{sfx.tap();hush();ov('arcOv',false);onGo()};
  ov('arcOv',true)}
$('#aoHome').onclick=()=>{sfx.tap();hush();ov('arcOv',false);A.leave();goHome()};
$('#aHome').onclick=()=>{sfx.tap();ov('bism',false);A.leave();goHome()};

/* =================================================================
   BLOCK DROP
   ================================================================= */
const PCS={I:[[0,0],[1,0],[2,0],[3,0]],O:[[0,0],[1,0],[0,1],[1,1]],T:[[0,0],[1,0],[2,0],[1,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],
  J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]],i3:[[0,0],[1,0],[2,0]],v3:[[0,0],[0,1],[1,1]],d2:[[0,0],[1,0]]};
const PC={I:4,O:2,T:6,S:3,Z:0,J:5,L:1,i3:4,v3:7,d2:7};
const norm=cells=>{const mx=Math.min(...cells.map(c=>c[0])),my=Math.min(...cells.map(c=>c[1]));return cells.map(([x,y])=>[x-mx,y-my])};
const rot=cells=>{const h=Math.max(...cells.map(c=>c[1]));return norm(cells.map(([x,y])=>[h-y,x]))};
const Drop={
  init(){$('#aSide').style.display='';const little=age==='little';CW=little?8:10;RH=little?14:18;
    this.g=Array.from({length:RH},()=>Array(CW).fill(null));this.debris=[];this.rings=[];this.fallAnim=null;this.bag=[];this.lines=0;this.lv=1;this.combo=0;this.flash=null;this.lockAt=0;this.moves=0;
    this.key='drop_'+age;$('#aBestN').textContent=abest[this.key]||0;$('#aSideL').textContent=t('nextL');setScore(0);
    this.next=this.pick();this.spawn();MUS.bpm=104},
  pick(){if(!this.bag.length){this.bag=age==='little'?['O','T','i3','v3','d2','L','J','I','O','i3']:['I','O','T','S','Z','J','L'];
      for(let i=this.bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]]}}return this.bag.pop()},
  spawn(){const k=this.next;this.next=this.pick();const cells=norm(PCS[k]),w=Math.max(...cells.map(c=>c[0]))+1;
    this.p={k,c:PC[k],cells,x:Math.floor((CW-w)/2),y:0};this.fall=now();this.lockAt=0;this.moves=0;this.drawNext();
    if(!this.ok(this.p.cells,this.p.x,this.p.y)){this.p=null;this.end()}},
  ok(cells,px,py){return cells.every(([x,y])=>{const X=px+x,Y=py+y;return X>=0&&X<CW&&Y<RH&&(Y<0||!this.g[Y][X])})},
  speed(){const l=this.lv-1;return age==='little'?Math.max(260,1000-l*70):Math.max(90,780-l*65)},
  move(dx){if(!this.p||A.busy)return false;if(this.ok(this.p.cells,this.p.x+dx,this.p.y)){this.p.x+=dx;this.tutDid(dx>0?'R':'L');this.touch();tone(520,.04,'triangle',.04);return true}return false},
  turn(){if(!this.p||A.busy)return;this.tutDid('T');const r=rot(this.p.cells);for(const [kx,ky] of [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1]])if(this.ok(r,this.p.x+kx,this.p.y+ky)){this.p.cells=r;this.p.x+=kx;this.p.y+=ky;this.touch();sfx.pick();return}sfx.bad()},
  touch(){if(this.lockAt&&this.moves++<12)this.lockAt=now()+450},
  down(soft){if(!this.p||A.busy)return false;if(this.ok(this.p.cells,this.p.x,this.p.y+1)){this.p.y++;this.fall=now();if(soft)setScore(A.score+1);return true}
    if(!this.lockAt)this.lockAt=now()+450;return false},
  hard(){if(!this.p||A.busy)return;this.tutDid('D');let n=0;while(this.ok(this.p.cells,this.p.x,this.p.y+1)){this.p.y++;n++}setScore(A.score+n*2);
    const [sx,sy]=toScreen(this.p.x+1,this.p.y+1);glowAt(sx,sy,false);this.lock()},
  ghostY(){let y=this.p.y;while(this.ok(this.p.cells,this.p.x,y+1))y++;return y},
  lock(){const p=this.p;if(!p)return;let top=false;p.cells.forEach(([x,y])=>{const Y=p.y+y;if(Y<0)top=true;else this.g[Y][p.x+x]={c:p.c}});
    this.p=null;sfx.drop();try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
    if(top){this.end();return}
    const full=[];for(let y=0;y<RH;y++)if(this.g[y].every(v=>v))full.push(y);
    if(!full.length){this.combo=0;this.spawn();return}
    /* the blast: light sweeps the row, blocks explode, board shakes, rows above fall down with a bounce */
    A.busy=true;this.combo++;const n=full.length,T0=now(),CH=300;this.flash={rows:full,t0:T0,d:CH};
    const pts=[0,100,300,500,800][Math.min(4,n)]*this.lv+(this.combo>1?50*(this.combo-1)*this.lv:0);
    tone(260,CH/1000,'sawtooth',.035,0,1100);tone(520,CH/1000,'triangle',.05,0,1600);
    setTimeout(()=>{if(A.mode!=='drop')return;const T1=now();
      full.forEach((y,i)=>{for(let x=0;x<CW;x++){const v=this.g[y][x];if(!v)continue;const cxr=(CW-1)/2,dir=(x-cxr)/(cxr||1);
          const [sx,sy]=toScreen(x,y);parts.push({blk:sprite(v.c,Math.round(CELL),skin),s:CELL,x:sx,y:sy,vx:(dir*(3+Math.random()*4)+(Math.random()-.5)*2)*CELL,vy:(-(5+Math.random()*5)-n)*CELL,g:12*CELL,r:0,vr:(Math.random()-.5)*14,t0:T1,life:1100+Math.random()*350});
          burst(sx,sy,v.c,n>1?12:9);this.g[y][x]=null}
        const [sx,sy]=toScreen((CW-1)/2,y);glowAt(sx,sy,true,i*50);this.rings.push({y,t0:T1+i*50,d:520})});
      fxDirty=true;sfx.clear(n,this.combo);noise(160,.5,.28,0,'lowpass',.8);tone(90,.45,'sine',.22,0,40);
      const sk='shake'+Math.min(4,n+1);wrap.classList.remove('shake2','shake3','shake4');void wrap.offsetWidth;wrap.classList.add(sk);setTimeout(()=>wrap.classList.remove(sk),1400);
      if(n>=3){const f=$('#flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
      if(n>=4)fireworks();
      try{navigator.vibrate&&navigator.vibrate(n>=4?[60,40,90,40,120]:n>=2?[50,40,80]:[45,30,40])}catch(e){}
      const empty=this.g.every(r=>r.every(v=>!v));cheer(n,this.combo,empty);setScore(A.score+pts+(empty?1000*this.lv:0));checkBest();
      setTimeout(()=>{if(A.mode!=='drop')return;
        const keep=[];this.g.forEach((r,y)=>{if(!full.includes(y))keep.push({r,y})});
        const off=Array(RH).fill(0),add=RH-keep.length;keep.forEach((k,i)=>{off[i+add]=-(i+add-k.y)});
        this.g=[...Array.from({length:add},()=>Array(CW).fill(null)),...keep.map(k=>k.r)];this.flash=null;this.fallAnim={off,t0:now(),d:300};tone(330,.12,'triangle',.06);
        this.lines+=n;const per=age==='little'?8:10,lv=1+Math.floor(this.lines/per);
        if(lv>this.lv){this.lv=lv;setTimeout(()=>{toast(tf('lvUp',{n:lv}));nextBg();MUS.bpm=Math.min(150,104+(lv-1)*5);[659,784,988,1319].forEach((f,i)=>tone(f,.25,'triangle',.08,i*.09))},900)}
        this.drawSide();setTimeout(()=>{A.busy=false;this.spawn()},260)},380)},CH)},
  end(){if(A.over)return;A.over=true;A.busy=true;this.p=null;sfx.over();MUS.bpm=104;
    // the stack turns to soft stone, row by row from the top
    for(let y=0;y<RH;y++)setTimeout(()=>{this.g[y]=this.g[y].map(v=>v?{c:v.c,st:1}:v)},y*40);
    const nb=A.score>(abest[this.key]||0);if(nb){abest[this.key]=A.score;store.set('abest',abest)}
    setTimeout(()=>{sfx.win();if(nb)confetti();fxDirty=true;
      card({title:t('alh'),sub:t('overP'),score:A.score,newBest:nb&&A.score>0,bestN:abest[this.key]||0,go:t('again'),onGo:()=>start('drop')})},RH*40+700)},
  drawSide(){$('#aSideN').textContent=tf('lvShort',{n:this.lv});sign(t('drop'),tf('lvShort',{n:this.lv}))},
  drawNext(){const s=Math.min(nv.clientWidth||70,nv.clientHeight||70),d=DPR();nv.width=nv.height=Math.round(s*d);nx.setTransform(d,0,0,d,0,0);nx.clearRect(0,0,s,s);
    const cells=norm(PCS[this.next]),w=Math.max(...cells.map(c=>c[0]))+1,h=Math.max(...cells.map(c=>c[1]))+1,c=Math.floor(s*.9/Math.max(w,h,3));
    cells.forEach(([x,y])=>nx.drawImage(sprite(PC[this.next],c,skin),(s-w*c)/2+x*c,(s-h*c)/2+y*c,c,c));this.drawSide()},
  /* first game: Mo shows how to play, one move at a time; the piece waits for each move */
  tut:-1,
  tutStart(){if(A.mode!=='drop'||A.over)return;this.tut=0;this.tutShow()},
  tutShow(){const S=TUT[this.tut],el=$('#dTut');el.className='on a-'+S.k;$('#dTutT').innerHTML=t(S.t);
    const r=cv.getBoundingClientRect(),h=$('#dTutH');h.style.left=(r.left+r.width/2)+'px';h.style.top=(r.top+r.height*.55)+'px';
    $('#dTutB').classList.remove('pop');void $('#dTutB').offsetWidth;$('#dTutB').classList.add('pop');say($('#dTutT').textContent)},
  tutDid(k){if(this.tut<0||TUT[this.tut].k!==k)return;[880,1175].forEach((f,i)=>tone(f,.15,'triangle',.08,i*.08));this.tut++;
    if(this.tut<TUT.length){setTimeout(()=>{if(this.tut>=0)this.tutShow()},k==='D'?0:350);return}
    this.tut=-1;store.set('dropTut',1);const el=$('#dTut');el.className='on done';$('#dTutT').innerHTML=t('tutOK');say(t('tutOK').replace(/<[^>]+>/g,''));moYay(true);confetti();fxDirty=true;
    clearTimeout(this.tutT);this.tutT=setTimeout(()=>{if(this.tut<0)el.className=''},2200)},
  tutEnd(){this.tut=-1;clearTimeout(this.tutT);const el=$('#dTut');if(el)el.className=''},
  frame(T){
    if(!A.busy&&!A.over&&this.p){if(paused()||this.tut>=0){this.fall=T;if(this.lockAt)this.lockAt=T+450}
      else{const sp=this.soft?40:this.speed();if(T-this.fall>=sp){if(!this.down(this.soft))this.fall=T}
        if(this.lockAt&&!this.ok(this.p.cells,this.p.x,this.p.y+1)&&T>=this.lockAt)this.lock();else if(this.lockAt&&this.ok(this.p.cells,this.p.x,this.p.y+1))this.lockAt=0}}
    panel();
    const fa=this.fallAnim;let fk=1;if(fa){fk=Math.min(1,(T-fa.t0)/fa.d);if(fk>=1)this.fallAnim=null}
    const bounce=k=>{const n1=7.5625,d1=2.75;if(k<1/d1)return n1*k*k;if(k<2/d1)return n1*(k-=1.5/d1)*k+.75;if(k<2.5/d1)return n1*(k-=2.25/d1)*k+.9375;return n1*(k-=2.625/d1)*k+.984375};
    const fl=this.flash,fp=fl?Math.min(1,(T-fl.t0)/fl.d):0;
    for(let y=0;y<RH;y++){const oy=fa&&fk<1?fa.off[y]*(1-bounce(fk)):0;for(let x=0;x<CW;x++){const v=this.g[y][x];if(!v)continue;let X=PAD+x*CELL,Y=PAD+(y+oy)*CELL,s=CELL;
      if(fl&&fl.rows.includes(y)){const g=1+.14*fp+.05*Math.sin(T/30);s=CELL*g;X-=(s-CELL)/2;Y-=(s-CELL)/2+Math.sin(T/25+x)*1.5*fp}
      if(v.st)cx.drawImage(sprite('stone1',CELL,skin),X,Y,s,s);else blk(v.c,X,Y,s)}}
    if(fl){cx.save();cx.globalCompositeOperation='lighter';
      fl.rows.forEach(y=>{const Y=PAD+y*CELL;cx.fillStyle=`rgba(255,240,170,${.25+.45*fp})`;rr(cx,PAD,Y,CELL*CW,CELL,CELL*.2);cx.fill();
        const sx=PAD+CELL*CW*fp,g=cx.createLinearGradient(sx-CELL*2.5,0,sx+CELL*.5,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.8,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');
        cx.fillStyle=g;cx.fillRect(PAD,Y-CELL*.15,CELL*CW,CELL*1.3)});cx.restore()}
    /* shockwave rings and flying blocks */
    if(this.rings.length){cx.save();this.rings=this.rings.filter(r=>T-r.t0<r.d);this.rings.forEach(r=>{const k=(T-r.t0)/r.d;if(k<0)return;const e=1-Math.pow(1-k,3);
      cx.beginPath();cx.ellipse(PAD+CELL*CW/2,PAD+(r.y+.5)*CELL,CELL*CW*.75*e+CELL*.3,CELL*2.4*e+CELL*.2,0,0,7);cx.lineWidth=CELL*.45*(1-k)+1;cx.strokeStyle=`rgba(255,236,150,${1-k})`;cx.stroke();
      cx.lineWidth=CELL*.15*(1-k)+1;cx.strokeStyle=`rgba(255,255,255,${1-k})`;cx.stroke()});cx.restore()}
    if(this.debris.length){this.debris=this.debris.filter(d=>T-d.t0<d.d);this.debris.forEach(d=>{const t=(T-d.t0)/1000,k=(T-d.t0)/d.d;
      const X=PAD+(d.x+.5+d.vx*t)*CELL,Y=PAD+(d.y+.5+d.vy*t+12*t*t)*CELL,s=CELL*(1+.25*Math.sin(Math.min(1,k*3)*Math.PI))*(1-k*.5);
      cx.save();cx.globalAlpha=k<.6?1:1-(k-.6)/.4;cx.translate(X,Y);cx.rotate(d.vr*t);blk(d.c,-s/2,-s/2,s);cx.restore()})}
    const p=this.p;if(p){const gy=this.ghostY();cx.save();cx.globalAlpha=.28;p.cells.forEach(([x,y])=>{if(gy+y>=0)blk(p.c,PAD+(p.x+x)*CELL,PAD+(gy+y)*CELL,CELL)});cx.restore();
      p.cells.forEach(([x,y])=>{if(p.y+y>=0)blk(p.c,PAD+(p.x+x)*CELL,PAD+(p.y+y)*CELL,CELL)})}}
};
function checkBest(){const k=Drop.key,b=abest[k]||0;if(A.mode==='drop'&&!A.beat&&b>0&&A.score>b){A.beat=true;bestMomentArc()}}
function bestMomentArc(){const e=document.createElement('div');e.className='nbm';e.innerHTML=`<img src="art/trophy.webp" alt=""><em>MasyaAllah,</em><b>${t('newBest')}</b>`;
  wrap.appendChild(e);setTimeout(()=>e.remove(),2500);sfx.win();confetti();fxDirty=true;moYay(true);setTimeout(()=>say('MasyaAllah! '+t('newBest')),900)}

const TUT=[{k:'R',t:'tutR'},{k:'L',t:'tutL'},{k:'T',t:'tutT'},{k:'D',t:'tutD'}];
/* touch on the board: slide = move, tap = turn, quick swipe down = drop */
let tp=null;
cv.addEventListener('pointerdown',e=>{if(cur!=='arc')return;e.preventDefault();cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);
  if(A.mode==='crush'){Crush.down(e);return}
  if(!Drop.p||A.busy)return;tp={x:e.clientX,y:e.clientY,t:now(),sx:0,sy:0,moved:false}});
cv.addEventListener('pointermove',e=>{if(A.mode==='crush'){Crush.move(e);return}if(!tp||!Drop.p)return;
  const dx=e.clientX-tp.x,dy=e.clientY-tp.y,step=CELL*.9;
  while(dx-tp.sx*step>step){if(!Drop.move(1))break;tp.sx++;tp.moved=true}
  while(dx-tp.sx*step<-step){if(!Drop.move(-1))break;tp.sx--;tp.moved=true}
  while(dy-tp.sy*step>step*1.2&&Math.abs(dx)<step*1.5){tp.sy++;tp.moved=true;Drop.down(true)}});
cv.addEventListener('pointerup',e=>{if(A.mode==='crush'){Crush.up(e);return}if(!tp)return;const dt=now()-tp.t,dy=e.clientY-tp.y,dx=e.clientX-tp.x;
  if((dy>CELL*2&&dt<260&&Math.abs(dx)<dy*.6)||(Drop.tut>=0&&TUT[Drop.tut].k==='D'&&dy>CELL*1.2))Drop.hard();else if(!tp.moved&&Math.hypot(dx,dy)<12)Drop.turn();tp=null});
cv.addEventListener('pointercancel',()=>{tp=null;if(A.mode==='crush')Crush.sel=null});
/* the big buttons; left, right and down repeat while held */
document.querySelectorAll('#aCtl button').forEach(b=>{let rep=0,t1=0;const k=b.dataset.k;
  const act=()=>{if(paused())return;if(k==='L')Drop.move(-1);else if(k==='R')Drop.move(1);else if(k==='T')Drop.turn();else if(k==='H')Drop.hard();else if(k==='D'){Drop.soft=true;Drop.down(true)}};
  const stop=()=>{clearTimeout(t1);clearInterval(rep);Drop.soft=false;b.classList.remove('on')};
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');act();if(k==='L'||k==='R'){t1=setTimeout(()=>{rep=setInterval(act,60)},170)}});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop))});
addEventListener('keydown',e=>{if(cur!=='arc'||A.mode!=='drop'||paused())return;const k=e.key;
  if(k==='ArrowLeft')Drop.move(-1);else if(k==='ArrowRight')Drop.move(1);else if(k==='ArrowUp'||k==='x'||k==='X')Drop.turn();
  else if(k==='ArrowDown')Drop.down(true);else if(k===' '){Drop.hard()}else return;e.preventDefault()});

/* =================================================================
   BLOCK CRUSH
   ================================================================= */
const Crush={
  init(){const little=age==='little';CW=RH=little?7:8;this.cols=little?[0,2,3,5,6]:[0,2,3,5,6,7];
    this.key='crush_'+age;this.lv=store.get(this.key,1);this.target=little?250+this.lv*120:400+this.lv*220;
    this.limit=little?0:Math.min(30,18+Math.floor(this.lv/4));this.used=0;this.extra=false;this.sel=null;this.pops=[];this.beams=[];this.hint=null;this.hintAt=now();
    const TL=CRUSH_THEMES.list;this.theme=TL[(this.lv-1)%TL.length];
    sign(tf('lvShort',{n:this.lv}),t('th')[this.theme.id]||this.theme.id);setScore(0);this.side();
    do{this.g=Array.from({length:RH},()=>Array.from({length:CW},()=>this.cell()));this.fixStart()}while(!this.anyMove())},
  cell(c){return{c:c==null?this.cols[Math.floor(Math.random()*this.cols.length)]:c,sp:null,ox:0,oy:0,s:1}},
  fixStart(){for(let y=0;y<RH;y++)for(let x=0;x<CW;x++){let n=0;while(n++<20&&((x>1&&this.g[y][x-1].c===this.g[y][x].c&&this.g[y][x-2].c===this.g[y][x].c)||(y>1&&this.g[y-1][x].c===this.g[y][x].c&&this.g[y-2][x].c===this.g[y][x].c)))this.g[y][x].c=this.cols[Math.floor(Math.random()*this.cols.length)]}},
  side(){$('#aSide').style.display=this.limit?'':'none';
    $('#aSideL').textContent=this.limit?t('movesL'):t('target');
    $('#aSideN').textContent=this.limit?Math.max(0,this.limit-this.used):'';
    const k=Math.min(1,A.score/this.target);[...$('#aStars').children].forEach((st,i)=>{const on=k>=[.34,.67,1][i];if(on&&!st.classList.contains('on'))tone(988+i*196,.2,'triangle',.08);st.classList.toggle('on',on)});$('#aGoal').style.setProperty('--kf',k.toFixed(3));$('#aGoalN').textContent=A.score.toLocaleString()+' / '+this.target.toLocaleString()},
  tile(c,X,Y,s){const i=this.cols.indexOf(c),d=DPR(),px=Math.max(8,Math.round(s*d/4)*4),tl=i>=0&&CRUSH_THEMES.tile(this.theme,i,px);if(tl)cx.drawImage(tl,X,Y,s,s);else cx.drawImage(sprite(c,Math.round(s),skin),X,Y,s,s)},
  at(x,y){return x>=0&&y>=0&&x<CW&&y<RH?this.g[y][x]:null},
  pos(e){const r=cv.getBoundingClientRect();return[Math.floor((e.clientX-r.left-PAD)/CELL),Math.floor((e.clientY-r.top-PAD)/CELL)]},
  down(e){if(A.busy||A.over||paused())return;const [x,y]=this.pos(e);if(!this.at(x,y))return;this.hintAt=now();this.hint=null;
    if(this.sel&&Math.abs(this.sel[0]-x)+Math.abs(this.sel[1]-y)===1){const s=this.sel;this.sel=null;this.swap(s[0],s[1],x,y);return}
    this.sel=[x,y];this.drag={x:e.clientX,y:e.clientY};sfx.tap()},
  move(e){if(!this.drag||!this.sel||A.busy)return;const dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;if(Math.max(Math.abs(dx),Math.abs(dy))<CELL*.35)return;
    const [x,y]=this.sel;const [tx,ty]=Math.abs(dx)>Math.abs(dy)?[x+Math.sign(dx),y]:[x,y+Math.sign(dy)];this.drag=null;
    if(!this.at(tx,ty))return;this.sel=null;this.swap(x,y,tx,ty)},
  up(){this.drag=null},
  tween(d,fn){return new Promise(res=>{const t0=now();const st=()=>{const k=Math.min(1,(now()-t0)/d);fn(k);if(k<1)requestAnimationFrame(st);else res()};requestAnimationFrame(st)})},
  wait(ms){return new Promise(r=>setTimeout(r,ms))},
  async swapAnim(x1,y1,x2,y2){const a=this.g[y1][x1],b=this.g[y2][x2];await this.tween(140,k=>{const e=ease(k);a.ox=(x2-x1)*e;a.oy=(y2-y1)*e;b.ox=(x1-x2)*e;b.oy=(y1-y2)*e});
    a.ox=a.oy=b.ox=b.oy=0;this.g[y1][x1]=b;this.g[y2][x2]=a},
  async swap(x1,y1,x2,y2){if(A.busy)return;A.busy=true;this.hint=null;sfx.pick();await this.swapAnim(x1,y1,x2,y2);
    const a=this.g[y2][x2],b=this.g[y1][x1];let forced=null;
    if(a.sp==='star'||b.sp==='star'){const st=a.sp==='star'?[x2,y2]:[x1,y1],o=a.sp==='star'?b:a;forced=new Set([st[1]*CW+st[0]]);
      if(o.sp==='star')this.g.forEach((r,y)=>r.forEach((c,x)=>forced.add(y*CW+x)));else this.g.forEach((r,y)=>r.forEach((c,x)=>{if(c.c===o.c)forced.add(y*CW+x)}));
      this.zap(st,forced)}
    else if(a.sp&&b.sp){forced=new Set([y1*CW+x1,y2*CW+x2])}
    if(!forced&&!this.find().length){sfx.bad();await this.swapAnim(x1,y1,x2,y2);A.busy=false;this.hintAt=now();return}
    this.used++;this.side();await this.resolve([x2,y2],forced);
    A.busy=false;this.hintAt=now();this.after()},
  /* runs of 3+ in rows and columns */
  find(){const runs=[];const ok=(a,b)=>a&&b&&a.sp!=='star'&&b.sp!=='star'&&a.c===b.c;
    for(let y=0;y<RH;y++){let s=0;for(let x=1;x<=CW;x++){if(x<CW&&ok(this.g[y][x],this.g[y][s]))continue;if(x-s>=3)runs.push({d:'h',cells:Array.from({length:x-s},(_,i)=>[s+i,y])});s=x}}
    for(let x=0;x<CW;x++){let s=0;for(let y=1;y<=RH;y++){if(y<RH&&ok(this.g[y][x],this.g[s][x]))continue;if(y-s>=3)runs.push({d:'v',cells:Array.from({length:y-s},(_,i)=>[x,s+i])});s=y}}
    return runs},
  zap(st,set){const [sx,sy]=toScreen(st[0],st[1]);set.forEach(i=>{this.beams.push({x0:st[0],y0:st[1],x1:i%CW,y1:Math.floor(i/CW),t0:now(),d:420})});glowAt(sx,sy,true);
    [988,1175,1397,1760].forEach((f,i)=>tone(f,.2,'sine',.07,i*.05))},
  async resolve(swapAt,forced){let chain=0;
    while(true){const runs=forced?[]:this.find();if(!runs.length&&!forced)break;chain++;
      const clear=new Set(forced||[]),make=[];forced=null;
      runs.forEach(r=>r.cells.forEach(([x,y])=>clear.add(y*CW+x)));
      // specials: L/T shape = bomb, 4 in a line = line blaster, 5 = rainbow star
      const hs=runs.filter(r=>r.d==='h'),vs=runs.filter(r=>r.d==='v'),used=new Set();
      hs.forEach(h=>vs.forEach(v=>{const hit=h.cells.find(([x,y])=>v.cells.some(([a,b])=>a===x&&b===y));if(hit&&!used.has(h)&&!used.has(v)){used.add(h);used.add(v);make.push({x:hit[0],y:hit[1],sp:h.cells.length>=5||v.cells.length>=5?'star':'bomb',c:this.g[hit[1]][hit[0]].c})}}));
      runs.forEach(r=>{if(used.has(r)||r.cells.length<4)return;const inr=swapAt&&r.cells.find(([x,y])=>x===swapAt[0]&&y===swapAt[1]),p=inr||r.cells[1];
        make.push({x:p[0],y:p[1],sp:r.cells.length>=5?'star':r.d,c:this.g[p[1]][p[0]].c})});
      // specials inside the cleared set go off too
      const q=[...clear];const fired=new Set();
      while(q.length){const i=q.pop(),x=i%CW,y=Math.floor(i/CW),c=this.g[y][x];if(!c||!c.sp||fired.has(i))continue;fired.add(i);
        const add=[];if(c.sp==='h')for(let X=0;X<CW;X++)add.push(y*CW+X);if(c.sp==='v')for(let Y=0;Y<RH;Y++)add.push(Y*CW+x);
        if(c.sp==='bomb')for(let Y=y-1;Y<=y+1;Y++)for(let X=x-1;X<=x+1;X++)if(this.at(X,Y))add.push(Y*CW+X);
        if(c.sp==='star'){const col=this.cols[Math.floor(Math.random()*this.cols.length)];this.g.forEach((r,Y)=>r.forEach((cc,X)=>{if(cc.c===col)add.push(Y*CW+X)}))}
        this.blast(x,y,c.sp);add.forEach(j=>{if(!clear.has(j)){clear.add(j);q.push(j)}})}
      make.forEach(m=>clear.delete(m.y*CW+m.x));
      // pop!
      const T0=now();clear.forEach(i=>{const x=i%CW,y=Math.floor(i/CW),c=this.g[y][x];if(!c)return;this.pops.push({x,y,c:c.c,sp:c.sp,t0:T0,d:240});
        const [sx,sy]=toScreen(x,y);burst(sx,sy,c.c<0?2:c.c,6);this.g[y][x]=null});fxDirty=true;
      make.forEach(m=>{const c=this.g[m.y][m.x];c.sp=m.sp;c.c=m.sp==='star'?-1:m.c;c.s=1.35;const [sx,sy]=toScreen(m.x,m.y);glowAt(sx,sy,true);[784,1047,1319].forEach((f,i)=>tone(f,.18,'triangle',.07,i*.06))});
      const pts=clear.size*10*chain+make.length*60;setScore(A.score+pts);this.side();
      sfx.clear(Math.min(4,Math.ceil(clear.size/4)),chain);
      if(chain>=2||clear.size>=8){cheer(Math.min(4,Math.max(chain-1,clear.size>=12?3:clear.size>=8?2:1)),chain>1?chain:0,false);moYay(chain>=4)}
      await this.wait(230);make.forEach(m=>this.g[m.y][m.x].s=1);
      await this.gravity();swapAt=null}
    return chain},
  blast(x,y,sp){const [sx,sy]=toScreen(x,y);glowAt(sx,sy,true);this.beams.push({line:sp,x,y,t0:now(),d:380});noise(2400,.25,.08,0,'highpass',.4);tone(330,.3,'sawtooth',.05,0,900)},
  async gravity(){const moving=[];
    for(let x=0;x<CW;x++){let w=RH-1;for(let y=RH-1;y>=0;y--){const c=this.g[y][x];if(c){if(w!==y){this.g[w][x]=c;this.g[y][x]=null;c.oy=y-w;moving.push(c)}w--}}
      for(let y=w,k=1;y>=0;y--,k++){const c=this.cell();c.oy=-(w+1);this.g[y][x]=c;moving.push(c)}}
    if(!moving.length)return;const d=Math.max(...moving.map(c=>Math.abs(c.oy))),dur=160+Math.sqrt(d)*90;
    moving.forEach(c=>c.oy0=c.oy);await this.tween(dur,k=>{const e=k*k;moving.forEach(c=>c.oy=c.oy0*(1-e))});moving.forEach(c=>c.oy=0);tone(240,.06,'triangle',.05)},
  anyMove(){for(let y=0;y<RH;y++)for(let x=0;x<CW;x++)for(const [dx,dy] of [[1,0],[0,1]]){const X=x+dx,Y=y+dy;if(!this.at(X,Y))continue;
      const a=this.g[y][x],b=this.g[Y][X];if(a.sp==='star'||b.sp==='star'||(a.sp&&b.sp))return[[x,y],[X,Y]];
      this.g[y][x]=b;this.g[Y][X]=a;const m=this.find().length;this.g[y][x]=a;this.g[Y][X]=b;if(m)return[[x,y],[X,Y]]}return null},
  async after(){if(A.score>=this.target){this.win();return}
    if(this.limit&&this.used>=this.limit){this.out();return}
    if(!this.anyMove()){toast(t('shuffle'));A.busy=true;await this.wait(500);
      do{const all=this.g.flat().filter(c=>!c.sp).map(c=>c.c);all.sort(()=>Math.random()-.5);let i=0;this.g.forEach(r=>r.forEach(c=>{if(!c.sp)c.c=all[i++]}));this.fixStart()}while(!this.anyMove()||this.find().length);
      A.busy=false}},
  win(){A.over=true;A.busy=true;const st=age==='little'||!this.limit?3:(this.limit-this.used)/this.limit>=.4?3:(this.limit-this.used)/this.limit>=.15?2:1;
    store.set(this.key,this.lv+1);moYay(true);
    setTimeout(()=>{sfx.win();confetti();fxDirty=true;say(t('alh'));
      card({title:t('alh'),sub:tf('crushWin',{n:this.lv}),stars:st,score:A.score,go:t('next'),onGo:()=>start('crush')})},700)},
  out(){A.busy=true;card({title:t('movesT'),sub:t('movesP'),score:null,alt:this.extra?null:t('more5'),go:t('retry'),
      onAlt:()=>{this.extra=true;this.limit+=5;this.side();A.busy=false;sfx.deal()},onGo:()=>start('crush')});sfx.bad()},
  frame(T){
    if(!A.busy&&!A.over&&!paused()&&T-this.hintAt>(age==='little'?4000:7000)&&!this.hint){this.hint=this.anyMove()}
    if(paused())this.hintAt=T;
    panel();
    for(let y=0;y<RH;y++)for(let x=0;x<CW;x++){const c=this.g[y][x];if(!c)continue;let s=CELL*(c.s||1),X=PAD+(x+c.ox)*CELL,Y=PAD+(y+c.oy)*CELL;
      if(Y<PAD-CELL*.5)continue;
      let wob=0;if(this.hint&&this.hint.some(([a,b])=>a===x&&b===y))wob=Math.sin(T/90)*.12;
      const sel=this.sel&&this.sel[0]===x&&this.sel[1]===y;if(sel)s*=1.1;
      cx.save();cx.translate(X+CELL/2,Y+CELL/2);if(wob)cx.rotate(wob);
      if(Y<PAD){cx.globalAlpha=Math.max(0,1-(PAD-Y)/CELL)}
      if(c.sp==='star'){const i=FX.star;cx.rotate(T/600);if(i&&i.complete)cx.drawImage(i,-s*.55,-s*.55,s*1.1,s*1.1);cx.restore();continue}
      /* power-ups: a golden glow behind the tile, then a badge that says what it does */
      if(c.sp){const p=.5+.5*Math.sin(T/170);cx.save();cx.globalCompositeOperation='lighter';
        if(c.sp==='h'||c.sp==='v'){cx.rotate(c.sp==='h'?0:Math.PI/2);const g=cx.createLinearGradient(-s*.8,0,s*.8,0);g.addColorStop(0,'rgba(255,255,1,0)');g.addColorStop(.5,`rgba(255,240,120,${.45+.3*p})`);g.addColorStop(1,'rgba(255,255,1,0)');
          cx.fillStyle=g;cx.beginPath();cx.ellipse(0,0,s*.85,s*.34,0,0,7);cx.fill()}
        else{const g=cx.createRadialGradient(0,0,s*.1,0,0,s*.62);g.addColorStop(0,`rgba(255,250,200,${.6+.3*p})`);g.addColorStop(1,'rgba(255,106,0,0)');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,s*.62,0,7);cx.fill()}
        cx.restore()}
      if(c.sp==='bomb'){cx.save();cx.rotate(T/900);cx.fillStyle='#ffff01';cx.strokeStyle='#4a2c14';cx.lineWidth=Math.max(1.5,s*.04);cx.beginPath();
        for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?s*.44:s*.56;cx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}cx.closePath();cx.fill();cx.stroke();cx.restore()}
      this.tile(c.c,-s/2,-s/2,s);
      /* line power-up: a soft light band across the tile in its direction (no arrows sticking out of the tile) */
      if(c.sp==='h'||c.sp==='v'){cx.save();cx.rotate(c.sp==='h'?0:Math.PI/2);const p2=.55+.35*Math.sin(T/160),g2=cx.createLinearGradient(0,-s*.14,0,s*.14);
        g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(.5,`rgba(255,255,255,${p2})`);g2.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=g2;cx.fillRect(-s*.46,-s*.14,s*.92,s*.28);cx.restore()}
      if(c.sp==='bomb'){const k=s*.2;cx.save();cx.translate(s*.3,-s*.3);cx.beginPath();cx.arc(0,0,k,0,7);cx.fillStyle='#ff6a00';cx.fill();cx.lineWidth=Math.max(1.5,s*.04);cx.strokeStyle='#4a2c14';cx.stroke();
        cx.fillStyle='#fff8ee';cx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?k*.32:k*.7;cx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}cx.closePath();cx.fill();cx.restore()}
      cx.restore();
      if(sel){cx.save();cx.strokeStyle='#fff';cx.lineWidth=3;rr(cx,PAD+x*CELL+1,PAD+y*CELL+1,CELL-2,CELL-2,CELL*.24);cx.stroke();cx.restore()}}
    this.pops=this.pops.filter(p=>T-p.t0<p.d);this.pops.forEach(p=>{const k=(T-p.t0)/p.d,s=CELL*(1+.3*k)*(1-k*.9);cx.save();cx.globalAlpha=1-k;
      if(p.c>=0)this.tile(p.c,PAD+(p.x+.5)*CELL-s/2,PAD+(p.y+.5)*CELL-s/2,Math.max(4,s));cx.restore()});
    this.beams=this.beams.filter(b=>T-b.t0<b.d);cx.save();cx.globalCompositeOperation='lighter';this.beams.forEach(b=>{const k=(T-b.t0)/b.d,a=1-k;
      if(b.line){const w=CELL*(.9-.6*k);cx.fillStyle=`rgba(255,245,190,${a})`;if(b.line==='h'){rr(cx,PAD,PAD+(b.y+.5)*CELL-w/2,CELL*CW,w,w/2)}else if(b.line==='v'){rr(cx,PAD+(b.x+.5)*CELL-w/2,PAD,w,CELL*RH,w/2)}else{const r=CELL*(1+1.2*k);cx.beginPath();cx.arc(PAD+(b.x+.5)*CELL,PAD+(b.y+.5)*CELL,r,0,7)}cx.fill()}
      else{cx.strokeStyle=`rgba(255,240,170,${a})`;cx.lineWidth=3;cx.beginPath();cx.moveTo(PAD+(b.x0+.5)*CELL,PAD+(b.y0+.5)*CELL);cx.lineTo(PAD+(b.x1+.5)*CELL,PAD+(b.y1+.5)*CELL);cx.stroke()}});cx.restore()}
};

/* for automated tests only */
window.__arc={tut:()=>Drop.tut,A,Drop,Crush,get CELL(){return CELL},layout};
})();
