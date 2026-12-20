const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(process.argv[2]||'build/PC/Game');
global.window=global;
const noop=()=>{},ctx=new Proxy({},{get:(t,k)=>()=>ctx});
global.document={createElement:()=>({getContext:()=>ctx})};
global.addEventListener=noop;
global.localStorage={getItem:()=>null,setItem:noop};
for(const file of ['vendor/three.min','js/routes13','js/drive13','js/race','js/models','js/concept','js/street','js/optics','js/landscape','js/view','js/city','js/cityview','js/work','js/coachwork','js/tour12']){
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
