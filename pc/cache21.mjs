// Seed the existing checksum-verified asset loaders from the prior offline release.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const file='Appo-Kigali-Rush-20-PC.zip';
const read=path=>execFileSync('unzip',['-p',file,'Game/'+path],{maxBuffer:180e6});
const out=(dir,path,data)=>{fs.mkdirSync('build/'+dir,{recursive:true});fs.writeFileSync('build/'+dir+'/'+path,data)};
const maps=JSON.parse(read('js/maps13.js').toString().split('window.Maps13=')[1].trim().slice(0,-1));
for(const [key,data] of Object.entries(maps))out('cache13',key+(key==='light'?'.hdr':'.jpg'),Buffer.from(data,'base64'));
for(const key of ['diff','nor_gl','rough',...Array.from({length:12},(_,i)=>i)]){
 const car=typeof key==='number',name=car?'body'+key:key+'8';
 const data=read('models/'+name+'.js').toString().split(',"')[1].split('"')[0];
 out('cache14',car?key+'.glb':'8'+key+'.jpg',Buffer.from(data,'base64'));
}
for(const f of ['traffic19.js','Mint-Credits.txt'])out('cache14',f,read('models/'+f));
