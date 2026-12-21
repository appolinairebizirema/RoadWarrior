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
   if(!road)continue;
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
           if(!window.mobile16||id>=0)rect(b,0xdaceb6,start-.09,end+.09,y+.88,y+.97,.1);
         }
       }
     }
   }
   if(best&&id>=0)sign(group,N.names[id],...best,Math.min(17,longest*.92));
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
 for(const q of [-1,1]){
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
const street=L.street;
L.street=(v,g,t)=>{
 street(v,g,t);
 const m=g.world15,root=v.district15.group;
 if(!root.wait19){
   root.wait19=Array.from({length:window.mobile16?4:8},(_,i)=>R.walker([0xb64e34,0x435c74,0xede7c4,0x4c845b][i%4]));
   root.add(...root.wait19);
 }
 const station=[5,16,1,2,7,32,43].find(i=>N.dist([m.x,m.z],N.points[N.stops[i]])<94);
 root.wait19.forEach((o,i)=>{
   o.visible=station!=null;if(!o.visible)return;
   const p=N.points[N.stops[station]],e=N.nearest(p[0],p[1]).e,d=e.width+1.5+(i%2)*.54;
   o.position.set(p[0]-e.z*d+e.x*(i-3)*.87,p[2]+.1,p[1]+e.x*d+e.z*(i-3)*.87);
   o.rotation.y=-e.angle-pi/2+.18*Math.sin(i+t*.7);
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
     noise.start();siren.start();audio={mix,filter,road,siren,gain};
   }
   const m=g.world15,t=c.currentTime,a=audio,stage=m.shift?.stage;
   a.mix.gain.value=1;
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
   const msg=dir+' '+N.label(m.target);m.nextVoice=g.t+6;
   if(!force&&msg===m.lastVoice)return;
   m.lastVoice=msg;const u=new SpeechSynthesisUtterance(msg);u.voice=voice;u.lang=voice.lang;speechSynthesis.speak(u);
 };
})(RW);
