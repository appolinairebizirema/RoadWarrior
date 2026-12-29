const fs=require('fs'),root=process.argv[2]+'/js/';
function edit(file,a,b){
 const path=root+file+'.js',s=fs.readFileSync(path,'utf8');
 if(!s.includes(a))throw Error('Race menu not found: '+file);
 fs.writeFileSync(path,s.replace(a,b));
}
edit('desktop',"link('events',icon('flag'),tr('Amarushanwa','Events','Épreuves'))","link('club',icon('flag'),'Rush Link')");
edit('app',"title(tr('Hitamo','Events','Épreuves'))","title('Classic · Highway')");
edit('app',"html+=btn('club','Rush Link · Online','card urbanEntry');","html+=btn('back41','← SIGANWA · MANUAL','card urbanEntry');");
edit('app',"if(['home','garage','settings','scores','events'","if(id==='back41'){change('home');document.getElementById('cup25').click();return}if(['home','garage','settings','scores','events'");
edit('drive14','clearcoat:.32,clearcoatRoughness:.27,...maps','clearcoat:style32?.82:.32,clearcoatRoughness:style32?.115:.27,...maps');
edit('app',"<small>'+R.cars[selected][0]+'</small>","<small>Base · '+R.cars[selected][0]+'</small>");
edit('work','function sky(g){',`function sky(g){
 const env=g.world15?.weather42;
 if(env!=null){
   const t=g.world15.elapsed42||0;
   g.sky=[1,1,2,1,3][env];g.dark=[0,.43,.25,1,.71][env];g.wet=env===2||env===4;
   g.grip=env===4?.77:env===2?.88:1;
   g.stormFlash=env===4&&t>0&&t%12<.2?1:0;
   return;
 }`);
edit('network15','[1,1.04,1.09,1.14][cfg32?.engine38','[1,1.04,1.09,1.14,1.115,1.05+.14*Math.max(0,1-Math.abs(g.v)/26)][cfg32?.engine38');
// Keep cabin lining, glass and headrests inside the short cab of an open-bed pickup.
edit('cabin18','const rearWall=sport?.82:suv?1.52:1.12;',`const pickup42=[52,53,54].includes(u.style32);
 const rearWall=pickup42?R.coach38[u.style32-13][7]-.08:sport?.82:suv?1.52:1.12;`);
edit('cabin18','if(!sport)seat(.405*q,back,true);','if(!sport&&!pickup42)seat(.405*q,back,true);');
edit('cabin18','if(!sport){b.box(hide,0,1,back','if(!sport&&!pickup42){b.box(hide,0,1,back');

edit('network15','g.v=clamp(g.v+dt*(force-','const longitudinal43=bus?force:R.cup25.tyre43(force,grip,g.v,g.braking,i.hand);g.v=clamp(g.v+dt*(longitudinal43-');
edit('network15','const cap=10.6*grip/Math.max(1,g.v)','const cap=10.6*grip*(bus?1:R.cup25.corner43(longitudinal43,grip))/Math.max(1,g.v)');

edit('network15','(m.road.e.dirt?.86:1)','R.cup25.surfaceGrip45(m.road.e,g.wet)');

// Keep collision samples moving between renders. A paused renderer must not
// leave a pedestrian permanently in the swept path of a long bus.
edit('streets16',"m.cross20.set(e.a+','+e.b,walk.position)",`m.cross20.set(e.a+','+e.b,{x:walk.position.x,z:walk.position.z,edge45:e,along45:along,side45:side,at45:g.t,rate45:(phase>1?-1:1)*2*(e.width+.92)/9.3})`);
edit('network15','if(m.replay||m.atlas)return;',`if(m.replay||m.atlas)return;
 if(m.cross20)for(const [key,p] of m.cross20){
   const e=p.edge45;if(!e)continue;
   const side=p.side45+(g.t-p.at45)*p.rate45;
   if(Math.abs(side)>=e.width+.37){m.cross20.delete(key);continue}
   p.x=e.p[0]+p.along45*e.x-e.z*side;
   p.z=e.p[1]+p.along45*e.z+e.x*side;
 }
 `);
