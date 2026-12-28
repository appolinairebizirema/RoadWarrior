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
 fs.copyFileSync(path.join(pc,'cabin18.js'),path.join(game,'js/cabin18.js'));
 fs.copyFileSync(path.join(pc,'lamps17.js'),path.join(game,'js/lamps17.js'));
 fs.copyFileSync(path.join(pc,'simulator17.js'),path.join(game,'js/simulator17.js'));
 patch('index.html',['16 • Real Life','18.0.1 • Kigali Simulator'],['<script defer src="js/app.js">','<script defer src="js/cabin18.js"></script><script defer src="js/lamps17.js"></script><script defer src="models/body1.js"></script><script defer src="models/body10.js"></script><script defer src="js/simulator17.js"></script><script defer src="js/app.js">']);
 patch('js/district15.js',
 ['if(e.id%3===0&&e.kind>0){','if(side===1&&R.life16.speedCamera(e))R.life16.cameraPost(e,b,l,u,y,v);else if(e.id%3===0&&e.kind>0){'],
 ['if(floors>=3){',`if(w>6&&e.id%5===1){
         const face=-angle+Math.PI/2;
         b.box(0x122d3a,a+side*z*5.14,h+1.32,c-side*x*5.14,w*.83,2.64,.18,0,face);
         b.box([0x008879,0xe1653f,0xfbbb37][e.id%3],a+side*z*5.8,h+2.8,c-side*x*5.8,w*.94,.28,1.93,0,face);
         for(let k=-2;k<3;k++)l.box(0xffeeaa,a+side*z*5.42+x*k*.86,h+2.3,c-side*x*5.42+z*k*.86,.52,.17,.12,0,face);
       }
       if(floors>=3){`]);
 patch('js/app.js',['view.orbit=true;view.setCar(selected);',`view.orbit=true;view.setCar(selected);
 if(!s.hd13&&s.glbGarage!==false&&!view.hero.userData.body.userData.paint14){
   const current=selected;
   V14.request(current).then(()=>{
     if(page!=='garage'||selected!==current||s.hd13||s.glbGarage===false)return;
     s.mint14=true;view.setCar(current);
   }).catch(()=>say('Using standard body'));
 }`],['V16','V18.0.1'],['Rush 16.0','Rush 18.0.1']);
 patch('js/desktop.js',['V16','V18.0.1']);
 patch('js/drive14.js',['u.paint14.roughness=g?.wet?.58:.76;', 'u.paint14.roughness=g?.wet?.34:.58;u.paint14.clearcoat=.62;u.paint14.clearcoatRoughness=g?.wet?.11:.19;'],['if(s.mint14){s.mint14=false;', 'if(s.mint14){s.glbGarage=false;s.mint14=false;'],['s.mint14=true;view.setCar(id);','s.glbGarage=true;s.mint14=true;view.setCar(id);'],['if(!pending.has(id))','if(models[id])return Promise.resolve(models[id]);if(!pending.has(id))']);
 const drive=fs.readFileSync(path.join(game,'js/drive14.js'),'utf8');
 const old=drive.slice(drive.indexOf(' for(const q of [-1,1]){',drive.indexOf('u.lamps14=new')),drive.indexOf(' RW.split15('));
 if(!old.includes('TubeGeometry')||old.length>900)throw Error('Unexpected lamp source');
 patch('js/drive14.js',[old,' RW.lamps17(body,mesh,id,lengths[id],y);\n'],
 ['u.paint14.normalScale.set(.48,.48);','u.paint14.normalScale.set(.29,.29);u.setLights17?.(g,t);'],
 ['u.paint14.envMapIntensity=(1-.76*(g?.dark||0))*(g?.wet?.63:.76);','u.paint14.envMapIntensity=(1-.59*(g?.dark||0))*(g?.wet?1.22:1.04);'],
 ['if(s.paint>=0)mat.color.setHex(RW.palette[s.paint]).lerp(new T.Color(0xffffff),.16);','mat.userData.customPaint=s.paint>=0;if(s.paint>=0)mat.color.setHex(RW.palette[s.paint]);']);
 patch('js/drive14.js',
 ['geo.userData.shared=true;', 'geo.userData.shared=true;RW.refine18(geo);'],
 ['u.setLights17?.(g,t);',`u.setLights17?.(g,t);
   if(u.cabin18){
     u.cabin18.update(g);
     u.glass18.uniforms.tint18.value=[.17+.055*(v.s.tint||0),.085,.44][RW.life16.wallet.parts29?.[u.slot32??v.carId]?.glass37||0];
     u.glass18.uniforms.sky18.value=1-.86*(g?.dark||0);
   }`]);
 patch('js/live15.js',
 ['if(m.shift)R.life16.animate(v,g,t);','if(m.shift||m.fleet)R.life16.animate(v,g,t);R.life16.pedestrian(v,g,t);'],
 ['R.life16.pedestrian(v,g,t);',`R.life16.pedestrian(v,g,t);
 if(cab&&u.cabin18&&!m.foot&&!['enter','exit'].includes(m.shift?.stage)){
   hero.visible=true;v.cabin.root.visible=false;
   if(u.driver)u.driver.root.visible=false;
   const seat=u.cabin18;
   const world=(x,y,z)=>new T.Vector3(x,y*seat.H,z).applyQuaternion(hero.quaternion).add(hero.position);
   cam.position.copy(world(-.405,1.45,seat.front+.127));
   cam.lookAt(world(-.405,1.45-2.28,-12));
   cam.fov=76;cam.updateProjectionMatrix();
 }`],

 ['if(m.shift&&[','if(m.foot){if(k==="c")m.foot.first=!m.foot.first;return}if(m.shift&&['],
 ['v.scene.fog.near=68;v.scene.fog.far=202;', 'v.scene.fog.near=g.sky===4?10:g.wet?45:78;v.scene.fog.far=g.sky===4?97:g.wet?228:window.mobile16?287:362;']);
 patch('js/network15.js',
 ['if(m.shift&&R.life16.step','if(m.foot){R.life16.stride(g,dt,i);traffic(g,dt);return}if(m.shift&&R.life16.step'],
 ['target=Math.min(16,','target=Math.min(R.life16.signal(m,g),16,'],
 ['if(!m.fuel&&g.v<.1)m.fuel=12;', 'if(!m.fuel&&g.v<.1){m.fuel=12;if(m.shift){R.life16.wallet.cash=Math.max(0,R.life16.wallet.cash-216);R.life16.checkpoint(m)}}'],
 ['traffic(g,dt);R.life16?.drive','traffic(g,dt);R.life16.enforce(g);R.life16?.drive'],
 ['j<8+g.s.density*5','j<8+g.s.density*5+(R.life16.rush(g)?(window.mobile16?4:10):0)'],
 ['e.braking=wait||','const pass=R.life16.pass(m,e,x,z,dt,wait);e.braking=(wait&&!pass)||'],
 ['e.braking?0:9+j%5','e.braking?0:e.rescue?15:urgent?3:pass?14:R.life16.rush(g)?6+j%4:9+j%5']);
}
