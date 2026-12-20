const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(process.argv[2]||'build/PC/Game');
global.window=global;
const noop=()=>{},ctx=new Proxy({},{get:(t,k)=>()=>ctx});
global.document={getElementById:noop,createElement:()=>({getContext:()=>ctx})};
global.addEventListener=noop;
global.localStorage={getItem:()=>null,setItem:noop};
for(const file of ['vendor/three.min','js/routes13','js/drive13','js/heights14','js/drive14','js/race','js/models','js/concept','js/street','js/optics','js/landscape','js/view','js/city','js/cityview','js/work','js/coachwork','js/tour12']){
 vm.runInThisContext(fs.readFileSync(file+'.js','utf8'),{filename:file});
}
const s=RW.load();
for(let id=0;id<12;id++){
 const car=RW.coachwork(id,s),u=car.userData.body.userData;
 assert.equal(u.wheels.length,4);assert.equal(u.windows.length,2);assert.ok(u.lid);
 car.traverse(m=>{if(m.geometry)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))});
 console.log(RW.cars[id][0]);
}
for(const [x,z,a,dest] of [[151,-220,-Math.PI/2,14],[115.6,-88,0,1],[24,-115.6,Math.PI/2,11],[-171,-3.6,Math.PI/2,16],[-164,-115.6,Math.PI/2,13]]){
 const g=new RW.City(s,'roam',noop,true);
 Object.assign(g,{x,z,a});g.choose(dest);
 console.log(g.goal.name,g.nav.total,RW.city.fits(x,z,a));
 assert.ok(g.nav.total>0&&RW.city.fits(x,z,a));
 for(let i=0;i<60;i++)g.step(1/60,{gas:true,steer:0});
 assert.ok(g.v>0);
}
for(let i=1;i<=3;i++){
 const g=new RW.Race(s,'free',i,noop);
 for(let j=0;j<120;j++)g.step(1/60,{gas:true,steer:0});
 console.log(g.track[0],g.v);
 assert.ok(g.v>0);
}
for(const name of ['ridge','lens','lighting','detail','verge','citylife'])vm.runInThisContext(fs.readFileSync('js/'+name+'.js','utf8'),{filename:name});
global.innerWidth=1200;global.innerHeight=720;global.devicePixelRatio=1;
document.head={append:noop};document.body={classList:{add:noop,remove:noop}};
const events={};global.addEventListener=(k,f)=>events[k]=f;
THREE.WebGLRenderer=class{constructor(){return new Proxy({extensions:{has:noop},capabilities:{isWebGL2:true,getMaxAnisotropy:()=>4},xr:{},shadowMap:{},getSize:v=>v.set(1200,720),getDrawingBufferSize:v=>v.set(1200,720)},{get:(t,k)=>t[k]??noop})}};
let page='garage',g,view;
RW.tour12.bind(()=>({page,g,view,s,say:noop,snd:{step:noop}}));
view=new RW.View({},s);
RW.tour12.toggle('lid');RW.tour12.toggle('pane');
for(let i=0;i<12;i++){view.setCar(i);view.render(null,i+1,true);assert.notEqual(view.hero.userData.body.userData.lid.rotation.x,0)}
page='play';
g=new RW.City(s,'roam',noop,true);view.render(g,15,false,0);
const press=key=>events.keydown({key,target:{},preventDefault:noop,stopImmediatePropagation:noop});
press('i');assert.ok(RW.tour12.photo());press('Escape');assert.ok(!RW.tour12.photo());
for(let i=1;i<=3;i++){g=new RW.Race(s,'free',i,noop);view.map(i);view.render(g,15+i,false,false)}
console.log('Scene traversal OK')
for(let i=8;i<16;i++){
 const t=RW.tracks[i];assert.ok(t[6]>1000);
 for(let z=0;z<t[6];z+=8)assert.ok(Number.isFinite(RW.roadX(z,t)));
 g=new RW.Race(s,'free',i,noop);
 for(let j=0;j<60;j++)g.step(1/60,{gas:true,steer:0});
 view.map(i);view.render(g,1,false,false);
 console.log(t[0],t[6],g.v)
}
for(let i=8;i<16;i++){
 const track=RW.tracks[i],profile=Heights14[i-8];
 assert.equal(profile.length,RoadLines[i-8].length);
 let previous=V14.altitude(0,track);
 for(let z=0;z<track[6]+500;z++){
  const h=V14.altitude(z,track);
  assert.ok(h>1200&&h<2400&&Math.abs(previous-h)<.161);
  previous=h;
 }
}
g=new RW.Race(s,'free',8,noop);
g.v=18;g.wet=true;g.braking=true;g.grip=.85;
V14.drive(g,.016,{brake:true});assert.ok(g.abs14);
g.braking=false;g.gas=true;g.v=8;V14.drive(g,.016,{});assert.ok(g.tc14);
g.wet=false;const wet=g.water14;V14.drive(g,.016,{});assert.ok(g.water14<wet);
g=new RW.Race(s,'free',8,noop);g.started=true;
for(let i=0;i<90;i++)g.step(1/60,{brake:true,holdReverse:true,steer:0});
assert.ok(g.reverse);
console.log('DEM, braking, grip, drying and reverse OK');
