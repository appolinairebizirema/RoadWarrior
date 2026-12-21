import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
export default function traffic(game,pc){
 const list=JSON.parse(fs.readFileSync(path.join(pc,'traffic19.json'))),out=[],credits=[];
 const cache=process.env.APPO_CACHE||path.join(game,'..','..','cache14');
 fs.mkdirSync(cache,{recursive:true});
 for(const [i,c] of list.entries()){
   const file=path.join(cache,c.slug+'.glb');
   if(!fs.existsSync(file))execFileSync('curl',['-fsSL','--retry','3','--max-time','45',c.glbUrl,'-o',file]);
   const b=fs.readFileSync(file);
   if(createHash('sha256').update(b).digest('hex')!==c.hash||b.length!==c.glbBytes||b.readUInt32LE(0)!==0x46546c67)throw Error('Unexpected GLB '+c.slug);
   const len=b.readUInt32LE(12),doc=JSON.parse(b.subarray(20,20+len)),mesh=doc.meshes[0].primitives[0];
   const read=(id,offset=0,size)=>{const v=doc.bufferViews[id],p=28+len+(v.byteOffset||0)+offset;return b.subarray(p,p+(size||v.byteLength))};
   function attr(k,n){
     const a=doc.accessors[k],bytes=a.componentType===5123?2:4;
     if(![5126,5123,5125].includes(a.componentType)||doc.bufferViews[a.bufferView].byteStride)throw Error(c.slug);
     const size=a.count*n*bytes,raw=read(a.bufferView,a.byteOffset,size);
     if(raw.length!==size||size+(a.byteOffset||0)>doc.bufferViews[a.bufferView].byteLength)throw Error('Truncated '+c.slug);
     return [a.componentType,raw.toString('base64')];
   }
   const tex=doc.materials[mesh.material||0].pbrMetallicRoughness.baseColorTexture.index;
   const image=read(doc.images[doc.textures[tex].source].bufferView);
   const jpg=execFileSync('convert',['-','-resize','768x768>','-quality','89','jpg:-'],{input:image,maxBuffer:4000000});
   out.push([attr(mesh.attributes.POSITION,3),attr(mesh.attributes.NORMAL,3),attr(mesh.attributes.TEXCOORD_0,2),attr(mesh.indices,1),jpg.toString('base64')]);
   const digest=createHash('sha256').update(b).digest('hex');
   credits.push(c.name+' '+c.url+' '+digest);console.log('Traffic GLB',c.slug,digest);
 }
 fs.writeFileSync(path.join(game,'models','traffic19.js'),'window.FleetData19='+JSON.stringify(out)+';');
 fs.appendFileSync(path.join(game,'models','Mint-Credits.txt'),'\nV19 CC0 traffic models, source SHA-256\n'+credits.join('\n'));
}
