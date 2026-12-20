'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
for (const name of ['race','city','work']) require('../build/PC/Game/js/'+name+'.js');
test('PC traffic scales on city and highway without rebalancing fixed missions',()=>{
 const at=density=>{
   const s=RW.upgrade({density});
   return [new RW.City(s,'roam').fleet.length,
     new RW.Race(s,'free',0).objects.filter(o=>o.vehicle).length,
     new RW.City(s,'delivery').fleet.length,
     new RW.Race(s,'career',0).objects.filter(o=>o.vehicle).length];
 };
 const normal=at(0),busy=at(1),rush=at(2);
 for (let i=0;i<2;i++)assert.ok(normal[i]<busy[i] && busy[i]<rush[i]);
 assert.deepEqual(normal.slice(2),rush.slice(2));
});
for(const mode of ['roam','free']){
 const fresh=()=>mode==='free'?new RW.Race(RW.upgrade(),mode,0):new RW.City(RW.upgrade(),mode);
 const speed=(throttle,pressure=0)=>{
   const g=fresh();
   for(let i=0;i<60;i++)g.step(1/60,{steer:0,gas:true,throttle});
   if(pressure)for(let i=0;i<12;i++)g.step(1/60,{steer:0,brake:true,pressure});
   return g.v;
 };
 test(mode+' responds to partial trigger travel',()=>{
   assert.ok(speed(.45)>0&&speed(.45)<speed(1));
   assert.ok(speed(1)>speed(1,.5)&&speed(1,.5)>speed(1,1));
 });
}
test('desktop settings and saved frame rate',()=>{
 const s=RW.upgrade({fps:120,density:20});
 assert.equal(s.density,2);assert.equal(s.fps,120);
 assert.equal(s.control,2);assert.equal(s.quality,2);assert.equal(s.mirrors,true);
});

const holding={holdReverse:true,brake:true,pressure:.9};
const advance=(g,input,n)=>{for(let j=0;j<n;j++)g.step(1/60,input)};
for(const mode of ['free','roam','parking','taxi','delivery','bus','police','trail']){
 test(mode+' brakes before backing up and releases into D',()=>{
   const s=RW.upgrade({});
   const g=mode==='free'?new RW.Race(s,mode,0):new RW.City(s,mode);
   if(!g.city)g.z=86;
   g.started=true;g.v=3;
   advance(g,holding,18);assert.ok(!g.reverse);assert.equal(g.v,0);
   const stop=[g.x,g.z];
   advance(g,holding,g.job||g.lesson?88:48);
   assert.ok(g.reverse&&g.backAssist);advance(g,holding,10);
   assert.ok(Math.hypot(g.x-stop[0],g.z-stop[1])>.013);assert.ok(g.v>0);
   advance(g,{holdReverse:true},35);assert.ok(!g.reverse&&!g.backAssist);assert.ok(g.v<.1);
   assert.ok(g.select('R'));advance(g,{holdReverse:true,gas:true},5);
   assert.ok(g.reverse&&g.v>0);
 });
}
test('short stops, handbrake, engine, range, simultaneous keys and opt-out protect D',()=>{
 const g=new RW.City(RW.upgrade({}),'roam');
 for(const i of [{hand:true},{clutch:true},{gas:true},{pressure:.05}]){
    advance(g,{...holding,...i},120);assert.ok(!g.reverse);
 }
 advance(g,holding,41);advance(g,{holdReverse:true},1);advance(g,holding,41);
 assert.ok(!g.reverse);g.s.holdReverse=false;advance(g,holding,165);assert.ok(!g.reverse);
 g.s.holdReverse=true;
 for(const range of ['P','N']){g.select(range);advance(g,holding,110);assert.equal(g.range,range)}
 g.select('D');g.engine=false;advance(g,holding,110);assert.ok(!g.reverse);
});
test('preset and resolution choices survive a reload',()=>{
 for(let p=0;p<=5;p++){
   const s=RW.upgrade({preset:p,displaySize:4,adaptive:false});
   assert.equal(s.preset,p);assert.equal(s.quality,Math.min(p,3));assert.equal(s.displaySize,4);assert.equal(s.adaptive,false);
 }
});
