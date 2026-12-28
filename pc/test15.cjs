const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(process.argv[2]||'build/PC/Game');
global.window=global;if(fs.existsSync('js/mobile16.js'))global.mobile16=true;
const noop=()=>{},ctx=new Proxy({},{get:(t,k)=>()=>ctx});
global.document={getElementById:noop,createElement:()=>({style:{},getContext:()=>ctx})};
global.addEventListener=noop;
global.localStorage={getItem:()=>null,setItem:noop};
for(const file of ['vendor/three.min','js/routes13','js/drive13','js/heights14','js/drive14','js/race','js/models','js/concept','js/street','js/optics','js/landscape','js/view','js/city','js/cityview','js/work','js/coachwork','js/tour12']){
 vm.runInThisContext(fs.readFileSync(file+'.js','utf8'),{filename:file});
}
for(const name of ['kigali15','network15','parts15','district15'])vm.runInThisContext(fs.readFileSync('js/'+name+'.js','utf8'));
for(const src of ['models/head24',window.mobile16?'models/compact24':'models/long24','js/mesh24'])vm.runInThisContext(fs.readFileSync(src+'.js','utf8'));
for(const name of ['cabin18','lamps17','rides16','life16','streets16','simulator17','scenery21','people21','coach20','fleet19','city19','world25'])vm.runInThisContext(fs.readFileSync('js/'+name+'.js','utf8'),{filename:name});
// Last sampled latitude can round past the last control point on every detail setting.
for(const street of [false,true])for(let variant=0;variant<10;variant++){
 const person=RW.person21(new THREE.Group(),variant,false,false,street);
 if(!street)assert.ok(person.root.userData.face24);
 const geo=person.root.children[0].geometry;
 const pos=geo.attributes.position,skin=geo.attributes.skinIndex;
 for(let i=0;i<pos.count;i++){
   assert.ok(Number.isFinite(pos.getY(i)));
   if(skin.getX(i)===2){
     assert.ok(Math.abs(pos.getX(i))<.17,'Head width outside rig limits');
     assert.ok(Math.abs(pos.getZ(i))<.24,'Head depth outside rig limits');
   }
 }
}
console.log('V24 passenger and street head profiles within bounds');
const N=RW.network15;
for(let id=0;id<N.stops.length;id++)assert.ok(N.route(id).cost.every(Number.isFinite));
console.log(N.edges.reduce((sum,e)=>sum+e.len,0),'metres');
const g=new RW.Race(RW.load(),'free',0,noop),m=N.start(g);
assert.ok(N.names.length>101&&N.names.length===N.stops.length);
for(let i=101;i<N.stops.length;i++){
 const id=N.stops[i];
 assert.ok(N.adj[id].length===2&&N.edges.some(e=>e.a===id&&!e.one&&N.names[i].endsWith(e.name)));
}
assert.ok(N.route(53).cost[N.stops[0]]<110);
for(const id of [53,0,1,2,3,14,5,6,7,18]){
 m.target=id;N.gps(m);m.testRoute26=true;m.assist=true;m.arrived=false;
 for(let i=0;i<270000&&m.assist;i++)g.step(1/30,{steer:0,gas:false,brake:false});
 assert.ok(m.arrived,JSON.stringify([m.remaining,g.t,g.v,m.fuel,m.path.slice(0,4)]));console.log(N.names[id],Math.round(m.remaining),'m');
}
THREE.TextureLoader.prototype.load=()=>new THREE.Texture();
if(fs.existsSync('models/traffic19.js')){
 vm.runInThisContext(fs.readFileSync('models/traffic19.js','utf8'));
 for(let i=0;i<8;i++){
   const geo=RW.trafficAsset19(i).geometry;
   const {position,normal,uv}=geo.attributes;
   assert.equal(position.count,normal.count);assert.equal(position.count,uv.count);
   assert.ok(geo.index.count>30000&&geo.index.array.every(n=>n<position.count));
   assert.ok(position.array.every(Number.isFinite));assert.ok(uv.array.every(Number.isFinite));
 }
 console.log('All eight indexed traffic models decoded');
}
for(let i=0;i<12;i++){
 vm.runInThisContext(fs.readFileSync('models/body'+i+'.js','utf8'));
 const body=V14.car(i,RW.load()).userData.body,u=body.userData;
 for(const lamp of [u.optics17.head,u.optics17.tail]){
   const sides=new Set(body.children.filter(c=>c.material===lamp&&c.name==='Lens17').map(c=>Math.sign(c.geometry.attributes.position.getX(0))));
   assert.equal(sides.size,2,'Missing left or right lamp on car '+i);
 }
 assert.ok(u.cabin18.root.children.length>=5);
 assert.ok(u.glass18.transparent&&!u.glass18.depthWrite);
 assert.equal(u.cabin18.needles.length,2);
 u.cabin18.update({steering:.5,v:11,rpm:2000});assert.ok(u.cabin18.wheel.rotation.z<0);
 assert.ok(u.optics17);u.setLights17({reverse:true,braking:true,steering:1},.1);assert.equal(u.optics17.reverse.color.getHex(),0xf5ffff);assert.equal(u.optics17.right.color.getHex(),0xffa315);assert.equal(u.wheels.length,4);assert.equal(u.doors.length,2);
 console.log(i,u.parts15.join(','));
 if([1,2,6,9,10,11].includes(i)){
   assert.equal(u.rearDoors30.length,2);
   for(const door of u.rearDoors30)assert.ok(door.children[0].geometry.index.count>0);
 }
 assert.ok(u.parts15.every(n=>n>0));
}
for(let style32=1;style32<=12;style32++){
 RW.life16.wallet.parts29={0:{style32}};
 const hero=V14.car(0,{...RW.load(),mint14:true}),u=hero.userData.body.userData;
 assert.equal(u.style32,style32);assert.equal(u.wheels.length,4);
 assert.ok(u.cabin18&&u.boot&&u.lid&&u.doors.length===2);
 hero.traverse(o=>{if(o.geometry)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))});
 console.log('V32 body',RW.styles32[style32],u.parts15.join(','));
}
delete RW.life16.wallet.parts29;
for(const name of ['ridge','lens','lighting','detail','verge','citylife'])vm.runInThisContext(fs.readFileSync('js/'+name+'.js','utf8'),{filename:name});
global.innerWidth=1200;global.innerHeight=720;global.devicePixelRatio=1;
document.head={append:noop};document.body={append:noop,classList:{add:noop,remove:noop}};
const events={};global.addEventListener=(k,f)=>events[k]=f;
THREE.WebGLRenderer=class{constructor(){return new Proxy({extensions:{has:noop},capabilities:{isWebGL2:true,getMaxAnisotropy:()=>4},xr:{},shadowMap:{},getSize:v=>v.set(1200,720),getDrawingBufferSize:v=>v.set(1200,720)},{get:(t,k)=>t[k]??noop})}};
vm.runInThisContext(fs.readFileSync('js/live15.js','utf8'));
const s=g.s;
V13.maps.pano13={value:new THREE.Texture()};
s.mint14=true;
const view=new RW.View({},s);
RW.tour12.bind(()=>({page:'play',g,view,s,say:noop,snd:{step:noop}}));
for(let i=0;i<6;i++){
 m.cam=i;view.render(g,i+1);
 assert.ok(view.camera.matrixWorld.elements.every(Number.isFinite));
}
for(let i=0;i<N.stops.length;i++){
 N.reset(m,i);view.render(g,11+i);
}
const vip=RW.life16.ride({...RW.life16.offer('taxi',5,6),vip:true});
assert.equal(vip.userData.body.userData.mint,2);
const pin=-1-N.edges[123].b;
N.reset(m,0);m.target=pin;N.gps(m);
assert.equal(m.path.at(-1),N.stopNode(pin));
assert.ok(N.label(pin));
N.reset(m,pin);assert.equal(m.remaining,0);
console.log('All destinations and cameras rendered with test renderer');
const mobile16Value=()=>window.mobile16?22:50;
const L=RW.life16;L.wallet.clean=14;
for(const [k,from,to] of [['taxi',5,15],['moto',0,1],['bus',7,18],['bus',5,1],['delivery',6,14]]){
 const game=new RW.Race(s,'free',0,noop),world=N.start(game),stages=new Set();
 L.start(game,view,L.offer(k,from,to));world.testRoute26=true;world.assist=true;
 const j=world.shift,cash=L.wallet.cash;
 if(k==='bus'){
   const coach=view.hero.userData.body.userData;
   assert.equal(coach.wheels.length,4);assert.ok(coach.coach20);
   assert.equal(coach.ext24,window.mobile16?0:3.51);
   const shell=view.hero.getObjectByName('Metro24-paint').geometry;
   shell.computeBoundingBox();assert.ok(shell.boundingBox.max.z>4.16+coach.ext24);
   assert.ok(coach.actors.every(a=>a.seat[2]<coach.exit23.position.z));
   assert.equal(coach.actors.length,mobile16Value());
   assert.equal(new Set(coach.actors.map(a=>a.seat.join())).size,mobile16Value());
   assert.equal(j.tickets.length,mobile16Value());
   for(const a of coach.actors)assert.ok(a.root.children[0].isSkinnedMesh);
   assert.ok(coach.second21&&coach.exit23);
   for(const stage of ['enter','exit']){
     const saved=j.stage;j.stage=stage;j.timer=3.1;view.render(game,1);
     assert.equal(coach.exit23.position.z<3+coach.ext24,stage==='exit');
     assert.equal(coach.gate.position.z< -4,stage==='enter');
     j.stage=saved;j.timer=0;
   }
   world.orbit22=true;
   game.reverse=true;view.render(game,1);
   assert.ok(view.camera.position.toArray().every(Number.isFinite));game.reverse=false;
   game.wet=true;view.render(game,2);game.wet=false;
   assert.ok(world.water22>0);
   for(const cam of [0,1,2,3,4,5,6]){world.cam=cam;view.render(game,1);assert.ok(view.camera.position.toArray().every(Number.isFinite))}
   world.cam=0;
 }
 for(let i=0;i<210000;i++){
   game.step(1/30,{steer:0,gas:false,brake:false});
   if(!stages.has(j.stage)||Math.abs(j.timer-3.1)<.005){
     stages.add(j.stage);if(j.stage==='ride')world.cam=6;
     view.render(game,game.t);
     view.hero.updateMatrixWorld();
     view.hero.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
   }
   if(j.stage==='done')break;
 }
 console.log(k,game.t,j.stage,world.remaining,j.reward);
 assert.deepEqual([...stages],['pickup','enter','ride','exit','done']);
 if(k==='bus'&&from===5){
   assert.equal(j.refilled,true);assert.ok(j.refill>0);
   assert.ok(j.tickets.every(t=>t.stop===j.to));assert.equal(j.dropped,0);
 }
 assert.equal(L.wallet.cash,cash+j.reward);
 assert.ok(j.score>=0&&j.score<=100);
 for(let i=0;i<12;i++)game.step(.016,{});
 assert.equal(L.wallet.cash,cash+j.reward);
 assert.ok(j.score>=0&&j.score<=100);
}
{
 const game=new RW.Race(s,'free',0,noop),world=N.start(game);
 L.free(game,view);assert.equal(view.hero.userData.body.userData.mint,1);
 L.walk(game);assert.ok(world.foot);
 const x=world.foot.x,z=world.foot.z;
 for(let i=0;i<15;i++)game.step(1/30,{gas:true,steer:.1});
 assert.ok(Math.hypot(world.foot.x-x,world.foot.z-z)>1);
 view.render(game,game.t);L.walk(game);assert.ok(!world.foot);
 L.start(game,view,L.offer('delivery',6,14));assert.equal(view.hero.userData.body.userData.mint,10);
 game.t=90;L.step(game,.01);game.t=96;L.step(game,.01);
 const save=L.wallet.last;game.t=0;L.start(game,view,save,true);
 world.x+=5;game.t=6;L.step(game,.01);assert.equal(world.x,L.wallet.last.saved[0]);
 console.log('V24 interiors, glass, GLBs, walk, re-entry and resume checkpoint verified');
}
{
 const w=L.wallet;
 w.clean=0;w.origin=5;w.trips=0;
 for(const k of ['taxi','moto','bus','delivery']){
   for(let r=0;r<10;r++){
     w.clean=r*2;
     for(let i=0;i<N.stops.length;i++){
       w.origin=i;const offer=L.dispatch(k);
       assert.ok(offer.d>0&&offer.d<=[2500,5000,9000,15000,18000,21000,25000,Infinity,Infinity,Infinity][r]);
       assert.notEqual(offer.from,offer.to);
     }
   }
 }
 w.clean=0;w.origin=5;
 const j=L.dispatch('taxi');
 assert.ok(!L.scoreTrip({...j,autoMetres:j.d},0));
 assert.ok(!L.scoreTrip({...j,manualMetres:j.d,harsh:6},0));
 assert.ok(!L.scoreTrip({...j,manualMetres:j.d,fines:1},0));
 assert.ok(!L.scoreTrip({...j,manualMetres:j.d},10));
 for(let k=1;k<=18;k++){assert.ok(L.scoreTrip({...j,manualMetres:j.d},0));assert.equal(L.level(),Math.floor(k/2))}
 console.log('V24 all dispatch tiers and safe driving tested');
}
// Independent test driver. Only the normal input interface is used.
for(const type of ['400 m','Sprint','Circuit','Elimination','Championship']){
 const game=new RW.Race(RW.load(),'free',0,noop),world=N.start(game);
 RW.cup25.start(game,[type,0,3,0]);
 const c=world.cup,r=c.cars[7];
 assert.equal(world.traffic.length,type==='400 m'?1:7);
 if(type==='400 m')for(const o of c.cars.filter(o=>!o.out))assert.equal(c.finish-o.d,400);
 for(let i=0;i<(type==='Sprint'?30000:type==='400 m'?4200:295)&&!c.result;i++){
   const p=RW.cup25.sample(c,Math.min(c.finish-.01,r.d+6));
   // A head-to-head launch must hold the starting lane before merging.
   if(type==='400 m'&&r.d<28){
     const q=RW.cup25.sample(c,r.d+7),a=Math.atan2(q.x-p.x,p.z-q.z);
     p.x+=1.42*Math.cos(a);p.z+=1.42*Math.sin(a);
   }
   const delta=Math.atan2(p.x-r.x,r.z-p.z)-r.yaw;
   const steer=RW.clamp(2.75*Math.atan2(Math.sin(delta),Math.cos(delta)),-1,1);
   // Brake for tight turns, as in the seven-course regression driver.
   // Keep the same time limit, finish requirement and manual input path.
   const turn=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)));
   const target=turn>.46?3.2:7;
   game.step(1/30,{steer,gas:r.v<target,brake:r.v>target+1});
   if(i===110||i===140){
     const rivals=c.cars.slice(0,7).filter(o=>!o.out);
     assert.equal(rivals.length,type==='400 m'?1:7);
     for(const o of rivals){
       assert.ok(Number.isFinite(o.yaw)&&Number.isFinite(o.v));
       assert.ok(o.d>1.4+(type==='400 m'?0:(7-o.j)*5.15),'rival failed to launch '+o.name);
     }
   }
 }
 console.log('Manual',type,c.length,c.result,c.rank,c.time,r.d);
 if(type==='400 m'||type==='Sprint'){
  assert.equal(c.result,'FINISH');assert.ok(c.prize>0&&c.frames.length>25);
 }else assert.ok(r.d>25);
}
for(let route=0;route<7;route++){
 const game=new RW.Race(RW.load(),'free',0,noop),world=N.start(game);
 RW.cup25.start(game,['Circuit',route,3,1]);
 const {nodes,cars}=world.cup;
 assert.equal(nodes[0],nodes.at(-1));
 assert.ok(nodes.slice(1).every((n,i)=>N.adj[nodes[i]].some(e=>e.to===n)));
 const yaw=cars[7].yaw;
 for(let i=0;i<1000;i++)game.step(1/30,{gas:true,steer:0});
 assert.equal(cars[7].yaw,yaw);
 assert.ok(cars[7].d<world.cup.length);
 assert.equal(RW.cup25.reset,undefined);
 const fresh=N.start(game);
 RW.cup25.start(game,['Circuit',route,3,1]);
 const driver=fresh.cup.cars[7];fresh.cup.time=0;game.steering=0;
 const before=driver.yaw;
 for(let i=0;i<14;i++)game.step(1/30,{gas:true,steer:1});
 assert.ok(driver.yaw>before);
 console.log('Verified manual steering and directed route',world.cup.title);
}
// Leave the lane, coast to a stop, then reverse back using only pedal and wheel input.
{
 const game=new RW.Race(RW.load(),'free',0,noop),m=N.start(game);
 RW.cup25.start(game,['Sprint',5,3,1]);
 const c=m.cup,r=c.cars[7];c.time=0;
 for(let i=0;i<210&&!c.offRoad;i++)game.step(1/60,{gas:true,steer:1});
 assert.ok(c.offRoad,'test car must reach the shoulder');
 for(let i=0;i<190;i++)game.step(1/60,{steer:0});
 const stopped=[r.x,r.z,r.yaw],at=c.time;
 for(let i=0;i<240;i++)game.step(1/60,{steer:-1});
 assert.deepEqual([r.x,r.z,r.yaw],stopped);
 assert.ok(Math.abs(c.time-at-4)<.001);
 for(let i=0;i<180&&c.offRoad;i++)game.step(1/60,{brake:true,steer:0});
 assert.ok(game.reverse&&!c.offRoad,'manual reverse must return from shoulder');
 console.log('No auto recovery, no reset penalty, reverse re-entry verified');
}
// Recreate a boxed-in car on the narrow Nyabugogo service road. A stopped
// lead car cannot advance, so two following drivers must make space safely.
{
 const game=new RW.Race(RW.load(),'free',0,noop),m=N.start(game),C=RW.cup25;
 const a=35259,b=35260,p=N.points[a],q=N.points[b],len=N.dist(p,q),dx=(q[0]-p[0])/len,dz=(q[1]-p[1])/len;
 const pos=d=>({x:p[0]+dx*d-dz*3.1*.48,z:p[1]+dz*d+dx*3.1*.48,yaw:Math.atan2(dx,-dz)});
 const vehicle=d=>({...pos(d),d,a,b,width:3.1,y:p[2],v:0,turns:0,stop:60,kind:'sedan'});
 Object.assign(m,pos(21));m.a=m.yaw;m.road=N.nearest(m.x,m.z);m.h=m.road.h;
 m.pool=[];m.scan=600;m.traffic=[vehicle(27),vehicle(15),vehicle(9)];
 const start=[m.x,m.z,m.a];
 for(let i=0;i<240;i++){
   game.step(1/60,{steer:0,brake:false,gas:false});
   assert.ok(!m.traffic.some(o=>o&&C.overlap(o,C.body(m))));
   assert.ok(!C.overlap(m.traffic[1],m.traffic[2]));
 }
 assert.deepEqual([m.x,m.z,m.a],start);
 assert.ok(C.clearance(m.traffic[1],C.body(m))>4,'rear car must make space');
 assert.ok(m.traffic[2].d<8,'the queue must give way too');
 console.log('Nyabugogo queue cleared',C.clearance(m.traffic[1],C.body(m)).toFixed(2),'m without moving player');
}
