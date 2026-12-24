import assets from './assets24.mjs';
import extend from './routes23.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {inflateSync} from 'node:zlib';
export default function build(game,pc){
 const data=inflateSync(Buffer.from([0,1,2].map(i=>fs.readFileSync(path.join(pc,'city19-0'+i+'.b64'),'utf8')).join(''),'base64'));
 const edit=(f,a,b)=>{let p=path.join(game,f),s=fs.readFileSync(p,'utf8');if(!s.includes(a))throw Error(f+' '+a);fs.writeFileSync(p,s.replaceAll(a,b))};
 fs.appendFileSync(path.join(game,'js/kigali15.js'),'\n// City footprints, directed streets and routes © OpenStreetMap contributors, ODbL 1.0\nwindow.City19='+data+';\n');
 assets(game,pc);
 const station=fs.readFileSync(path.join(pc,'station27.b64'),'utf8').trim();
 fs.writeFileSync(path.join(game,'js/station27.js'),'window.Station27="'+station+'";');
 edit('index.html','<script defer src="js/live15.js">','<script defer src="js/station27.js"></script><script defer src="js/live15.js">');
 extend(game,fs.readFileSync(path.join(game,'js/network15.js'),'utf8'));
 for(const f of ['mesh24','scenery21','people21','coach20','fleet19','city19','world25','studio26'])fs.copyFileSync(path.join(pc,f+'.js'),path.join(game,'js',f+'.js'));
 edit('index.html','<script defer src="js/app.js">','<script defer src="models/body2.js"></script><script defer src="models/traffic19.js"></script><script defer src="js/scenery21.js"></script><script defer src="models/head24.js"></script><script defer src="models/long24.js"></script><script defer src="js/mesh24.js"></script><script defer src="js/people21.js"></script><script defer src="js/coach20.js"></script><script defer src="js/fleet19.js"></script><script defer src="js/city19.js"></script><script defer src="js/world25.js"></script><script defer src="js/studio26.js"></script><script defer src="js/app.js">');
 edit('js/glass.js','if(!g.inside||','if((!g.inside&&!g.world15)||');
 edit('js/glass.js','cam.fov=32;',`if(g.world15){
   const m=g.world15,s=Math.sin(m.a),c=Math.cos(m.a);
   cam.position.set(m.x+c*q*1.15,m.h+h,m.z+s*q*1.15);
   cam.lookAt(m.x-16*s+4.8*c*q,m.h+.86,m.z+16*c+4.8*s*q);
 }cam.fov=32;`);
 edit('js/live15.js','if(cab&&!hero.visible&&v.s.mirrors&&v.s.quality>0){','if(cab&&!m.foot&&v.s.mirrors&&v.s.quality>0&&!["enter","exit"].includes(m.shift?.stage)){');
 edit('js/live15.js','v.rear.draw(v,g,t);','const seen=hero.visible;hero.visible=false;try{v.rear.draw(v,g,t)}finally{hero.visible=seen}');
 edit('js/app.js',"if(k==='open15'||",`if(k==='run25'||(k==='retry'&&g?.world15?.cup)){
    cityOn=false;mode='free';map=0;pausedDrive=null;begin();delay=0;R.network15.start(g);R.cup25.start(g);return
   }if(k==='open15'||`);
 edit('js/app.js',"g.started&&g.t<.5?'GO!':''", "g.world15?.cup?(g.world15.cup.time<0?Math.ceil(-g.world15.cup.time):g.world15.cup.time<.8?'GO!':g.world15.cup.result&&g.world15.cup.rank===1?'🏆':''):g.started&&g.t<.5?'GO!':''");
 edit('js/app.js', "$('mission').textContent=g.boss?", "$('mission').textContent=g.world15?.cup?(g.world15.cup.playback?'REPLAY':g.world15.cup.title):g.boss?");
 edit("js/app.js","btn('unstuck',tr('Subira mu muhanda','Reset to road','Revenir sur la route'))+","");
 edit("js/app.js","btn('retry',tr('Ongera utangire','Restart','Recommencer'))+","(g.world15?'':btn('retry',tr('Ongera utangire','Restart','Recommencer')))+");
 edit('index.html','Kigali Simulator Edition','Real Kigali Experience');
 for(const file of ['index.html' ,'js/desktop.js','js/app.js'])edit(file,'18.0.1','27');
}
