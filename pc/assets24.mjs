// Author the Metro 24 coach shell and pack the CC0 MakeHuman head as glTF 2 binary.
// Only static shape data travels in GLB. The live paint, windows and rig are Three materials.
import fs from 'node:fs';
import {inflateSync} from 'node:zlib';
import path from 'node:path';
function binary(name,parts){
 let size=0;
 const doc={asset:{version:'2.0',generator:'Appo Kigali Rush 24'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name}],meshes:[{primitives:[]}],materials:[],bufferViews:[],accessors:[]},chunks=[];
 function add(array,count,type,kind,bounds){
   const buf=Buffer.from(array.buffer,array.byteOffset,array.byteLength);
   const view=doc.bufferViews.push({buffer:0,byteOffset:size,byteLength:buf.length})-1;
   const pad=(-buf.length)&3;chunks.push(buf,Buffer.alloc(pad));size+=buf.length+pad;
   return doc.accessors.push({bufferView:view,componentType:kind,count,type,...bounds})-1;
 }
 for(const [key,{p,i,color}] of Object.entries(parts)){
   const v=new Float32Array(p),min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
   v.forEach((x,n)=>{if(!Number.isFinite(x))throw Error(key);min[n%3]=Math.min(min[n%3],x);max[n%3]=Math.max(max[n%3],x)});
   if(i.some(x=>x<0||x>=v.length/3||x>=65536))throw Error('Bad index');
   const POSITION=add(v,v.length/3,'VEC3',5126,{min,max}),indices=add(new Uint16Array(i),i.length,'SCALAR',5123);
   const material=doc.materials.push({name:key,doubleSided:true,alphaMode:color[3]<1?'BLEND':'OPAQUE',pbrMetallicRoughness:{baseColorFactor:color,metallicFactor:key==='paint'?.42:0,roughnessFactor:key==='glass'?.09:.44}})-1;
   doc.meshes[0].primitives.push({attributes:{POSITION},indices,material});
 }
 doc.buffers=[{byteLength:size}];
 const json=Buffer.from(JSON.stringify(doc)),meta=Buffer.concat([json,Buffer.alloc((-json.length)&3,32)]);
 const u=(...words)=>Buffer.from(new Uint32Array(words).buffer);
 return Buffer.concat([u(0x46546c67,2,28+meta.length+size,meta.length,0x4e4f534a),meta,u(size,0x004e4942),...chunks]);
}
function coach(extra){
 const parts={};
 for(const [key,color] of Object.entries({paint:[0,.22,.28,1],glass:[.08,.17,.23,.5],ink:[.015,.023,.03,1],ivory:[.85,.9,.89,1],silver:[.62,.67,.68,1]}))parts[key]={p:[],i:[],color};
 function surface(mat,rows,cols,pt,flip=false){
   const {p,i}=parts[mat],off=p.length/3;
   for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
     p.push(...pt(j,k));
     if(k&&j){const d=off+j*cols+k,a=d-cols-1; i.push(...(flip?[a,d,a+1,a,d-1,d]:[a,a+1,d,a,d,d-1]))}
   }
 }
 for(const side of [-1,1]){
   const aft=side>0?extra:0;
   function cap(m,rows){
     surface(m,rows.length,65,(j,k)=>{
       const [y,r,depth,c]=rows[j],a=(k/64-.5)*Math.PI,x=Math.sin(a);
       return [r*x,y,side*(depth-c*(1-Math.cos(a))-.054*x*x)+aft];
     },side<0);
   }
   cap('paint',[[.276,1.085,4.09,.23],[.29,1.163,4.18,.26],[.353,1.195,4.225,.28],[.467,1.205,4.218,.26],[.635,1.193,4.166,.22],[.746,1.192,4.157,.21],[1.308,1.19,4.164,.21],[1.41,1.19,4.15,.2]]);
   cap('silver',[[.61,1.2,4.188,.241],[.639,1.2,4.181,.238]]);
   cap('glass',[[1.41,1.19,4.15,.2],[1.8,1.195,4.156,.208],[2.31,1.19,4.126,.172],[2.69,1.18,4.09,.15]]);
   cap('ink',[[2.69,1.18,4.09,.15],[2.93,1.17,4.06,.16]]);
   cap('ivory',[[2.93,1.17,4.06,.16],[3.008,1.154,4.043,.142],[3.071,1.107,3.995,.113],[3.092,1.055,3.96,.065]]);
   const start=side<0?-3.94:-2.82,end=(side<0?3.94:3.07)+extra;
   const path=[start];
   for(const axis of [-2.16,2.51+extra]){
     path.push(axis-.543);
     for(let k=0;k<=48;k++)path.push(axis-.536*Math.cos(Math.PI*k/48));
     path.push(axis+.543);
   }
   path.push(end);
   surface('paint',4,path.length,(j,k)=>{
     const z=path[k],r=Math.min(Math.abs(z+2.16),Math.abs(z-2.51-extra));
     const bottom=r>.537?.318:.46+Math.sqrt(Math.max(0,.536**2-r*r));
     return [side*[1.17,1.193,1.196,1.184][j],[bottom,bottom+.027,1.083,1.414][j],z];
   },side>0);
   surface('glass',3,2,(j,k)=>[side*[1.177,1.182,1.165][j],[1.41,2.28,2.786][j],k?end:start],side>0);
 }
 surface('ivory',2,33,(j,k)=>{const a=(k-16)/16;return [a*1.128,3.094-.078*a*a,j?3.965+extra:-3.965]},true);
 // Original integrated passenger module. Tapered seat pans and stitched
 // back cushions follow the same metric seat anchors as the passenger rig.
 const cabin={fabric:[.025,.21,.29,1],welt:[.17,.54,.59,1],trim:[.045,.073,.12,1]};
 for(const [key,color] of Object.entries(cabin))parts[key]={p:[],i:[],color};
 function pad(key,cx,cy,cz,w,h,d,tilt){
   const n=extra?12:8;
   const signed=v=>Math.sign(v)*Math.pow(Math.abs(v),.45);
   surface(key,7,n+1,(j,k)=>{
     const phi=(j/6-.5)*Math.PI,t=k*2*Math.PI/n;
     const y=signed(Math.sin(phi))*h/2,f=signed(Math.cos(phi));
     return [cx+w*.5*f*signed(Math.cos(t)),cy+y,cz+d*.5*f*signed(Math.sin(t))+y*tilt];
   });
 }
 for(const q of [-1,1]){
   for(let k=0;k<(extra?12:5);k++){
     const z=-1.62+k*(extra?.702:1.052);
     for(const x of [.464*q,.918*q]){
       pad('trim',x,.88,z,.43,.165,.46,0);
       pad('fabric',x,.94,z-.033,.39,.089,.388,0);
       pad('trim',x,1.22,z+.235,.427,.735,.102,.086);
       pad('welt',x,1.225,z+.18,.391,.588,.068,.086);
       pad('fabric',x,1.23,z+.15,.368,.567,.062,.086);
       pad('welt',x,1.546,z+.217,.342,.129,.156,.1);
     }
   }
 }
 return binary(extra?'Metro long cabin':'Metro compact cabin',parts);
}
export default function assets(game,pc){
 const b=inflateSync(Buffer.from(fs.readFileSync(path.join(pc,'head24.b64'),'utf8'),'base64'));
 const n=b.readUInt32LE(),p=[],i=[];
 for(let j=0;j<n*3;j++)p.push(b.readInt16LE(4+j*2)/3000);
 for(let j=4+n*6;j<b.length;j+=2)i.push(b.readUInt16LE(j));
 const head=binary('MakeHuman CC0 head',{face:{p,i,color:[.29,.12,.076,1]}});
 for(const [name,buf] of [['head',head],['long',coach(3.51)],['compact',coach(0)]]){
   fs.writeFileSync(path.join(game,'models',name+'24.js'),'window.'+name+'24="'+buf.toString('base64')+'";');
 }
}
