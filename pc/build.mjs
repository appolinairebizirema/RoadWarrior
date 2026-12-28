// The Android source tree is immutable. Assemble a separate offline desktop tree.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const pc=path.dirname(fileURLToPath(import.meta.url)),root=path.dirname(pc);
const src=path.join(root,'app/src/main/assets'),dest=path.join(root,'build/PC'),game=path.join(dest,'Game');
fs.mkdirSync(game,{recursive:true});
fs.cpSync(src,game,{recursive:true,filter:f=>path.basename(f)!=='classic.html'});
const save=(f,content)=>fs.writeFileSync(path.join(game,f),content);
const patch=(name,...pairs)=>{
 const filepath=path.join(game,name);
 let text=fs.readFileSync(filepath,'utf8').replaceAll('\r\n','\n');
 for(const [from,to] of pairs){
   if(typeof from==='string'?!text.includes(from):!from.test(text))throw Error('Unexpected V11 source in '+name+' at '+String(from).slice(0,85));
   text=text.replace(from,()=>to);
 }
 save(name,text);
};
fs.writeFileSync(path.join(dest,'Play.html'),'<!doctype html><html lang="rw"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=Game/index.html"><title>Appo Kigali Rush • PC Edition</title><a href="Game/index.html">Tangira • Play Appo Kigali Rush</a></html>');
patch('index.html',['<title>Appo Kigali Rush</title>','<title>Appo Kigali Rush 11 · PC Edition</title>'],
 ["script-src 'self' file:;", "script-src 'self' file:; media-src 'self' file: blob:;"],
 ['</head>','<link rel="stylesheet" href="pc.css">\n</head>'],
 ['<body>','<body class="desktop">'],['<script defer src="js/app.js"></script>','<script defer src="js/desktop.js"></script>\n<script defer src="js/app.js"></script>']);
patch('js/race.js',["'rw_kigali_2'","'appo_pc_10'"],['lang:0,quality:1','lang:0,quality:2']);
patch('js/city.js',["'appo_city_7'","'appo_city_pc_10'"]);
for(const file of ['pc.css','desktop.js']){
 fs.copyFileSync(path.join(pc,file),path.join(game,file==='pc.css'?file:'js/'+file));
}
if(fs.existsSync(path.join(pc,'wire.mjs'))) (await import('./wire.mjs')).default(patch);
const edition=await import('./edition.mjs');
edition.default(patch);
edition.camera(patch);
edition.city(patch);
const extra=['lens','lighting','detail','verge','citylife'];
for(const f of extra)fs.copyFileSync(path.join(pc,f+'.js'),path.join(game,'js',f+'.js'));
patch('index.html',['<script defer src="js/desktop.js">',extra.map(f=>'<script defer src="js/'+f+'.js"></script>').join('')+'<script defer src="js/desktop.js">']);
if(fs.existsSync(path.join(pc,'Readme.txt')))fs.copyFileSync(path.join(pc,'Readme.txt'),path.join(dest,'Readme.txt'));
(await import('./v12.mjs')).default(game,pc);
(await import('./v13.mjs')).default(game,pc);
(await import('./v14.mjs')).default(game,pc);
(await import('./v15.mjs')).default(game,pc);
(await import('./v16.mjs')).default(game,pc);
console.log('PC game ready at '+dest);


(await import('./v17.mjs')).default(game,pc);
(await import('./v19.mjs')).default(game,pc);
if(!process.env.APPO_CACHED21)(await import('./traffic19.mjs')).default(game,pc);
else for(const file of ['traffic19.js','Mint-Credits.txt'])fs.copyFileSync(path.join(root,'build/cache14',file),path.join(game,'models',file));
const peer36=path.join(root,'node_modules/peerjs');
fs.copyFileSync(path.join(peer36,'dist/peerjs.min.js'),path.join(game,'js/peer36.js'));
const license=fs.readdirSync(peer36).find(f=>/^license/i.test(f));
if(license)fs.copyFileSync(path.join(peer36,license),path.join(game,'PeerJS-LICENSE.txt'));
fs.copyFileSync(path.join(pc,'rush36.js'),path.join(game,'js/rush36.js'));
patch('index.html',['connect-src https:', 'connect-src https: wss:'],['</body>', '<script defer src="js/peer36.js"></script><script defer src="js/room38.js"></script><script defer src="js/group38.js"></script><script defer src="js/rush36.js"></script></body>']);

for(const f of ['room38.js','group38.js'])fs.copyFileSync(path.join(pc,f),path.join(game,'js',f));
