'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../app/src/main/assets/js/race.js');
function drive(g,control,secs=g.multi?800:105){
  for(let n=0;n<60*secs&&!g.done;n++)g.step(1/60,control(g,n));
}
test('track and mode simulation',()=>{
 for(let i=0;i<RW.tracks.length;i++)for(let mode of RW.modes){
   const s=RW.upgrade(),g=new RW.Race(s,mode,i);
   drive(g,(g,n)=>({gas:true,boost:n%600<160,steer:Math.sin(n*.04),brake:n%410<28}));
   assert.ok(Number.isFinite(g.x+g.z+g.score+g.hp));assert.ok(g.objects.length<60);
   assert.ok(g.hp>=0&&g.nitro>=0&&g.nitro<=g.cap);
   if(!['free','endless','boss'].includes(mode))assert.ok(g.done);
 }
});
test('campaign advances, coins settle exactly once, shop cap and old save import',()=>{
 let s=RW.upgrade({coins:52,best:1200,up:{armor:1},owned:[true,false,true,false]});
 assert.equal(s.best,1200);assert.equal(s.up.gun,0);assert.equal(s.owned[2],true);
 let g=new RW.Race(s,'career',0);drive(g,()=>({gas:true,boost:true}));
 assert.equal(g.win,true);assert.ok(RW.settle(s,g)>0);assert.equal(s.chapter,1);
 assert.equal(RW.settle(s,g),0);s.coins=0;assert.equal(RW.buy(s,'car',2),true);assert.equal(RW.buy(s,'car',1),false);
 s.coins=3000;for(let i=0;i<5;i++)assert.equal(RW.buy(s,'nitro'),true);
 assert.equal(s.coins,250);assert.equal(RW.buy(s,'nitro'),false);
});
test('drift challenge, time limit and shield',()=>{
 let g=new RW.Race(RW.upgrade(),'drift',0);
 drive(g,(_,n)=>({gas:true,brake:n%210>109&&g.drift<g.driftTarget,steer:Math.sin(n*.14)}));
 assert.ok(g.drift>=g.driftTarget);assert.ok(g.done);
 g=new RW.Race(RW.upgrade(),'time',0);g.shield=1;g.hit(50);assert.equal(g.hp,100);
 g.step(.016,{gas:true});drive(g,()=>({brake:true}));assert.equal(g.reason,'late');
});
test('room, leaderboard and personal save round trip',async t=>{
 const os=require('node:os'),fs=require('node:fs'),path=require('node:path');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rushclub-'));
 process.env.CLUB_DB=path.join(tmp,'test.json');
 const club=require('../club/server.cjs');await new Promise(resolve=>club.listen(0,'127.0.0.1',resolve));
 t.after(()=>{club.close();fs.rmSync(tmp,{recursive:true,force:true})});
 async function call(k,d={},token=''){
   const response=await fetch('http://127.0.0.1:'+club.address().port+'/'+k,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(d)});
   assert.ok(response.ok);return response.json();
 }
 const alias=n=>({name:n,pass:'fixture-for-test-only'});
 const {token:a}=await call('register',alias('bolt'));
 await call('register',alias('inkuba'));const {token:b}=await call('signin',alias('inkuba'));
 const {room}=await call('create',{},a);await call('join',{room},b);
 const info=await call('sync',{room,x:1,z:0},a);assert.ok(info.ready);assert.equal(info.peer.x,0);
 const duel=await call('create',{version:9},a);
 await call('join',{version:9,room:duel.room},b);
 await call('sync',{room:duel.room,x:2,z:13501,paint:5},a);
 const status=await call('sync',{room:duel.room,x:-1,z:11000,paint:3},b);
 assert.equal(status.distance,18750);assert.equal(status.peer.name,'bolt');
 assert.equal(status.peer.paint,5);assert.equal(status.peer.z,13501);
 const data=RW.upgrade({coins:420});await call('backup',{data},a);assert.equal((await call('restore',{},a)).data.coins,420);
 assert.equal((await call('top',{},b)).rows.length,2);
});
test('all chapters can be finished with the starter car and handling matters',()=>{
 assert.deepEqual(RW.upgrade({}).up,RW.upgrade().up);
 const idle=new RW.Race(RW.upgrade(),'race',0);
 drive(idle,()=>({}));assert.equal(idle.win,false);
 for(let chapter=0;chapter<5;chapter++){
   const g=new RW.Race(RW.upgrade({chapter}),'career',0);
   drive(g,(game,n)=>{
     const drift=game.goal==='drift'&&game.drift<game.driftTarget&&n%210>105;
     const steer=drift?Math.sin(n*.14):game.boss?(game.boss.x-game.x)*.9:-game.x;
     return {gas:true,boost:!drift,brake:drift,steer};
   });
   assert.equal(g.win,true,'Stage '+(chapter+1));
 }
});

test('manual pedals, standstill, shift, coast, brake priority and tyre grip',()=>{
 const g=new RW.Race(RW.upgrade(),'free',0);
 drive(g,()=>({steer:1,boost:true}),6);
 assert.deepEqual([g.x,g.z,g.v,g.t,g.gear],[0,0,0,0,1]);
 drive(g,()=>({gas:true}),3);const peak=g.v;
 assert.ok(peak>30&&g.gear>=3&&g.rpm>3000);
 drive(g,()=>({}),1);assert.ok(g.v>0&&g.v<peak);
 drive(g,()=>({gas:true,brake:true,boost:true}),2);assert.equal(g.v,0);
 const z=g.z;drive(g,()=>({steer:-1}),8);assert.equal(g.z,z);assert.equal(g.gear,1);
 assert.ok(g.rpm<1000);assert.equal(g.boost,false);
});
test('one-way traffic stays bounded and overtakes after a stop',()=>{
 const g=new RW.Race(RW.upgrade({twoWay:false}),'free',0);
 drive(g,()=>({gas:true}),2);drive(g,()=>({brake:true}),2);
 const z=g.z;let passed=0;
 drive(g,()=>{assert.ok(g.objects.length<60);
   for(const a of g.objects.filter(a=>a.v)){
     assert.ok(a.dir>0);if(a.z>g.z+2&&a.z<g.z+4)passed++;
   }
   return {};
 },60);assert.ok(passed);assert.equal(g.z,z);
});
test('tilt sign, calibration, saturation, dead zone and unavailable sensor',()=>{
 assert.equal(RW.steerAxis(.03),0);assert.equal(RW.steerAxis(-.5),-1);
 assert.equal(RW.steerAxis(.5),1);assert.equal(RW.steerAxis(.12,.12),0);
 assert.equal(RW.steerAxis(2),0);assert.ok(RW.steerAxis(.21,.1)>0);
});
test('all RPM and overrun recordings decode, mix and fade continuously',()=>{
 for(let n=0;n<7;n++)require('../app/src/main/assets/audio/bank'+n+'.js');
 require('../app/src/main/assets/js/sound.js');
 assert.equal(Object.keys(RW.clips).length,12);
 for(const name in RW.clips){
   const pcm=RW.unpackEngine(name);assert.ok(pcm.length>3500);
   assert.ok(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
   assert.ok(pcm.some(x=>Math.abs(x)>.05));
 }
 for(const gas of [false,true])for(let rpm=910;rpm<=7100;rpm+=17){
   const m=RW.engineMix({gas,rpm,shift:0});
   let power=0;
   for(const [k,v] of Object.entries(m.voices)){assert.ok(RW.clips[k]);power+=v*v}
   assert.ok(Math.abs(power-1)<1e-5);
 }
});

test('opposite lane, signals and forward vehicle classes',()=>{
 const g=new RW.Race(RW.upgrade(),'free',0);
 const other=g.objects.find(e=>e.dir===-1),before=other.z;
 const kinds=new Set();let blink=false;
 drive(g,()=>{for(const car of g.objects.filter(e=>e.vehicle)){
   kinds.add(car.type);if(car.dir<0)assert.equal(car.x,-5.7);else assert.ok(car.x>=-1.91);
   if(car.indicator)blink=true;
 }return {gas:true}},6.5);
 assert.ok(other.z<before);assert.equal(g.signal.color,'red');assert.equal(g.v,0);
 assert.equal(Math.round(g.z),144);assert.ok(g.autoStop);
 drive(g,()=>({gas:true}),1);assert.equal(g.signal.color,'green');assert.ok(g.z>144);
 drive(g,()=>{for(const car of g.objects.filter(e=>e.vehicle)){
   kinds.add(car.type);blink=blink||!!car.indicator;
 }return {gas:true}},65);
 for(const k of ['truck','bike','taxi','bus','sedan'])assert.ok(kinds.has(k));
 assert.ok(blink);assert.equal(new RW.Race(RW.upgrade(),'race',0).signal,null);
});
test('twelve engine profiles, two traffic directions and detail preference survive save',()=>{
 const s=RW.upgrade({detail:false,twoWay:false});
 assert.equal(s.detail,false);assert.equal(s.twoWay,false);
 assert.equal(new Set(RW.profiles.map(p=>p[0])).size,12);
});

test('traffic leaves the crossing clear in both directions and resumes on green',()=>{
 for(const type of ['bike','sedan','bus','truck'])for(const dir of [-1,1]){
   const g=new RW.Race(RW.upgrade(),'free',0),at=g.signal.at;
   const x=dir<0?-5.7:1.9;
   const car={vehicle:true,type,dir,x,lane:x,v:26,cruise:26,wait:20,z:at-dir*18};
   g.objects=[car];g.passTimer=30;
   for(let i=0;i<180;i++){
     g.traffic(1/60);car.z+=car.v*dir/60;
     assert.ok((at-car.z)*dir-RW.lengthOf(type)*.5>=3.999);
   }
   assert.equal(car.v,0);assert.ok(car.braking);
   g.signal=RW.signalAt(0,8);g.traffic(1/60);assert.ok(car.v>0);
 }
});

require('../app/src/main/assets/js/city.js');require('../app/src/main/assets/js/work.js');
test('GPS connects every pair of city destinations without going off road',()=>{
 const {places,route,road}=RW.city;
 for(const p of places)for(const q of places){
   const line=route(p,q);
   assert.ok(RW.city.dist(line.at(-1),q)<.1);
   for(let i=1;i<line.length;i++)for(let j=0;j<=100;j++){
     const a=line[i-1],b=line[i],u=j/100;
     assert.ok(road(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u));
   }
 }
});
test('urban steering, missed junction rerouting, reverse and handbrake',()=>{
 const g=new RW.City(RW.upgrade());
 const start=g.nav.total;
 drive(g,()=>({gas:true,steer:g.z>-121&&g.a<1.48?1:0,brake:g.v>13}),10);
 assert.ok(g.x>40&&Math.abs(g.z+112)<5&&Math.abs(g.a-Math.PI/2)<.05);
 assert.ok(g.nav.total!==start&&g.nav.turn===3);
 drive(g,()=>({hand:true}),1);assert.equal(g.v,0);const x=g.x;
 g.reverse=true;drive(g,()=>({gas:true}),1);assert.ok(g.x<x&&g.v<=7);
});
test('traffic stays on city roads, buses stop and different directions get green lights',()=>{
 const g=new RW.City(RW.upgrade());let bus,departed=false;
 drive(g,(_,i)=>{
   for(const e of g.fleet){
     assert.ok(RW.city.road(e.x,e.z));
     if(e.type==='bus'&&e.wait>0&&e.v<.01&&!bus)bus=e;
   }
   if(bus&&bus.v>2)departed=true;
   return {gas:i===0,brake:i>0}
 },78);
 assert.ok(departed);
 for(const j of RW.city.crossings)for(let i=0;i<26;i++){
   const f=RW.city.phase(j,i);
   assert.ok(!f.ns||!f.ew);if(f.walk)assert.ok(!f.ns&&!f.ew);
 }
});
test('parking requires alignment and stopping, pays once, city clocks expire',()=>{
 const s=RW.upgrade(),g=new RW.City(s,'parking');
 drive(g,()=>({gas:g.x<18.1,hand:g.x>=18.1}),8);
 assert.ok(g.win&&g.done);assert.equal(s.coins,45);
 g.finish(true);assert.equal(s.coins,45);
 for(const mode of ['clock','circuit']){
   const r=new RW.City(s,mode);drive(r,(_,i)=>({gas:i===0,brake:i>0}),r.limit+1);
   assert.ok(r.done&&!r.win);
 }
});
test('free roam restores position and destination separately from timed drives',()=>{
 const kv=new Map();
 global.localStorage={setItem:(k,v)=>kv.set(k,v),getItem:k=>kv.get(k)};
 try{
   const g=new RW.City(RW.upgrade());g.choose(3);drive(g,()=>({gas:true}),2);
   g.save();const r=new RW.City(RW.upgrade());assert.equal(r.dest,3);assert.equal(r.z,g.z);
   const p=new RW.City(RW.upgrade(),'parking');p.save();assert.equal(RW.city.readCity().z,g.z);
 }finally{delete global.localStorage}
});

test('both urban races are winnable with the starter car using only pedal and steering inputs',()=>{
 for(const mode of ['clock','circuit']){
   const g=new RW.City(RW.upgrade(),mode);
   const trip=[{x:g.x,z:g.z},...Array.from({length:g.laps},()=>g.targets).flat()];
   let next=1;
   drive(g,()=>{
     const from=trip[next-1],dir=RW.city.heading(from,trip[next]);
     const sn=Math.sin(dir),cs=Math.cos(dir);
     const along=(trip[next].x-g.x)*sn+(trip[next].z-g.z)*cs;
     if(along<9&&next<trip.length-1)next++;
     const cross=(g.x-from.x)*cs-(g.z-from.z)*sn;
     const error=RW.city.angle(dir-g.a+Math.atan(-cross/10));
     const target=Math.abs(error)>.55||along<26?13:17;
     return {steer:RW.clamp(error*2.7,-1,1),gas:g.v<target,brake:g.v>target+.95};
   },g.limit+1);
   assert.ok(g.done&&g.win&&g.t<g.limit);
 }
});

test('ignition, gearbox interlocks, neutral coast and brake priority',()=>{
 const g=new RW.City(RW.upgrade());g.fleet=[];
 assert.ok(g.ignition());drive(g,()=>({gas:true}),1);
 assert.equal(g.v,0);assert.equal(g.rpm,0);
 assert.ok(g.ignition());assert.ok(g.select('P'));
 drive(g,()=>({gas:true}),1);assert.equal(g.v,0);
 assert.ok(g.select('N'));drive(g,()=>({gas:true}),1);
 assert.ok(g.rpm>4000);assert.equal(g.v,0);
 assert.ok(g.select('D'));drive(g,()=>({gas:true}),1);
 assert.ok(g.v>6);assert.ok(!g.select('P')&&!g.select('R')&&!g.ignition());
 assert.ok(g.select('S'));assert.ok(g.select('N'));
 const v=g.v;drive(g,()=>({gas:true}),.5);assert.ok(g.v<v&&g.v>0);
 drive(g,()=>({gas:true,brake:true}),1);
 assert.equal(g.v,0);assert.ok(g.select('R'));
 drive(g,()=>({gas:true}),.4);assert.ok(!g.select('S'));
 const z=g.z;assert.ok(g.select('N'));drive(g,()=>({}),.25);
 assert.ok(g.z<z);assert.ok(!g.select('D'));
});
test('Sport holds first gear longer and trades fuel for acceleration',()=>{
 const d=new RW.City(RW.upgrade()),s=new RW.City(RW.upgrade());s.select('S');
 for(const g of [d,s]){g.fleet=[];drive(g,()=>({gas:true}),1)}
 assert.ok(s.v>d.v&&s.fuel<d.fuel);
 for(const g of [d,s]){
   g.v=g.car[2]*.3;RW.Race.prototype.drivetrain.call(g,1/60);
 }
 assert.equal(d.gear,2);assert.equal(s.gear,1);
});
test('Free Roam keeps fuel across saves, supports the station and recovers an empty tank',()=>{
 let stored;global.localStorage={setItem:(_,v)=>stored=v,getItem:()=>stored};
 try{
   let g=new RW.City(RW.upgrade());g.fuel=.001;g.step(.1,{gas:true});
   assert.equal(g.fuel,0);assert.ok(!g.engine);
   g=new RW.City(RW.upgrade());assert.equal(g.fuel,0);assert.ok(!g.ignition());
   assert.ok(g.refuel());assert.equal(g.fuel,15);assert.ok(!g.refuel());assert.ok(g.ignition());
   g.choose(6);g.x=g.goal.x;g.z=g.goal.z;g.v=3;assert.ok(!g.refuel());
   g.v=0;assert.ok(g.refuel());assert.equal(RW.city.readCity().fuel,100);
   const parking=new RW.City(RW.upgrade(),'parking');assert.ok(!parking.refuel());
 }finally{delete global.localStorage}
});
test('proximity beeps speed up approaching a wheel stop and switch ends in reverse',()=>{
 let n=0;const g=new RW.City(RW.upgrade(),'parking',k=>{if(k==='sonar')n++});
 g.fleet=[];g.x=17.25;drive(g,()=>({}),1);
 assert.ok(n>0&&g.proximity>2);const far=n;
 n=0;g.x=20;drive(g,()=>({}),1);assert.ok(n>far&&g.proximity<.8);
 g.select('R');g.sensors(.1);assert.equal(g.proximity,Infinity);
 g.fleet=[{x:14,z:g.z,a:g.a,type:'sedan'}];
 assert.ok(RW.city.clearance(g)<3);
 g.v=8;g.sensors(.1);assert.equal(g.proximity,Infinity);
});
test('chassis squats, dives, settles and warms up while idling',()=>{
 const g=new RW.City(RW.upgrade());g.fleet=[];
 drive(g,()=>({gas:true}),1);assert.ok(g.ride.pitch>.005);
 drive(g,()=>({brake:true}),.35);assert.ok(g.ride.pitch<-.01);
 drive(g,()=>({brake:true}),3);
 assert.ok(Math.abs(g.ride.pitch)+Math.abs(g.ride.heave)<.0001&&g.ride.temperature>27);
 const ride=new RW.Chassis();g.y=1;ride.step(g,.016);g.y=0;ride.step(g,.016);
 assert.ok(ride.heave<0&&ride.heave>=-.09);
});

test('twelve cars use seven recorded engine banks',()=>{
 const fs=require('node:fs'),dir=__dirname+'/../app/src/main/assets/audio/';
 for(const f of fs.readdirSync(dir))if(f.endsWith('.js'))require(dir+f);
 const banks=RW.cars.map((_,i)=>RW.engineBank(i));
 assert.equal(RW.load().owned.filter(Boolean).length,12);
 assert.equal(new Set(banks).size,7);
 assert.equal([...new Set(banks)].reduce((n,b)=>n+Object.keys(b).length,0),73);
 banks.forEach((bank,id)=>{
   for(const key of Object.keys(bank)){
     const pcm=RW.unpackEngine(key,bank);
     assert.ok(pcm.length>1000&&pcm.every(x=>Number.isFinite(x))&&pcm.some(x=>Math.abs(x)>.05));
   }
   for(const gas of [true,false])for(let rpm=920;rpm<7200;rpm+=100){
     const {voices}=RW.engineMix({gas,rpm,shift:0},id);
     let power=0;for(const [k,v] of Object.entries(voices)){assert.ok(bank[k]);power+=v*v}
     assert.ok(Math.abs(power-1)<.0001);
   }
 });
});
test('championship distances, grid, lap accounting, rewind and damage repair',()=>{
 const s=RW.upgrade();
 assert.equal(s.laps,5);
 for(const laps of [3,5,10]){
   const g=new RW.Race({...s,laps},'race',0);
   assert.equal(g.rivals.length,7);assert.equal(g.finish,3750*laps);
   assert.equal(new Set(g.rivals.map(r=>r.driver.name)).size,7);
   g.z=g.lapLength-.03;g.v=20;g.hp=15;g.t=61;g.step(1/60,{gas:true});
   assert.equal(g.completed,1);assert.ok(g.hp>15&&g.bestLap>61);
   g.z=g.lapLength-.03;g.step(1/60,{gas:true});
   assert.equal(g.completed,1);
 }
 assert.equal(new RW.Race({...s,laps:10},'online',0).finish,18750);
 for(const g of [new RW.Race(s,'free',0),new RW.City(s,'roam')]){
   drive(g,()=>({brake:true,autoReverse:true}),1.9);assert.ok(!g.reverse);
   drive(g,()=>({brake:true,autoReverse:true}),.3);assert.ok(g.reverse);
 }
 const r=new RW.Race(s,'race',0);r.z=48;assert.ok(r.select('R'));
 drive(r,()=>({gas:true}),.9);assert.ok(r.z<48&&r.v>0);assert.ok(!r.select('D'));
});
test('50 parking goals require a stopped aligned car and preserve personal results',()=>{
 const s=RW.upgrade({});
 for(let i=1;i<=50;i++){
   s.school=i;
   const g=new RW.City(s,'parking'),l=g.lesson;
   assert.ok(!g.fleet.some(p=>Math.hypot(p.x-g.x,p.z-g.z)<3.5));
   Object.assign(g,{x:g.goal.x,z:g.goal.z,a:l.start.a+1,v:0,t:5});
   g.check(2);assert.ok(!g.done);
   g.a=l.start.a;
   if(l.backwards){g.check(2);assert.ok(!g.done);g.usedReverse=true}
   g.v=2;g.check(2);assert.ok(!g.done);g.v=0;
   g.check(.8);g.check(.5);assert.ok(g.win);assert.equal(s.stars[i-1],3);
 }
 assert.equal(RW.upgrade(JSON.parse(JSON.stringify(s))).times.filter(v=>v===500).length,50);
});
test('replay buffer keeps the end of a race without modifying live poses',()=>{
 require('../app/src/main/assets/js/tour.js');
 const g=new RW.Race(RW.upgrade(),'race',1),t=new RW.tour.Replay();
 g.started=true;
 for(let i=0;i<500;i++){g.t=i/10;g.rivals[0].x=i;t.add(g,0)}
 assert.equal(t.frames.length,360);assert.ok(t.start());
 assert.equal(t.sample(0).rivals[0].x,140);assert.equal(g.rivals[0].x,499);
 assert.equal(t.sample(60),null);
});

test('V10 jobs require a stop, pursuit or gates, pay once and rotate routes',()=>{
 const s=RW.upgrade();
 assert.equal(RW.cars.length,12);
 for(const [i,id] of RW.work.ids.entries()){
   const g=new RW.City(s,id),before=s.coins;
   assert.equal(g.job,id);
   assert.equal(g.targets.length,[2,3,5,1,17][i]);
   if(g.trail)assert.equal(RW.work.off(g),0);
   for(let n=0;n<g.targets.length;n++){
     const target=g.goal;
     g.x=target.x;g.z=target.z;g.v=3;
     if(id==='police'){g.a=target.a;g.v=target.v;g.siren=false}
     if(!g.trail){
       for(let j=0;j<120;j++)g.check(1/60);
       assert.equal(g.stage,n);assert.ok(!g.done);
       if(id==='police')g.siren=true;else g.v=0;
     }
     for(let j=0;j<120&&!g.done&&g.stage===n;j++)g.check(1/60);
   }
   assert.ok(g.done&&g.win,id);g.finish(true);
   assert.equal(s.workWins[i],1);
   assert.equal(s.coins,before+RW.work.catalog[id][1]+25);
   if(g.limit){
     const fail=new RW.City(s,id);fail.t=fail.limit;fail.check(.02);
     assert.ok(fail.done&&!fail.win);assert.equal(s.workWins[i],1);
   }
 }
});
test('V10 manual neutral disconnects, clutch gates shifts and wet roads lose grip',()=>{
 const s=RW.upgrade();s.manualBox=true;s.weather=3;s.period=3;
 const g=new RW.City(s,'roam');
 g.range='D';g.gear=1;g.v=0;
 assert.equal(RW.work.gear(g,-1,false),'clutch');
 assert.equal(RW.work.gear(g,-1,true),'ok');
 RW.work.engage(g,{});assert.ok(g.detached);
 assert.equal(RW.work.gear(g,1,true),'ok');
 RW.work.engage(g,{});assert.ok(!g.detached&&g.gearCap>0);
 RW.work.sky(g);assert.ok(g.dark===1&&g.wet&&g.grip<1);
 g.health=59;RW.work.wear(g);assert.equal(s.wear[s.car],41);
});

test('V10 can complete all five contracts with pedals and steering alone',()=>{
const {heading,dist,angle}=RW.city;
const coords={
 taxi:[[0,-68],[0,-36],[0,-15],[10,-7],[20,0],[112,0],[112,112],[160,112]],
 delivery:[[0,-112],[112,-112],[112,-161],[112,-224],[-112,-224],[-112,-112],[-164,-112],[-224,-112],[-224,112],[160,112]],
 bus:[[2,-136],[1,0],[0,112],[52,112],[112,112],[112,65],[112,-56],[112,-112],[-112,-112],[-112,174]],
 police:[[2.8,-20],[8,-10],[16,0],[7,11],[3,20],[3,112]]
}
for(const mode of RW.work.ids){
 const speed={taxi:9,bus:16,delivery:12,police:12,trail:12}[mode];
 const s=RW.upgrade(),g=new RW.City(s,mode)
 const path=(coords[mode]||[]).map(([x,z])=>({x,z}));
 if(g.trail)path.push(...g.targets)
 const stops=path.map((p,i)=>!g.trail&&mode!=='police'?g.targets.findIndex(t=>dist(t,p)<10):-1)
 let next=0;
 for(let k=0;k<60*160&&!g.done;k++){
  let p=path[next]||g.goal,d=dist(g,p),distToStop=dist(g,g.goal),stopping=stops[next]===g.stage;
  if(!g.trail&&mode!=='police'&&!stopping&&d<Math.max(8,g.v*.85)&&next<path.length-1){next++;p=path[next];stopping=stops[next]===g.stage}
  if(g.trail){next=g.stage;p=path[next]}
  if(mode==='police')p=g.z<-120?{x:2.8,z:-111}:g.x<7?{x:10,z:-114}:g.goal;
  if(mode==='bus'&&next===2&&g.z<11&&g.z>-28)p=g.z<-12?{x:10,z:-8}:g.z<2?{x:13,z:8}:{x:5,z:19}
  let err=angle(heading(g,p)-g.a)
  let cap=(Math.abs(err)>.6?7:speed);
  if(mode==='police')cap=g.x<9?(g.z<-134?27:14):Math.min(16+speed,15+(distToStop-5)*.57)
  else if(stopping)cap=Math.min(cap,distToStop<6?0:Math.sqrt((distToStop-6)*23))
  const steer=RW.clamp(err*2.35,-1,1);
  g.step(1/60,{gas:g.v<cap,brake:g.v>cap+.45,steer})
 }
 assert.ok(g.win,mode);assert.ok(g.prize>0);
}
});
test('V10 trail fleet preference survives a restart',()=>{
 for(const [trailCar,car] of RW.work.trucks.entries()){
   const g=new RW.City(RW.upgrade({trailCar}),'trail');
   assert.equal(g.vehicleName,car);
   assert.equal(g.car[0],car);
 }
});
