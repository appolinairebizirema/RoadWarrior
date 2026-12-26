(function(R,T){
'use strict';
const N=R.network15,L=R.life16,pi=Math.PI,tiles=new Map(),landmarks=new Set();
const key=(x,z)=>Math.floor(x/80)+','+Math.floor(z/80);
for(const row of N.buildings){
 const [x,z,,stop]=row;
 const k=key(x,z);if(!tiles.has(k))tiles.set(k,[]);
 tiles.get(k).push(row);if(stop>=0)landmarks.add(stop);
}
L.tiles19=tiles;L.surveyed=landmarks;
L.clear19=(x,z)=>{
 const a=Math.floor(x/80),b=Math.floor(z/80);
 for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
   const rows=tiles.get(i+','+j);
   if(rows?.some(r=>(r[0]-x)**2+(r[1]-z)**2<22**2))return false;
 }
 return true;
};
L.build19=(k,group,b,l,sign)=>{
 for(const row of tiles.get(k)||[]){
   const [x,z,levels,id,...outline]=row,road=N.nearest(x,z,N.near(x,z,3));
   if(!road||R.reserved27(x,z)||R.cup25.yard(x,z))continue;
   const rnd=R.random(Math.abs(x*31477+z*19)+7);
   const tower=id===6||id===12,arena=id===10,market=id===2;
   const floors=levels||(arena?5:market?2:1+Math.floor(rnd()**3*4));
   const base=road.h,top=base+floors*3.22;
   const vertices=[];
   for(let j=0;j<outline.length;j+=2)vertices.push(new T.Vector2(x+outline[j],z+outline[j+1]));
   const facade=tower?0x234661:arena?0x236477:market?0xb98a56:[0xc7b19b,0xe7d9c4,0xd6b190,0xd8cfc1,0xb3c8c7][Math.floor(rnd()*5)];
   const roof=tower?0x97a5b0:arena?0xeae8df:market?0x538d97:[0x82483c,0x905447,0x76848a,0xa8654a][Math.floor(rnd()*4)];
   const pt=(u,h)=>[u.x,h,u.y];
   for(const tri of T.ShapeUtils.triangulateShape(vertices,[])){
     const [a,c,d]=tri.map(i=>pt(vertices[i],top));b.quad(roof,a,c,d,d);
   }
   let longest=0,best;
   for(let i=0;i<vertices.length;i++){
     const a=vertices[i],c=vertices[(i+1)%vertices.length],len=a.distanceTo(c);
     if(len<.1)continue;
     const X=(c.x-a.x)/len,Z=(c.y-a.y)/len,side=((a.x-x)*Z-(a.y-z)*X)>0?1:-1;
     const v=(t,y,d)=>[a.x+X*t+side*Z*d,y,a.y+Z*t-side*X*d];
     const rect=(batch,color,s,e,y,Y,offset)=>batch.quad(color,v(s,y,offset),v(e,y,offset),v(e,Y,offset),v(s,Y,offset));
     rect(b,facade,0,len,base-5,top,0);
     rect(b,roof,-.16,len+.16,top-.28,top+.05,.135);
     if(len>4){
       // Recessed plinth and eaves, with a brighter upper lip.
       rect(b,0x4a4742,0,len,base-.1,base+.4,.045);
       rect(b,0x514949,0,len,top-.51,top-.28,.05);
       rect(b,0xefe1ca,-.16,len+.16,top,top+.105,.16);
       if(floors>2){
         for(let k=0;k<=len;k+=tower?3.15:6.3)rect(b,tower?0x9ab7c4:0xd5cab7,k,k+.127,base+.12,top-.35,.15);
       }else if(len>=7&&id!==0){
         const awning=[0x006a69,0xb55235,0x306687,0xc9903e][Math.abs(Math.floor(x+z))%4];
         b.quad(awning,v(.18,base+2.84,.12),v(len-.18,base+2.84,.12),v(len-.18,base+2.6,.88),v(.18,base+2.6,.88));
         rect(b,awning,.18,len-.18,base+2.39,base+2.6,.88);
         rect(b,0xf1e9d5,.18,len-.18,base+2.395,base+2.45,.89);
       }
     }
     if(len>6&&floors>1&&!arena){
       const deck=tower?.47:.81;
       for(let t=1;t<floors;t+=tower?1:2){
         const y=base+3.22*t,start=.28,end=len-.28;
         b.quad(tower?0xb3c9d5:0xc7b6a4,v(start,y,0),v(end,y,0),v(end,y,deck),v(start,y,deck));
         rect(b,0x675c52,start,end,y-.15,y,deck);
         rect(b,tower?0x9bb6c6:0x302f2c,start,end,y+.92,y+1,deck);
         for(let a=start;a<end;a+=1.56)rect(b,0x425563,a,a+.055,y,y+.96,deck);
       }
     }
     if(market&&len>6){
       for(let a=0;a<len-2.7;a+=2.72){
         const col=Math.floor(a/2.72)%2?0xbc622d:0x0f826f;
         b.quad(col,v(a,base+2.89,.1),v(a+2.7,base+2.89,.1),v(a+2.7,base+2.15,1.47),v(a,base+2.15,1.47));
         rect(b,0x744c33,a+.12,a+2.59,base,base+.86,1.22);
         for(let f=0;f<8;f++)b.leaf([0xc74d24,0xd8ac41,0x8bb047][f%3],...v(a+.26+f*.297,base+.941,1.14),.19,.15,.14);
       }
     }
     if(len>7&&floors>=3&&!arena){
       for(let t=1.14;t<len-.85;t+=tower?2.9:5.8){
         const width=tower?.13:.21;
         rect(b,tower?0x93aabb:0xeadcc4,t,t+width,base+.4,top-.26,.32);
         b.quad(0x475962,v(t,base+.4,.06),v(t,base+.4,.32),v(t,top-.26,.32),v(t,top-.26,.06));
       }
       rect(l,tower?0x56c9d9:0xffc176,.12,len-.12,base+2.89,base+2.95,.36);
     }
     if(len>longest){longest=len;best=[...v(len*.5,base+Math.min(5,floors*2),.46),Math.atan2(Z*side,-X*side)]}
     if(arena){
       for(let j=0;j<len;j+=2.8)rect(b,0xdce7e5,j,j+.36,base,top,.18);
       rect(l,0x41dbea,0,len,top-2.04,top-1.73,.23);
     }else if(len>2){
       const count=Math.max(1,Math.floor(len/(tower?2.6:3.45))),unit=len/count;
       for(let f=0;f<floors;f++){
         const y=base+f*3.22;
         if(tower||levels>=4)rect(b,0xbcc9cf,0,len,y+2.94,y+3.11,.19);
         for(let j=0;j<count;j++){
           const door=f===0&&j===0&&len>4,offset=tower?.055:.2;
           const start=(j+offset)*unit,end=(j+1-offset)*unit;
           const bright=!door&&rnd()<.12;
           rect(bright?l:b,bright?0xffd795:door?0x3b3631:tower?(j%2?0x598497:0x365d76):0x254054,start,end,y+(door?.1:tower?.34:.98),y+2.59,.066);
           if(!window.mobile16||id>=0||f===0){
             const mid=(start+end)/2;
             if(!door)rect(b,0xdaceb6,start-.09,end+.09,y+.88,y+.97,.1);
             rect(b,0x172d3a,mid-.038,mid+.038,y+(door?.1:tower?.34:.98),y+2.59,.105);
             if(!bright)rect(b,tower?0x7e9cab:0x507584,start,end,y+2.16,y+2.53,.08);
             if(!door&&end-start>1.12&&(tower||f===0||id>=0)){
               rect(b,0x182c37,start,end,y+1.98,y+2.056,.108);
               rect(b,0xb2b6a9,start-.062,start,y+.918,y+2.69,.11);
               rect(b,0xb2b6a9,end,end+.062,y+.918,y+2.69,.11);
               const tint=tower?0x6995ab:bright?0xe1b574:0x486579;
               b.quad(tint,v(start,y+1,.089),v(start+.25,y+1,.089),v(mid,y+1.96,.089),v(mid-.25,y+1.96,.089));
             }
             if(door)rect(b,0xc8c9b6,mid+.08,mid+.146,y+1.05,y+1.48,.12);
           }
         }
       }
     }
   }
   if(longest>9&&floors>1&&!tower&&!arena&&Math.round(x)%3===0){
     b.cyl(0x253339,x,top+1.25,z,1.08,2.5);
     for(const h of [.21,.61,1.01,1.41,1.81,2.21])b.cyl(0x414e52,x,top+h,z,1.109,.08);
     b.cyl(0x283134,x,top+2.58,z,.48,.2);
   }else if(longest>7&&floors>1){
     b.box(0x828c8d,x,top+.44,z,2.65,.88,2.07);
     for(let n=-1;n<=1;n++)b.box(0x333c44,x+.78*n,top+.58,z+1.047,.592,.457,.038);
     if(tower){
       b.box(0x34556b,x,top+1.799,z,5.7,3.6,4.4);
       for(let k=0;k<4;k++)l.box(0x65cdec,x,top+.72*k+.32,z+2.22,5.78,.09,.14);
     }
   }
   if(best&&id>=0)sign(group,N.names[id],...best,Math.min(17,longest*.92));
   if(arena){
     for(let a=0;a<32;a++){
       const t=a*pi/16;
       b.box(0xd0e4e9,x+Math.cos(t)*8,top+1,z+Math.sin(t)*8,2,.245,.53,0,-t+pi/2);
       l.box([0x51c7f6,0xf6c24d,0x58a56d][a%3],x+Math.cos(t)*8,top+.66,z+Math.sin(t)*8,1.59,.21,.34,0,-t+pi/2);
     }
   }
   if(tower){b.cyl(0x919ca4,x,top+4,z,.13,8);l.cyl(0xf53525,x,top+8,z,.205,.53)}
 }
};
L.road19=(e,b,strip,at)=>{
 const {width:w,len}=e;
 if(e.one&&len>13&&!e.roundabout){
   const atArrow=(u,d)=>at(len*.52+u*e.one,d,.067);
   strip(len*.52-1.32,len*.52+1.32,-.107,.214,.064,0xf5f4dd);
   for(const q of [-1,1])b.quad(0xf5f4dd,atArrow(1.64,0),atArrow(.32,q*.8),atArrow(.32,q*.47),atArrow(1.06,0));
 }
 if(e.kind<2||len<11||e.dirt)return;
 if(len>19&&Math.abs(e.q[2]-e.p[2])/len>.056){
   for(const side of [-1,1])for(let t=3;t<len-6;t+=3){
     const [x,y,z]=at(t,(w+.36)*side,0);
     if(N.nearest(x,z).gap<w+.17)continue;
     b.cyl(0x646e76,x,y+.484,z,.044,.96);
     const p=(u,h)=>at(u,(w+.36)*side,h);
     b.quad(0xb7bdc2,p(t,.634),p(t+3,.634),p(t+3,.862),p(t,.862));
     b.quad(0xe6b843,p(t,.866),p(t+.23,.866),p(t+.23,.944),p(t,.944));
   }
 }
 if(e.roundabout){
   for(let t=1;t<len-1;t+=1.3){
     const point=at(t,w+1.42,.15);
     if(N.nearest(point[0],point[2]).gap<w+.45)continue;
     b.leaf(0x406c32,...point,.82,.47,.74);
     for(const v of [-.28,.26])b.leaf(v>0?0xf49b31:0xe85d61,...at(t+v,w+1.42,.54),.21,.18,.17);
   }
 }
 for(const q of [-1,1]){
   if(len>21){
     for(let d=6;d<len-5;d+=5.6){
       strip(d,d+.109,q*.32,.123*q,.073,0xe5c572);
       strip(d,d+.109,(w-.61)*q,.116*q,.075,0xf3eee3);
     }
   }
   const [x,,z]=at(len*.5,(w+.16)*q,0);
   if(N.nearest(x,z).gap<w-.2)continue;
   strip(3,len-3,q*(w-.081),q*.201,.076,0xbfb7a4);
   strip(3,len-3,q*(w-.38),q*.18,.05,0x535b61);
   if(e.id%3===2){
     strip(5,6.2,q*(w-.48),q*.32,.061,0x222b32);
     for(let i=0;i<9;i++)strip(5.04+i*.129,5.073+i*.129,q*(w-.48),q*.32,.063,0x8d9593);
   }
 }
};
const stationIDs=N.names.map((_,i)=>i),waitingAreas=new Map();
// Precompute a safe row of waiting places. A branch of the intersection
// can cross the nominal sidewalk even if the stop itself is clear.
function waitingArea(id){
 if(waitingAreas.has(id))return waitingAreas.get(id);
 const p=N.points[N.stops[id]],e=N.nearest(p[0],p[1]).e,spots=[];
 const edges=N.near(p[0],p[1]);
 for(const side of [1,-1]){
   for(let j=0;j<23&&spots.length<8;j++){
     const along=(j%2?-1:1)*Math.ceil(j/2)*.91;
     const d=side*(e.width+(j%2?1.13:1.49));
     const x=p[0]-e.z*d+e.x*along,z=p[1]+e.x*d+e.z*along;
     let safe=true;
     for(const road of edges){
       const u=x-road.p[0],v=z-road.p[1],q=R.clamp(u*road.x+v*road.z,0,road.len);
       if((u-q*road.x)**2+(v-q*road.z)**2<(road.width+.55)**2){safe=false;break}
     }
     if(!safe)continue;
     const slope=(e.q[2]-e.p[2])/e.len;
     spots.push({x,z,y:p[2]+.11+along*slope,a:-e.angle+side*pi/2});
   }
 }
 waitingAreas.set(id,spots);return spots;
}
L.waitingArea27=waitingArea;
const street=L.street;
L.street=(v,g,t)=>{
 street(v,g,t);
 const m=g.world15,root=v.district15.group;
 if(!root.wait19){
   root.wait19=Array.from({length:window.mobile16?35:v.s.quality>1?70:50},(_,i)=>R.person21(root,i+7,false,false,true));
   
 }
 R.cup25.updateStation(m,g.t);
 const station=N.dist([m.x,m.z],N.points[N.stops[5]])<94?5:stationIDs.find(i=>N.dist([m.x,m.z],N.points[N.stops[i]])<94);
 root.wait19.forEach(({root:o,pose},i)=>{
   o.visible=station!=null&&(station===5||i<(window.mobile16?4:8));if(!o.visible)return;
   if(i%4===0){
      if(g.wet&&!o.userData.shade29){
        const umbrella=new T.Group();
        const canopy=new T.Mesh(new T.ConeGeometry(.53,.23,10),new T.MeshStandardMaterial({color:[0x147f8a,0xffaa37,0x9e3539][(i/4)%3],side:T.DoubleSide}));
        canopy.position.y=2.07;umbrella.add(canopy);
        const stem=new T.Mesh(new T.CylinderGeometry(.012,.012,.85,6),new T.MeshBasicMaterial({color:0x233241}));
        stem.position.y=1.63;umbrella.add(stem);umbrella.position.x=.24;
        o.add(umbrella);o.userData.shade29=umbrella;
      }
      if(o.userData.shade29)o.userData.shade29.visible=!!g.wet;
    }
    if(station===5&&i%10===4){
     // Travellers walk between the ticket counters along the covered apron.
     const phase=t*.26+i*2.7,step=Math.cos(phase);
     const depot=R.cup25.depot;
     if(depot){
       o.position.set(-30+10*Math.floor(i/10)+3.7*Math.sin(phase),.19,-10.27);
       o.position.applyAxisAngle(THREE.Object3D.DEFAULT_UP,depot.yard.rotation.y).add(depot.yard.position);
       o.rotation.y=depot.yard.rotation.y-Math.PI/2*Math.tanh(step*10);
       pose(t+i,0,Math.abs(step));return;
     }
   }
   pose(t+i,0,0,0,i%8===0?.65+.15*Math.sin(t*2):0);
   if(station===5)return R.cup25.queue(o,i);
   const spot=waitingArea(station)[i];
   if(!spot){o.visible=false;return}
   o.position.set(spot.x,spot.y,spot.z);
   o.visible=!R.cup25.unsafe(m,spot.x,spot.z);o.rotation.y=spot.a+.18*Math.sin(i+t*.7);
 });
};
})(RW,THREE);

(function(R){
 const L=R.life16,N=R.network15;
 let audio,glass,ctx,drops=[],last=0;
 function sound(g){
   const {snd,s}=L.state(),c=snd?.ctx;
   if(!s.sound||!g||!c||!snd.gain){if(audio)audio.mix.gain.value=0;return}
   if(!audio){
     const mix=c.createGain(),noise=c.createBufferSource(),buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate);
     const data=buf.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     noise.buffer=buf;noise.loop=true;
     const filter=c.createBiquadFilter();filter.type='lowpass';
     const road=c.createGain(),siren=c.createOscillator(),gain=c.createGain();
     gain.gain.value=road.gain.value=0;
     noise.connect(filter).connect(road).connect(mix);siren.connect(gain).connect(mix);mix.connect(snd.gain);
     noise.start();siren.start();audio={mix,filter,road,siren,gain,noise};
   }
   const m=g.world15,t=c.currentTime,a=audio,stage=m.shift?.stage;
   a.mix.gain.value=1;
   const kind=(m.shift||m.fleet)?.kind,bus=kind==='bus';
   if(!a.motor){
     const motor=c.createOscillator(),volume=c.createGain(),air=c.createGain(),hiss=c.createBufferSource(),filter=c.createBiquadFilter();
     motor.type='triangle';volume.gain.value=air.gain.value=0;
     motor.connect(volume).connect(a.mix);motor.start();
     hiss.buffer=a.noise.buffer;hiss.loop=true;filter.type='bandpass';filter.frequency.value=3700;
     hiss.connect(filter).connect(air).connect(a.mix);hiss.start();
     const engineOvertones=[2,3,5].map(n=>{
       const osc=c.createOscillator(),gain=c.createGain();
       osc.type='sine';gain.gain.value=0;osc.connect(gain).connect(volume);osc.start();
       return {osc,gain,n};
     });
     Object.assign(a,{motor,volume,air,engineOvertones});
   }
   if(bus&&g.reverse&&t>(a.reverse22||0)){snd.note(916,916,.21,.061,'sine');a.reverse22=t+.89}
   const people22=m.shift?.stage==='enter'&&bus?Math.floor((m.shift.timer-2.8)/.87):-1;
   if(people22>=0&&people22!==a.paid22&&people22<(m.shift.exchange?m.shift.refill:m.shift.count)){
     snd.note(1220,1500,.091,.043,'sine');snd.note(1580,1770,.064,.032,'sine',.095);
   }
   a.paid22=people22;
   const gear=g.gear||1;
   const rpm=g.engine===false?0:Math.max(640,(g.rpm||900)*(bus?.46:1));
   const firing=rpm*(bus?3:kind==='moto'?1:[3,3,3,3,2,6,4,4,8,4,6,4][g.s.car]||2)/60;
   if(a.lastDoor26!==stage&&['enter','exit','ride','done'].includes(stage)){
     snd.note(145,51,.165,.073,'triangle');snd.note(84,36,.107,.065,'sine',.16);
   }
   a.lastDoor26=stage;
   if(g.skid&&t>(a.squeal26||0)){snd.note(618,413,.18,.045,'triangle');a.squeal26=t+.19}
   a.motor.frequency.setTargetAtTime(firing,t,.09);
   for(const {osc,gain,n} of a.engineOvertones){
     osc.frequency.setTargetAtTime(firing*n+(bus?1.6:.35)*Math.sin(t*8+n),t,.063);
     gain.gain.setTargetAtTime((bus?.67:.31)*(g.gas?1:.46)/n,t,.091);
   }
   a.volume.gain.setTargetAtTime(m.foot||g.engine===false?0:(bus?.077:kind==='moto'?.032:.043)*(g.gas?1:.6),t,.075);
   if(bus&&a.brake&&!g.braking&&t>(a.nextAir||0)){
     a.air.gain.cancelScheduledValues(t);a.air.gain.setValueAtTime(.22,t);
     a.air.gain.exponentialRampToValueAtTime(.0001,t+.68);a.nextAir=t+1;
   }
   if(a.gear&&a.gear!==gear&&kind&&g.v>2)snd.note(133,39,.118,.042,'triangle');
   a.brake=bus&&g.braking;a.gear=gear;
   if(g.wet&&g.sky===3&&t>(a.storm??(a.storm=t+11))){
     a.storm=t+16+Math.random()*22;
     document.body.animate?.([{filter:'brightness(1.58)'},{filter:'brightness(1)'},{filter:'brightness(1.24)'},{filter:'brightness(1)'}],360);
     snd.note(87,26,1.38,.133,'triangle',.78);
   }
   if(stage!==a.stage&&a.stage&&[stage,a.stage].some(k=>k==='enter'||k==='exit')){
     snd.note(158,43,.17,.135,'triangle');snd.note(345,70,.063,.042,'sawtooth',.082);
   }
   a.stage=stage;
   const emergency=m.traffic.find(e=>e?.rescue);
   const range=emergency?Math.hypot(emergency.x-m.x,emergency.z-m.z):120;
   a.gain.gain.setTargetAtTime(.052*Math.max(0,1-range/82),t,.09);
   a.siren.frequency.setTargetAtTime(760+237*Math.sin(t*5),t,.03);
   a.filter.frequency.setTargetAtTime(g.wet?2800:m.road.e.dirt?1400:680,t,.07);
   a.road.gain.setTargetAtTime((g.wet?.081:0)+Math.min(1,g.v/18)*(m.road.e.dirt?.13:.061),t,.06);
 }
 function rain(g){
   if(!glass){
     glass=document.createElement('canvas');glass.width=900;glass.height=450;glass.id='glass19';
     document.body.append(glass);ctx=glass.getContext('2d');
   }
   if(!g||!g.wet||g.world15.cam!==1)return;
   if(g.t<last)last=0;
   if(g.t-last<.045)return;
   const dt=Math.min(.14,g.t-last);last=g.t;
   ctx.clearRect(0,0,900,450);
   for(let j=0;j<8;j++)drops.push({x:Math.random()*900,y:Math.random()*350,r:1+Math.random()*3});
   const arms=document.querySelectorAll('#wipers17 i');
   const angle=arms.length?new DOMMatrix(getComputedStyle(arms[0]).transform).a:-1;
   drops=drops.slice(-230).filter(d=>{
     d.y+=dt*3*d.r;
     if(d.y>405)return false;
     for(const origin of [333,621]){
       const dx=d.x-origin,r=Math.hypot(dx,d.y-409);
       if(r>113&&r<333&&Math.abs(dx/r-angle)<.104)return false;
     }
     ctx.beginPath();ctx.ellipse(d.x,d.y,d.r,d.r*1.4,0,0,Math.PI*2);
     ctx.strokeStyle='#051b342f';ctx.stroke();ctx.fillStyle='#d4eeff2f';ctx.fill();
     ctx.fillStyle='#f1fbffbb';ctx.fillRect(d.x-.6,d.y-d.r,1.5,1.2);return true;
   });
 }
 L.ambience=g=>{sound(g);rain(g)};
 const speak=L.speak;
 L.speak=(g,force)=>{
   if(!L.wallet.voice||!window.speechSynthesis)return;
   const voice=speechSynthesis.getVoices().find(v=>/^rw(-|$)/i.test(v.lang));
   if(!voice)return speak(g,force);
   const m=g.world15;
   if(!force&&g.t<(m.nextVoice||0))return;
   const delta=N.steerTo(m),dir=m.arrived?'Uhageze':Math.abs(delta)>2?'Hindukira':Math.abs(delta)<.32?'Komeza ugororotse':delta<0?'Kata ibumoso':'Kata iburyo';
   const msg=m.shift?.kind==='bus'&&m.remaining<10?'Tugeze '+N.label(m.target)+'. Abagenzi basigara hano mwitegure kumanuka.':dir+' '+N.label(m.target);m.nextVoice=g.t+6;
   if(!force&&msg===m.lastVoice)return;
   m.lastVoice=msg;const u=new SpeechSynthesisUtterance(msg);u.voice=voice;u.lang=voice.lang;speechSynthesis.speak(u);
 };
})(RW);
