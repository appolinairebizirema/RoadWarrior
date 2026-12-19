// All distances in metres, time in seconds. No DOM or renderer dependencies.
(function(root) {
'use strict';
const cars=[
  ['McLaren 765LT',0,48,100,10,0x087aff],['Huracán Performante',800,53,90,11,0xff3628],
  ['911 Turbo',1500,45,160,9,0x268357],['911 GT3 RS',3000,57,120,12,0x973bff],
  ['Temerario',4200,58,110,13,0xe6e9ff],['Aventador SVJ',6200,62,135,12,0xff9d09],
  ['BMW M4',0,53,125,12,0x22ad83],['Ferrari 458 Italia',0,61,108,13,0xe91638],
  ['Bugatti Chiron',0,68,160,11,0x216af6],['Range Rover',0,47,184,9,0x617461],
  ['Rolls-Royce Phantom',0,51,158,9,0x302153],['Mercedes-AMG G 63',0,48,196,10,0x344553]
];
const tracks=[
 // name, style, weather, sky, horizon, foliage, distance, road seed
 ['Kigali', 'city','rain',0x31449d,0xffaa75,0x174543,1500,1],
 ['Nyungwe','forest','mist',0x508ba1,0xdee9d5,0x135435,1700,2],
 ['Kivu','lake','clear',0x1477c2,0xffdc9a,0x25735b,1900,3],
 ['Nairobi','city','clear',0x238fc8,0xffdc9b,0x4f652a,2100,4],
 ['Dubai','desert','clear',0x716291,0xffac53,0xbd7951,2250,5],
 ['Tokyo','neon','rain',0x0c093a,0xbb5aca,0x322264,2400,6],
 ['New York','metro','clear',0x152252,0xf16c69,0x113941,2600,7],
 ['Alps','alpine','snow',0x669ace,0xd7ebff,0xb6cbdd,2800,8]
];
const drivers=[
 ['Kevin','KE',1],['Sofia','IT',3],['James','US',0],['Patrick','UG',2],
 ['David','GB',5],['Aline','RW',4],['Alex','DE',1]
].map(([name,country,car],id)=>({id,name,country,car}));
const modes=['career','race','time','chase','endless','drift','boss','free','duo','online'];
const chapters=[0,1,3,5,7], ranks=['Bronze','Silver','Gold','Diamond','Master','Road Legend'];
const cost=l=>150+l*200,clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
function random(seed) {return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function phaseAt(z,t,k){
 const tau=2*Math.PI,span=3750+(t[7]-1)*120;
 return z*(Math.round(k*span/tau)*tau/span);
}
function roadX(z,t){
  let i=t[7];return (i===2||i===8?26:17)*Math.sin(phaseAt(z,t,.011+i*.00031)) + 7*Math.sin(phaseAt(z,t,.024)+i)+3*Math.sin(phaseAt(z,t,.043));
}
function slope(z,t){return (roadX(z+1,t)-roadX(z-1,t))*.5}
function roadY(z,t){return (t[1]==='alpine'||t[1]==='forest'?4.1:1.9)*Math.sin(phaseAt(z,t,.018))+1.2*Math.sin(phaseAt(z,t,.033)+t[7])}
const key='rw_kigali_2';
function upgrade(data){
  const s={version:2,laps:5,difficulty:1,school:1,stars:[],times:[],coins:0,best:0,owned:cars.map((_,i)=>!i),car:0,up:{armor:0,gun:0,nitro:0,engine:0,turbo:0},
    paint:-1,rims:0,neon:1,spoiler:1,pattern:1,tint:0,plate:'APPO',detail:true,twoWay:true,sound:true,auto:true,music:true,volume:2,trailCar:0,custom:false,fps:60,control:0,manualBox:false,weather:0,period:0,wear:cars.map(()=>0),workWins:[0,0,0,0,0],
    lang:0,quality:1,voice:false,tilt:true,steer:1,chapter:0,xp:0,records:[],daily:'',dayRace:'',wins:0,drifts:0,
    meters:0,week:0,weekly:0,reward:0};
  if(!data||typeof data!=='object')return s;
  for(const k in s){
    if(typeof s[k]===typeof data[k] && typeof s[k]!=='object' && (typeof s[k]!=='number'||Number.isFinite(data[k])))s[k]=data[k];
  }
  s.wear=cars.map((_,i)=>clamp(data.wear?.[i]|0,0,80));
  s.workWins=Array.from({length:5},(_,i)=>clamp(data.workWins?.[i]|0,0,99999));
  s.fps=data.fps===30?30:60;
  for(const [k,max] of Object.entries({volume:4,trailCar:2,control:2,weather:4,period:3}))s[k]=clamp(s[k]|0,0,max);
  s.tilt=s.control===0&&data.tilt!==false;
  if(![3,5,10].includes(s.laps))s.laps=5;
  s.difficulty=clamp(s.difficulty|0,0,3);
  s.school=clamp(s.school|0,1,50);
  s.stars=Array.from({length:50},(_,j)=>clamp(data.stars?.[j]|0,0,3));
  s.times=Array.from({length:50},(_,j)=>clamp(data.times?.[j]|0,0,99999));
  if(Array.isArray(data.owned))s.owned=s.owned.map((_,i)=>!i||!!data.owned[i]);
  if(!s.owned[s.car]||!cars[s.car])s.car=0;
  for(const k in s.up)s.up[k]=clamp((data.up&&data.up[k])|0,0,5);
  for(const k of ['quality','lang','chapter','paint','rims','neon','spoiler','pattern','tint'])s[k]=clamp(s[k]|0,k==='paint'?-1:0,({quality:3,lang:2,chapter:5,paint:7,rims:3,neon:3,spoiler:2,pattern:2,tint:2})[k]);
  s.car=clamp(s.car|0,0,cars.length-1);s.plate=s.plate.replace(/[^0-9a-z ]/ig,'').substring(0,8).toUpperCase()||'BOLT';
  s.steer=clamp(s.steer,.5,1.6);
  if(Array.isArray(data.records))s.records=data.records.filter(x=>x&&tracks[x.map]&&modes.includes(x.mode)&&Number.isFinite(x.score)).slice(0,12);
  return s;
}
function load() {
  try{
    const old=localStorage.getItem(key)||localStorage.getItem('roadwarrior_v1');
    if(old)return upgrade(JSON.parse(old));
  }catch(_){}
  const starter=upgrade({});
  starter.owned.fill(true);
  return starter;
}
function save(s){try{localStorage.setItem(key,JSON.stringify(s));return true}catch(_){return false}}
function buy(s,k,i) {
  if(k==='car'){
    if(!cars[i])return false;
    const n=s.owned[i]?0:cars[i][1];if(s.coins<n)return false;
    s.coins-=n;s.owned[i]=true;s.car=i;s.paint=-1;return true;
  }
  if(!Object.prototype.hasOwnProperty.call(s.up,k)||s.up[k]>=5||s.coins<cost(s.up[k]))return false;
  s.coins-=cost(s.up[k]++);return true;
}
function calendar(now=Date.now()){return {day:new Date(now).toISOString().slice(0,10),week:Math.floor((now+259200000)/604800000)}}
function settle(s,g,abandon=false){
  if(g.paid||g.mode==='duo')return 0;
  g.paid=true;
  const {week,day}=calendar(),bonus=abandon||g.mode==='free'?0:Math.floor(g.score/65)+(g.win?120:0);
  let earned=g.mode==='free'?0:g.coins+bonus;
  if(!abandon&&g.mode!=='free'){
    if(g.win){s.wins++;if(g.mode==='career'&&s.chapter===g.chapter&&s.chapter<5)s.chapter++}
    if(g.z>=1000&&s.dayRace!==day){s.dayRace=day;earned+=100}
    if(s.week!==week){s.week=week;s.weekly=0}
    s.weekly=Math.max(s.weekly,g.score);
    if(s.weekly>=4000&&s.reward!==week){earned+=200;s.reward=week}
    s.best=Math.max(s.best,g.score);s.xp+=Math.floor(g.score/10);s.meters+=Math.floor(g.z);s.drifts+=Math.floor(g.drift);
    s.records=[...s.records,{mode:g.mode,map:g.map,score:g.score}].sort((a,b)=>b.score-a.score).slice(0,12);
  }
  s.coins+=earned;return earned;
}
const lanes=[-5.7,-1.9,1.9,5.7];
const lengthOf=k=>k==='bus'?8.2:k==='truck'?6.3:k==='bike'?2.1:4.5;
const widthOf=k=>k==='bike'?.47:k==='bus'||k==='truck'?1.15:1.0;
// Signals are coordinated with zebra crossings on the urban free-drive routes.
function signalAt(z,t){
  const index=Math.max(0,Math.ceil((z-171)/420)),at=150+420*index;
  const phase=(t+index*4)%15;
  return {at,phase,color:phase<7?'red':phase<13?'green':'amber'};
}
function steerAxis(value,center=0){
  if(!Number.isFinite(value)||Math.abs(value)>1)return 0;
  const d=value-center,u=clamp((Math.abs(d)-.044)/.31,0,1);
  return d===0||u===0?0:Math.sign(d)*u*(.63+.37*u);
}
// Fractions of the car's unboosted top speed at each upshift.
// A damped suspension driven by changes in velocity and road grade. All
// responses are integrated on the same substeps as the driving simulation.
class Chassis{
 constructor(){
   this.pitch=this.roll=this.heave=this.pitchRate=this.rollRate=this.bounce=0;
   this.speed=this.rise=this.air=0;
   this.temperature=27;
 }
 step(g,dt){
   if(dt<=0)return;
   const speed=g.reverse?-g.v:g.v;
   const accel=clamp((speed-this.speed)/dt,-25,25);
   const road=g.trail?root.RW.work.hill(g.x,g.z):g.city?root.RW.city.altitude(g.x,g.z):roadY(g.z,g.track);
   const rise=clamp((road-(this.height??road))/dt,-6,6);
   const load=g.engine===false?27:83+g.rpm*.002;
   this.temperature+=(load-this.temperature)*(1-Math.exp(-dt/39));
   const pitch=clamp(accel*.002,-.045,.032);
   const roll=clamp(g.vx*g.v*.00018,-.059,.059);
   this.pitchRate+=((pitch-this.pitch)*132-14*this.pitchRate)*dt;
   this.rollRate+=((roll-this.roll)*96-12*this.rollRate)*dt;
   this.pitch+=this.pitchRate*dt;
   this.roll+=this.rollRate*dt;
   if(this.air>0&&!g.y)this.bounce-=1.6;
   else if(!g.y)this.bounce-=clamp(rise-this.rise,-.8,.8)*.55;
   this.bounce-=dt*(155*this.heave+13*this.bounce);
   this.heave=clamp(this.heave+dt*this.bounce,-.09,.07);
   this.air=g.y;this.speed=speed;this.height=road;this.rise=rise;
 }
}
const shifts=[.285,.47,.67,.84,1.035,1.54];
// Store crossed lines, not the current quotient, so reversing over a
// stripe can never award a second lap. The clock only advances in play.
function split(g){
 const seconds=g.t-g.splitAt;
 g.splitAt=g.t;g.bestLap=Math.min(g.bestLap,seconds);g.lastLap=seconds;
 g.completed++;
 if(g.completed<g.laps){if(!g.city)g.hp=Math.min(g.maxHp,g.hp+65);g.emit('lap')}
}
function gears(g,dt,i){
 // Only touch holds opt into the convenience shortcut. A long handbrake,
 // a second finger on the accelerator or a brief stop never changes gear.
 if(!i.autoReverse||!i.brake||i.gas||i.hand||g.v>.05||g.reverse||g.engine===false||
   (g.city&&!['S','D'].includes(g.range))){g.brakeTime=0;return i}
 g.brakeTime=(g.brakeTime||0)+dt;
 if(g.brakeTime>=2){g.select('R');g.emit('reverse');g.brakeTime=0}
 return i;
}
function highwayField(g,dt){
 const traffic=g.objects.filter(o=>o.vehicle&&!o.dead);
 const racing=[g,...g.rivals,...traffic],lanesOK=g.s.twoWay?lanes.slice(1):lanes;
 g.position=1;
 for(const r of g.rivals){
   let speed=r.speed*(1+.036*Math.sin(g.t*.74+r.id));
   let ahead=Infinity,leader; r.wait-=dt;
   for(const e of racing){
     const gap=e.z-r.z;
     if(e!==r&&gap>0&&gap<ahead&&Math.abs(e.x-r.lane)<2.03){leader=e;ahead=gap}
   }
   if(ahead<28&&r.wait<=0){
     const options=lanesOK.filter(x=>Math.abs(Math.abs(x-r.lane)-3.8)<.1&&
       racing.every(o=>o===r||Math.abs(o.z-r.z)>17||Math.min(Math.abs(o.x-x),Math.abs((o.lane??o.x)-x))>2.1));
     if(options.length){r.lane=options[(r.id+g.completed)%options.length];r.wait=1.3}
   }
   if(leader&&Math.abs(leader.x-r.x)<2.06&&ahead<18)
     speed=Math.min(speed,Math.max(0,leader.v+(ahead-7)*2));
   r.indicator=Math.abs(r.lane-r.x)>.24?Math.sign(r.lane-r.x):0;
   r.x+=clamp(r.lane-r.x,-dt*6,dt*6);
   r.braking=speed<r.v-.5;
   r.v+=clamp(speed-r.v,-32*dt,17*dt);
   const gap=leader&&Math.abs(leader.x-r.x)<2?Math.max(0,ahead-4.85):Infinity;
   r.z+=Math.min(gap,dt*r.v);
   if(r.z>g.z)g.position++;
   if(r.z>g.z&&r.z-g.z<4.28&&Math.abs(r.x-g.x)<1.78&&g.v>r.v&&g.y<.6){
     g.hit(7);g.v=Math.min(g.v,r.v);g.z=Math.min(g.z,r.z-4.28);
   }
 }
}
class Race{
 constructor(s,mode,map,emit=()=>{}){
   const chapter=Math.min(4,s.chapter);
   if(mode==='career')map=chapters[chapter];
   const goal=mode==='career'?['race','time','chase','drift','boss'][chapter]:mode;
   const track=tracks[map], car=cars[s.car],rng=random(9511+map);
   const hp=car[3]+s.up.armor*20,cap=100+25*s.up.nitro;
   Object.assign(this,{ride:new Chassis(),s,mode,map,chapter,goal,track,car,hp,maxHp:hp,nitro:cap,cap,rng,emit,
     z:0,x:0,v:0,gas:false,braking:false,gear:1,rpm:940,shift:0,started:false,vx:0,y:0,vy:0,t:0,boost:false,lock:false,combo:1,comboTime:0,
     shield:0,spread:0,hurt:0,points:0,coins:0,score:0,near:0,drift:0,skid:false,
     cd:0,shot:[],objects:[],next:43,passTimer:.72,passNumber:0,level:1,done:false,paid:false,win:false,position:1,
     cp:500,timeLeft:20,police:108,boss:null,bossAt:goal==='boss'?220:1200,
     finish:['free','endless','boss'].includes(goal)?Infinity:track[6],rivals:[],driftTarget:Math.round(track[6]*.07)});
   this.multi=['race','online','duo'].includes(mode);
   this.laps=mode==='online'?5:this.multi?s.laps:1;
   this.lapLength=this.multi?3750+map*120:this.finish;
   this.finish=this.laps*this.lapLength;
   this.splitAt=this.completed=this.lastLap=0;this.bestLap=Infinity;
   this.reverse=false;this.position=1;
   if(goal==='race'||goal==='duo'){
     const offsets=s.twoWay?lanes.slice(1):lanes;
     for(let i=0;i<7;i++){
       const lane=offsets[i%offsets.length],speed=car[2]*[.78,.96,1.12,1.25][s.difficulty]*(.88+i*.024);
       this.rivals.push({type:'rival',x:lane,lane,z:7+8*Math.floor(i/offsets.length),speed,id:i,
         v:0,wait:0,hp:999,driver:drivers[i],paint:drivers[i].car});
     }
     this.position=8;
   }
   this.signals=goal==='free'&&['city','neon','metro'].includes(track[1]);
   this.signal=this.signals?signalAt(0,0):null;
   this.oppositeNext=84;this.spawned=0;this.steering=0;this.indicate=0;this.blink=0;
   this.lights=true;this.high=false;this.hazard=false;
   if(!['duo','online'].includes(mode))this.hp=hp*(1-(s.wear[s.car]||0)/100);
   root.RW.work?.sky(this);
   this.spawn();
 }
 select(gear){
   if(this.v>.15||!['D','R'].includes(gear))return false;
   this.reverse=gear==='R';this.v=0;this.gear=1;this.shift=0;return true;
 }
 spawn(){
   const r=this.rng,lo=this.s.twoWay?1:0;
   const create=(type,l,z,v,dir=1)=>{
     // Keep newly spawned vehicles off the crossing, including oncoming traffic.
     if(this.signal&&Math.abs(z-this.signal.at)<12)z=this.signal.at-dir*12;
     const hp=type==='truck'||type==='bus'?5:2;
     this.objects.push({type,vehicle:true,x:lanes[l],lane:lanes[l],z,v,dir,cruise:v,hp,init:hp,
       phase:r()*6.28,paint:(Math.floor(z/13)+l)%6,wait:1.4+r()*2.7});
   };
   while(this.next<this.z+255){
     const z=this.next,l=lo+Math.floor(r()*(4-lo)),roll=r();
     let type=['taxi','bus','sedan','bike','truck','sedan','patrol','sedan'][this.spawned++%8];
     if(this.goal==='endless'&&z>480&&roll>.8)type='drone';
     const speed=type==='bus'||type==='truck'?12+r()*4:type==='bike'?21+r()*6:15+r()*9;
     create(type,l,z,speed);
     const k=lo+(l-lo+1+Math.floor(r()*(3-lo)))%(4-lo);
     for(let j=0;j<4;j++)this.objects.push({type:'coin',x:lanes[k],z:z+j*5,v:0});
     if(r()<.62)this.objects.push({type:['repair','shield','fuel','triple'][Math.floor(r()*4)],x:lanes[lo+(k-lo+1)%(4-lo)],z:z+17,v:0});
     this.next+=Math.max(44,55-this.level*2)+r()*14;
   }
   if(this.s.twoWay){
     // Refill the oncoming lane when the player stops as well as when moving.
     this.oppositeNext=Math.max(this.z+48,this.oppositeNext);
     while(this.oppositeNext<this.z+240){
       const k=Math.floor(this.oppositeNext/30)%5;
       create(['sedan','bike','taxi','truck','sedan'][k],0,this.oppositeNext,21,-1);
       this.oppositeNext+=54+r()*18;
     }
   }
 }
 hit(n){
   if(this.shield>0||this.hurt>0||this.y>1||this.goal==='free')return;
   this.hp=Math.max(0,this.hp-n*(this.multi?.34:1));this.hurt=1.05;this.combo=1;this.comboTime=0;this.v*=.67;this.emit('hit');
 }
 chain(){
   this.combo=Math.min(10,this.combo+1);this.comboTime=4;this.nitro=Math.min(this.cap,this.nitro+18);
   this.points+=20*this.combo;this.emit('near');
 }
 end(win,reason){
   if(this.done)return;
   this.done=true;this.win=win;this.reason=reason;this.emit(win?'win':'over');
 }
 pulse(dt,input){
   const targets=this.boss?[...this.objects,this.boss]:this.objects;
   this.cd-=dt;
   if(this.cd<=0&&(input.fire||(this.s.auto&&targets.some(e=>e.v&&e.z>this.z+3&&e.z<this.z+72&&Math.abs(e.x-this.x)<1.45)))){
     for(const dx of this.spread>0?[-.12,0,.12]:[0]){
       this.shot.push({type:'pulse',x:this.x,z:this.z+2,dx});
     }
     this.emit('pulse');this.cd=.33-this.s.up.gun*.038;
   }
   for(const b of this.shot){
     if(b.type==='spark'){
       b.z-=dt*18;b.x+=b.dx*dt;
       if(Math.abs(b.z-this.z)<2.5&&Math.abs(b.x-this.x)<1.22){b.dead=true;this.hit(10)}
       continue;
     }
     b.z+=dt*(this.v+100);b.x+=b.dx*dt*100;
     for(const e of targets){
       if(!e.v||e.dead||Math.abs(e.x-b.x)>(e.type==='boss'?2:1.12)||Math.abs(e.z-b.z)>3.4)continue;
       e.hp-=1+this.s.up.gun*.5;b.dead=true;e.flash=.1;
       if(e.hp<=0){
         e.dead=true;this.points+=e.type==='boss'?500:50;this.coins+=e.type==='boss'?25:3;this.emit('break');
         if(e===this.boss){this.boss=null;this.level++;this.bossAt=this.z+1000+200*this.level;this.emit('level')}
       }break;
     }
   }
   this.shot=this.shot.filter(b=>!b.dead&&b.z>this.z-4&&b.z<this.z+140);
 }
 traffic(dt){
   this.oppositeNext-=21*dt;
   const fleet=this.objects.filter(e=>e.vehicle&&!e.dead);
   const roads=this.s.twoWay?lanes.slice(1):lanes;
   for(const e of fleet){
     const length=lengthOf(e.type),dz=e.z-this.z;
     let target=e.cruise;
     let front=Infinity;
     const ahead=e.dir<0?-1:1;
     for(const other of fleet){
       if(e===other||e.dir!==other.dir)continue;
       const gap=(other.z-e.z)*ahead;
       if(gap<=0||Math.abs(e.x-other.x)>2.36&&Math.abs(e.lane-other.lane)>2.36)continue;
       const space=gap-(length+lengthOf(other.type))*.5;
       front=Math.min(front,space);
       target=Math.min(target,Math.max(0,other.v+(space-4-e.v*.62)*.72));
     }
     if(e.dir===1&&dz<0&&Math.abs(e.x-this.x)<2.3){
       const gap=-dz-length*.5-3;
       target=Math.min(target,Math.max(0,this.v+(gap-4-e.v*.55)*.7));
       front=Math.min(front,gap);
     }
     let limit=Infinity;
     if(this.signal&&this.signal.color!=='green'){
       // Measure from the leading bumper in each direction. A car on the
       // crossing should clear it. Those approaching must stop before it.
       const bumper=(this.signal.at-e.z)*ahead-length*.5;
       const room=Math.max(0,bumper-4);
       if(bumper>=1.6&&(this.signal.color==='red'||room>=e.v*e.v/16)){
         limit=room<.001?0:Math.min(Math.sqrt(12*room),room/dt);
         target=Math.min(target,limit);
       }
     }
     e.braking=target<e.v-1||target<.4;
     e.v=Math.min(limit,Math.max(0,e.v+clamp(target-e.v,-dt*10,dt*3.8)));
     // Reserve an adjacent lane, signal before moving and ease between lanes.
     if(e.dir===1&&e.type!=='drone'&&e.type!=='patrol'){
       e.wait-=dt;
       if(e.wait<=0&&e.to==null&&(front<26||e.phase>2.25)&&Math.abs(dz)>14){
         const choices=roads.filter(x=>Math.abs(Math.abs(e.lane-x)-3.8)<.1&&
          !(Math.abs(this.x-x)<2.5&&Math.abs(dz)<26)&&
          !fleet.some(o=>o!==e&&Math.abs(o.z-e.z)<22&&
            [o.lane,o.x,o.to].some(v=>v!=null&&Math.abs(x-v)<2.45)));
         if(choices.length){
           e.to=choices[Math.floor(e.phase)%choices.length];e.change=-.62;
           e.indicator=Math.sign(e.to-e.lane);
         }
         e.wait=3.5+e.phase;
       }
       if(e.to!=null){
         e.change+=dt;
         const u=clamp(e.change/1.65,0,1);
         e.x=e.lane+(e.to-e.lane)*u*u*(3-2*u);
         e.turn=-e.indicator*.115*Math.sin(Math.PI*u);
         if(u===1){e.lane=e.to;e.to=null;e.turn=e.indicator=0}
       }
     }
   }
   if(this.v>=22){this.passTimer=1.2;return}
   this.passTimer-=dt;
   if(this.passTimer>0)return;
   this.passTimer=2.7;
   const free=roads.filter(x=>Math.abs(x-this.x)>2.65 &&
     !fleet.some(e=>Math.abs(x-e.x)<2.1&&Math.abs(e.z-this.z)<32));
   if(!free.length)return;
   const n=this.passNumber++,x=free[n%free.length],v=24+n%5;
   this.objects.push({type:['sedan','bike','taxi'][n%3],lane:x,x,z:this.z-11.5,v,phase:0,
     paint:(n+3)%6,hp:2,init:2,passing:true,cruise:v,dir:1,vehicle:true,wait:4});
 }
 drivetrain(dt){
   const sport=this.range==='S',speed=this.v/this.car[2]/(sport?1.13:1);
   if(this.detached){
     this.shift=Math.max(0,this.shift-dt);
     this.rpm+=((this.gas?6400:940)-this.rpm)*Math.min(1,dt*9);return;
   }
   if(this.s.manualBox&&!this.reverse){
     this.shift=Math.max(0,this.shift-dt);
     this.rpm+=(clamp(this.v/Math.max(.5,this.gearCap)*6560+(this.gas?550:0),930,7110)-this.rpm)*Math.min(1,dt*12);
     return;
   }
   if(this.shift<=0&&this.gear<6&&speed>shifts[this.gear-1]){
     this.gear++;this.shift=.15;
   }else if(this.gear>1&&speed<shifts[this.gear-2]*.80){
     this.gear--;this.shift=.09;
   }
   this.shift=Math.max(0,this.shift-dt);
   const load=this.gas&&this.shift<.05;
   const target=clamp(910+speed/shifts[this.gear-1]*(sport?6100:5350)+(load?510:0)+(this.boost?130:0),910,7100);
   this.rpm+=(target-this.rpm)*(1-Math.exp(-dt*(load?10:16)));
 }
 step(dt,i={}){
   if(this.done)return;
   gears(this,dt,i);root.RW.work?.sky(this);root.RW.work?.engage(this,i);
   this.braking=!!(i.brake||i.hand);
   this.gas=!!i.gas&&!this.braking;
   if(this.gas)this.started=true;
   // Keep the grid, time limits and race clock still until first throttle.
   // A connected duel has a shared start.
   if(!this.started&&this.mode!=='online')return;
   this.t+=dt;
   if(this.signals)this.signal=signalAt(this.z,this.t);
   this.autoStop=false;
   for(const k of ['hurt','shield','spread','comboTime'])this[k]=Math.max(0,this[k]-dt);
   if(!this.comboTime)this.combo=1;
   const steer=clamp(i.steer||0,-1,1),turn=steer*this.s.steer;
   this.skid=!!(this.braking&&Math.abs(turn)>.16&&this.v>17);
   const boost=!!(!this.detached&&!this.reverse&&this.gas&&i.boost&&!this.lock);
   if(boost&&!this.boost){this.emit('nitro');if(this.nitro>this.cap*.92){this.points+=25;this.emit('perfect')}}
   this.boost=boost;
   this.nitro=clamp(this.nitro+(boost?-24:this.skid?14:5)*dt,0,this.cap);
   if(this.nitro<=0)this.lock=true;if(this.nitro>this.cap*.25)this.lock=false;
   const top=this.reverse?7:this.car[2]*(1+.025*this.s.up.engine)*(boost?1.55+this.s.up.turbo*.025:1.06)*(1+Math.min(8,this.level-1)*.025);
   if(this.braking)this.v=Math.max(0,this.v-dt*(this.skid?15:36)*(this.grip||1));
   else if(this.gas&&!this.detached){
     const power=boost?38+this.s.up.turbo*4:16+.55*this.s.up.engine;
     const max=Math.min(this.gearCap??Infinity,top*(.79+.21*this.hp/this.maxHp));
     this.v+=clamp((max-this.v)*2.35,-20,power*(this.ratio||1)*(this.grip||1)*(this.shift>.06?.38:1))*dt;
   }else this.v=Math.max(0,this.v-dt*(5.2+.125*this.v));
   if(!this.reverse&&this.signal&&this.signal.color==='red'){
     const dist=this.signal.at-this.z-6;
     if(dist>=-.01&&this.v>=Math.sqrt(32*Math.max(0,dist))){
       this.v=Math.min(this.v,Math.sqrt(32*Math.max(0,dist)),Math.max(0,dist/dt));
       this.braking=true;this.gas=this.boost=false;this.autoStop=true;
     }
   }
   if(this.reverse)this.v=Math.min(this.v,7);
   this.steering=steer;
   if(Math.abs(steer)>.22){this.indicate=Math.sign(steer);this.blink=.92}
   else if((this.blink-=dt)<=0)this.indicate=0;
   this.drivetrain(dt);
   const response=turn*this.car[4]*(this.skid?1.25:1)*Math.min(1,this.v/10);
   this.vx+=(response-this.vx)*Math.min(1,dt*(this.skid?5:12)*(this.grip||1));
   if(!this.v)this.vx=0;
   this.x=clamp(this.x+(this.reverse?-1:1)*this.vx*dt,-6.52,6.52);
   if(this.skid&&Math.abs(this.x)<6.5){this.drift+=this.v*dt;this.points+=this.v*dt*.9}
   const prev=this.z;this.z=Math.max(0,this.z+(this.reverse?-1:1)*this.v*dt);if(this.reverse&&!this.z)this.v=0;
   // Jump pads on the two centre lanes. The landing is independent of frame rate.
   if(Math.floor((prev-340)/650)<Math.floor((this.z-340)/650)&&Math.abs(this.x)<3.3&&this.v>29){
     this.vy=7.1;this.emit('jump');this.points+=35;
   }
   this.vy-=17*dt;this.y=Math.max(0,this.y+this.vy*dt);if(!this.y)this.vy=0;
   this.ride.step(this,dt);
   this.spawn();this.traffic(dt);
   if((this.goal==='boss'||this.goal==='endless')&&!this.boss&&this.z>=this.bossAt){
     const hp=27+this.level*6;this.boss={type:'boss',x:0,z:this.z+70,v:1,hp,init:hp,cd:2};this.emit('boss');
   }
   if(this.boss){
     let b=this.boss;b.z+=(this.v+(this.z+36-b.z)*1.6)*dt;b.x=4.3*Math.sin(this.t*1.13);b.flash=(b.flash||0)-dt;
     if((b.cd-=dt)<0){b.cd=1.72;for(const dx of [-4,0,4])this.shot.push({type:'spark',x:b.x,z:b.z-3,dx})}
   }
   for(const e of this.objects){
     e.z+=e.v*(e.dir||1)*dt;e.flash=(e.flash||0)-dt;
     const dz=e.z-this.z,dx=Math.abs(e.x-this.x);
     if(e.type==='patrol'&&this.goal==='chase'&&dz<45&&dz>3)e.x+=clamp(this.x-e.x,-1.35,1.35)*dt;
     if(e.type==='drone'&&dz<55&&dz>28&&!e.sent){this.shot.push({type:'spark',x:e.x,z:e.z-2,dx:0});e.sent=true}
     if(e.vehicle){
       if(!e.whoosh&&Math.abs(dz)<3&&dx<6&&Math.abs(this.v-e.v*e.dir)>14){e.whoosh=true;this.emit(e.x<this.x?'passL':'passR')}
       if(e.passing){if(dz>7)e.passing=false;else continue}
       if(!e.passed&&Math.abs(dz)<1.96+lengthOf(e.type)*.5&&dx<.81+widthOf(e.type)&&this.y<1){
         e.passed=true;
         if(this.shield>0||this.boost){e.dead=true;this.points+=35;if(!this.shield)this.hit(4)}
         else this.hit(18);
       }
       if(dz< -2.2-lengthOf(e.type)*.5&&!e.passed){e.passed=true;if(dx<3.18&&this.goal!=='free'){this.near++;this.chain()}}
     }else if(dz<2.8&&dz>-2.8&&dx<(e.type==='coin'?2.15:1.65)){
       e.dead=true;
       if(e.type==='coin'){this.coins++;this.points+=10*this.combo}
       if(e.type==='shield')this.shield=7;
       if(e.type==='fuel'){this.nitro=this.cap;this.lock=false}
       if(e.type==='triple')this.spread=10;
       if(e.type==='repair')this.hp=Math.min(this.maxHp,this.hp+35);
       this.emit(e.type);
     }
   }
   if(['boss','endless','chase'].includes(this.goal))this.pulse(dt,i);
   this.objects=this.objects.filter(e=>!e.dead&&e.z>this.z-(e.vehicle?65:12)&&e.z<this.z+380);
   if(this.rivals.length)highwayField(this,dt);
   if(this.multi&&this.completed<this.laps&&this.z>=(this.completed+1)*this.lapLength)split(this);
   if(this.goal==='time')this.timeLeft-=dt;
   if(this.goal==='chase')this.police=clamp(this.police+(this.v-this.car[2]*.958)*dt,0,125);
   if(this.z>=this.cp&&this.cp<this.finish){
     this.cp+=500;this.timeLeft+=12;this.points+=100;this.emit('gate');
   }
   this.score=Math.floor(this.z+this.points);
   if(this.hp<=0)return this.end(false,'wreck');
   if(this.timeLeft<=0)return this.end(false,'late');
   if(this.police<=0)return this.end(false,'caught');
   if(this.goal==='boss'&&this.level>1)return this.end(true,'clear');
   if(this.z>=this.finish){
     if(this.goal==='race'&&this.position!==1)return this.end(false,'place');
     if(this.goal==='drift'&&this.drift<this.driftTarget)return this.end(false,'short');
     this.end(true,'clear');
   }
 }
}
root.RW={drivers,split,gears,Race,Chassis,widthOf,signalAt,lengthOf,steerAxis,cars,tracks,modes,chapters,ranks,random,clamp,roadX,roadY,slope,upgrade,load,save,calendar,settle,buy,cost};
})(globalThis);
