import fs from 'node:fs';
import path from 'node:path';
export default function build(game,pc){
 function patch(file,...pairs){
  const p=path.join(game,file);let s=fs.readFileSync(p,'utf8');
  for(const [a,b] of pairs){
   if(!s.includes(a))throw Error(file+' missing '+a);s=s.replaceAll(a,b);
  }
  fs.writeFileSync(p,s);
 }
 fs.copyFileSync(path.join(pc,'simulator17.js'),path.join(game,'js/simulator17.js'));
 patch('index.html',['16 • Real Life','17 • Kigali Simulator'],['<script defer src="js/app.js">','<script defer src="models/body1.js"></script><script defer src="models/body10.js"></script><script defer src="js/simulator17.js"></script><script defer src="js/app.js">']);
 patch('js/district15.js',
 ['if(e.id%3===0&&e.kind>0){','if(side===1&&R.life16.speedCamera(e))R.life16.cameraPost(e,b,l,u,y,v);else if(e.id%3===0&&e.kind>0){'],
 ['if(floors>=3){',`if(w>6&&e.id%5===1){
         const face=-angle+Math.PI/2;
         b.box(0x122d3a,a+side*z*5.14,h+1.32,c-side*x*5.14,w*.83,2.64,.18,0,face);
         b.box([0x008879,0xe1653f,0xfbbb37][e.id%3],a+side*z*5.8,h+2.8,c-side*x*5.8,w*.94,.28,1.93,0,face);
         for(let k=-2;k<3;k++)l.box(0xffeeaa,a+side*z*5.42+x*k*.86,h+2.3,c-side*x*5.42+z*k*.86,.52,.17,.12,0,face);
       }
       if(floors>=3){`]);
 patch('js/app.js',['V16','V17'],['Rush 16.0','Rush 17.0']);
 patch('js/desktop.js',['V16','V17']);
 patch('js/drive14.js',['u.paint14.roughness=g?.wet?.58:.76;', 'u.paint14.roughness=g?.wet?.34:.58;u.paint14.clearcoat=.62;u.paint14.clearcoatRoughness=g?.wet?.11:.19;'],['if(!pending.has(id))','if(models[id])return Promise.resolve(models[id]);if(!pending.has(id))']);
 patch('js/live15.js',
 ['if(m.shift)R.life16.animate(v,g,t);','if(m.shift||m.fleet)R.life16.animate(v,g,t);R.life16.pedestrian(v,g,t);'],
 ['if(m.shift&&[','if(m.foot){if(k==="c")m.foot.first=!m.foot.first;return}if(m.shift&&['],
 ['v.scene.fog.near=68;v.scene.fog.far=202;', 'v.scene.fog.near=g.sky===4?10:g.wet?32:68;v.scene.fog.far=g.sky===4?97:g.wet?155:202;']);
 patch('js/network15.js',
 ['if(m.shift&&R.life16.step','if(m.foot){R.life16.stride(g,dt,i);traffic(g,dt);return}if(m.shift&&R.life16.step'],
 ['target=Math.min(16,','target=Math.min(R.life16.signal(m,g),16,'],
 ['if(!m.fuel&&g.v<.1)m.fuel=12;', 'if(!m.fuel&&g.v<.1){m.fuel=12;if(m.shift){R.life16.wallet.cash=Math.max(0,R.life16.wallet.cash-216);R.life16.checkpoint(m)}}'],
 ['traffic(g,dt);R.life16?.drive','traffic(g,dt);R.life16.enforce(g);R.life16?.drive'],
 ['j<8+g.s.density*5','j<8+g.s.density*5+(R.life16.rush(g)?(window.mobile16?4:10):0)'],
 ['e.braking=wait||','const pass=R.life16.pass(m,e,x,z,dt,wait);e.braking=(wait&&!pass)||'],
 ['e.braking?0:9+j%5','e.braking?0:pass?14:R.life16.rush(g)?6+j%4:9+j%5']);
}
