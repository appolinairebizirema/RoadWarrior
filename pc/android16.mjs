// Produce a separate offline, lower-memory WebView bundle. Keep Android source assets intact.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const input=process.argv[2]||'build/PC/Game',output=process.argv[3]||'build/mobile16';
fs.mkdirSync(output,{recursive:true});
fs.cpSync(input,output,{recursive:true,filter:p=>!['long24.js','rough8.js','diff8.js','nor_gl8.js'].includes(path.basename(p))});
const write=(p,s)=>fs.writeFileSync(path.join(output,p),s);
const read=p=>fs.readFileSync(path.join(output,p),'utf8');
const maps=JSON.parse(read('js/maps13.js').split('window.Maps13=')[1].trim().slice(0,-1));
for(const key of ['diff','nor_gl','rough']){
 const data=execFileSync('convert',['jpg:-','-resize','1024x1024','-quality','87','jpg:-'],{input:Buffer.from(maps[key],'base64'),maxBuffer:4e6});
 maps[key]=data.toString('base64');
}
write('js/maps13.js','window.Maps13='+JSON.stringify(maps)+';');
write('index.html',read('index.html').replace('long24.js','compact24.js').replace('class="desktop"','class="desktop mobile16"').replace('<head>','<head><script src="js/mobile16.js"></script>').replace('PC Edition','Android Edition'));
write('js/mobile16.js','window.mobile16=true;');
write('js/desktop.js',read('js/desktop.js').replace('V32　/　PC','V32　/　Android'));
write('js/race.js',read('js/race.js').replace('appo_pc_15','appo_mobile_24').replace('displaySize:1,preset:2','displaySize:0,preset:1').replace('lang:0,quality:2','lang:0,quality:1').replace('fps:60','fps:30'));
