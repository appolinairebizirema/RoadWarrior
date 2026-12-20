import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
export default function assets(game,pc){
 const cache=process.env.APPO_CACHE||path.join(game,'..','..','cache14');
 fs.mkdirSync(cache,{recursive:true});
 const get=(name,url,sha)=>{
   const f=path.join(cache,name);
   if(!fs.existsSync(f))execFileSync(process.platform==='win32'?'curl.exe':'curl',['-fsSL','--retry','2',url,'-o',f]);
   const b=fs.readFileSync(f);
   if(createHash('sha256').update(b).digest('hex')!==sha)throw Error('Asset mismatch '+name);
   return b.toString('base64');
 };
 const cars=JSON.parse(fs.readFileSync(path.join(pc,'cars14.json')));
 const folder=path.join(game,'models');
 for(const [i,c] of cars.entries()){
   fs.writeFileSync(path.join(folder,'body'+i+'.js'),'V14.receive('+i+',"'+get(i+'.glb',c.glbUrl,c.sha256)+'");');
 }
 fs.writeFileSync(path.join(folder,'Mint-Credits.txt'),'Mint • CC0 1.0 • https://creativecommons.org/publicdomain/zero/1.0/\n'+cars.map(c=>c.name+' '+c.url).join('\n'));
 for(const [key,sha] of Object.entries({diff:'ea18f546e3513364a74ae5fe268328fdecca3bb9c702fa3d516262c73cf85c00',nor_gl:'68c6c49ae31f78594b9525f224467daeec2cb87e7004e51ba40d928080ad7687',rough:'e455fd78980f1d095f43f89be62904c4c6e1a501f161a1d0e506762deb922c02'})){
   const file=path.join(folder,key+'8.js');
   fs.writeFileSync(file,'V14.surface("'+key+'","'+get('8'+key+'.jpg','https://dl.polyhaven.org/file/ph-assets/Textures/jpg/8k/asphalt_02/asphalt_02_'+key+'_8k.jpg',sha)+'");');
 }
}
