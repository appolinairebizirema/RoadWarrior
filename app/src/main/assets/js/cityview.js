(function(R,T){
'use strict';
const {Batch,solid,light,building,towers,Cards,treeMats,bulbMat}=R;
const {crossings,lots,places,busStops,phase,altitude:H,angle,dist,heading}=R.city;
const P=Math.PI,half=P/2,seed=R.random(742);
const pavement=new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{...R.paving.uniforms,driver:{value:new T.Vector4()}},
 vertexShader:R.paving.vertexShader,fragmentShader:`
 varying vec3 world;
 varying vec4 mr;
 uniform float range,dusk,reflected;
 uniform vec3 haze;
 uniform vec4 driver;
 uniform sampler2D grain,mirror;
 float mark(float v,float w){return 1.-smoothstep(w,w+.015+fwidth(v)*.45,abs(v));}
 float lot(vec2 p){vec2 d=abs(p)-vec2(13.,14.);return max(d.x,d.y);}
 void main(){
   vec2 p=vec2(world.x,-world.z);
   vec2 d=abs(mod(p+56.,112.)-56.);
   float r=length(p),side=min(d.x,d.y),along=max(d.x,d.y);
   float street=min(side-8.2,abs(r-13.2)-5.8);
   float park=min(lot(p-vec2(19.,-153.)),min(lot(p-vec2(131.,-161.)),lot(p-vec2(-93.,174.))));
   float dist=distance(cameraPosition,world);
   vec3 noise=texture2D(grain,p*.173).rgb;
   vec3 grit=texture2D(grain,p*.026).rgb;
   float ambient=1.-.63*dusk;
   vec3 col=vec3(.064,.105,.063)*(.8+grit.r*.63)*ambient;
   if((street<.0||park<.0)&&r>7.4&&max(abs(p.x),abs(p.y))<232.2){
     float salt=.73+.39*noise.r;
     float marking=max(mark(side-7.82,.079),mark(side-4.1,.064)*step(mod(along,9.),4.));
     float center=mark(side-.135,.053);
     float zebra=step(8.4,along)*step(along,11.1)*step(.35,fract(side*1.31))*step(side,7.8);
     if(along<11.6||r<21.){center=.0;marking=.0;}
     if(r<24.){zebra=.0;center=mark(r-7.86,.1);marking=mark(r-13.,.067)*step(.28,fract(atan(p.y,p.x)*19.));}
     if(park<.0){marking=.0;zebra=.0;}
     vec3 tar=vec3(.045,.052,.064)*(.6+.6*grit.g+.28*noise.g)*ambient;
     tar=mix(tar,vec3(.8,.44,.053),center*salt);
     tar=mix(tar,vec3(.69,.75,.81),max(zebra,marking)*.83*salt);
     vec3 refl=vec3(.105,.103,.141);
     if(reflected>.5&&mr.w>0.){
       vec2 uv=mr.xy/mr.w*.5+.5+(grit.rg-.5)*vec2(.012,.047)+(noise.gb-.5)*.017;
       vec2 edge=min(uv,1.-uv);
       refl=mix(refl,texture2D(mirror,uv).rgb,smoothstep(.0,.085,min(edge.x,edge.y)));
     }
     float grazing=1.-clamp(abs(cameraPosition.y-world.y)/dist,0.,1.);
     col=tar+refl*(.11+.39*grazing*grazing)*(.39+grit.r*.67);
     vec2 delta=p-driver.xy;
     vec2 dir=vec2(sin(driver.z),cos(driver.z));
     float forward=dot(dir,delta),lateral=dot(vec2(dir.y,-dir.x),delta);
     float beam=abs(lateral)-1.;
     col+=vec3(.16,.19,.22)*driver.w*exp(-.32*beam*beam-.012*(forward-driver.w*9.)*(forward-driver.w*9.))*smoothstep(1.9,4.,forward);
     col+=vec3(.18,.019,.005)*exp(-.9*lateral*lateral-.4*(forward+3.)*(forward+3.));
     col*=.9+.23*noise.b;
   }else if(street<4.8||park<1.1){
     col=vec3(.194,.183,.193)*ambient*(.87+.17*noise.b);
     if(min(fract(p.x*.62),fract(p.y*.62))<.035)col*=.6;
     if(street<.24)col*=.55;
   }
   col=mix(col,haze,smoothstep(.32*range,range,dist));
   gl_FragColor=vec4(col,1.);
   #include <encodings_fragment>
 }`});
function ground(group,x,z){
 const g=new T.PlaneGeometry(112,112,42,42);
 const attr=g.attributes.position;
 for(let i=0;i<attr.count;i++){
   const a=x+attr.getX(i),b=z+attr.getY(i);attr.setXYZ(i,a,H(a,b),-b);
 }
 const obj=new T.Mesh(g,pavement);obj.layers.set(1);group.add(obj);
}
function place(o,x,z,a=0,y=0){
 o.position.set(x,H(x,z)+y,-z);
 const sn=Math.sin(a),cs=Math.cos(a);
 const slope=(H(x+sn,z+cs)-H(x-sn,z-cs))/2;
 const roll=(H(x+cs,z-sn)-H(x-cs,z+sn))/2;
 o.rotation.set(Math.atan(slope),-a,Math.atan(roll),'YXZ');
}
function sign(group,title,x,z,rot,color='#0c2940',h=3.7,w=9){
 const map=R.paintTexture(512,96,(c,width,height)=>{
   c.fillStyle=color;c.fillRect(0,0,width,height);c.fillStyle='#ffbe31';c.fillRect(0,0,12,height);
   c.fillStyle='#ffffff';c.font='bold 49px sans-serif';c.textAlign='center';c.fillText(title,261,65,467);
 });
 const label=new T.Mesh(new T.PlaneGeometry(w,w*.188),new T.MeshBasicMaterial({map,side:T.FrontSide}));
 label.position.set(x,H(x,z)+h,-z);label.rotation.y=rot;group.add(label);
 return label;
}
function block(x,z){
 const group=new T.Group(),a=new Batch(),b=new Batch(),walls=new Batch(),trees=new Cards(),bulbs=new Cards();
 const buildingAt=(u,v,w,d,h)=>building(walls,a,b,u,H(u,v)-2,-v,w,h+2,d,seed,R.tracks[0]);
 for(const i of [-1,1])for(const j of [-1,1]){
   const u=x+i*27,v=z+j*27;
   if(Math.abs(x)>224||Math.abs(z)>224)continue;
   if(x===56&&z===-56&&i<0)continue;
   if(lots.some(p=>Math.abs(u-p.x)<23&&Math.abs(v-p.z)<34))continue;
   if(x===-168&&z===168&&j<0)continue;
   const h=8+seed()**2*36;
   buildingAt(u,v,19+seed()*9,20+seed()*10,h);
   for(let k=-1;k<=1;k+=2){
     a.box(0x183246,u+k*4.6,H(u,v)+1,-v-j*15,8,3,1.2);
     b.box(k>0?0xf2a638:0x27dedb,u+k*4.6,H(u,v)+3,-v-j*15,8.6,.175,1.56);
   }
 }
 if(Math.abs(x)<=224&&Math.abs(z)<=224)buildingAt(x,z,19,20,22+seed()*31);
 for(const q of [-1,1])for(const vertical of [false,true]){
   for(let k=-2;k<=2;k++){
     const u=x+(vertical?44*q:k*17),v=z+(vertical?k*17:44*q);
     if(lots.some(p=>Math.abs(p.x-u)<15&&Math.abs(p.z-v)<16)||Math.hypot(u,v)<24)continue;
     if(Math.abs(u)>242||Math.abs(v)>242)continue;
     const h=6+seed()*5;
     for(const angle of [.1,1.62])trees.add(u,H(u,v)-.52,-v,h*.86,h,angle);
   }
   for(const k of [-27,9,41]){
     const u=x+(vertical?47*q:k),v=z+(vertical?k:47*q),h=H(u,v);
     if(lots.some(p=>Math.abs(p.x-u)<16&&Math.abs(p.z-v)<15)||Math.hypot(u,v)<24)continue;
     if(Math.abs(u)>236||Math.abs(v)>236)continue;
     const dx=vertical?q:0,dz=vertical?0:q;
     a.cyl(0x253046,u,h+3.25,-v,.081,6.8);b.cyl(0xf69429,u,h+2.1,-v,.09,1);
     a.box(0x233147,u+dx,h+6.64,-v-dz,vertical?2.1:.14,.14,vertical?.14:2.1);
     b.box(0xffedbb,u+2*dx,h+6.57,-v-2*dz,vertical?1.32:.36,.12,vertical?.36:1.32);
     bulbs.add(u+2*dx,h+4.1,-v-2*dz,5,5,vertical?0:half);
   }
 }
 a.add(group,solid);b.add(group,light);walls.add(group,towers);
 trees.finish(group,treeMats[0]);bulbs.finish(group,bulbMat);
 return group;
}
function landmarks(root){
 const a=new Batch(),b=new Batch();
 const dome=R.dome();dome.position.set(34,H(34,-63)-1.4,63);root.add(dome);
 // Storefronts face the pavement. Keep the vehicle entrances clear.
 for(const [x,z,rot,name,col] of [
   [-14,-146,half,'APPO MOTORS',0x39dae7],
   [160,126,P,'KIMIRONKO MARKET',0xffad38],
   [-164,-98,P,'NYAMIRAMBO PLAZA',0x23d8a0],
   [146,-161,-half,'BIZI-P GARAGE',0x28cddd],
   [52,238,P,'HILLTOP HOTEL',0xf2b652]]){
   const h=H(x,z),sn=Math.sin(rot),cs=Math.cos(rot);
   const box=(batch,c,u,v,y,w,t,d)=>batch.box(c,x+sn*v+cs*u,h+y,-z+cs*v-sn*u,w,t,d,0,rot);
   box(a,0x233448,0,-2.2,2,22,6.8,4.8);
   for(let j=-3;j<=3;j++){
     box(a,0x143747,j*3,.22,1.9,2.89,3.9,.29);
     box(b,j%2?0xf7bf78:0x78caca,j*3,.38,2.8,2.61,.32,.04);
     box(a,0x253140,j*3,.39,1.6,.12,3.8,.12);
   }
   box(a,0x172939,0,1,4.1,22.3,.32,2.17);
   box(b,col,0,2.1,4.14,22.3,.14,.09);
   sign(root,name,x+sn*.49,z-cs*.49,rot,'#123349',5.14,10.2);
 }
 // Central fountain and rings.
 const y=H(0,0);
 a.cyl(0xbcc6d1,0,y-.4,0,7.38,2.35);a.cyl(0x19506b,0,y+.81,0,6.94,.26);
 b.cyl(0x2de2f2,0,y+.99,0,2,.3);
 for(let i=0;i<3;i++)b.put(new T.TorusGeometry(3.3,.084,5,38),[0x31ccff,0xffc222,0x56ffb3][i],0,y+4.1,0,1,1,1,.3*i,i*1.05);
 for(const p of lots){
   for(let j=-2;j<=2;j++){
     const z=p.z+3.9*j;
     for(const side of [-1,1]){
       const v=z+side*1.905;
       for(let k=-3;k<=3;k++){
         const u=p.x+k;
         b.box(0xc9e2ed,u,H(u,v)+.052,-v,1.04,.052,.069,0,0,(H(u+.5,v)-H(u-.5,v)));
       }
     }
     a.box(0xfbbb34,p.x+3.6,H(p.x+3.6,z)+.13,-z,.26,.24,2.4);
   }
   a.cyl(0x273951,p.x+5,H(p.x+5,p.z)+2,-p.z,.075,4);
   sign(root,'P',p.x+4.9,p.z, -half,'#156bcb',4,2.7);
 }
 // Raised bridge with amber reflectors, plus a tunnel cut into the west hill.
 for(let j=-15;j<=15;j++){
   const x=-56+2*j,z=56+2*j;
   for(let q of [-1,1]){
     const r=112+8.55*q,h=H(x,r);
     a.box(0x6b8292,x,h+.42,-r,2.1,1.14,.34);
     b.box(0xffad39,x,h+1.03,-r,2.1,.071,.37);
     a.box(0x18263b,-112+q*8.52,H(-112+q*8.5,z)+3.83,-z,.52,8.3,2.09);
     b.box(0x54c6ed,-112+8.22*q,H(-112,z)+.98,-z,.064,.092,2.02);
   }
   a.box(0x1c283e,-112,H(-112,z)+7.3,-z,17.9,1.42,2.12);
   if(j%3===0)b.box(0xffe4b3,-112,H(-112,z)+6.55,-z,9,.12,.32);
 }
 for(const [x,z] of [[-186,130],[-168,130],[-150,130]]){
   const h=H(x,z);
   a.box(0x2c3444,x,h+2.7,-z,.43,5.8,.5);
   a.box(0xd8dbe2,x,h+5.63,-z,18,.62,11);
   b.box(0xff6925,x,h+5.57,-z+5.56,18,.44,.14);
   a.box(0x008c8d,x,h+1,-z+1.3,1.2,2.05,1);
 }
 for(const p of places.slice(0,8)){
   const vertical=Math.abs(p.x%112)<10||p.x===-108||p.x===116;
   const x=vertical?Math.round(p.x/112)*112+10.8:p.x;
   const z=vertical?p.z:Math.round(p.z/112)*112+10.8;
   const h=H(x,z);
   a.cyl(0x2b3848,x,h+2,-z,.105,4.4);
   for(const dir of [-1,1])sign(root,p.name.toUpperCase(),x+(vertical?-3:.08*dir),z+(vertical?.08*dir:-3),vertical?(dir===1?P:0):half*dir,'#035758',5.1,8.6);
 }
 for(const p of busStops){
   const ns=p.x!==52,x=p.x+(ns?6:0),z=p.z+(ns?0:-6);
   const h=H(x,z);
   a.box(0x103747,x,h+1.4,-z,ns?.3:5.4,3,ns?5.4:.3);
   b.box(0x45e1ed,x,h+2.95,-z,ns?2.4:6,.16,ns?6:2.4);
   sign(root,'BUS',x-(ns?.3:0),z+(ns?0:.3),ns?-half:P,'#03578b',2.05,3.6);
 }
 a.add(root,solid);b.add(root,light);
}
function junction(root,j){
 const o=new T.Group(),frame=new Batch(),sets=[],people=[];
 for(let i=0;i<4;i++){
   const rot=i*half,sn=Math.sin(rot),cs=Math.cos(rot),z=j.z+cs*10+sn*8.6,x=j.x+sn*10-cs*8.6;
   const h=H(x,z)+5.9;
   frame.box(0x223047,x,h-3,-z,.18,6.5,.18);
   frame.box(0x263142,x+cs*2.2,h+.34,-z+sn*2.2,4.7,.14,.17,0,-rot);
   const cx=x+cs*4.4,cz=z-sn*4.4;
   frame.box(0x0a111b,cx,h,-cz,2.33,.84,.37,0,-rot);
   const row=[];
   for(let k=0;k<3;k++){
     const u=(k-1)*.698,px=cx+cs*u-.22*sn,pz=cz-sn*u-.22*cs;
     const b=new Batch(),col=[0xff3016,0xffaa10,0x25ff95][k],bulb=new T.Group();
     b.cyl(col,px,h,-pz,.255,.075,half,-rot);b.add(bulb,light);
     R.glow(bulb,col,px,h,-pz,2.5,2.5,.82);o.add(bulb);row.push(bulb);
   }
   sets.push(row);
 }
 for(const col of [0xff7243,0x66deff,0xffcf74]){
   const p=R.walker(col);o.add(p);people.push(p);
 }
 frame.add(o,solid);root.add(o);
 return g=>{
   o.visible=dist(g,j)<140;
   if(!o.visible)return;
   const f=phase(j,g.t);
   sets.forEach((row,i)=>row.forEach((b,k)=>b.visible=(i%2?f.ew:f.ns)===k));
   people.forEach((p,i)=>{
     const t=g.t+17*i,u=(t*.071)%2;
     const x=i===0?j.x+(f.walk?(f.u-22)*4.8-9.6:-9.6):j.x+(i===1?9.75:-9.8);
     const z=i===0?j.z-9.65:j.z+(10+68*Math.abs(u-1))*(i===1?1:-1);
     place(p,x,z,i===0?half:(u>1)===(i===1)?0:P);
     const step=i===0&&!f.walk?0:Math.sin(8*t)*.44;
     p.userData.joints.forEach((limb,n)=>limb.rotation.x=step*[1,-1,-1,1][n]);
   });
 };
}
function marker(col=0x41ffec){
 const o=new T.Group(),b=new Batch();
 for(const q of [-1,1])b.box(col,q*.415,0,0,.99,.042,.246,0,-q*.49);
 b.add(o,light);o.layers.set(1);return o;
}
class CityView{
 constructor(v){
   const root=this.root=new T.Group();v.scene.add(root);
   this.blocks=[];
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)ground(root,i*112,j*112);
   for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
     const x=i*112+56,z=j*112+56,o=block(x,z);
     root.add(o);this.blocks.push({x,z,o});
   }
   landmarks(root);
   this.cross=crossings.map(j=>junction(root,j));
   this.trail=Array.from({length:21},()=>{const o=marker();root.add(o);return o});
   this.people=[0xffae24,0x21bbee,0x30da98].map(color=>{const o=R.walker(color);root.add(o);return o});
   this.parcel=new T.Group();root.add(this.parcel);
   const freight=new Batch();
   for(let i=0;i<3;i++){
     freight.box(0xba7436,(i%2)*.62,.3+Math.floor(i/2)*.579,0,.606,.556,.606);
     freight.box(0xffd792,(i%2)*.62,.3+Math.floor(i/2)*.579,0,.107,.569,.623);
   }
   freight.add(this.parcel,solid);
   this.pin=new T.Group();root.add(this.pin);
   const tag=new Batch();
   for(const q of [-1,1])tag.box(0xffbf32,q*.67,0,0,1.84,.36,.36,0,0,q*.6);
   tag.add(this.pin,light);
   R.glow(this.pin,0xffb01a,0,0,0,5.8,4,.46);
   this.pulse=new T.Mesh(new T.RingGeometry(2.8,3.09,48),new T.MeshBasicMaterial({color:0xffbe32,side:T.DoubleSide}));
   root.add(this.pulse);
   this.bay=new T.Mesh(new T.PlaneGeometry(6.8,3.61),new T.MeshBasicMaterial({color:0x27ffe0,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide}));
   root.add(this.bay);this.bayTip=marker(0xfff692);root.add(this.bayTip);
   const stem=new Batch();stem.box(0xfff692,0,0,.667,.235,.043,1.5);stem.add(this.bayTip,light);
   this.stripe=R.gate();root.add(this.stripe);place(this.stripe,0,-183);
   const check=new Batch();
   for(let i=0;i<24;i++)for(let k=0;k<3;k++)
     check.box((i+k)%2?0xf9f9f9:0x141424,i*.61-7,.129,k*.54,.61,.04,.54);
   check.add(this.stripe,light);
   const fans=new Batch();
   for(let q of [-1,1])for(let j=0;j<12;j++){
     const x=q*8.86,z=1.1*j-6;
     fans.cyl(0x203046,x,.42,z,.176,.86);
     fans.leaf([0x15bdc3,0xff4634,0xffa72b,0x2266f3][j%4],x,1.07,z,.262,.389,.23);
     fans.leaf([0x9c5a35,0x603016,0xeba375][j%3],x,1.6,z,.14,.167,.136);
     for(let w of [-1,1])fans.box(0xc27953,x,1.33,z+.31*w,.114,.586,.117,.82*w);
   }
   fans.add(this.stripe,solid);
   this.garage=new T.Group();root.add(this.garage);
   const walls=new Batch(),fixtures=new Batch();
   for(const q of [-1,1]){
     walls.box(0x777f8d,12*q,2,0,.33,5,27);
     for(let j=-2;j<=2;j++){
       walls.box(0x454854,11*q,2,5*j,.88,5,.88);
       fixtures.box(0xf6bf21,11*q,1.1,5*j,.91,.39,.91);
       fixtures.box(0xebfaff,5*q,4.15,5*j,5,.04,.41);
     }
   }
   walls.add(this.garage,solid);fixtures.add(this.garage,light);
   this.roof=new T.Mesh(new T.BoxGeometry(26,.2,28),new T.MeshLambertMaterial({color:0x505969}));
   this.roof.position.y=4.31;this.garage.add(this.roof);
   this.suv=R.car(2,{plate:'SCHOOL',paint:5});
   const cabin=new Batch();cabin.box(0x141e29,0,1.26,.82,1.72,.79,2.25);
   cabin.box(0xe5ebee,0,1.681,.77,1.79,.116,2.38);
   for(let q of [-1,1]){
     for(let z of [.33,1.52,1.92])cabin.box(0xdfebef,q*.858,1.293,z,.052,.78,.102);
     cabin.box(0x30343d,q*.64,1.79,.81,.056,.097,2.02);
   }
   cabin.add(this.suv.userData.body,solid);root.add(this.suv);this.suv.visible=false;
 }
 guide(g,t){
   const {line}=g.nav,p=g.goal,parking=g.mode==='parking';
   this.people.forEach((o,i)=>{
     o.visible=(g.job==='taxi'&&g.stage===0&&!i||g.job==='bus')&&dist(p,g)<109;
     if(o.visible){
       const q=Math.min(1,g.hold),vert=Math.abs(p.x-R.city.snap(p.x))<9;
       place(o,p.x+(vert?1.9-q:1.2*i),p.z+(vert?1.13*i:1.9-q),P);
     }
   });
   this.parcel.visible=g.job==='delivery'&&dist(p,g)<95;
   if(this.parcel.visible)place(this.parcel,p.x+1.29,p.z,0);
   this.pin.visible=this.pulse.visible=!parking&&!g.arrived&&dist(g,p)<126;
   this.pin.position.set(p.x,H(p.x,p.z)+3.4+.25*Math.sin(4*t),-p.z);this.pin.rotation.y=-g.a;
   place(this.pulse,p.x,p.z,0,.103);this.pulse.rotateX(-half);
   this.bayTip.visible=this.bay.visible=parking;
   if(parking){
     place(this.bayTip,p.x,p.z,g.lesson.parallel?g.lesson.start.a:g.lesson.backwards?-half:half,.159);
     place(this.bay,p.x,p.z,g.lesson.parallel?half:0,.098);this.bay.rotateX(-half);this.bay.material.color.setHex(g.aligned?0x3dff86:0xffac16);
   }
   let n=0,skip=7;
   if(!g.arrived&&!parking)for(let i=1;i<line.length&&n<this.trail.length;i++){
     const a=line[i-1],b=line[i],l=dist(a,b),dir=heading(a,b);
     for(;skip<l&&n<this.trail.length;skip+=7){
       let x=a.x+Math.sin(dir)*skip,z=a.z+Math.cos(dir)*skip;
       if(Math.hypot(x,z)>20){
         x+=Math.cos(dir)*2.3;z-=Math.sin(dir)*2.3;
       }
       const o=this.trail[n++];o.visible=true;place(o,x,z,dir,.079);
     }
     skip-=l;
   }
   for(;n<this.trail.length;n++)this.trail[n].visible=false;
 }
 draw(v,g,t,camId){
   const hero=g.lesson?.suv?this.suv:v.hero;this.suv.visible=false;v.hero.visible=false;
   const {camera:cam}=v,q=v.s.quality,cockpit=camId===1&&!g.reverse;
   if(!this.root.visible||v.chunks.size){
     this.root.visible=true;v.clearChunks();v.chunkId=null;v.weather.flip=0;
   }
   v.gate.visible=v.dome.visible=v.ramp.visible=v.crossing.root.visible=v.rain.visible=false;
   v.spray.mist.visible=false;
   const fog=v.scene.fog;fog.far=[105,148,181,212][q];fog.near=fog.far*.39;
   for(const item of this.blocks)item.o.visible=dist(g,item)<fog.far+74;
   for(const j of this.cross)j(g);
   this.stripe.visible=g.mode==='circuit';
   this.garage.visible=!!g.lesson?.covered;
   if(this.garage.visible){
     place(this.garage,g.lesson.lot.x,g.lesson.lot.z);
     this.roof.visible=cockpit;
   }
   if(g.wet??g.lesson?.rain){
     v.rain.visible=true;v.rain.position.set(g.x,0,-g.z);
     v.rain.position.y=-(t*13%7);
   }
   this.guide(g,t);
   v.weather.light(v,Math.abs(g.miles),g.x,t,false,g);
   pavement.uniforms.driver.value.set(g.x,g.z,g.a,g.lights?(g.high?2.4:1):0);
   v.visible={};
   for(const car of [...g.fleet,...g.rivals,...(g.suspect?[g.suspect]:[])]){
     if(dist(car,g)>fog.far)continue;
     const k=car.type,id=car.paint;
     const o=v.get('urban'+k+id,()=>R.fleet(id,k));
     place(o,car.x,car.z,car.a);
     car.dir=Math.cos(car.a-g.a)<0?-1:1;R.driver(o,car,t);
   }
   for(const k in v.cache)for(let i=v.visible[k]||0;i<v.cache[k].length;i++)v.cache[k][i].visible=false;
   hero.visible=!cockpit;place(hero,g.x,g.z,g.a,.035);
   const body=hero.userData.body,info=body.userData;
   body.rotation.set(g.ride.pitch,0,g.ride.roll);
   body.position.y=g.ride.heave;
   if(info.beacons)info.beacons.forEach((m,i)=>m.visible=g.siren&&Math.floor(t*7)%2===i);
   if(info.stop)info.stop.visible=g.braking;
   v.left.visible=(g.hazard||g.indicate<0)&&t%.64<.32;v.right.visible=(g.hazard||g.indicate>0)&&t%.64<.32;
   if(info.doors){
     for(const door of info.doors)door.rotation.set(0,0,0);
     info.tail.color.setHex(g.braking?0xff5744:0xf5101e);
     info.head.color.setHex(g.lights?0xebfcff:0x243443);
     info.signal.color.setHex(v.left.visible||v.right.visible?0xff8b18:0x612416);
     R.damage(body,g);if(!g.lights)info.head.color.setHex(0x263344);
     for(const mesh of info.inside)mesh.visible=q>1;
   }
   for(const lamp of info.brakes)lamp.material.opacity=g.braking?1.2:.48;
   for(const jet of info.jets)jet.visible=g.shift>.079&&g.gas&&g.gear>1;
   for(const w of info.wheels){R.travel(body,w,g.ride);w.rotation.x=-g.miles/.38;w.rotation.y=w.position.z<0?-g.steering*.45:0}
   const a=g.a+(g.reverse?P:0),sn=Math.sin(a),cs=Math.cos(a),high=camId===2;
   const large=g.job==='bus'||g.job==='delivery',back=cockpit?-.4:high?3.2:Math.max(large?12.2:7.6,4.18/cam.aspect);
   const look=high?(cam.aspect>1?1.6:4.3):10;
   const y=H(g.x,g.z),base=H(g.x-sn*back,g.z-cs*back);
   const inTunnel=Math.abs(g.x+112)<11&&g.z>18&&g.z<94;
   const lift=cockpit?(large?2.28:1.4)+g.ride.heave:high&&!inTunnel?(cam.aspect>1?27:22.8):large?5.34:3.62;
   cam.position.set(g.x-sn*back,Math.max(base+.92,base*.55+y*.45+lift),-g.z+cs*back);
   cam.lookAt(g.x+sn*look,H(g.x+sn*look,g.z+cs*look)+(high?0:cockpit?(large?1.32:.56)+g.ride.pitch*3:large?.4:-.85),-g.z-cs*look);
   cam.fov=cockpit?70:high?60:61;
   if(g.reverse&&!high){
     // Look out of the rear glass. A chase camera in front of a parked
     // car often ends up inside a building or the bus at a traffic light.
     hero.visible=false;
     const eye=large?2.6:1.9,d=large?7.2:5.8;
     cam.position.set(g.x,y+eye,-g.z);
     cam.lookAt(g.x+sn*d,H(g.x+sn*d,g.z+cs*d)+.12,-g.z-cs*d);
     cam.fov=cam.aspect<1?88:74;
   }
   cam.updateProjectionMatrix();
   if(g.intro>0&&g.mode==='circuit'&&!cockpit&&camId===0){
     const u=Math.pow(Math.max(0,(g.intro-.25)/2.15),2);
     cam.position.x+=6.5*u;cam.position.y+=3.2*u;
     cam.lookAt(g.x+sn*look*(1-u),y-.85+1.65*u,-g.z-cs*look*(1-u));
   }
   if(cockpit)cam.rotateZ(-g.ride.roll*.45);
   v.cabin.update(cam,cockpit,g);
   v.weather.draw(v,g.z,y,false,g);
   v.renderer.render(v.scene,cam);
   if(cockpit&&q&&v.res>.72){if(!v.rear)v.rear=new R.RearMirror();v.rear.draw(v,g,t)}
 }
}
R.CityView=CityView;
})(RW,THREE);

// North-up atlas and driver-up mini map share the exact same road and GPS data.
RW.drawCityMap=function(canvas,g,large=false){
 const {edges,places,lots}=RW.city;
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const zoom=large?Math.min(w,h)/512:w/237;
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0a192a';ctx.fillRect(0,0,w,h);
 ctx.save();ctx.translate(w*.5,h*(large?.5:.65));
 if(!large){ctx.rotate(-g.a);ctx.translate(-g.x*zoom,g.z*zoom)}
 const X=p=>p.x*zoom,Y=p=>-p.z*zoom;
 function path(pts,color,size){
   ctx.beginPath();for(const p of pts)ctx.lineTo(X(p),Y(p));ctx.lineWidth=size;ctx.strokeStyle=color;ctx.stroke();
 }
 function dot(x,y,r,color){
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
 }
 ctx.lineJoin='round';ctx.lineCap='round';
 if(g.trail)path(RW.work.trail,'#b57936',10*zoom);
 else for(const edge of edges)path(edge,'#496078',14*zoom);
 if(!g.trail)for(const p of lots){ctx.fillStyle='#667d9a';ctx.fillRect(X(p)-12*zoom,Y(p)-13*zoom,25*zoom,26*zoom)}
 if(!g.trail){dot(0,0,20*zoom,'#496078');dot(0,0,8*zoom,'#102d2a')}
 if(g.nav&&!g.arrived)path(g.nav.line,'#24ffdc',large?7:6);
 if(large&&!g.trail)for(const p of places){
   const x=X(p),y=Y(p);dot(x,y,15,'#071327');dot(x,y,12,p===g.goal?'#ffc54f':'#e6f5ff');
   ctx.font='bold 17px sans-serif';ctx.fillStyle='#0b1429';ctx.textAlign='center';ctx.fillText(p.id+1,x,y+6);
 }
 if(!large||g.mode!=='roam'){dot(X(g.goal),Y(g.goal),12,'#091125');dot(X(g.goal),Y(g.goal),8,'#ffbb34')}
 if(!large)for(const e of g.fleet)dot(X(e),Y(e),3,'#d2e0fc');
 for(const e of (g.rivals||[]))dot(X(e),Y(e),7,'#ff5767');
 ctx.translate(X(g),Y(g));ctx.rotate(g.a);ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(12,10);ctx.lineTo(0,6);ctx.lineTo(-12,10);ctx.closePath();
 ctx.fillStyle='#fff';ctx.strokeStyle='#057ac1';ctx.lineWidth=5;ctx.stroke();ctx.fill();ctx.restore();
};
