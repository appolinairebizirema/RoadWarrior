(function(R,T){
'use strict';
const L=R.life16,N=R.network15,W=L.wallet;
const kinds=['taxi','moto','bus','delivery'];
const say=t=>L.state?.().say(t);
L.station=m=>[1,5,7,14,17,32,37,43].map(i=>N.dist(N.points[N.stops[i]],[m.x,m.z])<54?N.names[i]:null).find(Boolean);
L.fill=g=>{
 const m=g.world15,cost=Math.ceil(100-m.fuel)*18;
 if(!L.station(m)||g.v>=.45)return;
 if(W.cash<cost)return say('Amafaranga ntahagije');
 W.cash-=cost;m.fuel=100;if(m.shift)L.checkpoint(m);L.save();say('Fuel 100% · −'+cost+' RWF');
};
L.free=(g,v,id=0)=>{
 const m=g.world15;
 const j={kind:kinds[id],bike:1,count:0,to:m.target,stage:'free',timer:0,via:null};
 v.setCar(g.s.car,{life16:j});m.fleet=j;g.model=[1,5,4,10][id];
};
L.fleet=(g,v)=>{
 const box=L.modal();
 box.innerHTML='<header><h2>Fleet</h2><button id="back17">✕</button></header><div class="lifeTabs"></div><p>Company vehicles · Buy more in Akazi → Fleet</p>';
 box.querySelector('#back17').onclick=L.close;
 for(const id of new Set([0,...W.owned])){
   const b=document.createElement('button');b.textContent=id===0?'Taxi · SUV':kinds[id].toUpperCase();
   b.onclick=()=>{if(g.world15.lock29){say('Unlock');return}if(Math.hypot(g.world15.x-g.world15.foot.x,g.world15.z-g.world15.foot.z)>3.7){L.close();say('Return to your vehicle');return}L.free(g,v,id);L.close();L.walk(g,true)};
   box.querySelector('.lifeTabs').append(b);
 }
};
L.walk=(g,swap=false)=>{
 const m=g.world15;
 if(m.foot){
   if(m.lock29){say('Unlock');return}
   if(Math.hypot(m.x-m.foot.x,m.z-m.foot.z)>3.7){say('Move closer to your vehicle');return}
   m.foot=null;m.cam=0;m.assist=false;g.reverse=false;return;
 }
 if(g.v>.45||m.atlas||m.replay||['exit','enter','done'].includes(m.shift?.stage)){say('Stop first');return}
 g.v=g.vx=g.steering=m.slide=m.roll=0;m.assist=false;m.autoPath=null;g.gas=false;
 m.foot={x:m.x-1.64*Math.cos(m.a),z:m.z-1.64*Math.sin(m.a),a:m.a,h:m.h,first:false};
};
L.stride=(g,dt,i)=>{
 const m=g.world15,p=m.foot;
 g.t+=dt;R.work.sky(g);
 p.a+=(i.steer||0)*2.35*dt;
 const speed=i.gas?2.65:i.brake?-1.9:0;
 const x=p.x+Math.sin(p.a)*dt*speed,z=p.z-Math.cos(p.a)*dt*speed,r=N.nearest(x,z);
 p.moving=!!speed;
 if(!R.cup25.unsafe(m,x,z)&&r&&r.gap<r.e.width+2.4&&Math.hypot(x-m.x,z-m.z)<68){
   p.x=x;p.z=z;p.h+=(r.h-p.h)*Math.min(1,dt*15);
 }
};
L.pedestrian=(v,g,t)=>{
 const m=g.world15,p=m.foot;
 if(v.person17)v.person17.root.visible=false;
 if(!p)return;
 const data=v.hero.userData.body.userData;
 if(data.driver)data.driver.root.visible=false;
 if(data.doors?.length)data.doors[0].rotation.y=-.72;
 v.hero.visible=true;v.cabin.root.visible=false;
 const person=v.person17??=L.actor(v.district15.group,4,false,true);
 person.root.visible=!p.first;person.root.position.set(p.x,p.h+.09,p.z);person.root.rotation.y=-p.a;
 person.pose(t,0,p.moving?1:0);
 const s=Math.sin(p.a),c=Math.cos(p.a),d=p.first?0:3.8;
 v.camera.position.set(p.x-s*d,p.h+(p.first?1.69:2.26),p.z+c*d);
 v.camera.lookAt(p.x+s*4,p.h+1.27,p.z-c*4);v.camera.fov=66;v.camera.updateProjectionMatrix();
};
L.speak=(g,now=false)=>{
 const m=g.world15;
 if(m.hide27||!W.voice||!window.speechSynthesis||!window.SpeechSynthesisUtterance||m.foot)return;
 if(!now&&g.t<(m.nextVoice||0))return;
 let text=R.live15.cue(m).replace('You have arrived at','Ugeze kuri').replace('Turn around','Hindukira').replace('Continue','Komeza').replace('Turn left','Katira ibumoso').replace('Turn right','Katira iburyo').replace(' towards ',' ugana ');m.nextVoice=g.t+5;
 if(!m.arrived&&m.path?.length){
   let prev=[m.x,m.z],d=0,yaw=m.a;
   for(const n of m.path.slice(0,12)){
     const point=N.points[n],len=N.dist(prev,point);
     if(len<1){prev=point;continue}
     const dir=Math.atan2(point[0]-prev[0],prev[1]-point[1]);
     const delta=Math.atan2(Math.sin(dir-yaw),Math.cos(dir-yaw));
     if(d>5&&d<110&&Math.abs(delta)>.68){
       const range=d>70?100:d>35?50:20;
       text='Nyuma ya metero '+range+', katira '+(delta>0?'iburyo':'ibumoso')+' ugana '+N.label(m.target);
       break;
     }
     d+=len;prev=point;yaw=dir;if(d>110)break;
   }
 }
 if(!now&&m.lastVoice===text)return;
 m.lastVoice=text;
 try{const u=new SpeechSynthesisUtterance(text);u.lang='rw-RW';speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}
};
let wipers;
L.ui=g=>{
 L.speak(g);
 if(!wipers){
   wipers=document.createElement('div');wipers.id='wipers17';wipers.innerHTML='<i></i><i></i>';document.body.append(wipers);
 }
};
L.rush=g=>g.dark>.24&&g.dark<.76;
L.speedCamera=e=>e.kind>=2&&e.len>12&&e.id%6===0;
L.enforce=g=>{
 const m=g.world15,e=m.road.e;
 if(!L.speedCamera(e)||g.v<16.7||g.t<(m.nextCamera||0))return;
 m.nextCamera=g.t+35;
 W.cash=Math.max(0,W.cash-400);if(m.shift)m.shift.fines=(m.shift.fines||0)+1;L.save();say('Camera · 60 km/h · −400 RWF');
};
L.signal=(m,g)=>{
 let len=0,x=m.x,z=m.z;
 for(const n of m.path.slice(0,6)){
   const p=N.points[n],dx=p[0]-x,dz=p[1]-z;
   len+=Math.hypot(dx,dz);
   if(len>23)break;
   if(len>3&&m.remaining>len+5&&N.adj[n].length>=3&&N.adj[n].filter(a=>a.width>=5).length>=2)return L.red({a:m.road.e.a===n?m.road.e.b:m.road.e.a,b:n,d:0},g,Math.min(len,12))?Math.sqrt(9*Math.max(0,len-5)):100;
   x=p[0];z=p[1];
 }
 return 100;
};
L.pass=(m,e,x,z,dt,wait)=>{
 const clear29=!m.traffic.some(o=>{
   if(!o||o===e)return false;
   const dx=o.x-e.x,dz=o.z-e.z,ahead=x*dx+z*dz,side=z*dx-x*dz;
   return ahead>-10&&ahead<15&&side>.68&&side<4.5;
 });
 const safe=e.kind==='bike'&&clear29&&e.width>=5&&wait&&!m.traffic.some(o=>o&&o!==e&&Math.cos(o.yaw-e.yaw)<0&&Math.hypot(o.x-e.x,o.z-e.z)<21);
 e.offset=(e.offset||0)+R.clamp((safe?2.35:0)-(e.offset||0),-dt*1.2,dt*1.7);
 e.x+=z*e.offset;e.z-=x*e.offset;
 return safe&&e.offset>1.85;
};
})(RW,THREE);
