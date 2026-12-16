'use strict';
const cv=document.getElementById('c'),g=cv.getContext('2d');
const LW=400,ROAD_X=50,ROAD_W=300,LANEW=75,PW=44,PH=78;
let LH=800,S=1,DPR=1;
function resize(){DPR=Math.min(window.devicePixelRatio||1,2.5);const w=window.innerWidth,h=window.innerHeight;cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);S=w/LW;LH=h/S}
window.addEventListener('resize',resize);resize();

/* ---------- helpers ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ez=(k,d)=>1-Math.pow(1-k,d);
const lx=i=>ROAD_X+LANEW*(i+.5);
const PY=()=>LH-200;
const NB=()=>({x:62,y:LH-72,r:42});
const FB=()=>({x:LW-62,y:LH-72,r:42});
const PAL=['#fdd835','#ff7043','#26a69a','#ab47bc','#8d6e63','#9ccc65','#ec407a','#5c6bc0'];
function ov(ax,ay,aw,ah,bx,by,bw,bh){return Math.abs(ax-bx)<(aw+bw)/2&&Math.abs(ay-by)<(ah+bh)/2}
function shade(h,a){const n=parseInt(h.slice(1),16);const r=clamp((n>>16)+a,0,255),gr=clamp(((n>>8)&255)+a,0,255),b=clamp((n&255)+a,0,255);return 'rgb('+r+','+gr+','+b+')'}
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function txt(s,x,y,size,col,align,weight,outline){g.font=(weight||'bold')+' '+size+'px sans-serif';g.textAlign=align||'center';g.textBaseline='middle';if(outline){g.lineWidth=Math.max(3,size/8);g.strokeStyle='rgba(0,0,0,.7)';g.lineJoin='round';g.strokeText(String(s),x,y)}g.fillStyle=col||'#fff';g.fillText(String(s),x,y)}

/* ---------- save ---------- */
const SAVE_KEY='roadwarrior_v1';
let save={coins:0,best:0,car:0,owned:[true,false,false,false],up:{armor:0,gun:0,nitro:0},sound:true,auto:true,played:false};
try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s)Object.assign(save,s)}catch(e){}
function store(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){}}

const CARS=[
 {name:'Bolt',color:'#1e88e5',accent:'#90caf9',speed:1.0,handling:.18,armor:100,price:0},
 {name:'Viper',color:'#e53935',accent:'#ffcdd2',speed:1.1,handling:.22,armor:90,price:800},
 {name:'Tank',color:'#43a047',accent:'#c8e6c9',speed:.92,handling:.14,armor:160,price:1500},
 {name:'Phantom',color:'#8e24aa',accent:'#e1bee7',speed:1.2,handling:.26,armor:120,price:3000}
];
const UPS=[{k:'armor',name:'ARMOR',desc:'+20 HP per level'},{k:'gun',name:'GUN',desc:'More damage, faster fire'},{k:'nitro',name:'NITRO',desc:'+25% tank per level'}];
const ET={
 sedan:{w:44,h:78,hp:2,k:.42,pts:30,coins:2},
 truck:{w:54,h:140,hp:7,k:.3,pts:80,coins:4,col:'#ef6c00'},
 police:{w:44,h:80,hp:4,k:.55,pts:60,coins:3,col:'#eceff1'},
 gunner:{w:50,h:92,hp:6,k:.45,pts:90,coins:4,col:'#455a64'},
 boss:{w:104,h:176,hp:60,k:0,pts:500,coins:25,col:'#7f0000'}
};
const THEMES=[{grass:'#2e7d32',tree:'#1b5e20',road:'#3b3b42'},{grass:'#cfa86a',tree:'#7a8f3a',road:'#4a4038'},{grass:'#dce7ef',tree:'#2e6b4f',road:'#3a4048'}];

/* ---------- audio ---------- */
let AC=null,master=null,engOsc=null,engGain=null;
function initAudio(){if(AC)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();master=AC.createGain();master.gain.value=.5;master.connect(AC.destination);
 engOsc=AC.createOscillator();engOsc.type='sawtooth';engGain=AC.createGain();engGain.gain.value=0;engOsc.connect(engGain);engGain.connect(master);engOsc.start()}catch(e){AC=null}}
function tone(f,d,type,vol,slide){if(!AC||!save.sound)return;try{const t=AC.currentTime,o=AC.createOscillator(),gn=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+d);gn.gain.setValueAtTime(vol||.2,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn);gn.connect(master);o.start(t);o.stop(t+d)}catch(e){}}
function noise(d,vol){if(!AC||!save.sound)return;try{const n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),gn=AC.createGain();s.buffer=b;gn.gain.value=vol||.3;s.connect(gn);gn.connect(master);s.start()}catch(e){}}
const SFX={
 shoot:()=>tone(900,.07,'square',.05,300),
 coin:()=>{tone(880,.08,'triangle',.18);setTimeout(()=>tone(1320,.12,'triangle',.18),60)},
 boom:()=>{noise(.35,.35);tone(120,.3,'sawtooth',.18,30)},
 hit:()=>noise(.15,.25),
 power:()=>{tone(500,.1,'sine',.22);setTimeout(()=>tone(800,.15,'sine',.22),90)},
 nitro:()=>tone(200,.4,'sawtooth',.1,600)
};
function vib(ms){try{if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}

/* ---------- state ---------- */
let state='menu',G=null,time=0,uiLock=0,UI=[],gi=0,menuScroll=0,toast='',toastT=0;
const keys={};
const menuCars=[];for(let i=0;i<4;i++)menuCars.push({x:lx(i),y:Math.random()*700,k:.3+Math.random()*.25,col:PAL[i]});
function say(s){toast=s;toastT=100}
function go(s){state=s;uiLock=15}

function startGame(){
 const car=CARS[save.car],u=save.up,mh=car.armor+u.armor*20,nm=100*(1+.25*u.nitro);
 G={t:0,x:LW/2,tx:LW/2,tilt:0,hp:mh,maxhp:mh,shield:0,spread:0,inv:0,nitro:nm,nmax:nm,nOn:false,nLock:false,
  nitroHeld:false,fireHeld:false,nId:null,fId:null,sId:null,sx:0,sx0:0,
  dist:0,scroll:0,speed:0,base:8*car.speed,kills:0,pts:0,coins:0,level:1,nextBoss:1200,boss:null,
  en:[],bl:[],eb:[],pk:[],pt:[],ft:[],scen:[],fcd:0,spawn:500,scenT:0,shake:0,flash:0,
  banner:'GO!',bannerT:90,hint:save.played?0:260,over:false,score:0,newBest:false,earn:0};
 G.speed=G.base*.6;
 for(let y=0;y<LH;y+=80)addScen(y);
 state='play';save.played=true;store();
}
function addScen(y){G.scen.push({x:rnd(10,30),y:y,s:rnd(.7,1.15)});G.scen.push({x:rnd(370,390),y:y+rnd(-20,20),s:rnd(.7,1.15)})}
function pause(){if(state!=='play')return;state='pause';uiLock=15;G.nitroHeld=false;G.fireHeld=false;G.nId=null;G.fId=null;G.sId=null}
function scoreNow(){return Math.floor(G.dist)+G.pts+G.coins*10}

/* ---------- fx ---------- */
function P(x,y,vx,vy,life,size,col,kind){if(G.pt.length>450)return;G.pt.push({x,y,vx,vy,life,max:life,size,col,kind})}
function explode(x,y,n,big){
 for(let i=0;i<n;i++){const a=Math.random()*6.283,s=Math.random()*(big?7:4)+1;P(x,y,Math.cos(a)*s,Math.sin(a)*s,18+Math.random()*20,(big?6:3.5)+Math.random()*4,['#ffeb3b','#ff9800','#f44336'][Math.floor(Math.random()*3)],'fire')}
 for(let i=0;i<(big?10:4);i++)P(x+rnd(-8,8),y+rnd(-8,8),rnd(-1,1),rnd(-1,1),35+Math.random()*25,8+Math.random()*8,'#616161','smoke')}
function shakeIt(v){G.shake=Math.max(G.shake,v)}
function updateFx(d){
 for(const p of G.pt){p.x+=p.vx*d;p.y+=p.vy*d;p.life-=d;if(p.kind==='smoke')p.y+=(G.speed||0)*.5*d;else{p.vx*=Math.pow(.95,d);p.vy*=Math.pow(.95,d)}}
 G.pt=G.pt.filter(p=>p.life>0);
 for(const f of G.ft){f.y-=.6*d;f.life-=d}
 G.ft=G.ft.filter(f=>f.life>0);
 G.shake*=Math.pow(.9,d);if(G.shake<.3)G.shake=0;
 G.flash=Math.max(0,G.flash-.06*d);
}

/* ---------- gameplay ---------- */
function addEnemy(type,x,y){
 const T=ET[type],L=G.level,hp=T.hp*(1+(L-1)*.18)+(type==='boss'?(L-1)*30:0);
 const e={type:type,x:x,y:y===undefined?-120:y,w:T.w,h:T.h,hp:hp,mhp:hp,k:T.k,col:T.col||PAL[Math.floor(Math.random()*PAL.length)],flash:0,vx:0,fire:rnd(40,100),ph:rnd(0,6.28),rammed:false,dead:false,volley:0};
 G.en.push(e);return e}
function addPK(type,x,y){G.pk.push({type:type,x:x,y:y,ph:rnd(0,6.28)})}
function freeLane(){const ok=[];for(let i=0;i<4;i++){let f=true;for(const e of G.en){if(!e.dead&&e.type!=='boss'&&e.y<170&&Math.abs(e.x-lx(i))<45){f=false;break}}if(f)ok.push(i)}return ok.length?ok[Math.floor(Math.random()*ok.length)]:-1}
function spawnWave(){
 if(G.boss&&Math.random()<.5)return;
 const pool=['sedan','sedan','sedan'];
 if(G.dist>120)pool.push('truck');
 if(G.dist>350)pool.push('police','police');
 if(G.dist>700)pool.push('gunner');
 const l1=freeLane();
 if(l1>=0){addEnemy(pool[Math.floor(Math.random()*pool.length)],lx(l1))}
 if(Math.random()<.3+Math.min(.3,G.dist/4000)){const l2=freeLane();if(l2>=0&&l2!==l1)addEnemy('sedan',lx(l2),-120-rnd(60,160))}
 if(Math.random()<.55){const l3=Math.floor(Math.random()*4);const n=3+Math.floor(Math.random()*3);for(let i=0;i<n;i++)addPK('coin',lx(l3),-40-i*46)}
 if(Math.random()<.09){addPK(['repair','shield','spread','fuel'][Math.floor(Math.random()*4)],lx(Math.floor(Math.random()*4)),-60)}
}
function shoot(){
 const py=PY(),dmg=1+save.up.gun*.5;
 const add=vx=>G.bl.push({x:G.x+vx*3,y:py-PH/2,vx:vx,vy:-17,dmg:dmg});
 if(G.spread>0){add(-2.2);add(0);add(2.2)}else add(0);
 P(G.x,py-PH/2-4,0,-1,6,5,'#fff59d','spark');SFX.shoot()}
function ebul(x,y,vx,vy){G.eb.push({x:x,y:y,vx:vx,vy:vy,r:6})}
function hurt(a){
 if(G.over||G.inv>0)return;
 if(G.shield>0){G.inv=10;return}
 G.hp-=a;G.inv=32;shakeIt(11);G.flash=1;SFX.hit();vib(45);
 explode(G.x,PY()-10,6,false);
 if(G.hp<=0){G.hp=0;die()}
}
function die(){
 G.over=true;state='over';uiLock=50;
 explode(G.x,PY(),45,true);SFX.boom();vib(250);shakeIt(22);
 G.nitroHeld=false;G.fireHeld=false;
 G.score=scoreNow();G.newBest=G.score>save.best;if(G.newBest)save.best=G.score;
 G.earn=G.coins+Math.floor(G.score/50);save.coins+=G.earn;store();
}
function killEnemy(e){
 if(e.dead)return;e.dead=true;const T=ET[e.type];G.kills++;G.pts+=T.pts;
 explode(e.x,e.y,e.type==='boss'?70:22,e.type==='boss'||e.type==='truck');SFX.boom();shakeIt(e.type==='boss'?25:9);vib(30);
 G.ft.push({x:e.x,y:e.y,s:'+'+T.pts,life:50,col:'#fff176'});
 for(let i=0;i<T.coins;i++)G.pk.push({type:'coin',x:clamp(e.x+rnd(-22,22),ROAD_X+12,ROAD_X+ROAD_W-12),y:e.y-i*18,ph:rnd(0,6)});
 if(Math.random()<.1||e.type==='boss')addPK('repair',clamp(e.x,ROAD_X+20,ROAD_X+ROAD_W-20),e.y-40);
 if(e.type==='boss'){G.boss=null;G.level++;G.nextBoss=G.dist+1000+G.level*200;G.banner='LEVEL '+G.level;G.bannerT=160;SFX.power();vib(150)}
}
function ram(e){
 e.rammed=true;const dir=G.x>=e.x?1:-1;
 if(G.shield>0||G.nOn){
  e.hp-=G.nOn?9:6;e.flash=1;shakeIt(8);SFX.hit();explode(e.x,e.y,8,false);
  if(G.nOn&&!G.shield)hurt(4);
  if(e.hp<=0)killEnemy(e);else e.vx=-dir*4;
 }else{
  hurt(20);e.hp-=3;e.flash=1;e.vx=-dir*4;G.tx+=dir*30;G.x+=dir*12;
  if(e.hp<=0)killEnemy(e);
 }
}
function collect(k){
 if(k.type==='coin'){G.coins++;SFX.coin();return}
 SFX.power();vib(20);
 if(k.type==='repair'){G.hp=Math.min(G.maxhp,G.hp+35);G.ft.push({x:G.x,y:PY()-50,s:'REPAIR +35',life:60,col:'#a5d6a7'})}
 if(k.type==='shield'){G.shield=420;G.ft.push({x:G.x,y:PY()-50,s:'SHIELD',life:60,col:'#80deea'})}
 if(k.type==='spread'){G.spread=600;G.ft.push({x:G.x,y:PY()-50,s:'TRIPLE SHOT',life:60,col:'#ffcc80'})}
 if(k.type==='fuel'){G.nitro=G.nmax;G.nLock=false;G.ft.push({x:G.x,y:PY()-50,s:'NITRO FULL',life:60,col:'#81d4fa'})}
}

function update(d){
 const car=CARS[save.car],py=PY();
 G.t+=d;
 const nh=G.nitroHeld||keys.Shift,fh=G.fireHeld||keys[' '];
 const wantN=nh&&G.nitro>0&&!G.nLock;
 if(wantN&&!G.nOn)SFX.nitro();
 G.nOn=wantN;
 if(G.nOn){G.nitro-=.55*d;if(G.nitro<=0){G.nitro=0;G.nLock=true}}
 else{G.nitro=Math.min(G.nmax,G.nitro+.1*d);if(G.nLock&&G.nitro>G.nmax*.25)G.nLock=false}
 const tgt=G.base*(1+Math.min(G.level-1,8)*.035)*(G.nOn?1.55:1);
 G.speed+=(tgt-G.speed)*ez(.05,d);
 const sp=G.speed*d;
 G.scroll+=sp;G.dist+=sp/20;
 if(keys.ArrowLeft||keys.a)G.tx-=7*d;
 if(keys.ArrowRight||keys.d)G.tx+=7*d;
 const lo=ROAD_X+PW/2+4,hi=ROAD_X+ROAD_W-PW/2-4;
 G.tx=clamp(G.tx,lo,hi);
 G.x+=(G.tx-G.x)*ez(car.handling,d);G.x=clamp(G.x,lo,hi);
 G.tilt=clamp((G.tx-G.x)*.006,-.22,.22);
 if(G.inv>0)G.inv-=d;if(G.shield>0)G.shield-=d;if(G.spread>0)G.spread-=d;
 if(G.hint>0)G.hint-=d;if(G.bannerT>0)G.bannerT-=d;

 G.fcd-=d;
 if(G.fcd<=0){
  let auto=false;
  if(save.auto){for(const e of G.en){if(!e.dead&&e.y<py-40&&e.y>-e.h/2&&Math.abs(e.x-G.x)<e.w/2+12){auto=true;break}}}
  if(fh||auto){shoot();G.fcd=Math.max(5,13-save.up.gun*1.5)}
 }

 G.spawn-=sp;
 if(G.spawn<=0){spawnWave();G.spawn=Math.max(420,900-G.level*50)*rnd(.7,1.3)}
 if(!G.boss&&G.dist>=G.nextBoss){G.boss=addEnemy('boss',ROAD_X+ROAD_W/2,-220);G.banner='WARNING: BOSS!';G.bannerT=130;SFX.power()}
 G.scenT-=sp;if(G.scenT<=0){addScen(-30);G.scenT=rnd(60,110)}
 for(const s of G.scen)s.y+=sp;
 G.scen=G.scen.filter(s=>s.y<LH+40);

 for(const e of G.en){
  e.flash=Math.max(0,e.flash-.12*d);
  e.x+=e.vx*d;e.vx*=Math.pow(.94,d);
  if(e.type==='boss'){
   e.y+=(135-e.y)*ez(.03,d);
   e.x=ROAD_X+ROAD_W/2+Math.sin(G.t*.018+e.ph)*(ROAD_W/2-e.w/2-6);
   e.fire-=d;
   if(e.fire<=0&&e.y>90){
    e.volley++;
    if(e.volley%3===0){const a=Math.atan2(py-e.y,G.x-e.x);ebul(e.x,e.y+e.h/2,Math.cos(a)*6.5,Math.sin(a)*6.5)}
    else for(const a of [-.3,0,.3])ebul(e.x,e.y+e.h/2,Math.sin(a)*6,Math.cos(a)*6);
    e.fire=Math.max(40,85-G.level*6);SFX.shoot();
   }
  }else{
   e.y+=G.speed*(1-e.k)*d;
   if(e.type==='police'&&e.y>-40&&e.y<py+20){const dx=G.x-e.x;e.x+=Math.sign(dx)*Math.min(Math.abs(dx),1.2*d)}
   if(e.type==='gunner'){e.fire-=d;if(e.fire<=0&&e.y>10&&e.y<py-160){e.fire=100;ebul(e.x,e.y+e.h/2,0,6.5)}}
   e.x=clamp(e.x,ROAD_X+e.w/2+2,ROAD_X+ROAD_W-e.w/2-2);
  }
 }
 for(const e of G.en){
  if(e.dead||e.rammed||e.type==='boss')continue;
  if(ov(G.x,py,PW*.82,PH*.88,e.x,e.y,e.w*.86,e.h*.9))ram(e);
 }
 if(G.over)return;

 for(const b of G.bl){b.x+=b.vx*d;b.y+=b.vy*d}
 for(const b of G.bl){
  for(const e of G.en){
   if(e.dead)continue;
   if(Math.abs(b.x-e.x)<e.w/2&&Math.abs(b.y-e.y)<e.h/2){
    b.dead=true;e.hp-=b.dmg;e.flash=1;
    P(b.x,b.y,rnd(-1.5,1.5),rnd(0,2.5),10,3,'#ffd54f','spark');
    if(e.hp<=0)killEnemy(e);
    break;
   }
  }
 }
 G.bl=G.bl.filter(b=>!b.dead&&b.y>-30&&b.x>0&&b.x<LW);
 for(const b of G.eb){
  b.x+=b.vx*d;b.y+=b.vy*d;
  if(Math.abs(b.x-G.x)<PW*.4+b.r&&Math.abs(b.y-py)<PH*.42+b.r){b.dead=true;hurt(10)}
 }
 G.eb=G.eb.filter(b=>!b.dead&&b.y<LH+20&&b.y>-40&&b.x>-20&&b.x<LW+20);
 G.en=G.en.filter(e=>!e.dead&&e.y<LH+170);
 if(G.over)return;

 for(const k of G.pk){
  k.y+=sp;
  if(k.type==='coin'){const dx=G.x-k.x,dy=py-k.y;if(Math.abs(dx)<70&&Math.abs(dy)<90){k.x+=dx*.12*d;k.y+=dy*.1*d}}
  if(Math.abs(k.x-G.x)<PW/2+14&&Math.abs(k.y-py)<PH/2+14){collect(k);k.dead=true}
 }
 G.pk=G.pk.filter(k=>!k.dead&&k.y<LH+40);

 if(G.nOn){for(let i=0;i<2;i++)P(G.x+rnd(-9,9),py+PH/2,rnd(-.4,.4),rnd(3,6),14,rnd(4,7),['#4fc3f7','#e1f5fe','#29b6f6'][Math.floor(Math.random()*3)],'fire')}
 if(G.hp<G.maxhp*.3&&Math.random()<.2*d)P(G.x+rnd(-8,8),py-PH/2,rnd(-.3,.3),1,30,6,'#9e9e9e','smoke');
 updateFx(d);
}

/* ---------- drawing ---------- */
function drawCar(cx,cy,w,h,o){
 g.save();g.translate(cx,cy);if(o.tilt)g.rotate(o.tilt);
 const kind=o.kind||'car',col=o.color||'#888';
 g.fillStyle='rgba(0,0,0,.28)';rr(-w/2+3,-h/2+5,w,h,8);g.fill();
 g.fillStyle='#111';
 const ww=w*.17,wh=h*.2;
 for(const p of [[-1,-.28],[1,-.28],[-1,.3],[1,.3]]){g.fillRect(p[0]*w/2-ww/2,p[1]*h-wh/2,ww,wh)}
 const gr=g.createLinearGradient(-w/2,0,w/2,0);gr.addColorStop(0,shade(col,-35));gr.addColorStop(.5,col);gr.addColorStop(1,shade(col,-35));
 if(kind==='truck'){
  g.fillStyle=gr;rr(-w/2,-h/2,w,h*.3,8);g.fill();
  g.fillStyle='#cfd8dc';rr(-w/2+2,-h/2+h*.32,w-4,h*.68,4);g.fill();
  g.fillStyle='rgba(0,0,0,.12)';for(let i=1;i<6;i++)g.fillRect(-w/2+2,-h/2+h*.32+i*h*.11,w-4,2);
  g.fillStyle='#1c2b3a';rr(-w*.36,-h/2+h*.06,w*.72,h*.1,3);g.fill();
 }else if(kind==='boss'){
  g.fillStyle=gr;rr(-w/2,-h/2,w,h,14);g.fill();
  g.fillStyle='#37474f';rr(-w/2+6,-h/2+10,w-12,h-20,10);g.fill();
  g.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<7;i++)g.fillRect(-w/2+8,-h/2+20+i*22,w-16,3);
  g.fillStyle='#1c2b3a';rr(-w*.34,-h/2+h*.1,w*.68,h*.14,5);g.fill();
  g.fillStyle='#263238';g.fillRect(-w*.38,h/2-6,w*.14,h*.18);g.fillRect(w*.24,h/2-6,w*.14,h*.18);
  const pu=.5+.5*Math.sin((o.t||0)*.15);
  g.fillStyle='rgba(255,'+Math.floor(60+pu*60)+',40,'+(.6+pu*.4)+')';g.beginPath();g.arc(0,h*.05,w*.16,0,6.3);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(0,h*.05,w*.06,0,6.3);g.fill();
 }else{
  g.fillStyle=gr;rr(-w/2,-h/2,w,h,w*.3);g.fill();
  if(kind==='police'){g.fillStyle='#263238';g.fillRect(-w/2+4,-h*.05,w-8,h*.12)}
  g.fillStyle='#1c2b3a';rr(-w*.36,-h*.24,w*.72,h*.2,4);g.fill();
  g.fillStyle=shade(col,25);rr(-w*.34,-h*.03,w*.68,h*.17,3);g.fill();
  g.fillStyle='#1c2b3a';rr(-w*.33,h*.15,w*.66,h*.13,4);g.fill();
  if(o.accent){g.fillStyle=o.accent;g.fillRect(-2,-h/2+4,4,h*.22);g.fillRect(-2,h*.3,4,h*.18)}
  if(kind==='police'){const on=Math.floor((o.t||0)/7)%2===0;g.fillStyle=on?'#f44336':'#2979ff';g.fillRect(-w*.3,-h*.03,w*.3,h*.07);g.fillStyle=on?'#2979ff':'#f44336';g.fillRect(0,-h*.03,w*.3,h*.07)}
  if(kind==='gunner'){g.fillStyle='#212121';g.beginPath();g.arc(0,h*.02,w*.22,0,6.3);g.fill();g.fillStyle='#78909c';g.fillRect(-3,h*.02,6,h*.36)}
  if(o.spoiler){g.fillStyle=shade(col,-60);g.fillRect(-w*.44,h/2-h*.07,w*.88,h*.05)}
 }
 g.fillStyle='#fff59d';g.fillRect(-w*.38,-h/2+2,w*.2,h*.04);g.fillRect(w*.18,-h/2+2,w*.2,h*.04);
 g.fillStyle='#d50000';g.fillRect(-w*.4,h/2-h*.04,w*.22,h*.03);g.fillRect(w*.18,h/2-h*.04,w*.22,h*.03);
 if(o.flash>0){g.fillStyle='rgba(255,255,255,'+(o.flash*.65)+')';rr(-w/2,-h/2,w,h,w*.28);g.fill()}
 g.restore();
}
function drawTree(x,y,s,th){
 if(th===1){g.fillStyle=THEMES[1].tree;rr(x-3*s,y-14*s,6*s,28*s,3*s);g.fill();rr(x-11*s,y-6*s,5*s,12*s,2*s);g.fill();rr(x+6*s,y-10*s,5*s,12*s,2*s);g.fill();return}
 g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.arc(x+4,y+4,12*s,0,6.3);g.fill();
 g.fillStyle=THEMES[th].tree;g.beginPath();g.arc(x,y,13*s,0,6.3);g.fill();
 g.fillStyle='rgba(255,255,255,'+(th===2?.7:.12)+')';g.beginPath();g.arc(x-3*s,y-3*s,7*s,0,6.3);g.fill();
}
function drawRoad(scroll,th){
 const T=THEMES[th];
 g.fillStyle=T.grass;g.fillRect(0,0,LW,LH);
 g.fillStyle=T.road;g.fillRect(ROAD_X,0,ROAD_W,LH);
 const seg=30,o=scroll%(seg*2);
 for(let y=-seg*2+o;y<LH;y+=seg*2){
  g.fillStyle='#d32f2f';g.fillRect(ROAD_X-7,y,7,seg);g.fillRect(ROAD_X+ROAD_W,y,7,seg);
  g.fillStyle='#eeeeee';g.fillRect(ROAD_X-7,y+seg,7,seg);g.fillRect(ROAD_X+ROAD_W,y+seg,7,seg);
 }
 g.fillStyle='#fff';g.fillRect(ROAD_X+4,0,3,LH);g.fillRect(ROAD_X+ROAD_W-7,0,3,LH);
 const dl=50,per=90,oo=scroll%per;
 g.fillStyle='rgba(255,255,255,.75)';
 for(let i=1;i<4;i++){const x=ROAD_X+LANEW*i-2;for(let y=-per+oo;y<LH;y+=per)g.fillRect(x,y,4,dl)}
}
function drawPK(k){
 g.save();g.translate(k.x,k.y);
 if(k.type==='coin'){
  const sx=Math.abs(Math.cos(G.t*.08+k.ph));
  g.fillStyle='rgba(255,193,7,.28)';g.beginPath();g.arc(0,0,15,0,6.3);g.fill();
  g.fillStyle='#ffc107';g.beginPath();g.ellipse(0,0,10*Math.max(.25,sx),10,0,0,6.3);g.fill();
  g.strokeStyle='#ff8f00';g.lineWidth=2;g.stroke();
 }else{
  const cols={repair:'#ffffff',shield:'#00bcd4',spread:'#ff9800',fuel:'#2979ff'},lab={repair:'+',shield:'S',spread:'3',fuel:'N'};
  const pu=1+.08*Math.sin(G.t*.15);
  g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.arc(0,0,20*pu,0,6.3);g.fill();
  g.fillStyle=cols[k.type];g.beginPath();g.arc(0,0,14,0,6.3);g.fill();
  txt(lab[k.type],0,1,k.type==='repair'?22:16,k.type==='repair'?'#e53935':'#fff');
 }
 g.restore();
}
function drawEnemy(e){
 drawCar(e.x,e.y,e.w,e.h,{color:e.col,kind:e.type==='sedan'?'car':e.type,flash:e.flash,t:G.t});
 if(e.type!=='boss'&&e.hp<e.mhp){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(e.x-18,e.y-e.h/2-9,36,5);g.fillStyle='#ef5350';g.fillRect(e.x-18,e.y-e.h/2-9,36*Math.max(0,e.hp/e.mhp),5)}
}
function drawPlayer(){
 const car=CARS[save.car],py=PY();
 if(G.inv>0&&Math.floor(G.t/3)%2===0)g.globalAlpha=.45;
 drawCar(G.x,py,PW,PH,{color:car.color,accent:car.accent,kind:'car',spoiler:true,tilt:G.tilt,t:G.t});
 g.globalAlpha=1;
 if(G.shield>0){const a=G.shield<90?(Math.floor(G.t/4)%2?.2:.6):.55;g.strokeStyle='rgba(0,229,255,'+a+')';g.lineWidth=3;g.beginPath();g.arc(G.x,py,PH*.62,0,6.3);g.stroke();g.fillStyle='rgba(0,229,255,'+(a*.25)+')';g.fill()}
}
function bar(x,y,w,h,v,col){g.fillStyle='rgba(0,0,0,.55)';rr(x-2,y-2,w+4,h+4,h/2+2);g.fill();g.fillStyle='#2b2b2b';rr(x,y,w,h,h/2);g.fill();if(v>0){g.fillStyle=col;rr(x,y,Math.max(h,w*clamp(v,0,1)),h,h/2);g.fill()}}
function drawHUD(){
 txt('HP',14,18,11,'#fff','left');bar(36,12,120,12,G.hp/G.maxhp,G.hp/G.maxhp>.35?'#66bb6a':'#ef5350');
 txt('NO2',14,38,11,'#fff','left');bar(36,32,120,10,G.nitro/G.nmax,G.nLock?'#78909c':'#29b6f6');
 let ly=58;
 if(G.shield>0){txt('SHIELD '+Math.ceil(G.shield/60)+'s',14,ly,11,'#00e5ff','left',null,true);ly+=14}
 if(G.spread>0){txt('TRIPLE '+Math.ceil(G.spread/60)+'s',14,ly,11,'#ffb74d','left',null,true)}
 txt(scoreNow(),LW-14,20,24,'#fff','right','bold',true);
 txt(Math.floor(G.dist)+' m   LV '+G.level,LW-14,42,12,'#cfd8dc','right','bold',true);
 txt('COINS '+G.coins,LW-14,58,13,'#ffc107','right','bold',true);
 if(state==='play'){g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(LW/2,26,16,0,6.3);g.fill();g.fillStyle='#fff';g.fillRect(LW/2-6,18,4,16);g.fillRect(LW/2+2,18,4,16)}
 if(G.boss){bar(80,76,240,10,G.boss.hp/G.boss.mhp,'#d50000');txt('BOSS',LW/2,98,12,'#ff8a80','center','bold',true)}
 if(G.bannerT>0&&G.banner){g.globalAlpha=Math.min(1,G.bannerT/30);txt(G.banner,LW/2,LH*.3,G.banner.length>10?30:44,'#fff','center','900',true);g.globalAlpha=1}
 if(G.hint>0&&state==='play'){g.globalAlpha=Math.min(1,G.hint/40);txt('DRAG to steer',LW/2,LH*.5,22,'#fff','center','bold',true);txt('Hold NITRO to boost  •  FIRE to shoot',LW/2,LH*.5+30,14,'#ffd54f','center','bold',true);g.globalAlpha=1}
}
function drawBtns(){
 const nb=NB(),fb=FB();
 const defs=[['NITRO',nb,G.nitroHeld&&G.nOn,'#29b6f6'],['FIRE',fb,G.fireHeld,'#ef5350']];
 for(const a of defs){const b=a[1];g.globalAlpha=.8;g.fillStyle=a[2]?a[3]:'rgba(0,0,0,.45)';g.beginPath();g.arc(b.x,b.y,b.r,0,6.3);g.fill();g.globalAlpha=1;g.strokeStyle=a[3];g.lineWidth=3;g.stroke();txt(a[0],b.x,b.y,15,'#fff')}
}
function drawGame(){
 const th=(G.level-1)%3;
 g.save();
 if(G.shake>.5)g.translate(rnd(-G.shake,G.shake)*.5,rnd(-G.shake,G.shake)*.5);
 drawRoad(G.scroll,th);
 for(const s of G.scen)drawTree(s.x,s.y,s.s,th);
 for(const k of G.pk)drawPK(k);
 if(G.nOn){g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=2;for(let i=0;i<14;i++){const x=ROAD_X+((i*53)%ROAD_W),y=(G.scroll*2+i*97)%(LH+80)-40;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+60);g.stroke()}}
 for(const e of G.en)drawEnemy(e);
 g.globalCompositeOperation='lighter';
 for(const b of G.bl){g.fillStyle='#fff176';rr(b.x-2.5,b.y-9,5,18,2);g.fill()}
 for(const b of G.eb){g.fillStyle='rgba(255,60,60,.35)';g.beginPath();g.arc(b.x,b.y,b.r+4,0,6.3);g.fill();g.fillStyle='#ff5252';g.beginPath();g.arc(b.x,b.y,b.r,0,6.3);g.fill()}
 g.globalCompositeOperation='source-over';
 if(!G.over)drawPlayer();
 for(const p of G.pt){
  const a=Math.max(0,p.life/p.max);
  g.globalCompositeOperation=(p.kind==='smoke')?'source-over':'lighter';
  g.globalAlpha=a*(p.kind==='smoke'?.5:.9);g.fillStyle=p.col;
  const sz=p.size*(p.kind==='smoke'?(2-a):a+.3);
  g.beginPath();g.arc(p.x,p.y,Math.max(.5,sz),0,6.3);g.fill();
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(const f of G.ft){g.globalAlpha=Math.min(1,f.life/20);txt(f.s,f.x,f.y,15,f.col,'center','bold',true)}
 g.globalAlpha=1;
 g.restore();
 const dk=(1-Math.cos(6.2832*((G.dist/1800)%1)))/2;
 if(dk>.05){
  g.fillStyle='rgba(4,8,40,'+(dk*.62)+')';g.fillRect(0,0,LW,LH);
  if(!G.over){
   const py=PY();g.save();g.globalCompositeOperation='lighter';
   const gr=g.createLinearGradient(0,py-36,0,py-300);gr.addColorStop(0,'rgba(255,240,170,'+(dk*.55)+')');gr.addColorStop(1,'rgba(255,240,170,0)');
   g.fillStyle=gr;g.beginPath();g.moveTo(G.x-14,py-36);g.lineTo(G.x+14,py-36);g.lineTo(G.x+70,py-300);g.lineTo(G.x-70,py-300);g.closePath();g.fill();g.restore();
  }
 }
 if(G.flash>0){g.fillStyle='rgba(255,0,0,'+(G.flash*.3)+')';g.fillRect(0,0,LW,LH)}
 drawHUD();
 if(state==='play')drawBtns();
}

/* ---------- UI screens ---------- */
function button(id,x,y,w,h,label,col,dis){
 UI.push({id:id,x:x,y:y,w:w,h:h});
 g.fillStyle='rgba(0,0,0,.35)';rr(x+2,y+4,w,h,14);g.fill();
 g.fillStyle=dis?'#546e7a':(col||'#e53935');rr(x,y,w,h,14);g.fill();
 g.fillStyle='rgba(255,255,255,.18)';rr(x+3,y+3,w-6,h*.45,12);g.fill();
 txt(label,x+w/2,y+h/2+1,Math.min(22,h*.42),dis?'#cfd8dc':'#fff');
}
function drawToast(){if(toastT>0){g.globalAlpha=Math.min(1,toastT/20);g.fillStyle='rgba(0,0,0,.75)';rr(LW/2-110,LH-110,220,38,19);g.fill();txt(toast,LW/2,LH-91,15,'#fff');g.globalAlpha=1}}
function drawMenu(d){
 menuScroll+=7*d;
 drawRoad(menuScroll,0);
 for(const c of menuCars){c.y+=7*(1-c.k)*d;if(c.y>LH+120){c.y=-150;c.x=lx(Math.floor(Math.random()*4));c.col=PAL[Math.floor(Math.random()*PAL.length)]}drawCar(c.x,c.y,44,78,{color:c.col,kind:'car',t:time})}
 g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,0,LW,LH);
 txt('ROAD',LW/2,92,58,'#fff','center','900',true);
 txt('WARRIOR',LW/2,148,52,'#ff5252','center','900',true);
 txt('DRIVE  •  SHOOT  •  SURVIVE',LW/2,188,13,'#cfd8dc');
 const y0=235;
 button('play',90,y0,220,60,'PLAY','#e53935');
 button('garage',90,y0+76,220,52,'GARAGE','#1e88e5');
 button('sound',90,y0+144,106,44,'SOUND '+(save.sound?'ON':'OFF'),'#455a64');
 button('auto',204,y0+144,106,44,'AUTO '+(save.auto?'ON':'OFF'),'#455a64');
 txt('BEST '+save.best,LW/2,y0+222,20,'#ffd54f','center','bold',true);
 txt('COINS '+save.coins,LW/2,y0+250,18,'#ffc107','center','bold',true);
 const car=CARS[save.car];
 drawCar(LW/2,LH-120,PW*1.5,PH*1.5,{color:car.color,accent:car.accent,kind:'car',spoiler:true,t:time});
 drawToast();
}
function drawGarage(d){
 g.fillStyle='#10151c';g.fillRect(0,0,LW,LH);
 txt('GARAGE',LW/2,36,30,'#fff','center','900');
 txt('COINS '+save.coins,LW/2,66,18,'#ffc107');
 const c=CARS[gi],owned=save.owned[gi];
 g.fillStyle='#1c2530';rr(40,84,320,180,18);g.fill();
 drawCar(LW/2,174,70,124,{color:c.color,accent:c.accent,kind:'car',spoiler:true,t:time});
 if(!owned){g.fillStyle='rgba(0,0,0,.45)';rr(40,84,320,180,18);g.fill();txt('LOCKED',LW/2,174,26,'#fff','center','900',true)}
 button('prev',46,150,44,48,'<','#37474f');
 button('next',310,150,44,48,'>','#37474f');
 txt(c.name.toUpperCase(),LW/2,282,24,'#fff');
 const st=[['SPEED',(c.speed-.8)/.45],['HANDLING',(c.handling-.1)/.2],['ARMOR',c.armor/200]];
 for(let i=0;i<3;i++){txt(st[i][0],70,306+i*20,11,'#b0bec5','left');bar(150,301+i*20,180,10,st[i][1],'#ffb300')}
 if(owned){if(save.car===gi)button('none',100,366,200,42,'SELECTED','#2e7d32',true);else button('selectcar',100,366,200,42,'SELECT','#2e7d32')}
 else button('buycar',100,366,200,42,'BUY  '+c.price,'#f57c00',save.coins<c.price);
 txt('UPGRADES',LW/2,432,16,'#90caf9');
 for(let i=0;i<UPS.length;i++){
  const u=UPS[i],y=448+i*50,l=save.up[u.k];
  g.fillStyle='#1c2530';rr(16,y,368,42,12);g.fill();
  txt(u.name,28,y+13,14,'#fff','left');txt(u.desc,28,y+30,10,'#90a4ae','left','normal');
  for(let p=0;p<5;p++){g.fillStyle=p<l?'#ffb300':'#37474f';g.beginPath();g.arc(172+p*17,y+21,6,0,6.3);g.fill()}
  const cost=150+l*200;
  if(l>=5)button('none',286,y+3,86,36,'MAX','#2e7d32',true);else button('up_'+u.k,286,y+3,86,36,String(cost),'#f57c00',save.coins<cost);
 }
 button('menu',120,LH-64,160,46,'BACK','#455a64');
 drawToast();
}
function drawOver(){
 g.fillStyle='rgba(0,0,0,.62)';g.fillRect(0,0,LW,LH);
 const y0=Math.max(30,LH*.5-250);
 g.fillStyle='rgba(20,26,34,.95)';rr(40,y0,320,470,22);g.fill();
 txt('WRECKED!',LW/2,y0+44,36,'#ff5252','center','900',true);
 if(G.newBest)txt('NEW BEST!',LW/2,y0+80,18,'#ffd54f','center','bold',true);
 txt('SCORE',LW/2,y0+112,13,'#90a4ae');
 txt(G.score,LW/2,y0+146,44,'#fff','center','900');
 const rows=[['Distance',Math.floor(G.dist)+' m'],['Kills',G.kills],['Coins collected',G.coins],['Score bonus',G.earn-G.coins],['Best',save.best]];
 for(let i=0;i<rows.length;i++){txt(rows[i][0],72,y0+195+i*24,14,'#b0bec5','left','normal');txt(rows[i][1],328,y0+195+i*24,15,'#fff','right')}
 txt('+'+G.earn+' coins earned',LW/2,y0+330,18,'#ffc107');
 button('retry',80,y0+350,240,50,'RETRY','#e53935');
 button('garage',80,y0+408,114,46,'GARAGE','#1e88e5');
 button('menu',206,y0+408,114,46,'MENU','#455a64');
}
function drawPause(){
 g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,LW,LH);
 txt('PAUSED',LW/2,LH*.3,44,'#fff','center','900',true);
 button('resume',90,LH*.4,220,60,'RESUME','#e53935');
 button('menu',90,LH*.4+76,220,50,'QUIT TO MENU','#455a64');
}
function render(d){
 g.setTransform(S*DPR,0,0,S*DPR,0,0);
 UI=[];
 if(state==='menu')drawMenu(d);
 else if(state==='garage')drawGarage(d);
 else{drawGame();if(state==='pause')drawPause();if(state==='over')drawOver()}
}

/* ---------- input ---------- */
function onUI(id){
 switch(id){
  case 'play':case 'retry':startGame();break;
  case 'garage':gi=save.car;go('garage');break;
  case 'menu':go('menu');break;
  case 'sound':save.sound=!save.sound;store();break;
  case 'auto':save.auto=!save.auto;store();break;
  case 'resume':state='play';uiLock=10;break;
  case 'prev':gi=(gi+CARS.length-1)%CARS.length;break;
  case 'next':gi=(gi+1)%CARS.length;break;
  case 'selectcar':save.car=gi;store();break;
  case 'buycar':{const c=CARS[gi];if(save.coins>=c.price){save.coins-=c.price;save.owned[gi]=true;save.car=gi;store();SFX.power();say('Unlocked '+c.name+'!')}else say('Not enough coins')}break;
  default:
   if(id.indexOf('up_')===0){const k=id.slice(3),l=save.up[k],cost=150+l*200;if(l>=5)return;if(save.coins>=cost){save.coins-=cost;save.up[k]=l+1;store();SFX.power()}else say('Not enough coins')}
 }
}
function uiDown(x,y){
 if(uiLock>0)return;
 for(const b of UI){if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){onUI(b.id);return}}
}
const dst=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
function playDown(id,x,y){
 if(dst(x,y,LW/2,26)<24){pause();return}
 const nb=NB(),fb=FB();
 if(dst(x,y,nb.x,nb.y)<nb.r+12){G.nitroHeld=true;G.nId=id;return}
 if(dst(x,y,fb.x,fb.y)<fb.r+12){G.fireHeld=true;G.fId=id;return}
 if(G.sId===null){G.sId=id;G.sx=x;G.sx0=G.x}
}
function playMove(id,x,y){if(id===G.sId)G.tx=clamp(G.sx0+(x-G.sx)*1.15,ROAD_X+PW/2+4,ROAD_X+ROAD_W-PW/2-4)}
function playUp(id){if(id===G.nId){G.nitroHeld=false;G.nId=null}if(id===G.fId){G.fireHeld=false;G.fId=null}if(id===G.sId)G.sId=null}
function toL(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*LW,(e.clientY-r.top)/r.height*LH]}
cv.addEventListener('pointerdown',e=>{
 e.preventDefault();initAudio();if(AC&&AC.state==='suspended')AC.resume();
 const p=toL(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(state==='play')playDown(e.pointerId,p[0],p[1]);else uiDown(p[0],p[1]);
});
cv.addEventListener('pointermove',e=>{if(state==='play'){const p=toL(e);playMove(e.pointerId,p[0],p[1])}});
const upH=e=>{if(state==='play'||G)if(G)playUp(e.pointerId)};
cv.addEventListener('pointerup',upH);cv.addEventListener('pointercancel',upH);
window.addEventListener('keydown',e=>{keys[e.key]=true;if(state==='menu'&&e.key==='Enter')onUI('play')});
window.addEventListener('keyup',e=>{keys[e.key]=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.onBack=function(){
 if(state==='play'){pause();return true}
 if(state==='pause'||state==='over'||state==='garage'){go('menu');return true}
 return false;
};

/* ---------- loop ---------- */
let last=performance.now();
function frame(now){
 requestAnimationFrame(frame);
 let d=(now-last)/16.667;last=now;if(!(d>0))d=1;if(d>3)d=3;
 time+=d;
 if(uiLock>0)uiLock-=d;
 if(toastT>0)toastT-=d;
 if(state==='play')update(d);
 else if(state==='over')updateFx(d);
 render(d);
 if(AC&&engGain){engGain.gain.value=(state==='play'&&save.sound)?.022:0;engOsc.frequency.value=46+(G&&state==='play'?G.speed*7:0)}
}
requestAnimationFrame(frame);