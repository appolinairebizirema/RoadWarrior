const fs=require('fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('pc/world25.js','utf8');
const C={},clip=(x,a,b)=>Math.max(a,Math.min(b,x));
const make=(y,s,width=4,x=0)=>({p:[x,0,y],q:[x,20,y+s*20],len:20,x:0,z:1,width});
let pool;
const N={near:()=>pool,nearest:(x,z)=>({gap:0,e:pool[0],h:pool[0].p[2]+z*(pool[0].q[2]-pool[0].p[2])/20})};
new Function('C','N','clip','window',source.slice(source.indexOf('C.surface='),source.indexOf('const base=P',source.indexOf('C.surface='))))(C,N,clip,{});
for(const kind of ['bus','sedan'])for(const grade of [-.23,0,.19]){
 pool=[make(10,grade)];
 const [pitch,y]=C.surface(0,10,6,Math.PI,kind,true);
 assert.ok(Math.abs(y-(10+grade*10))<.001 && Math.abs(Math.tan(pitch)-grade)<.001);
 pool=[make(10,0),make(10.84,0,1,1.7),make(16,0)];
 assert.ok(Math.abs(C.surface(0,10,10,0,kind,true)[1]-10.84)<.001);
}
console.log('Road decks verified: grades, stale heights, tyre overlap, separated bridge');
