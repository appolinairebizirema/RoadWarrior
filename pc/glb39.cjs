// Bake original indexed shells into a glTF 2.0 binary library for offline use.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]);
global.THREE=require(path.join(root,'vendor/three.min.js'));
global.RW={};global.window={mobile16:process.argv[3]==='mobile'};
require('./parts15.js');
const doc={asset:{version:'2.0',generator:'Appo Kigali Rush'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[]};
const chunks=[];let size=0;
function store(a,width,type,extra={}){
 const index=doc.accessors.length;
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
fs.writeFileSync(path.join(root,'models/Garage-Pro-42.glb'),glb);
function loader(encoded){
 let data,manifest,bin;
 RW.readBody39=i=>{
   if(!data){
     data=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer;
     const n=new DataView(data).getUint32(12,true);
     manifest=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,n)));bin=28+n;
   }
   const prim=manifest.meshes[i-1].primitives[0],g=new THREE.BufferGeometry();
   function attr(j,k){
     const v=manifest.bufferViews[j],Type=k===1?Uint16Array:Float32Array;
     return new THREE.BufferAttribute(new Type(data,bin+v.byteOffset,v.byteLength/Type.BYTES_PER_ELEMENT).slice(),k);
   }
   g.setAttribute('position',attr(prim.attributes.POSITION,3));g.setAttribute('normal',attr(prim.attributes.NORMAL,3));g.setAttribute('uv',attr(prim.attributes.TEXCOORD_0,2));g.setIndex(attr(prim.indices,1));return g;
 };
}
loader(glb.toString('base64'));
for(let i=1;i<RW.styles32.length;i++)assert(RW.readBody39(i).attributes.position.count>2500);
fs.writeFileSync(path.join(root,'js/bodies39.js'),'('+loader+')("'+glb.toString('base64')+'");');
const page=path.join(root,'index.html');
fs.writeFileSync(page,fs.readFileSync(page,'utf8').replace('<script defer src="js/bodies39.js"></script>','').replace('<script defer src="js/parts15.js"></script>','$&<script defer src="js/bodies39.js"></script>'));
console.log('GLB validation passed',doc.meshes.length,glb.length);
