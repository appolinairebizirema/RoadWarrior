import fs from 'node:fs';
import path from 'node:path';
export default function(game,pc){
 function patch(file,...pairs){
  const p=path.join(game,file);let s=fs.readFileSync(p,'utf8');
  for(const [a,b] of pairs){
   if(!s.includes(a))throw Error(file+' missing '+a);
   s=s.replaceAll(a,b);
  }
  fs.writeFileSync(p,s);
 }
 const scripts=['kigali15','network15','parts15','district15','live15'];
 for(const f of scripts)fs.copyFileSync(path.join(pc,f+'.js'),path.join(game,'js',f+'.js'));
 patch('index.html',['14 • Reality','15 • Next Gen'],['<script defer src="js/app.js">',scripts.map(f=>'<script defer src="js/'+f+'.js"></script>').join('')+'<script defer src="js/app.js">']);
 patch('js/race.js',['appo_pc_14','appo_pc_15']);
 patch('js/drive14.js',['new T.MeshStandardMaterial({...maps','new T.MeshPhysicalMaterial({clearcoat:.64,clearcoatRoughness:.19,...maps'],
 ['hero.userData.body.scale.z=1-.06*wear;',`hero.userData.body.scale.z=1-.035*wear;
   u.finish15.value.set(wear,g?.world15?.side||1,Math.min(1,(g?.z||0)/2900)*(g?.wet?.24:1));`],
 [' return hero;',' RW.split15(body,id,lengths[id],mesh);return hero;'],
 ["if(g.city&&g.nav)","if(g.world15)text=RW.live15.cue(g.world15);else if(g.city&&g.nav)"]);
 patch('pc.css',['[data-act=boot],[data-act=lid],[data-act=pane],[data-act=doors]','[data-act=pane]']);
 patch('js/view.js',['render(g,time,garage=false,cockpit=false){',`render(g,time,garage=false,cockpit=false){
   if(g?.world15)return R.live15.draw(this,g,time);
   if(this.district15?.group.visible){this.district15.group.visible=false;this.scene.fog.near=31;this.weather.flip=0}`]);
 patch('js/desktop.js',['V14　','V15　'],["['Camera','C','X']","['Kigali GPS / Route / Auto','O / Tab / Y','—'],['GPS cameras / Replay','1 – 6 / 7','—'],['Photo / Filters','F6 / F','—'],['Camera','C','X']"],["\${btn('play','<span>'+tr('Tangira','Drive','Départ')+'</span><kbd>ENTER</kbd>'","\${btn('open15','<span>KIGALI GPS</span><kbd>O</kbd>'"]);
 patch('js/app.js',['V14 ','V15 '],['Guide V14','Guide V15'],['Appo · V14','Appo · V15'],
 ["if(k==='mint')",`if(k==='open15'||(k==='retry'&&g?.world15)){
    cityOn=false;mode='free';map=0;pausedDrive=null;begin();delay=0;R.network15.start(g);return
   }
   if(k==='camera'&&g?.world15){g.world15.cam=(g.world15.cam+1)%6;return}
   if(k==='mint')`],
 ['V14.bind(', 'R.live15.bind(()=>({s,page,g,view,say,action,snd}));V14.bind('],
 ['V14.hud(page,g);','V14.hud(page,g);R.live15.hud(page,g);'],
 ['g.inside=!g.reverse&&','g.inside=g.world15?g.world15.cam===1&&!g.reverse:!g.reverse&&'],
 ['tape.add(g,','if(!g.world15)tape.add(g,']);
 patch('js/tour12.js',['let state,orbit', "const filters=['none','saturate(1.45) contrast(1.12)','grayscale(1) contrast(1.2)','sepia(.58)'];let fx=0;let state,orbit"],
 ["if(orbit){","if(orbit){if(k==='f'){fx=(fx+1)%filters.length;state().view.renderer.domElement.style.filter=filters[fx];return}"],
 ["orbit=null;document.body","fx=0;if(state().view.renderer.domElement.style)state().view.renderer.domElement.style.filter='';orbit=null;document.body"],
 ['link.href=v.renderer.domElement.toDataURL();',`const canvas=document.createElement('canvas'),src=v.renderer.domElement;
   canvas.width=src.width;canvas.height=src.height;const ctx=canvas.getContext('2d');ctx.filter=filters[fx];ctx.drawImage(src,0,0);link.href=canvas.toDataURL();`]);
}
