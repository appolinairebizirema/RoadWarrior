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
