(function(R,T){
'use strict';
const N=R.network15,P=N.points,L=R.life16,C=R.cup25={},clip=R.clamp;
let config=['Sprint',0,3,1],series=null;
const career38=[['Sprint',0,8],['400 m',0,1],['Street Masters',1,5],['Mountain Rally',3,4],['Rain Cup',2,3],['Grand Prix 12',4,3],['Grand Prix 32',5,1],['800 m',0,1],['Taxi Cup',1,4],['Kigali Midnight',2,3],['Police Pursuit',3,1],['Circuit',4,4],['Rain Masters 16',5,6],['1000 m',0,1],['Grand Prix 20',1,5],['Night Rally',2,3],['Endurance',3,3],['Grand Prix 24',4,3],['Rain Extreme 24',5,2],['Kigali 24H',4,1]];
let careerStart=false;
const day43=()=>Math.floor((Date.now()+7200000)/86400000);
const tours=[["Nyabugogo Challenge", 5, 14, 6], ["Airport Express", 34, 1, 3], ["Arena Night Race", 10, 11, 1], ["Mountain Challenge", 7, 8], ["Kigali Grand Prix", 3, 27, 4], ["City Tower Sprint", 6, 22, 27], ["Kigali Marathon", 5, 14, 6, 22, 27, 3, 1, 11, 10, 2, 4, 9, 5],["Airport Challenge",0,1,3],["Nyamirambo Street Race",7,18,17],["Gahanga Run",43,45,47],["Gisozi – Nyarutarama",9,4,30],["Gikondo – Masaka",38,43,49],["Nyabugogo – Nyamirambo",5,7],["Kimironko – BK Arena",2,10],["KCC – Airport",3,0],["Kacyiru – Downtown",4,6],["Kicukiro – Gahanga",43,47],["Masaka – Gikondo",49,43,38]];
C.bind=()=>{
 const b=document.createElement('button');b.id='cup25';b.hidden=true;b.textContent='🏁  SIGANWA   ·   MANUAL';document.body.append(b);
 b.onclick=()=>{
  const box=L.modal();
  box.innerHTML=`<header>SIGANWA　 /　 KIGALI · ${(L.wallet.cup27?.round||0)+1}/7 <button>×</button></header>
  <div class="pair"><label>Isiganwa<select><option>Sprint</option><option>Kigali GP 5</option><option>Kigali 24H</option><option>Police Pursuit Pro</option><option>Taxi Cup</option><option>Street Masters</option><option>Grand Prix 12</option><option>Grand Prix 16</option><option>Grand Prix 20</option><option>Grand Prix 24</option><option>Grand Prix 30</option><option>Grand Prix 32</option><option>Rain Extreme 24</option><option>Rain Masters 16</option><option>Elimination 24</option><option>Team Racing</option><option>Mountain Rally</option><option>Knockout 12</option><option>Circuit</option><option>Elimination</option><option>400 m</option><option>Championship</option><option>800 m</option><option>1000 m</option><option>2000 m</option><option>Qualifying</option><option>Grid Final</option><option>Police Pursuit</option><option>Endurance Pro</option><option>Kigali Midnight</option><option>Rain Championship</option><option>Night Rally</option><option>Rain Cup</option><option>Pursuit</option><option>Time Trial</option><option>Drift</option><option>Endurance</option></select></label>
  <label>Urugendo<select>${tours.map(([s],i)=>'<option value="'+i+'">'+s+'</option>').join('')}</select></label></div>
  <div class="pair"><label>Inshuro<select><option>3</option><option>4</option><option>5</option><option>10</option></select></label>
  <label>Urwego<select><option value="0">Easy</option><option value="1">Normal</option><option value="2">Hard</option><option value="3">Extreme</option></select></label></div>
  <p>← → Yobora　 ↑ Umuriro　 ↓ Feri / Reverse<br>Kurikira imyambi. Gabanya umuvuduko mbere y’ikoni. GPS ntikuyoborera.</p>
  <button id="online36" style="width:100%;background:#65f6cc;color:#042235;font-weight:800;margin-bottom:6px">RUSH LINK · ONLINE 1v1 / GROUP</button>
  <button id="career38" style="width:100%;margin-bottom:6px;background:#19374a;color:#ffdf89"></button>
  <button id="grid25" class="active" style="width:100%">TANGIRA　 /　 8 RACERS</button>
  <details style="padding:8px 0;color:#bce6ff"><summary style="cursor:pointer">Driver · ${L.wallet.trophies27||0} 🏆 · Daily Sprint</summary>
  <label>Rush Link · Izina <input id="driver43" maxlength="16" placeholder="Driver"></label>
  <button id="daily43" style="width:100%;background:#143958;color:#ffdc8a">Sprint · ${tours[day43()%7][0]} · ${L.wallet.daily43===day43()?'✓':'+2,000 RWF'}</button></details>
  <button id="classic41" style="width:100%;margin-top:8px;background:#182c3b;color:#abbfcb">Classic · Highway tracks ↗</button>`;
  const driver43=box.querySelector('#driver43');
  driver43.value=L.wallet.player36||'';
  driver43.onchange=()=>{L.wallet.player36=driver43.value=driver43.value.replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,16);L.save()};
  box.querySelector('#daily43').onclick=()=>{series=null;config=['Sprint',day43()%7,3,1];L.close();L.state().action('run25')};
  box.querySelector('#classic41').onclick=()=>{L.close();L.state().action('events')};
  const career=box.querySelector('#career38'),stage=L.wallet.career38||0;
  const task=career38[stage];
  career.textContent=task?'CAREER '+(stage+1)+'/20 · '+task[0]+' · Top '+task[2]:'CAREER ✓ · 20/20';
  career.disabled=!task;
  career.onclick=()=>{
    if(!task)return;
    config=[task[0],task[1],4,stage>=13?2:1];series=null;L.close();careerStart=true;
    try{L.state().action('run25')}finally{careerStart=false}
  };
  const fields=[...box.querySelectorAll('select')];
  fields.forEach((f,i)=>f.value=config[i]);
  const modes=fields[0];
  for(const [name,pattern] of [['Kigali · Street',/^(Sprint|Street Masters|Taxi Cup|Kigali Midnight|Team Racing)$/],['Circuits & championships',/Grand Prix|GP 5|Circuit|Championship|Endurance|24H|Qualifying|Grid Final/],['Drag',/ m$/],['Rain & rally',/Rain|Rally/],['Knockout & pursuit',/Knockout|Elimination|Pursuit/],['Skill',/.*/]]){
   const group=document.createElement('optgroup');group.label=name;
   for(const option of [...modes.children])if(option.tagName==='OPTION'&&pattern.test(option.value))group.append(option);
   if(group.children.length)modes.append(group);
  }
  modes.value=config[0];
  (fields[0].onchange=()=>{fields[1].disabled=['Championship','400 m','800 m','1000 m','2000 m'].includes(fields[0].value);fields[2].disabled=!['Circuit','Endurance Pro'].includes(fields[0].value);
    const mode=fields[0].value;
    if(mode==='Mountain Rally'){fields[1].value='3';fields[1].disabled=true}
    if(mode==='Endurance Pro'&&+fields[2].value<5)fields[2].value=5;
    box.querySelector('p').textContent=mode==='Kigali GP 5'?'Grand Prix · 5 laps · 8 drivers':mode==='Kigali 24H'?'Inshuro 4 · Umunsi umwe wihutishijwe · PIT buri ruziga.':mode==='Police Pursuit Pro'?'Siga imodoka eshatu za polisi.':mode==='Taxi Cup'?'Siganwa n’abashoferi barindwi ba taxi.':mode==='Street Masters'?'Abandi bashobora gukoresha nitro ku mihanda igororotse.':mode==='Team Racing'?'Amakipe abiri · Wowe n’abo mukinana mufite ikimenyetso ◆. Amanota y’itsinda aterwa n’imyanya.':mode==='Mountain Rally'?'Nyamirambo → Rebero · Igihu n’imvura.':mode==='Knockout 12'?'Buri gice cy’urugendo havamo uwa nyuma.':mode==='Qualifying'?'Shaka igihe cyiza. Grid Final ikoresha igihe cyawe kuri uru rugendo.':mode==='Grid Final'?'Umwanya wo gutangiriraho ugenwa na Qualifying.':mode==='Police Pursuit'?'Siga imodoka ya polisi kugeza ku murongo wa nyuma.':mode==='Endurance Pro'?'5 / 10 laps · Hagarara kuri PIT buri lap uhamare amasegonda 3.':mode==='Pursuit'?'Uwo mukurikirana arakubanza metero 30. Musige mbere y’umurongo wa nyuma.':mode==='Night Rally'?'Ijoro · Imvura · Ibice 3. Gabanya umuvuduko mbere y’ikoni.':mode==='Rain Cup'?'Imvura · Gerageza amapine ya Wet muri Garage.':mode==='Endurance'?'2 laps · Hagurara kuri PIT amasegonda 3 kugira ngo wongeremo lisansi.':mode==='Drift'?'Fata handbrake mu ikoni. Rekura ukomeze mu muhanda ubone amanota.':mode==='Time Trial'?'Siganwa n’ibihe byawe. Igihe cyiza kirabikwa.':'← → Yobora   ↑ Umuriro   ↓ Feri / Reverse   ·   Gabanya umuvuduko mu ikoni';
    box.querySelector('#grid25').textContent=mode==='Police Pursuit Pro'?'TANGIRA / 4 RACERS':['Time Trial','Drift','Qualifying'].includes(mode)?'TANGIRA   /   SOLO':(mode==='Police Pursuit'||mode==='Pursuit'||['400 m','800 m','1000 m','2000 m'].includes(mode))?'TANGIRA　 /　 1 vs 1':'TANGIRA　 /　 '+(mode.endsWith('32')?32:mode.endsWith('30')?30:mode.endsWith('24')?24:mode.endsWith('20')?20:mode.endsWith('16')?16:mode.endsWith('12')?12:8)+' RACERS'})();
  box.querySelector('header button').onclick=L.close;
  box.querySelector('#grid25').onclick=()=>{
    config=fields.map((f,i)=>i?+f.value:f.value);
    series=config[0]==='Championship'?(L.wallet.cup27||{round:0,points:Array(8).fill(0)}):null; if(series)series={...series,points:[...series.points]};
    L.close();L.state().action('run25');
  };
 };
 return b;
};
function course(type,index){
 const [title,origin,...via]=tours[index],start=origin===5?60197:N.stops[origin];
 const circuit=['Kigali GP 5','Circuit','Elimination','Endurance','Endurance Pro','Kigali 24H'].includes(type);
 const {nodes:route,split}=window.City19[5][index];
 const nodes=route.slice(0,circuit?route.length:split),ds=[0];
 const widths=[0];
 for(let i=1;i<nodes.length;i++){
   ds.push(ds.at(-1)+N.dist(P[nodes[i-1]],P[nodes[i]]));
   widths.push(N.adj[nodes[i-1]].find(e=>e.to===nodes[i])?.width||3.8);
 }
 return {nodes,ds,widths,title,origin,target:circuit?origin:via.at(-1),length:ds.at(-1),index};
}
// Progress comes from the car's measured position, never from speed alone.
// Limit projection to adjacent route metres so a crossing cannot skip a lap.
function project(c,r,travel){
 let best=Infinity,out=null;
 const lap=Math.floor(r.d/c.length),radius=Math.abs(travel)+11;
 for(let j=Math.max(0,lap-1);j<=Math.min(c.laps-1,lap+1);j++){
  const off=j*c.length,local=r.d-off;
  if(local< -radius||local>c.length+radius)continue;
  let k=j===lap?r.hi:j<lap?c.nodes.length-1:1;
  while(k>1&&c.ds[k-1]>local-radius)k--;
  for(;k<c.nodes.length&&c.ds[k-1]<=local+radius;k++){
   const p=P[c.nodes[k-1]],q=P[c.nodes[k]],l=c.ds[k]-c.ds[k-1];
   if(l<.001)continue;
   const dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l,a=r.x-p[0],b=r.z-p[1];
   const s=clip(a*dx+b*dz,0,l),d=off+c.ds[k-1]+s;
   if(Math.abs(d-r.d)>radius)continue;
   const gap=Math.hypot(a-s*dx,b-s*dz),cost=gap+.022*Math.abs(d-r.d);
   if(cost<best){best=cost;out={d,hi:k,lane:b*dx-a*dz,gap,y:p[2]+(q[2]-p[2])*s/l,heading:Math.atan2(dx,-dz)}}
  }
 }
 return out;
}
function impact(g,c,speed){
 if(speed<3||c.time<c.hitAt)return;
 c.hitAt=c.time+.8;c.flash=c.time+.65;g.hp=Math.max(5,g.hp-Math.min(28,speed*.86));g.hurt=.6;g.emit('hit');
}
// Longitudinal and lateral forces share the same tyre contact patch.
C.surfaceGrip45=(edge,wet)=>{
 const kind=window.City19?.[9]?.[1]?.[edge?.id];
 return kind===2?(wet?.71:.83):kind===1?(wet?.84:.95):edge?.dirt?.86:1;
};
C.tyre43=(force,grip,v,braking,hand)=>{
 const limit=Math.max(.1,grip)*(braking?14.2:11.4);
 return clip(force,-limit,limit);
};
C.corner43=(force,grip)=>Math.sqrt(1-Math.min(.86,Math.abs(force)/(Math.max(.1,grip)*16.5))**2);
function manual(g,c,r,field,dt,i){
 const old={...r},grip=C.surfaceGrip45(g.world15.road?.e,g.wet)*(1-.26*c.wear31)*N.tyres29(g)*(g.wet?.72:1)*clip(g.grip||1,.76,1.2);
 const limit=g.car[2]*(g.boost?1.16:1)*(.72+.28*g.hp/g.maxHp);
 const cfg32=L.wallet.parts29?.[g.s?.car];
 const accel=g.gas&&!g.detached&&r.v<g.gearCap?g.ratio*(g.boost?(cfg32?.nos38?19:17):g.car[4]*([1,1.04,1.09,1.14,1.115,1.05+.14*clip(1-Math.abs(r.v)/26,0,1)][cfg32?.engine38||0]||1)*(cfg32?.turbo32?1.12:1))*(i.throttle??1)*(1-.62*r.v/limit):-1.15-.001*r.v*r.v;
 c.reverseHold=g.braking&&!i.hand&&r.v<.2?c.reverseHold+dt:0;
 if(g.gas&&c.rev){if(r.v<.2)c.rev=false;else g.braking=true}
 if(c.reverseHold>.5)c.rev=true;
 g.reverse=c.rev;
 const force=c.rev?(g.gas?-14:i.brake?4:-3):g.braking?-(i.hand?10:cfg32?.noABS32&&g.wet?10.5:14.2*(1-.19*clip(((c.heat43||0)-.64)/.36,0,1)))*grip*clip(i.pressure??1,0,1):accel;
 const road=g.world15.road?.e;
 const grade=road?clip((road.q[2]-road.p[2])/road.len*(road.x*Math.sin(r.yaw)-road.z*Math.cos(r.yaw)),-.25,.25):0;
 const slope43=r.v>.5||g.gas?9.81*grade*(c.rev?-1:1):0;
 const thrust=C.tyre43(force,grip,r.v,g.braking,i.hand);
 const v=clip(r.v+dt*(thrust-slope43),0,c.rev?6:limit),move=v*dt*(c.rev?-1:1);
 c.heat43=clip((c.heat43||0)+dt*((g.braking&&!i.hand?v*.008:0)-.025-v*.0008),0,1);
 g.world15.heat29=c.heat43;
 const steer=g.steering,lock=.73/(1+v*.059);
 const requested=v*Math.tan(lock*steer)/2.65;
 const cap=grip*(i.hand?6:11.6)*C.corner43(thrust,grip)/Math.max(1,v);
 const yaw=clip(requested,-cap,cap)*(c.rev?-1:1);
 g.skid=v>7&&(i.hand||Math.abs(requested)>cap*1.13);
 const a=r.yaw+yaw*dt;
 r.x+=Math.sin(a)*move;r.z-=Math.cos(a)*move;r.yaw=a;r.v=v;
 if(!move){g.world15.bankVel44=0;g.world15.roll*=Math.exp(-6*dt);return}
 const hit=project(c,r,move);
 // The shoulder is drivable. A hard barrier rejects only the movement into it.
 // Steering stays under player control, including reverse and re-entry.
 const shoulder=hit?c.widths[hit.hi]-.78:0;
 const wall=!hit||(hit.gap>shoulder+3.2&&hit.gap>(old.gap??0));
 const other=field.find(b=>b!==r&&!b.done&&Math.abs(b.y-r.y)<3&&C.overlap(r,b));
 if(wall||other){
   const rel=other?Math.abs(v-other.v*Math.cos(other.yaw-a)):v;
   Object.assign(r,old);r.v=0;impact(g,c,rel);
   c.message=wall?'FERI  ·  REVERSE':'CONTACT';c.warn=c.time+1;
 }else{
   Object.assign(r,hit);
   c.offRoad=hit.gap>shoulder;
   if(c.offRoad){
    r.v*=Math.exp(-dt*1.05);
    c.warn=c.time+.25;c.message='SUBIRA MU MUHANDA';
   }
   const heading=Math.cos(r.yaw-r.heading);
   if(heading<-.25){c.warn=c.time+.3;c.message='HINDUKIRA'}
   if(!c.offRoad&&r.d>=c.finish&&heading>.1&&!c.rev){r.done=true;r.time=c.time}
 }
 const target44=clip(-yaw*v*.007,-.095,.095);
 const vel44=(g.world15.bankVel44||0);
 const spring44=13;
 const error44=g.world15.roll-target44,decay44=Math.exp(-spring44*dt);
 const rate44=vel44+spring44*error44;
 g.world15.roll=target44+(error44+dt*rate44)*decay44;
 g.world15.bankVel44=(vel44-dt*spring44*rate44)*decay44;
}
function point(c,d){
 d=((d%c.length)+c.length)%c.length;
 let lo=0,hi=c.ds.length-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(c.ds[mid]<=d)lo=mid;else hi=mid}
 const a=P[c.nodes[lo]],b=P[c.nodes[hi]],q=(d-c.ds[lo])/(c.ds[hi]-c.ds[lo]);
 return {x:a[0]+q*(b[0]-a[0]),z:a[1]+q*(b[1]-a[1]),y:a[2]+q*(b[2]-a[2]),hi};
}
function angle(p,q){return Math.atan2(q.x-p.x,p.z-q.z)}
function place(c,r,d,lane){
 const p=point(c,d),before=point(c,Math.max(0,d-3)),after=point(c,Math.min(c.finish-.01,d+3)),yaw=angle(before,after);
 // Round the corners where two road segments meet.
 p.x=(before.x+p.x*2+after.x)/4;p.z=(before.z+p.z*2+after.z)/4;
 Object.assign(r,{d,lane,x:p.x+lane*Math.cos(yaw),z:p.z+lane*Math.sin(yaw),yaw,y:p.y,hi:p.hi});
}
let pending36=null;
C.online36=s=>{
 const prev=config,oldSeries=series;
 series=null;pending36=s;config=[s.mode===1?'400 m':s.mode===4?'Drift':'Time Trial',s.track,3,1];
 try{L.state().action('run25')}finally{pending36=null;config=prev;series=oldSeries}
};
C.start=(g,args=config)=>{
 const [type,route,count,level]=args,m=g.world15,c=m.cup=course(type,['400 m','800 m','1000 m','2000 m'].includes(type)?0:series?series.round:route);
 if(careerStart)c.stage38=L.wallet.career38||0;
 Object.assign(c,{hitAt:0,warn:0,reverseHold:0,rev:false,series,frames:[],record:0});
 Object.assign(c,{type,level,time:-3,laps:type==='Kigali GP 5'?5:type==='Kigali 24H'?4:type==='Endurance Pro'?(count===10?10:5):type==='Endurance'?2:type==='Elimination'?7:type==='Circuit'?count:1,lap:1,rank:8});
 const duel=['Pursuit','Police Pursuit'].includes(type)||['400 m','800 m','1000 m','2000 m'].includes(type);
 c.solo=['Time Trial','Drift','Qualifying'].includes(type);
 c.duel=duel;c.score=0;c.chain=0;c.pit=0;c.fuel=100;c.lastD=1.4;
 c.key29=type+'/'+c.index+'/'+level+'/'+c.laps+'/'+(g.s?.car||0);
 c.best=L.wallet.records29?.[c.key29];
 c.endurance31=type==='Kigali 24H'||type.startsWith('Endurance');c.pitAt31=c.length;c.wear31=0;
 const qt=L.wallet.records29?.['Qualifying/'+c.index+'/'+level+'/1/'+(g.s?.car||0)];
 c.grid31=type==='Grid Final'&&qt?clip(Math.round((qt/c.length*(15+level*3)-.72)*9),0,7):7;
 if(duel&&!type.includes('Pursuit'))c.title='Nyabugogo · '+type;
 c.finish=duel&&!type.includes('Pursuit')?parseInt(type,10)+1.4:c.length*c.laps-.02;
 const size=type.endsWith('32')?32:type.endsWith('30')?30:type.endsWith('24')?24:type.endsWith('20')?20:type.endsWith('16')?16:type.endsWith('12')?12:8;
 c.cut32=1;c.team32=type==='Team Racing';
 c.cars=['Keza','Kenny','Aline','Eric','Diane','Dan','Sam','YOU','Yves','Shema','Lise','Rita','Theo','Ange','Yvan','Isa','Jo','Gisa','Emma','Ari','Teta','Yann','Vivi','Brian','Gatesi','Akira','Joy','Gaby','Ally','Manzi','Pat','Bella'].slice(0,size).map((name,j)=>{
  const r={name,j,v:0,kind:'sedan',variant:j%2,side:j%2?1:-1};
  if(c.team32)r.name=(j%2?'◆ ':'◇ ')+r.name;
   r.out=c.solo?j<7:duel&&j<6;
   const slot=size>8?(j===7?size-1:j>7?j-1:j):j===7?c.grid31:j>=c.grid31?j+1:j;
   r.side=slot%2?1:-1;
   r.reserve33=5+(j%3);r.attack33=0;
   if(type==='Taxi Cup'&&j!==7)r.kind='taxi';
   if(type==='Police Pursuit Pro'){
     r.out=j<4;
     if(j<7){r.rescue=true;r.name='POLICE '+(j-3)}
   }
   if(type==='Police Pursuit'&&j===6){r.rescue=true;r.name='POLICE'}
   r.pitAt31=c.length;
   place(c,r,type==='Police Pursuit Pro'?1.4+Math.max(0,j-4)*9:type==='Police Pursuit'&&j===7?31.4:type==='Pursuit'&&j===6?31.4:duel?1.4:1.4+(size-1-slot)*(size>8?6.45:5.15),r.side*1.42);return r;
 });
 if(pending36){
   const s=pending36;
   c.online36=true;c.solo=false;c.duel=true;c.rank=1;
   c.cars[6].out=false;c.cars[6].remote36=true;
   c.cars[7].name=s.name;
   for(const j of [6,7]){
     const side=(j===7?1:-1)*(s.host?1:-1);
     if(j===7&&s.grid41){
       const row=Math.floor(s.grid41.index/2);
       place(c,c.cars[j],1.4+row*6.2,(s.grid41.index%2?1:-1)*1.42);
       continue;
     }
     place(c,c.cars[j],s.mode===5&&side<0?24:1.4,side*1.42);
   }
 }
 m.target=c.target;m.traffic=c.cars.filter(o=>o.j!==7).filter(o=>!o.out);g.step=race;sync(m);
};
function sync(m){
 const c=m.cup,r=c.cars[7];
 Object.assign(m,{x:r.x,z:r.z,h:r.y,a:r.yaw,dist:r.d,road:N.nearest(r.x,r.z),remaining:c.finish-r.d,path:c.nodes.slice(r.hi,r.hi+70)});
 c.rank=1+c.cars.filter(o=>!o.out&&o.d>r.d).length;
 c.lap=Math.min(c.laps,1+Math.floor(r.d/c.length));
}
function race(dt,i){
 const g=this,m=g.world15,c=m.cup,r=c.cars[7];
 if(c.result||m.replay||m.atlas)return;
 if(c.online36&&!R.rush36.ready(m))return;
 c.time+=dt;if(c.time<0)return;
 g.t+=dt;g.hurt=Math.max(0,g.hurt-dt);R.work.sky(g);if(c.type==='Kigali Midnight'){g.dark=1;g.sky=1;g.wet=false}else if(c.index===2||c.type==='Night Rally'){g.dark=1;g.sky=2}
 if(c.type==='Rain Championship'||c.type==='Rain Cup'||c.type==='Night Rally'){g.wet=1;g.sky=2;if(c.type==='Rain Cup')g.dark=.18;if(c.type==='Rain Championship'){g.sky=3;g.dark=.5+.35*Math.sin(g.t*.025)}}
 if(c.type==='Kigali 24H'){
   const phase=r.d/c.finish;
   c.clock33=(6+phase*24)%24;
   g.dark=.5-.5*Math.cos(phase*Math.PI*2-Math.PI/2);
   g.wet=phase>.28&&phase<.53;g.sky=g.wet?2:g.dark>.7?1:0;
 }
 if(c.type==='Rain Extreme 24'){g.sky=3;g.dark=.74;g.wet=true}
 if(c.type==='Rain Masters 16'){
    g.wet=true;g.sky=2;g.dark=.42+.26*Math.sin(g.t*.034)
  }
  if(c.type==='Mountain Rally'){g.sky=4;g.wet=true;g.dark=.42}
 if(m.weather42!=null)R.work.sky(g);
 g.reverse=c.rev;g.braking=!!(i.hand||i.brake);g.gas=!!(i.gas&&!g.braking);
 g.boost=g.gas&&i.boost&&g.nitro>1;g.nitro=clip(g.nitro+dt*(g.boost?-17:4),0,g.cap);
 g.steering+=((i.steer||0)-g.steering)*(1-Math.exp(-dt*9.7));
 R.work.engage(g,i);V14.drive(g,dt,i);
 const field=c.cars.filter(o=>!o.out).sort((a,b)=>b.d-a.d);
 if(!c.online36)C.queueSpace(g,field.filter(o=>o!==r),c.time);
 for(const o of field){
  if(o.done||o.remote36)continue;
  const ahead=field.findLast(b=>b!==o&&b.d>o.d&&b.d-o.d<19&&Math.abs(b.lane-o.lane)<2.15);
  const pt=x=>point(c,Math.min(c.finish-.01,o.d+x)),bend=1-Math.cos(angle(pt(0),pt(10))-angle(pt(10),pt(30)));
  let lane,speed;
  if(o===r){
   // Only warn. The driver retains steering, braking and gear control.
   c.corner27='';
   if(r.v>4&&!c.rev){
     const reach=clip(r.v*r.v/13+8,13,95);
     const p=pt(0),q=pt(reach*.64),z=pt(reach);
     const bend=angle(q,z)-angle(p,q);
     if(Math.hypot(z.x-q.x,z.z-q.z)>1&&Math.cos(bend)<.58)
       c.corner27=Math.sin(bend)>0?'FERI · IBURYO →':'← IBUMOSO · FERI';
   }
   if(c.endurance31){
      if(c.serviced&&r.d>c.pitAt31+40&&c.pitAt31+c.length<c.finish){
        c.serviced=false;c.pitAt31+=c.length;c.pit=0;
      }
      // The player must stop manually within 32 m of the lap gate.
      const stop=Math.abs(r.d-c.pitAt31)<32&&!c.offRoad;
      if(!c.serviced&&stop&&r.v<.18&&!g.gas){
        c.pit+=dt;
        if(c.pit>=3){c.serviced=true;c.wear31=0;c.fuel=100;g.hp=Math.min(g.maxHp,g.hp+20);g.emit('perfect')}
      }else if(!c.serviced)c.pit=0;
      if(c.fuel<=0)g.gas=g.boost=false;
      if(!c.serviced&&r.d>c.pitAt31+32)c.result='PIT MISSED';
    }
    const physical=c.online36&&m.touch37&&performance.now()-(m.rival36.at37||-Infinity)<275&&!m.rival36.finished37;
     manual(g,c,r,c.online36&&!physical?[r]:field,dt,i);
    const covered=Math.max(0,r.d-c.lastD);c.lastD=r.d;
    if(c.endurance31)c.wear31=clip(c.wear31+covered*(g.skid?2.2:.7)/c.length,0,1);
    if(c.endurance31)c.fuel=Math.max(0,c.fuel-covered*86/c.length);
    if(c.type==='Drift'){
      if(c.offRoad||c.rev||c.flash>c.time)c.chain=0;
      else if(g.skid&&r.v>7&&Math.abs(g.steering)>.25&&covered>0){
        c.chain+=Math.min(covered,r.v*dt*1.25)*Math.abs(g.steering)*12;
      }else if(c.chain>0&&covered>0&&!g.skid){c.score+=Math.floor(c.chain);c.chain=0}
    }
    continue;
  }else{
   if(ahead&&c.time>=(o.pass35||0)&&bend<.012&&Math.abs(o.lane-o.side*1.42)<.07&&!field.some(b=>b!==o&&Math.abs(b.d-o.d)<8&&b.lane*o.side<0)){o.side*=-1;o.pass35=c.time+1.4;}
   lane=o.lane+clip(o.side*1.42-o.lane,-dt*3,dt*3);
   const lapse=Math.sin(c.time*(.31+.023*o.j)+o.j*3.8)>.986;
   const hairpin32=c.cars.length>8?1-Math.cos(angle(pt(14),pt(32))-angle(pt(32),pt(55))):0;
   const pro33=['Kigali GP 5','Grand Prix 32','Rain Extreme 24','Grand Prix 30','Grand Prix 24','Rain Masters 16','Elimination 24','Grand Prix 20','Street Masters','Kigali 24H','Police Pursuit Pro','Taxi Cup'].includes(c.type);
   const boost33=pro33&&o.reserve33>0&&!ahead&&bend<.004&&o.v>10&&c.time>o.attack33&&Math.sin(c.time*.78+o.j)>.55;
   if(boost33)o.reserve33=Math.max(0,o.reserve33-dt);
   if(pro33&&bend>.05)o.attack33=c.time+1.4;
   const goal=(boost33?1.28:1)*(1/(1+hairpin32*.83))*(o.rescue?1.23:1)*(g.wet&&['Rain Extreme 24','Rain Masters 16','Rain Cup','Night Rally','Rain Championship'].includes(c.type)?.83:1)*(lapse?.69:1)*(18+6*c.level-(o.j%8)*.66+2*Math.sin(o.d*.018+o.j))/(1+bend*(4.6-.22*(o.j%8)));
   speed=o.v+clip(goal-o.v,-16*dt,(6+c.level+.24*o.j)*(boost33?1.65:1)*dt);
  }
  // Queue before a sharp bend instead of running side by side through it.
   const leader=field.findLast(b=>b!==o&&!b.done&&b.d>o.d&&b.d-o.d<35);
   if(leader&&(bend>.012||Math.abs(leader.lane-o.lane)<2.24)){
     const room=leader.d-o.d-7.5-(c.cars.length>=24||c.type==='Rain Masters 16'?Math.min(6,o.v*(g.wet?.27:.14)):0);
     speed=Math.max(0,Math.min(speed,leader.v+room*.76));
   }
  // Leave extra headway behind a slow player, even on overlapping course sections.
  const gap=C.clearance(o,r);
  if(gap<C.buffer(o,true)&&Math.cos(o.yaw-r.yaw)>.5&&r.v<o.v+2){
    speed=Math.max(0,Math.min(speed,Math.max(o.v-19*dt,r.v+(gap-4.6)*.74)));
  }
  if(o.yieldUntil26>c.time){
    speed=o.backUntil26>c.time?-Math.min(1.85,o.d/dt):0;lane=o.lane;
  }
  // Apply a three-second service stop to rivals as well as the player.
  if(c.endurance31&&o.serviced&&o.d>o.pitAt31+40&&o.pitAt31+c.length<c.finish){
     o.serviced=false;o.pitAt31+=c.length;o.pit29=0;
   }
   if(c.endurance31&&!o.serviced){
    const gap=o.pitAt31+21-o.j*7-o.d;
    if(gap<85)speed=Math.min(speed,Math.sqrt(13*Math.max(0,gap)),Math.max(0,gap)/dt);
    if(gap<.15){
      speed=0;o.pit29=(o.pit29||0)+dt;
      if(o.pit29>=3)o.serviced=true;
    }
  }
  const old={...o},blocked=()=>field.some(b=>b!==o&&!b.done&&Math.abs(o.y-b.y)<3&&
    C.overlap(o,b));
  // Back away under speed limits, check every step against the entire grid.
  if(o.retreat28>c.time&&!(o.pit29&&!o.serviced)){
    speed=-Math.min(2.4,o.d/dt);
    lane=o.lane+clip(o.side*1.46-o.lane,-1.4*dt,1.4*dt);
  }
  const advance=l=>place(c,o,clip(old.d+speed*dt,0,c.finish),l);
  advance(lane);if(blocked())advance(old.lane);
  if(blocked()&&speed>0){
    // Slide away from side contact at a bounded lateral speed.
    for(const side of [Math.sign(old.lane)||1,-(Math.sign(old.lane)||1)]){
      advance(clip(old.lane+side*dt*1.4,-1.52,1.52));
      if(!blocked())break;
    }
  }
  if(blocked()){
    Object.assign(o,old);speed=0;o.stuck=(old.stuck||0)+dt;
    // A bumper or mirror behind may prevent retreat. Allow a forward attempt
    // after each short reverse instead of perpetually renewing the timer.
    if(o.stuck>.72+.05*o.j&&!(o.yieldUntil26>c.time)&&!(o.retreat28>c.time-.6)){
      const opposing=Math.abs(o.d-r.d)>60&&Math.hypot(o.x-r.x,o.z-r.z)<16;
      o.side=opposing?1:-(Math.sign(o.lane)||1);
      o.retreat28=c.time+1.65+.12*(o.j%3);
      o.stuck=0;
    }
  }else o.stuck=0;
  o.braking=speed<old.v;o.v=Math.max(0,speed);
  if(o.d>=c.finish){o.done=true;o.time=c.time}
 }
 g.v=r.v;g.z=Math.max(0,r.d);g.drivetrain(dt);g.ride.step(g,dt);sync(m);N.springs27(g,dt);
 c.rank=1+c.cars.filter(o=>o!==r&&!o.out&&(o.done||o.d>r.d)).length;
 if((c.type==='Knockout 12'||c.type==='Elimination 24')&&field.length>2&&field[0].d>=c.finish*c.cut32/(c.cars.length-1)){
   const last=field.at(-1);last.out=true;c.cut32++;if(last===r)c.result='ELIMINATED';
 }
 if(c.type==='Elimination'&&field.length>2&&field[0].d>=c.length*(9-field.length)){
   const last=field.at(-1);last.out=true;if(last===r)c.result='ELIMINATED';
 }
 if(r.out)c.rank=field.length;
 if(!c.splits30)c.splits30=[];
 const sector=c.splits30.length;
 if(sector<3&&r.d>=c.finish*(sector+1)/3-.001){
   const prev=c.splits30[sector-1]||0,elapsed=c.time-prev;
   c.splits30.push(c.time);
   const key=c.key29+'/'+sector,best=L.wallet.sectors30?.[key];
   c.delta30='S'+(sector+1)+' · '+elapsed.toFixed(2)+'s '+(best==null?'':(elapsed<=best?'★ ':'+')+(elapsed-best).toFixed(2));
   c.until30=c.time+4;
   if(best==null||elapsed<best)(L.wallet.sectors30??={})[key]=elapsed;
 }
 if(r.done&&!c.result){c.result='FINISH';if(c.online36)r.time=Math.max(.001,(performance.now()-c.go36)/1000)}
 if(c.time>=c.record||c.result){
   // Decimate older samples uniformly, keeping the full timeline.
   if(c.frames.length>=6000){
     c.frames=c.frames.filter((_,i)=>i%2===0);
     c.interval28=(c.interval28||.12)*2;
   }
   c.record=c.time+(c.interval28||.12);
   c.frames.push([c.time,...c.cars.map(o=>[o.x,o.y,o.z,o.yaw,o.d,o.out||o.done])]);
 }
 if(c.result){
   g.v=0;g.gas=false;g.emit('perfect');
   if(!c.online36&&!r.out&&c.result==='FINISH'){
     c.prize=(c.duel?3-c.rank:c.solo?2:c.type==='Police Pursuit Pro'?5-c.rank:c.cars.length+1-c.rank)*450*(1+c.level);
     if(c.team32){
       const order=[...c.cars].sort((a,b)=>(a.time??Infinity)-(b.time??Infinity)||b.d-a.d);
       c.teamPoints32=order.reduce((sum,o,k)=>sum+(o.j%2?8-k:0),0);
       if(c.teamPoints32>18)c.prize+=3000;
     }
     if(c.type==='Drift')c.prize=Math.min(5000,c.score);
     if(c.solo){
       const value=c.type==='Drift'?c.score:c.time;
       c.record29=c.best==null||(c.type==='Drift'?value>c.best:value<c.best);
       if(c.record29)(L.wallet.records29??={})[c.key29]=c.best=value;
     }
     if(series){
       const order=[...c.cars].sort((a,b)=>(a.time??Infinity)-(b.time??Infinity)||b.d-a.d);
       order.forEach((o,j)=>series.points[o.j]+=[15,12,10,8,6,4,2,1][j]);
       if(series.round===6&&series.points[7]===Math.max(...series.points))c.prize+=15000;
     }
     if(series)L.wallet.cup27=series.round===6?null:{round:series.round+1,points:[...series.points]};
     if(c.rank===1&&!c.solo)L.wallet.trophies27=(L.wallet.trophies27||0)+1;
     c.podium=[...c.cars].filter(o=>!o.out).sort((a,b)=>(a.time??Infinity)-(b.time??Infinity)||b.d-a.d).slice(0,3).map((o,i)=>['🥇','🥈','🥉'][i]+o.name).join(' ');
     if(c.stage38!=null&&c.stage38===(L.wallet.career38||0)&&c.rank<=career38[c.stage38][2]){
        L.wallet.career38=c.stage38+1;c.prize+=1000*(1+c.stage38);
        c.podium='CAREER ✓ '+(c.stage38+1)+'/20 · '+c.podium;
     }
     if(c.type==='Sprint'&&c.index===day43()%7&&L.wallet.daily43!==day43()&&!c.out){
       L.wallet.daily43=day43();c.prize+=2000;c.podium='DAILY +2,000 RWF · '+c.podium;
     }
     L.wallet.cash+=c.prize;L.save();
   }
 }
 m.traffic=c.cars.filter(o=>o.j!==7).map(o=>o.out||o.done?null:o);
 if(!m.history.length||g.t-(m.at25||0)>.065){m.at25=g.t;m.history.push([m.x,m.h,m.z,m.a,m.dist]);if(m.history.length>220)m.history.shift()}
}
C.hud=(bar,g)=>{
 const c=g.world15.cup;
 const special=c.team32&&c.result?'◆ '+c.teamPoints32+' – '+(36-c.teamPoints32)+' ◇':(c.type==='Knockout 12'||c.type==='Elimination 24')&&!c.result?'CUT '+Math.max(0,Math.round(c.finish*c.cut32/(c.cars.length-1)-c.cars[7].d))+' m':c.time<c.until30?c.delta30:c.type==='Pursuit'?'GAP '+(c.cars[6].d-c.cars[7].d).toFixed(0)+' m':c.type==='Drift'?'DRIFT '+c.score+' +'+Math.floor(c.chain)+' · BEST '+(c.best||0):
 (c.type==='Qualifying'||c.type==='Time Trial')?'BEST '+(c.best?c.best.toFixed(2)+' s':'—'):
 c.endurance31?'TYRE '+Math.round(100-100*c.wear31)+'% · FUEL '+Math.round(c.fuel)+'% · '+(c.serviced?'PIT ✓':Math.abs(c.cars[7].d-c.pitAt31)<32?'STOP '+Math.max(0,3-c.pit).toFixed(1)+'s':'PIT '+Math.round(c.pitAt31-c.cars[7].d)+' m'):'';
 const label=c.result||(c.time<0?N.names[c.origin]+'  ·  '+Math.ceil(-c.time):c.time<1?'GO!':c.type);
 const hint=c.time<c.warn?c.message:g.skid?'SLIP':g.reverse?'REVERSE':c.corner27||'';
 const result=c.result&&!c.online36?'<strong>'+(c.podium||'')+' 🏆'+(L.wallet.trophies27||0)+' +'+(c.prize||0)+' RWF'+(c.series?' · '+c.series.points[7]+' pts':'')+'</strong><button id="again25">'+(c.series&&c.series.round<6?'Next →':'↻ Ongera')+'</button><button id="film26">Replay</button><button id="slow33">'+(c.slow33?'¼×':'1×')+'</button><button id="angle31">Cam</button><button id="end25">Home</button>':'';
 const clock33=c.type==='Kigali 24H'?'<strong>'+String(Math.floor(c.clock33??6)).padStart(2,'0')+':'+String(Math.floor(((c.clock33??6)%1)*60)).padStart(2,'0')+'</strong>':'';
 const lamp42=c.time<0?'<strong style="background:#030a11;padding:5px 12px;border-radius:18px;color:#ff472f;letter-spacing:4px">'+('●'.repeat(4-clip(Math.ceil(-c.time),1,3)))+'</strong>':c.time<1?'<strong style="color:#49ef9a">●●● GO</strong>':'';
 const html=lamp42+clock33+(special?'<strong>'+(c.record29?'★ ':'')+special+'</strong>':'')+'<strong>'+label+(g.world15.group38?' · GROUP':'　 P'+c.rank+' / '+(c.cars.filter(o=>!o.out).length+(c.cars[7].out?1:0)))+'</strong><strong>LAP '+c.lap+'/'+c.laps+'　 '+Math.max(0,c.time).toFixed(1)+' s</strong>'+(hint?'<strong>'+hint+'</strong>':'')+result;
 if(bar.key26!==html||!bar.firstElementChild){
   bar.key26=html;bar.innerHTML=html;
   if(c.result&&!c.online36){
    bar.querySelector('#again25').onclick=()=>{if(series){if(series.round<6)series.round++;else series={round:0,points:Array(8).fill(0)}}L.state().action('run25')};
    bar.querySelector('#end25').onclick=()=>L.state().action('home');
    bar.querySelector('#angle31').onclick=()=>c.angle31=((c.angle31||0)+1)%4;
    bar.querySelector('#slow33').onclick=()=>{
      const now=performance.now(),run=c.playback;
      if(run)run.start=now-(now-run.start)*(c.slow33?.25:4);
      c.slow33=!c.slow33;
    };
    bar.querySelector('#film26').onclick=()=>{c.playback=c.playback?null:{start:performance.now(),i:0}};
   }
 }
};
C.film=m=>{
 const c=m.cup;if(!c?.result)return;
 if(c.online36&&!c.playback){
   const r=c.cars[7];
   m.traffic=m.group38||[m.rival36];m.x=r.x;m.h=r.y;m.z=r.z;m.a=r.yaw;m.dist=r.d;return
 }
 const run=c.playback,frames=c.frames;
 if(run){
  const time=(performance.now()-run.start)/(c.slow33?4000:1000);
  while(run.i<frames.length-1&&frames[run.i+1][0]<=time)run.i++;
  if(time>=c.time)c.playback=null;
 }
 let frame=frames[run?run.i:frames.length-1];
 if(run&&run.i<frames.length-1){
   const next=frames[run.i+1],now=(performance.now()-run.start)/(c.slow33?4000:1000),q=clip((now-frame[0])/(next[0]-frame[0]||1),0,1);
   frame=frame.map((row,i)=>!i?row:row.map((a,k)=>{
     if(k===5)return a;
     const d=next[i][k]-a;return a+q*(k===3?Math.atan2(Math.sin(d),Math.cos(d)):d);
   }));
 }
 const p=frame[8];
 [m.x,m.h,m.z,m.a,m.dist]=p;m.road=N.nearest(m.x,m.z);
 m.traffic=frame.slice(1).map(([x,y,z,yaw,d,off],j)=>off?null:{...c.cars[j],x,y,z,yaw,d}).filter((o,j)=>j!==7);
};
C.sample=point;
// Oriented footprints, with the extra coach section behind its front axle.
C.body=m=>({x:m.x,z:m.z,yaw:m.a,kind:m.shift?.kind||m.fleet?.kind,hero:true});
function rect(o){
 const a=o.yaw,s=Math.sin(a),c=Math.cos(a),bus=o.kind==='bus',ext=o.hero&&bus&&!window.mobile16?1.76:0;
 return [o.x-s*ext,o.z+c*ext,s,c,bus?4.32+ext:o.kind==='truck'?3.3:o.kind==='moto'||o.kind==='bike'?1.23:2.54,bus?1.31:o.kind==='moto'||o.kind==='bike'?.52:1.07];
}
// Clearance along a driver's heading, measured between bumpers, not centres.
// The projected half-length includes the extra section behind the PC coach.
C.clearance=(follower,leader)=>{
 if(!leader||!Number.isFinite(leader.x)||Math.abs(follower.x-leader.x)>52||Math.abs(follower.z-leader.z)>52)return Infinity;
 const [x,z,s,c,len,w]=rect(follower),[X,Z,S,D,L,W]=rect(leader);
 const ahead=(X-x)*s-(Z-z)*c;
 if(ahead<=0)return Infinity;
 const parallel=Math.abs(s*S+c*D),across=Math.abs(s*D-c*S);
 if(Math.abs((X-x)*c+(Z-z)*s)>w+W*parallel+L*across+.24)return Infinity;
 return ahead-len-L*parallel-W*across;
};
C.rear36=(m,o)=>{
 const self=C.body(m),ext=self.kind==='bus'&&!window.mobile16?3.52:0;
 self.x-=ext*Math.sin(m.a);self.z+=ext*Math.cos(m.a);self.yaw+=Math.PI;self.hero=false;
 return Number.isFinite(o?.yaw)?C.clearance(self,o):Infinity;
};
C.buffer=(o,player=false)=>{
 const v=Math.max(0,o.v||0);
 return (player?4.6:o.kind==='bus'||o.kind==='truck'?3.4:2.5)+.66*v+v*v/22;
};
// If traffic pins the player, pass a request for space down the queue.
// Only the other drivers move. Each still checks its rear before backing up.
C.queueSpace=(g,list,clock)=>{
 const m=g.world15,hero=C.body(m);
 const cars=list.filter(o=>o&&!o.done&&!o.out&&Number.isFinite(o.x));
 if(g.v>3&&!g.reverse)return;
 const front=cars.some(o=>C.clearance(hero,o)<4.8);
 for(const o of cars){
   if(Math.cos(o.yaw-m.a)<.58||o.v>3.5)continue;
   const gap=C.clearance(o,hero);
   if(gap<(g.reverse?6.5:front?5.2:2.25)){
     o.yieldUntil26=clock+2.4;o.space26=true;
   }
 }
 for(let n=0;n<cars.length;n++){
   let changed=false;
   for(const o of cars)if(o.space26){
     for(const rear of cars){
       if(rear===o||rear.space26||rear.v>3.5||Math.cos(rear.yaw-o.yaw)<.67)continue;
       if(C.clearance(rear,o)<3.1){rear.space26=true;rear.yieldUntil26=clock+1.6;changed=true}
     }
   }
   if(!changed)break;
 }
 for(const o of cars){
   if(o.space26){
     o.space26=false;
     // Keep a reserve for stopped or crossing traffic behind this vehicle.
     const look={...o,yaw:o.yaw+Math.PI};
     if(!cars.some(b=>b!==o&&C.clearance(look,b)<.68))o.backUntil26=clock+.17;
   }
 }
};
C.overlap=(u,v)=>{
 if(!v||Math.abs(u.x-v.x)>17||Math.abs(u.z-v.z)>17)return false;
 const [x,z,s,c,l,w]=rect(u),[X,Z,S,D,L,W]=rect(v),a=Math.abs(s*S+c*D),b=Math.abs(s*D-c*S),i=x-X,j=z-Z;
 return Math.abs(i*s-j*c)<l+a*L+b*W&&Math.abs(i*c+j*s)<w+b*L+a*W&&Math.abs(i*S-j*D)<L+a*l+b*w&&Math.abs(i*D+j*S)<W+b*l+a*w;
};
C.inside=(o,x,z)=>{
 const [u,v,s,c,l,w]=rect(o);
 return Math.abs((x-u)*s-(z-v)*c)<l+.26&&Math.abs((x-u)*c+(z-v)*s)<w+.26;
};
C.unsafe=(m,x,z)=>C.inside(C.body(m),x,z)||m.traffic.some(o=>o&&Math.abs(o.x-x)<7&&C.inside(o,x,z));
// The nearest centre line can belong to the lower street at a junction.
// Test the actual asphalt ribbon beneath each axle, including both shoulders.
C.surface=(x,z,h,a,kind,hero)=>{
 const bus=kind==='bus',front=bus?4.18:2.36,back=bus?(hero&&!window.mobile16?7.7:4.18):2.36;
 const sn=Math.sin(a),cs=Math.cos(a),pool=N.near(x,z),radius=bus?1.03:.87;
 const center=N.nearest(x,z,pool);
 // A tyre cannot reach a road whose centreline is further than half width + the footprint radius.
 const reach=Math.hypot(Math.max(front,back),radius)+.04;
 let count=0;
 for(const edge of pool){
   const dx=x-edge.p[0],dz=z-edge.p[1],margin=reach+edge.width;
   if(Math.abs(dx*edge.z-dz*edge.x)>margin)continue;
   const along=dx*edge.x+dz*edge.z;
   if(along>=-margin&&along<=edge.len+margin)pool[count++]=edge;
 }
 pool.length=count;
 const base=center&&center.gap<=center.e.width+.3?center.h:h;
 const sample=(d,w)=>{
   const X=x+sn*d+cs*w,Z=z-cs*d+sn*w;
   let top=-Infinity;
   for(const e of pool){
     const dx=X-e.p[0],dz=Z-e.p[1],u=dx*e.x+dz*e.z;
     const side=dx*e.z-dz*e.x;
     if(Math.abs(side)>e.width+.025)continue;
     if(u<0||u>e.len){
       const end=u<0?0:1,offset=u-end*e.len;
       if(offset*offset+side*side>e.width*e.width)continue;
       const rim=(end?e.q:e.p)[2]-.19*Math.hypot(offset,side);
       if(rim<=base+2.35+.34*Math.abs(d))top=Math.max(top,rim);
       continue;
     }
     const y=e.p[2]+(e.q[2]-e.p[2])*clip(u/e.len,0,1);
     if(y<=base+2.35+.34*Math.abs(d))top=Math.max(top,y);
   }
   return top;
 };
 const axle=d=>Math.max(sample(d,-radius),sample(d,radius),sample(d,0));
 const mid=Math.max(base,axle(0)),f=axle(front),b=axle(-back);
 const grade=clip(((Number.isFinite(f)?f:mid)-(Number.isFinite(b)?b:mid))/(front+back),-.34,.34);
 let deck=Math.max(mid,f-front*grade,b+back*grade);
 // Protect the axle contact patches even when the bumper is over a different road.
 if(!bus)deck=Math.max(deck,axle(1.42)-1.42*grade,axle(-1.42)+1.42*grade);
 if(bus)deck=Math.max(deck,axle(front*.55)-front*.55*grade,axle(-back*.55)+back*.55*grade);
 return [Math.atan(grade),deck];
};
const base=P[N.stops[5]],rot=-L.bay28(5).a-Math.PI/2,co=Math.cos(rot),si=Math.sin(rot);
C.yard=(x,z)=>{
 const dx=x-base[0],dz=z-base[1],u=co*dx-si*dz,v=-si*dx-co*dz;
 return Math.abs(u)<48&&v>2&&v<48;
};
C.queue=(o,i)=>{
 const u=-30+Math.floor((i%35)/5)*10+(i>=35?2.66:0)+(i%2)*.74,v=5.5+i%5*1.03;
 o.position.set(base[0]+co*u-si*v,base[2]+.19,base[1]-si*u-co*v);o.rotation.y=rot+.23*Math.sin(i);
};
C.station=(parent,sign)=>{
 const yard=new T.Group(),b=new R.Batch();
 const moving=[],lights=new R.Batch();C.depot={yard,moving};
 for(let lane=-3;lane<=3;lane++){
   const x=lane*10;
   for(let k=0;k<3;k++){
     b.box(0x386975,x,4.22,-6.12-k*1.92,9.78,.065,.09);
     lights.box(0xffedce,x,3.88,-6.12-k*1.92,2.62,.055,.18);
   }
   for(let side of [-1,1]){
     b.box(0x91a5ae,x+side*2.13,1,-7.8,.069,.066,4.7);
     for(let n=0;n<3;n++)b.box(0x667481,x+side*2.13,.59,-10+n*2.2,.064,.83,.064);
   }
   sign(yard,'P'+(lane+4),x-3.86,2.47,-4.73,0,1.82);
 }
 
 for(let k=-3;k<=3;k++){
   const x=k*10;
   sign(yard,['TICKETS','IKAZE','COFFEE','AMATIKETI','SHOP','KIGALI','MOBILE MONEY'][k+3],x,3,-40.33,0,6.15);
   for(let j=0;j<3;j++){
     b.box(0x273f4e,x-2+j*2,1.68,-40.32,.08,1.8,.14);
     b.box(0xb37944,x-2+j*2,.92,-40,1.9,.14,.66);
   }
   for(let j=0;j<4;j++)b.box(j%2?0xf6f6db:0x273241,x-3.75+j*2.5,.21,-4.62,2.49,.19,.29);
   if(window.FleetData19&&k%2===0){
     const bus=R.trafficAsset19(k===0?0:7);bus.geometry=bus.geometry.clone();bus.rotation.y=Math.PI/2;
     bus.position.set(x,.06,-26.5);yard.add(bus);moving.push(bus);
   }
 }
 for(const x of [-37,37]){
   b.box(0x11303c,x,1.48,-7.8,2.9,3,3.6);b.box(0x6eb8be,x,1.73,-5.94,2.8,1.19,.15);
   sign(yard,x<0?'SOHOKA →':'IKAZE',x,3.52,-5.8,0,4.2);
 }
 for(let i=-3;i<=3;i++){
   const x=i*10;
   for(let k=0;k<6;k++)b.box(0xf6f7e9,x-1.5+k*.6,.204,-5.07,.29,.012,.72);
   for(const y of [1.12,1.39,1.66,1.93,2.2]){
     b.box(0x9babb6,x+3.94,y,-8,.05,.032,5.3);
   }
   b.box(0x142938,x,3.56,-10.95,6.3,.85,.12);
   sign(yard,'P'+(i+4)+'   •   '+['Kimironko','Muhima','Downtown','27   BK ARENA','Nyamirambo','Remera','Kicukiro'][i+3],x,3.56,-11.03,Math.PI,5.8);
 }
 for(let k=0;k<5;k++){
   b.box(0x233342,-23+k*1.05,.46,-8.2,.74,.51,.46);
   b.box(0xac9266,-23+k*1.05,.83,-8.2,.08,.33,.08);
 }
 yard.position.set(base[0],base[2],base[1]);yard.rotation.y=rot;parent.add(yard);
 b.box(0x585b60,0,-.17,-26,81,.4,44);
 b.box(0xaca99b,0,.11,-8,79,.16,7);
 for(let i=-3;i<=3;i++){
   const x=i*10;
   for(const q of [-4,4]){
    b.box(0x1b4352,x+q,2,-9,.18,4,.18);
    b.box(0xffdf8d,x+q,.045,-19,.12,.02,13);
   }
   b.box(0x307780,x,4.06,-8,9.97,.23,6.6);
   b.box(0xf3ba44,x,3.89,-4.72,9.96,.18,.13);
   b.box(0x283a48,x,1.73,-44,9.96,3.55,7);
   b.box(0x78a7ad,x,1.74,-40.47,8.4,1.77,.15);
   b.box(0xb85d41,x,3.65,-44,10,.26,8);
   sign(yard,['Kimironko','Muhima','Downtown','Gare Nyabugogo','Nyamirambo','Remera','Kicukiro'][i+3],x,3.21,-4.57,0,6.4);
   if(window.FleetData19)for(const q of [-1,1]){
    const car=R.trafficAsset19(i%2?0:7);
    car.geometry=car.geometry.clone();car.position.set(x+q*2,.06,-17);car.rotation.y=Math.PI;yard.add(car);
   }
 }
 if(window.FleetData19){
   // Keep a clear circulation aisle behind the bays.
   for(let k=-6;k<=6;k++){
     b.box(0xf7f1db,k*4,.045,-31,2,.015,.16);
     b.box(0xfaf6eb,k*4,.048,-39.25,3.88,.02,.14);
   }
   for(let k=0;k<4;k++){
     const taxi=R.trafficAsset19(1);taxi.geometry=taxi.geometry.clone();
     taxi.position.set(35,.06,-12-3.2*k);taxi.rotation.y=Math.PI/2;yard.add(taxi);
   }
   sign(yard,'TAXI • MOTO',35,3.3,-10,0,6);
 }
 for(let k=0;k<18;k++){
   const x=(k%6-3)*10+1.5,z=-6.1-Math.floor(k/6)*1.12;
   b.box([0x633830,0xec8627,0x18457a][k%3],x,.49,z,.42,.62,.34);
   b.box(0x232729,x,.94,z,.18,.28,.04);
 }
 for(const x of [-19,19])b.box(0x184552,x,3,-4.74,.25,6,.25);
 // Fare hall, information pylons and sheltered departure platforms.
 for(const k of [-3,-2,-1,0,1,2,3]){
   const x=k*10;
   b.box(0x182935,x-3.35,1.17,-8.9,.88,2.27,.62);
   b.box(0x486578,x-3.35,1.46,-8.55,.74,.87,.09);
   lights.box(0x79e5cb,x-3.35,1.61,-8.49,.57,.36,.04);
   b.box(0xffb73a,x-3.35,.93,-8.43,.66,.103,.2);
   b.box(0xe1e6db,x,4.2,-7.91,9.87,.1,6.76);
   for(let j=-4;j<=4;j++)b.box(0x22455e,x+j,4.29,-7.91,.91,.068,5.51);
 }
 for(const side of [-1,1]){
   b.box(0x142637,side*13,5.45,-8.41,11.3,2.3,.17);
   sign(yard,side<0?'31   KIMIRONKO':'27   BK ARENA',side*13,5.45,-8.25,0,10);
 }
 sign(yard,'NYABUGOGO  •  GARE',-19,5.7,-4.5,0,14);
 sign(yard,'NYABUGOGO  •  GARE',0,5.7,-5,Math.PI/2,12);
 b.box(0x184552,0,2.4,-9,.21,4.8,.21);
 lights.add(yard,R.light);b.add(yard,R.solid);
};
C.updateStation=(m,t)=>{
 if(!C.depot||Math.hypot(m.x-base[0],m.z-base[1])>136)return;
 // A continuous loop with four equal blocks and a timed dwell at each stop.
 const radius=6,straight=54,arc=radius*Math.PI,block=(straight+arc)/2;
 const phase=t%16,u=Math.min(1,phase/12);
 const s=(Math.floor(t/16)+u*u*(3-2*u))*block;
 C.depot.moving.forEach((bus,i)=>{
   let d=(s+i*block)%(block*4),x,z,a;
   if(d<straight){x=27-d;z=-25;a=Math.PI/2}
   else if((d-=straight)<arc){
     const q=d/radius;x=-27-radius*Math.sin(q);z=-31+radius*Math.cos(q);a=Math.PI/2-q;
   }else if((d-=arc)<straight){x=-27+d;z=-37;a=-Math.PI/2}
   else{
     const q=(d-straight)/radius;x=27+radius*Math.sin(q);z=-31-radius*Math.cos(q);a=-Math.PI/2-q;
   }
   bus.position.set(x,.06,z);bus.rotation.y=a;
 });
};
C.line=(v,m)=>{
 if(v.line26)v.line26.visible=false;
 const c=m.cup;if(v.gate27)v.gate27.visible=false;
 if(v.crew32)v.crew32.visible=false;
 if(!c)return;
 if(c.endurance31&&c.pit>0&&!c.serviced){
   const root=v.crew32??=new T.Group();
   if(!root.parent){
     v.district15.group.add(root);
     root.staff=[-1,1].map((q,k)=>{
       const worker=R.person21(root,4+k,false,false,true);
       worker.root.position.set(q*1.58,0,q*1.31);worker.root.rotation.y=-q*1.57;
       return worker;
     });
   }
   root.visible=true;root.position.set(m.x,m.h+.05,m.z);root.rotation.y=-m.a;
   for(const actor of root.staff)actor.pose(c.time,0,0,0,.45+.43*Math.sin(c.pit*7));
 }
 const d=c.cars[7].d,pit=c.endurance31&&!c.serviced&&Math.abs(c.pitAt31-d)<120,gate=pit?c.pitAt31:c.time<1?48:Math.ceil((d+1)/140)*140;
 if(gate<c.finish-25&&gate-d<120){
   if(!v.gate27){
     const root=v.gate27=new T.Group(),b=new R.Batch();
     v.district15.group.add(root);
     for(const q of [-1,1]){
       b.box(0x152932,3*q,2.6,0,.12,5.2,.12);
       for(let i=0;i<4;i++)b.box(0x13ffde,3*q,1+i*.65,0,.33,.37,.32);
     }
     b.box(0x122536,0,5,0,6.3,.8,.32);b.add(root,R.light);
     root.lights=[0xfc2424,0x24ff73,0x34ebff].map(color=>{
       const batch=new R.Batch();for(let j=-2;j<=2;j++)batch.cyl(color,j*.87,5,.22,.28,.14,Math.PI/2);
       return batch.add(root,R.light);
     });
   }
   const a=point(c,gate),b=point(c,gate+1),root=v.gate27;
   root.visible=true;root.position.set(a.x,a.y,a.z);root.rotation.y=-angle(a,b);
   root.lights.forEach((x,i)=>x.visible=i===(c.time<0||pit?0:c.time<1?1:2));
 }
 if(pit)return;
 const end=point(c,c.finish-.015),p=point(c,c.finish-4);
 if(Math.hypot(end.x-m.x,end.z-m.z)>130)return;
 if(!v.line26){
  const bar=v.line26=new T.Group();v.district15.group.add(bar);
  const b=new R.Batch();
  for(let i=0;i<22;i++)for(let j=0;j<3;j++)b.box((i+j)%2?0xfff9dd:0x101923,-5.25+i*.5,4.4+j*.48,0,.5,.48,.24);
  for(const side of [-1,1])b.box(0xffb039,side*5.36,2.3,0,.24,4.6,.24);
  b.add(bar,R.solid);
 }
 v.line26.visible=true;v.line26.position.set(end.x,end.y,end.z);v.line26.rotation.y=-angle(p,end);
};
})(RW,THREE);
