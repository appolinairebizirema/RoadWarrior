// Uses the same Three.js and game modules as the bundled runtime.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(process.argv[2]||'build/PC/Game');
global.window=global;if(fs.existsSync('js/mobile16.js'))global.mobile16=true;
const noop=()=>{},ctx=new Proxy({},{get:(t,k)=>()=>ctx});
global.document={body:{append:noop},getElementById:noop,createElement:()=>({style:{},getContext:()=>ctx})};
global.addEventListener=noop;
global.localStorage={getItem:()=>null,setItem:noop};
for(const file of ['vendor/three.min','js/routes13','js/drive13','js/heights14','js/drive14','js/race','js/models','js/concept','js/street','js/optics','js/landscape','js/view','js/city','js/cityview','js/work','js/coachwork','js/tour12']){
 vm.runInThisContext(fs.readFileSync(file+'.js','utf8'),{filename:file});
}
for(const name of ['kigali15','network15','parts15','district15'])vm.runInThisContext(fs.readFileSync('js/'+name+'.js','utf8'));
for(const src of ['models/head24',window.mobile16?'models/compact24':'models/long24','js/mesh24'])vm.runInThisContext(fs.readFileSync(src+'.js','utf8'));
for(const name of ['cabin18','lamps17','rides16','life16','streets16','simulator17','scenery21','people21','coach20','fleet19','city19','world25'])vm.runInThisContext(fs.readFileSync('js/'+name+'.js','utf8'),{filename:name});
const N=RW.network15,L=RW.life16,C=RW.cup25;
function create(){
 const game=new RW.Race(RW.load(),'free',0,noop);
 N.start(game);return game;
}
assert.ok(N.roads29().size>1500);
for(const e of N.roads29().values())assert.ok(N.points[N.stopNode(e.pin29)]);
for(let line=0;line<18;line++){
 const a=create(),job=L.service29(line),m=a.world15;
 L.start(a,null,job);const j=m.shift;
 assert.equal(j.number29,31+line);assert.ok(j.price>0);
 for(const id of [j.from,j.to]){
   const b=L.bay28(id,j);
   assert.ok(Number.isFinite(b.a));assert.equal(m.target,id);
   Object.assign(m,{x:b.x,z:b.z,a:b.a,remaining:0});a.v=0;
   m.road=N.nearest(m.x,m.z);j.open27=true;
   for(let k=0;k<3600&&!j.ready27;k++)L.step(a,1/30);
   assert.ok(j.ready27);j.close27=true;
   for(let k=0;k<25;k++)L.step(a,1/30);
   j.signal27=false;
 }
 assert.ok(j.paid);console.log('Line',j.number29,'completed');
}
for(const mode of ['1000 m','Night Rally','Rain Cup','Pursuit']){
 const car=create();C.start(car,[mode,0,3,1]);
 const m=car.world15,c=m.cup;
 assert.equal(m.traffic.length,c.duel?1:7);
 if(mode==='1000 m'){assert.equal(c.finish-c.cars[7].d,1000);assert.ok(c.length>1001)}
 if(mode==='Pursuit')assert.equal(c.cars[6].d-c.cars[7].d,30);
 c.time=1;car.step(1/30,{steer:0});
 if(!c.duel)assert.ok(car.wet);
}
for(const ids of [[5,14,6,3,11,10],[7,8,38,43,45,47],[0,34,49,2,1],[9,4,30,29,12]]){
 for(let i=1;i<ids.length;i++)assert.ok(Number.isFinite(N.route(ids[i]).cost[N.stops[ids[i-1]]]));
}
console.log('V30 races and directed tour links passed');
for(const mode of ['800 m','Drift','Time Trial','Endurance']){
 const car=create(); C.start(car,[mode,0,3,1]);
 const m=car.world15,c=m.cup,r=c.cars[7];
 assert.equal(m.traffic.length,mode==='800 m'?1:mode==='Endurance'?7:0);
 if(mode==='800 m')assert.equal(c.finish-r.d,800);
 if(mode==='Endurance'){
   assert.equal(c.laps,2);c.time=1;r.d=c.length;
   for(let k=0;k<95;k++)car.step(1/30,{steer:0});
   assert.ok(c.serviced&&c.fuel===100);
 }
 if(c.solo){
   c.time=12;r.done=true;car.step(1/30,{steer:0});
   assert.equal(c.result,'FINISH');assert.ok(Number.isFinite(L.wallet.records29[c.key29]));
 }
}
console.log('V29 services, street index, endurance pit and solo records passed');
// Leaving an intermediate stop must not send a long coach straight
// back down the same lane. Check both sides of each directed transfer.
const line=[5,14,6,3,1,10];
for(const id of [2,14]){
 const tree=N.route(id);
 assert.equal(tree.next[N.stops[5]],35261);
 assert.equal(tree.next[35261],35262);
 assert.equal(tree.next[35262],60196);
 const p=N.points[35260],q=N.points[35259];
 const m={target:id,shift:{line27:[]},road:N.nearest(.95*p[0]+.05*q[0],.95*p[1]+.05*q[1])};
 N.gps(m);assert.deepEqual(m.path.slice(0,4),[35260,35261,35262,60196]);
}
assert.equal(N.route(14).next[35261],35262);
for(let i=1;i<line.length-1;i++){
 const tree=N.route(line[i]),end=N.stops[line[i]];
 let n=N.stops[line[i-1]],remaining=N.points.length;
 while(tree.next[n]!==end&&remaining-->0){n=tree.next[n];assert.ok(n>=0)}
 assert.ok(remaining>0);
 assert.notEqual(n,N.route(line[i+1]).next[end]);
}
for(const {nodes} of City19[5])assert.ok(nodes.every((n,k)=>!k||nodes[k-1]!==nodes[k+1]));
const g=create(),m=g.world15;
L.start(g,null,L.express27());
const j=m.shift;
const step=()=>L.step(g,1/30);
for(const id of [5,14,6,3,1,10]){
 assert.equal(m.target,id);
 assert.ok(Number.isFinite(m.remaining));
 console.log(N.names[id],Math.round(m.remaining));
 // Isolate stop handling from travel. Never teleport in the playable version.
 N.reset(m,id);m.remaining=0;g.v=0;
 const b=L.bay28(id);
 m.a=b.a+Math.PI;j.open27=true;step();assert.ok(!j.open27);
 m.a=b.a;m.x+=2*Math.cos(b.a);m.z+=2*Math.sin(b.a);
 assert.ok(L.parking28(g));
 m.x=b.x;m.z=b.z;assert.equal(L.parking28(g),'');
 step();assert.ok(['pickup','ride'].includes(j.stage));
 j.open27=true;
 for(let k=0;k<3000&&!j.ready27;k++)step();
 assert.ok(j.ready27);
 j.close27=true;
 for(let k=0;k<25;k++)step();
 if(id===10)assert.equal(j.stage,'done');
 else {assert.ok(j.signal27);j.signal27=false}
}
assert.ok(j.paid&&j.reward>0);
const cash=L.wallet.cash;step();assert.equal(cash,L.wallet.cash);
assert.equal(N.stops.length,294);
const junctions=N.crossings33();assert.ok(junctions.length>0);
for(const [label,id] of junctions)assert.ok(label.includes(' × ')&&N.points[N.stopNode(id)]);
for(const type of ['Kigali 24H','Taxi Cup','Street Masters','Police Pursuit Pro']){
 const a=create();C.start(a,[type,0,3,1]);const m=a.world15,c=m.cup;
 if(type==='Kigali 24H')assert.ok(c.laps===4&&c.endurance31);
 if(type==='Police Pursuit Pro')assert.ok(m.traffic.length===3&&m.traffic.every(o=>o.rescue));
 if(type==='Taxi Cup')assert.ok(m.traffic.every(o=>o.kind==='taxi'));
 c.time=1;for(let i=0;i<150;i++)a.step(1/30,{steer:0});
 assert.ok(c.cars.every(o=>Number.isFinite(o.x)&&Number.isFinite(o.v)));
}
console.log('V33 race grids and junction index passed',junctions.length);
for(const size of [12,16,20,24,30,32]){
 const a=create();C.start(a,['Grand Prix '+size,0,3,1]);
 const m=a.world15,c=m.cup;assert.equal(c.cars.length,size);assert.equal(m.traffic.length,size-1);
 c.time=1;
 for(let j=0;j<140;j++)a.step(1/30,{steer:0});
 assert.equal(c.cars[7].d,1.4);
 assert.ok(c.cars.every(o=>Number.isFinite(o.x)&&Number.isFinite(o.y)));
 assert.ok(c.cars[0].d>100);
}
for(const id of [5,0,49]){
 const tree=N.route(id,2);assert.ok(tree.cost.every(Number.isFinite));
}
console.log('V32 extended starts and terrain-aware GPS passed');
for(const id of [0,5,7,43,49]){
 const {next,cost}=N.route(id,true);let n=N.stops[6],d=0;
 for(let j=0;j<N.points.length&&n!==N.stops[id];j++){
   const e=N.adj[n].find(o=>o.to===next[n]);assert.ok(e);n=e.to;d+=e.len;
 }
 assert.equal(n,N.stops[id]);assert.ok(Math.abs(d-cost[N.stops[6]])<.01);
}
for(const type of ['2000 m','Qualifying','Grid Final','Police Pursuit','Endurance Pro','Kigali Midnight','Rain Championship']){
 const a=create();C.start(a,[type,0,5,1]);const c=a.world15.cup;c.time=1;
 if(type==='2000 m')assert.equal(c.finish-1.4,2000);
 if(type==='Police Pursuit')assert.ok(c.cars[6].rescue);
 if(type==='Qualifying'){assert.ok(c.solo);c.cars[7].done=true}
 if(type==='Grid Final')assert.equal(c.grid31,0);
 if(type==='Endurance Pro'){
   assert.equal(c.laps,5);
   for(let k=1;k<5;k++){
     c.cars[7].d=c.length*k;c.lastD=c.cars[7].d;
     for(let f=0;f<96;f++)a.step(1/30,{steer:0});
     assert.ok(c.serviced);assert.ok(Math.abs(c.pitAt31-c.length*k)<.01);
     c.cars[7].d+=45;a.step(1/30,{steer:0});
   }
 }
 a.step(1/30,{steer:0});
 if(type==='Rain Championship')assert.equal(a.sky,3);
 if(type==='Kigali Midnight')assert.equal(a.dark,1);
}
console.log('V31 main roads, qualifying grid, weather and four pit stops passed');
for(let k=0;k<18;k++){
 const a=create();C.start(a,['Sprint',k,3,1]);const c=a.world15.cup;
 assert.ok(c.nodes.slice(1).every((n,i)=>N.adj[c.nodes[i]].some(e=>e.to===n)));
 const origin=c.cars[7].d;
 for(let f=0;f<135;f++)a.step(1/30,{steer:0});
 assert.equal(c.cars[7].d,origin);
 console.log(c.title,Math.round(c.length),c.cars.length);
}
function stop(bus){
 const a=create(),w=a.world15;
 if(bus)w.fleet={kind:'bus'};
 a.v=12;
 for(let i=0;i<80&&a.v>.1;i++)a.step(1/60,{brake:true,pressure:1});
 return a.v;
}
assert.ok(stop(true)>stop(false));
console.log('V27 stop handling, directed routes, stationary starts and braking passed');
for(const name of ['ridge','lens','lighting','detail','verge','citylife'])vm.runInThisContext(fs.readFileSync('js/'+name+'.js','utf8'),{filename:name});
global.innerWidth=1200;global.innerHeight=720;global.devicePixelRatio=1;
document.head={append:noop};document.body={append:noop,classList:{add:noop,remove:noop}};
const events={};global.addEventListener=(k,f)=>events[k]=f;
THREE.WebGLRenderer=class{constructor(){return new Proxy({extensions:{has:noop},capabilities:{isWebGL2:true,getMaxAnisotropy:()=>4},xr:{},shadowMap:{},getSize:v=>v.set(1200,720),getDrawingBufferSize:v=>v.set(1200,720)},{get:(t,k)=>t[k]??noop})}};
vm.runInThisContext(fs.readFileSync('js/live15.js','utf8'));
const s=g.s;
V13.maps.pano13={value:new THREE.Texture()};
s.mint14=false;
const view=new RW.View({},s);
RW.tour12.bind(()=>({page:'play',g,view,s,say:noop,snd:{step:noop}}));
for(const id of [3,11,6,10,12,5]){
 const a=create(),w=a.world15;N.reset(w,id);
 view.render(a,1);
 if(id!==5){
   const building=view.district15.group.getObjectByName('Kigali27-'+id);
   assert.ok(building);
   building.traverse(o=>{if(o.geometry)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))});
 }
}
console.log('Landmark geometry OK');
// Only the left wheels approach the shoulder. Verify damping and settling
// independently of frame rate and check both axles on the speed hump.
for(const rate of [30,60,120]){
 const a=create(),w=a.world15;
 w.road={e:{x:0,z:-1,p:[0,0],width:3.1,kind:1,len:40,id:7}};
 w.a=0;w.x=-2.76;w.z=-10;
 for(let n=0;n<rate;n++)N.springs27(a,1/rate);
 const s=w.springs27;
 assert.ok(s[0].y-s[2].y>.04&&s[1].y-s[3].y>.04);
 w.x=0;w.z=-17.8;
 for(let n=0;n<rate;n++)N.springs27(a,1/rate);
 assert.ok(s[0].y-s[1].y>.04&&s[2].y-s[3].y>.04);
 assert.ok(s.every(p=>Math.abs(p.v)<.001&&Math.abs(p.y-p.target)<.001));
}
{
 const a=create(),w=a.world15;
 L.start(a,view,L.express27());
 for(let n=0;n<540;n++){
   a.step(1/60,{steer:0,gas:w.remaining>3&&a.v<2.2,brake:w.remaining<3,pressure:1});
   if(w.remaining<=3.6&&a.v<.12)break;
 }
 assert.ok(w.remaining<=3.6&&a.v<.12&&!w.assist);
 w.hide27=true;view.render(a,1);assert.ok(view.bay27.visible);
 const j=w.shift;
 j.open27=true;
 for(let n=0;n<240;n++)L.step(a,1/30);
 view.render(a,2);assert.equal(j.stage,'enter');
 L.checkpoint(w);const saved=L.wallet.last,b=create();L.start(b,null,saved,true);
 assert.equal(b.world15.shift.timer,j.timer);
 assert.equal(b.world15.target,5);
 for(const phase of ['exit','enter']){
   j.stage=phase;j.timer=2.2;j.exchange=phase==='enter';j.transfer=14;
   N.reset(w,14);w.target=14;L.checkpoint(w);
   const other=create();L.start(other,null,L.wallet.last,true);
   assert.equal(other.world15.target,14);
   assert.equal(other.world15.shift.timer,2.2);
 }
}
console.log('Wheel contacts, platform approach, boarding and transfer resume passed');

// Extended offline regression. This input generator is never bundled into the game.
// Use an unmodified car and slow down before sharp turns on every Sprint.
if(process.argv.includes('--races')){
 for(const difficulty of [1,0,2])for(let route=0;route<7;route++){
   const car=create();
   C.start(car,['Sprint',route,3,difficulty]);
   const c=car.world15.cup,r=c.cars[7];
   let previous=0,stalled=0;
   for(let tick=0;tick<c.finish*6&&!c.result;tick++){
     const p=C.sample(c,Math.min(c.finish-.01,r.d+6));
     const delta=Math.atan2(p.x-r.x,r.z-p.z)-r.yaw;
     const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
     const target=Math.abs(angle)>.46?3.2:7;
     car.step(1/30,{steer:RW.clamp(2.75*angle,-1,1),gas:r.v<target,brake:r.v>target+1});
     if(tick%150===0){
       stalled=r.d-previous<.75?stalled+1:0;previous=r.d;
       assert.ok(stalled<3,c.title+' stalled near '+Math.round(r.d)+' m');
     }
   }
   assert.equal(c.result,'FINISH',c.title);
   console.log(c.title,'finished',Math.round(r.d),'m, difficulty',difficulty);
 }
}

for(let id=0;id<N.stops.length;id++){
 if(id===5)continue;
 for(const p of L.waitingArea27(id)){
   const road=N.nearest(p.x,p.z);
   assert.ok(road.gap>=road.e.width+.54,'Waiting passenger on road at '+N.names[id]);
 }
}
let labels=0;
view.district15.group.traverse(o=>{
 if(!o.userData.label15)return;
 const {position:p,uv}=o.geometry.attributes;
 assert.equal(p.count,8);
 assert.ok(p.getX(1)>p.getX(0)&&p.getX(5)<p.getX(4));
 assert.equal(uv.getX(0),uv.getX(4));labels++;
});
assert.ok(labels>0);
console.log('Waiting areas and double-sided signs passed');
const boards=Object.values(City19[6]).flat();
for(const id of [14,6,3,1,10])assert.ok(boards.some(p=>p[4]===id));
for(const n of [27,31,32,33,34])assert.ok(boards.some(row=>row[7]===n));
for(const [x,y,z,yaw,id,turn,d] of boards){
 assert.ok([x,y,z,yaw,d].every(Number.isFinite)&&d>0);
 const road=N.nearest(x,z);
 assert.ok(road.gap>road.e.width);
}
{
 const a=create(),m=a.world15;
 L.start(a,view,L.express27());
 for(const id of [3,10,11,6,12]){
   m.target=id;N.reset(m,id);
   m.look27=id;m.cam=0;
   const saved=[m.x,m.z,m.a];
   view.render(a,2);
   assert.deepEqual([m.x,m.z,m.a],saved);
   assert.equal(m.look27,id);
   assert.ok(view.camera.matrixWorld.elements.every(Number.isFinite));
   a.v=1;view.render(a,3);assert.equal(m.look27,undefined);a.v=0;
 }
}
console.log('Direction signs and stationary views passed',boards.length);
const interior=RW.parts24(window.mobile16?'compact':'long');
for(const key of ['fabric','welt','trim']){
 const part=interior[key];assert.ok(part.p.length>1000);
 assert.ok(part.p.every(Number.isFinite)&&part.i.every(i=>i<part.p.length/3));
}
for(const id of [5,6,8,9,10,3,1,14]){
 const p=N.points[N.stops[id]],h=RW.terrain27(p[0],p[1]);
 assert.ok(Number.isFinite(h)&&Math.abs(h-p[2])<20);
 for(const edge of [-80,0,80]){
   const x=Math.floor(p[0]/80)*80+edge;
   assert.ok(Math.abs(RW.terrain27(x-.001,p[1])-RW.terrain27(x+.001,p[1]))<.05);
 }
}
vm.runInThisContext(fs.readFileSync('js/station27.js','utf8'));
assert.ok(Buffer.from(Station27,'base64').length>40000);
console.log('Terrain seams, integrated GLB cushions and terminal sample passed');
