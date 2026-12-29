const fs=require('fs'),clip=(x,a,b)=>Math.max(a,Math.min(b,x)),R={clamp:clip};
global.window=global;require('../build/PC/Game/js/kigali15.js');
const src=fs.readFileSync('./build/PC/Game/js/network15.js','utf8');
const N=new Function('R',src.slice(src.indexOf('const [points'),src.indexOf('// Cache a reverse'))+'return {edges,near,nearest}')(R);
function surface(v){
 const C={},src=fs.readFileSync('pc/world25.js','utf8');
 new Function('C','N','clip',src.slice(src.indexOf('C.surface='),src.indexOf('const base=P',src.indexOf('C.surface='))))(C,N,clip);
 return C.surface;
}
const tests=[surface(41)],fail=[0],cap=[0];let total=0,peak=[0];
for(let j=0;j<N.edges.length;j+=7){
 const e=N.edges[j],t=Math.min(1.1,e.len/2),x=e.p[0]+t*e.x-e.z*1.32,z=e.p[1]+t*e.z+e.x*1.32,h=N.nearest(x,z).h;
 const pool=N.near(x,z);let high=[0,0],rim=[0,0];total++;
 const rows=tests.map(fn=>fn(x,z,h,e.angle,'sedan',true));
 for(const l of [-1.42,0,1.42])for(const w of [-.87,.87]){
  let y=-Infinity,r=-Infinity;
  for(const b of pool){
   const dx=x+l*e.x-w*e.z-b.p[0],dz=z+l*e.z+w*e.x-b.p[1],u=dx*b.x+dz*b.z;
   if(Math.abs(dx*b.z-dz*b.x)>b.width)continue;
   const k=clip(u,0,b.len);
   if((dx-k*b.x)**2+(dz-k*b.z)**2>b.width**2)continue;
   const v=b.p[2]+(b.q[2]-b.p[2])*k/b.len;
   if(v>h+2.35)continue;
   r=Math.max(r,k===u?v:v-.19*Math.hypot(dx-k*b.x,dz-k*b.z));
   if(k===u)y=Math.max(y,v)
  }
  rows.forEach(([pitch,b],i)=>{high[i]=Math.max(high[i],y-b-l*Math.tan(pitch));rim[i]=Math.max(rim[i],r-b-l*Math.tan(pitch))});
 }
 for(let i=0;i<1;i++){if(high[i]>.23)fail[i]++;if(rim[i]>.23)cap[i]++;peak[i]=Math.max(peak[i],rim[i])}
}
console.log('Axle samples',total,'asphalt intrusions',fail[0],'with junctions',cap[0],'peak',peak[0]);
require('node:assert/strict').ok(total>20000&&fail[0]===0&&cap[0]===0);
