// Bake original indexed shells into a glTF 2.0 binary library for offline use.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]);
global.THREE=require(path.join(root,'vendor/three.min.js'));
global.RW={};global.window={mobile16:process.argv[3]==='mobile'};
require('./parts15.js');
const doc={asset:{version:'2.0',generator:'Appo Kigali Rush'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[]};
const chunks=[],sharedIndices=new Map();let size=0;
function store(a,width,type,extra={}){
 // Every body in a given resolution uses the same triangulation.
 if(width===1&&sharedIndices.has(a.length)){
   const j=sharedIndices.get(a.length);
   assert(Buffer.from(a.buffer,a.byteOffset,a.byteLength).equals(chunks[j]));
   return j;
 }
 const index=doc.accessors.length;
 if(width===1)sharedIndices.set(a.length,index);
 doc.bufferViews.push({buffer:0,byteOffset:size,byteLength:a.byteLength,target:width===1?34963:34962});
 doc.accessors.push({bufferView:index,componentType:a instanceof Float32Array?5126:5123,count:a.length/width,type,...extra});
 const chunk=Buffer.alloc(Math.ceil(a.byteLength/4)*4);Buffer.from(a.buffer,a.byteOffset,a.byteLength).copy(chunk);chunks.push(chunk);size+=chunk.length;return index;
}
for(let i=1;i<RW.styles32.length;i++){
 const design=RW.coach38[i-13],g=RW.shell32(i,({2:4.93,4:4.88,6:4.93,10:4.93,12:4.88,8:4.82,3:4.82})[(design?.[1]??i)]||4.62);
 g.computeBoundingBox();const {min,max}=g.boundingBox;
 const {position,normal,uv}=g.attributes;assert(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite));
 const attributes={POSITION:store(position.array,3,'VEC3',{min:min.toArray(),max:max.toArray()}),NORMAL:store(normal.array,3,'VEC3'),TEXCOORD_0:store(uv.array,2,'VEC2')};
 assert(g.index.array.every(k=>k<position.count&&k<65536));
 assert(position.count===normal.count&&uv.count===position.count);
 const indices=store(new Uint16Array(g.index.array),1,'SCALAR');
 doc.scenes[0].nodes.push(doc.nodes.length);
 doc.nodes.push({mesh:doc.meshes.length,name:RW.styles32[i],translation:[(i-1)%5*3,0,Math.floor((i-1)/5)*6]});
 doc.materials??=[];
 const color=new THREE.Color(design?.[8]||0x395378);
 doc.materials.push({name:RW.styles32[i]+' enamel',pbrMetallicRoughness:{baseColorFactor:[color.r,color.g,color.b,1],metallicFactor:.63,roughnessFactor:.24}});
 doc.meshes.push({name:RW.styles32[i],primitives:[{attributes,indices,material:i-1}]});
}
doc.buffers.push({byteLength:size});
const json=Buffer.from(JSON.stringify(doc)),pad=Buffer.alloc((4-json.length%4)%4,32),len=json.length+pad.length;
const words=(...a)=>Buffer.from(new Uint32Array(a).buffer);
const glb=Buffer.concat([words(0x46546c67,2,28+len+size,len,0x4e4f534a),json,pad,words(size,0x004e4942),...chunks]);
assert.equal(glb.length,glb.readUInt32LE(8));
fs.writeFileSync(path.join(root,'models/Garage-Pro-45.glb'),glb);
// File/WebView-safe GLB mirror. Preserve exact positions, normals and UVs.
// Independent views avoid a second copy of the full binary at first selection.
function loader(meshes,views){
 const shared=new Map();
 function unpack(j,k){
   if(k===1&&shared.has(j))return shared.get(j);
   const bytes=atob(views[j]),a=new Uint8Array(bytes.length);
   for(let p=0;p<a.length;p++)a[p]=bytes.charCodeAt(p);
   const result=k===1?new Uint16Array(a.buffer):new Float32Array(a.buffer);
   if(k===1)shared.set(j,result);
   return result;
 }
 RW.readBody39=i=>{
   const prim=meshes[i-1],g=new THREE.BufferGeometry();
   if(!prim)throw Error('Unknown GLB body '+i);
   const attr=(j,k)=>new THREE.BufferAttribute(unpack(j,k),k);
   g.setAttribute('position',attr(prim.attributes.POSITION,3));g.setAttribute('normal',attr(prim.attributes.NORMAL,3));g.setAttribute('uv',attr(prim.attributes.TEXCOORD_0,2));g.setIndex(attr(prim.indices,1));return g;
 };
}
const primitives=doc.meshes.map(m=>m.primitives[0]);
const views=doc.bufferViews.map((v,i)=>chunks[i].subarray(0,v.byteLength).toString('base64'));
loader(primitives,views);
for(let i=1;i<RW.styles32.length;i++){
 const g=RW.readBody39(i),p=primitives[i-1];
 assert(g.attributes.position.count>2500);
 for(const [j,attr] of [[p.attributes.POSITION,g.attributes.position],[p.attributes.NORMAL,g.attributes.normal],[p.attributes.TEXCOORD_0,g.attributes.uv],[p.indices,g.index]]){
   const v=doc.bufferViews[j],off=28+len+v.byteOffset;
   assert(Buffer.from(attr.array.buffer).equals(glb.subarray(off,off+v.byteLength)));
 }
}
fs.writeFileSync(path.join(root,'js/bodies39.js'),'('+loader+')('+JSON.stringify(primitives)+','+JSON.stringify(views)+');');
const page=path.join(root,'index.html');
fs.writeFileSync(page,fs.readFileSync(page,'utf8').replace('<script defer src="js/bodies39.js"></script>','').replace('<script defer src="js/parts15.js"></script>','$&<script defer src="js/bodies39.js"></script>'));
console.log('GLB validation passed',doc.meshes.length,glb.length);
