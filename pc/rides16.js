// Local dimensions in metres. All occupants use the same joint hierarchy.
(function(R,T){
const L=R.life16={},pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,k)=>a+(b-a)*k;
const ease=x=>{const q=clamp(x);return q*q*(3-2*q)};
function add(parent,o,x,y,z){parent.add(o);o.position.set(x,y,z);return o}
const joint=(p,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z);
function mesh(p,c,g,x,y,z){
 const mat=c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.65});
 return add(p,new T.Mesh(g,mat),x,y,z);
}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,c,new T.BoxGeometry(w,h,d),x,y,z);
function oval(p,c,x,y,z,w,h,d){
 const o=mesh(p,c,new T.SphereGeometry(1,14,10),x,y,z);o.scale.set(w,h,d);return o;
}
function smoothBox(parent,mat,x,y,z,w,h,d,r=.045){
 const a=w/2-r,b=h/2-r,s=new T.Shape();
 s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelSegments:4,bevelSize:r,bevelThickness:r,steps:1});
 g.center();return mesh(parent,mat,g,x,y,z);
}
const dark=0x12212b,black=0x121518,steel=0xb5c6cc,amber=0xffb928;
const actor=(...args)=>R.person21(...args);
function seat21(i){
 const rows=window.mobile16?5:12;
 if(i>=rows*4)return [0,.533,(rows===5?1.43:3.78)+(i-rows*4)*1.11];
 const row=(rows===5?[0,4,2,1,3]:[0,11,5,2,9,7,3,8,1,4,6,10])[Math.floor(i/4)],col=i%4;
 return [[-.918,.918,-.464,.464][col],.107,-1.62+row*(rows===5?1.052:.702)];
}
function ride(j){
 const glb=j.kind==='taxi'?(j.vip?2:1):j.kind==='delivery'?10:-1;
 const shell=glb>=0&&V14.car(glb,{paint:-1,rims:2});
 const hero=shell||new T.Group(),body=shell?shell.userData.body:joint(hero),moto=j.kind==='moto',bus=j.kind==='bus',cargo=j.kind==='delivery';
 hero.userData={body,realistic:true};
 const d=body.userData;
 Object.assign(d,{wheels:[],jets:[],brakes:[],inside:[],actors:[],doors:[],...d});
 if(shell){if(j.kind==='taxi'){d.surface17.coat17.value.y=1;d.surface17.coat17.value.z=j.vip?1:0}d.glb17=true;d.gate=d.doors[1];d.cabin18.root.visible=true}
 const paint=new T.MeshPhysicalMaterial({color:moto?[0xb71828,0x185abe,0xefb922,0x33be98][j.bike]:bus?0x007576:cargo?0xec8727:0xe5ecec,metalness:.36,roughness:.3,clearcoat:.72,envMap:V13.maps.pano13?.value??null});
 d.paint=paint;
 const glass=new T.MeshPhysicalMaterial({color:0x76a8bc,transparent:true,opacity:.23,roughness:.16,metalness:.08,depthWrite:false,side:T.DoubleSide});
 const w=bus?1.19:.94,h=bus?3.04:1.82,z=bus?4.1:2.32;
 function wheel(x,y,a,r){
   const pivot=joint(body,x,y,a);d.wheels.push(pivot);const hub=joint(pivot);hub.rotation.y=pi/2;
   mesh(hub,black,new T.TorusGeometry(r*.78,r*.22,10,32),0,0,0);
   mesh(hub,steel,new T.TorusGeometry(r*.56,.019,6,28),0,0,0);
   if(!moto){
     mesh(hub,black,new T.CylinderGeometry(r*.945,r*.945,.215,32),0,0,0).rotation.x=Math.PI/2;
     const side=Math.sign(x);
     mesh(hub,steel,new T.RingGeometry(r*.48,r*.59,32),0,0,side*.111).rotation.y=side<0?pi:0;
     for(let k=0;k<6;k++)box(hub,steel,0,0,side*.116,.034,r*1.03,.022).rotation.z=k*pi/6;
     oval(hub,black,0,0,side*.14,.065,.065,.021);
   }
   for(let i=0;i<5;i++)box(hub,steel,0,0,0,.025,r*1.1,.065).rotation.z=i*pi/5;
   oval(hub,dark,0,0,0,.068,.068,.097);
 }
 const white=new T.MeshBasicMaterial({color:0xfff4ce}),red=new T.MeshBasicMaterial({color:0xff1f16});d.red=red;
 if(moto){
   wheel(0,.322,-.735,.32);wheel(0,.322,.735,.32);
   oval(body,paint,0,.78,-.363,.245,.235,.39);
   oval(body,black,0,.815,.255,.225,.087,.583);
   box(body,dark,0,.5,.02,.35,.35,.62);
   for(let i=0;i<5;i++)box(body,steel,0,.42+i*.047,-.135,.38,.015,.23);
   for(const q of [-1,1]){
     box(body,steel,q*.094,.732,-.635,.047,.925,.047).rotation.x=.24;
     box(body,black,q*.142,.44,.41,.06,.09,.82).rotation.x=.36;
     box(body,black,q*.345,1.167,-.47,.182,.043,.05);
     box(body,steel,q*.317,1.28,-.53,.018,.23,.018).rotation.z=-q*.32;
     oval(body,dark,q*.36,1.4,-.53,.097,.06,.027);
   }
   box(body,steel,0,1.16,-.47,.72,.038,.047);
   oval(body,white,0,.99,-.73,.14,.143,.074);
   box(body,paint,0,.713,.71,.34,.126,.404);
   box(body,red,0,.746,.922,.21,.075,.04);
   box(body,steel,.212,.337,.59,.11,.103,.605).rotation.x=.19;
   box(body,0xf4c449,0,.587,.929,.285,.14,.014);
 }else if(shell&&cargo){
   const roof=V14.models[glb].geo.boundingBox.max.y;
   box(body,cargo?0x00a39c:0xffbf24,0,roof+.066,0,.62,.162,.21);
   const label=R.paintTexture(256,64,c=>{c.fillStyle=cargo?'#08716f':'#ffbd21';c.fillRect(0,0,256,64);c.fillStyle=cargo?'white':'#121b27';c.font='900 50px sans-serif';c.textAlign='center';c.fillText(cargo?'EXPRESS':'TAXI',128,51,242)});
   label.userData.plate=true;mesh(body,new T.MeshBasicMaterial({map:label}),new T.PlaneGeometry(.612,.152),0,roof+.066,.108);
 }else if(shell){
   // The taxi has a double-sided illuminated sign from fleet19.
 }else if(bus){
   R.coach20(body,j,wheel);
 }else{
   const lower=1.07,doorZ=.54;
   for(const q of [-1,1])for(const a of [-1,1])wheel(q*(w-.073),.355,a*(1.48),.35);
   box(body,dark,0,.39,0,w*1.94,.19,2*z-.25);
   smoothBox(body,paint,0,h,0,2*w,.13,2*z-1.36,.058);
   box(body,black,0,.37,0,w*1.87,.073,z*1.8);
   for(const side of [-1,1]){
     box(body,steel,side*w,.483,0,.098,.068,z*1.83);
     box(body,dark,side*w,lower,0,.087,.032,3.14);
   }

   for(const q of [-1,1]){
     smoothBox(body,paint,0,.738,q*(z-.401),w*2,.58,.91,.101);
     smoothBox(body,black,0,.441,q*z,w*1.94,.16,.19,.054);
   }
   const front=1.57;
   for(const q of [-1,1]){
     box(body,glass,0,(lower+h)/2,q*front,w*1.88,h-lower,.032);
     {
       box(body,black,0,.875,q*(z+.057),1.63,.14,.026);
       box(body,steel,0,.81,q*(z+.077),1.64,.018,.019);
       box(body,amber,.781,.722,q*(z+.066),.144,.032,.041);
       box(body,amber,-.781,.722,q*(z+.066),.144,.032,.041);
       box(body,black,0,1.071,q*1.597,1.84,.063,.081);
       if(q>0)box(body,red,0,1.71,1.6,.34,.043,.034);
     }
     box(body,black,0,.598,q*(z+.034),1.16,.17,.04);
     box(body,q<0?white:red,-.735,.89,q*(z+.083),.31,.132,.065);
     box(body,q<0?white:red,.735,.89,q*(z+.083),.31,.132,.065);
     for(const a of [-1,1])box(body,dark,q*w,1.24,a*front,.092,h-.44,.105);
     box(body,black,q*(w+.105),1.254,-front+.25,.25,.16,.14);
     for(const [a,b] of q===1?[[-z,doorZ-.55],[doorZ+.55,z]]:[[-z,z]]){
       box(body,paint,q*w,.764,(a+b)/2,.065,lower-.42,b-a);
       box(body,amber,q*(w+.04),lower-.114,(a+b)/2,.025,.125,b-a);
       const l=Math.max(a,-front),r=Math.min(b,front);
       if(r>l)box(body,glass,q*w,(lower+h)/2,(l+r)/2,.036,h-lower,r-l);
     }
     for(let b=-front+.94;b<front;b+=1.17)if(q<0||Math.abs(b-doorZ)>.58)box(body,dark,w*q,(lower+h)/2,b,.078,h-lower,.061);
   }
   d.gate=joint(body,w,0,doorZ-.55);
   box(d.gate,paint,0,.76,.55,.086,lower-.42,1.1);box(d.gate,glass,0,(h+lower)/2,.55,.036,h-lower,1.1);
   box(d.gate,black,.06,.933,.86,.038,.052,.166);box(d.gate,dark,0,(h+lower)/2,1.08,.074,h-lower,.043);
   box(body,dark,0,.914,-front+.167,w*1.8,.18,.32);
   {
     smoothBox(body,amber,0,h+.15,0,.61,.18,.27);
     const mark=R.paintTexture(300,100,c=>{c.fillStyle='#ffc647';c.fillRect(0,0,300,100);c.fillStyle='#061725';c.font='bold 74px sans-serif';c.fillText(cargo?'BOX':'TAXI',50,77)});
     mark.userData.plate=true;mesh(body,new T.MeshBasicMaterial({map:mark}),new T.PlaneGeometry(.52,.146),0,h+.15,.14);
   }
   const plate=R.paintTexture(384,96,c=>{c.fillStyle='#ffc542';c.fillRect(0,0,384,96);c.fillStyle='#101c27';c.font='bold 62px sans-serif';c.fillText(cargo?'RAC 216 D':'RAG 016 T',16,71)});
   plate.userData.plate=true;
   mesh(body,new T.MeshBasicMaterial({map:plate}),new T.PlaneGeometry(.665,.154),0,.614,z+.089);
 }
 if(moto)for(const q of [-1,1]){
   box(body,0xff922c,q*.235,.808,.82,.079,.048,.072);
   box(body,black,q*.197,.395,.177,.153,.052,.075);
   for(let i=0;i<7;i++)mesh(body,steel,new T.TorusGeometry(.046,.009,5,12),q*.143,.435+i*.037,.605).rotation.x=pi/2;
 }
 const driver=actor(body,4,moto,true);d.driver=driver;
 driver.root.position.set(moto?0:-.405,moto?.004:bus?.061:-.183,moto?-.053:bus?-3.14:-.576);
 if(shell){
   driver.root.scale.y=d.cabin18.H;
   driver.root.position.set(-.405,-.16*d.cabin18.H,d.cabin18.front);
 }
 function seat(x,y,a){
   box(body,0x253747,x,y-.096,a,.563,.153,.513);box(body,0x22334a,x,y+.239,a+.226,.535,.664,.116);
   box(body,black,x,y+.608,a+.24,.31,.203,.138);
 }
 if(!moto&&!shell){seat(-.405,bus?.92:.677,bus?-3.14:-.576);if(!bus)seat(.405,.677,-.576)}
 for(let i=0;i<j.count;i++){
   const pos=moto?[0,.018,.438]:bus?seat21(i):[i?-.412:.412,-.181,.655];
   if(!bus&&!moto&&!cargo&&!shell)seat(pos[0],pos[1]+.86,pos[2]);
   const a=actor(body,i,moto);if(shell){pos[1]=-.16*d.cabin18.H;pos[2]=d.cabin18.back}a.seat=pos;d.actors.push(a);
 }

 if(cargo&&j.count){
   d.parcel=joint(body);box(d.parcel,0xd79b55,0,0,0,.421,.352,.383);box(d.parcel,0xffeab9,0,0,0,.088,.362,.391);
 }
 if(!bus)R.rear19(body,j);
 if(bus){
   const shade=R.paintTexture(128,256,c=>{
     c.filter='blur(8px)';c.fillStyle='#070909';c.fillRect(13,14,102,228);
   });
   const shadow=mesh(hero,new T.MeshBasicMaterial({map:shade,transparent:true,opacity:.78,depthWrite:false}),new T.PlaneGeometry(3.43,9.24+d.ext24),0,.011,d.ext24/2);
   shadow.rotation.x=-pi/2;
   for(const w of d.wheels)R.glow(hero,0,w.position.x,.015,w.position.z,1.41,1.89,.98,true).material.blending=T.NormalBlending;
 }else R.glow(hero,0,.042,0,moto?1.4:w*4,moto?3.4:z*3,.76,true).material.blending=T.NormalBlending;
 return hero;
}
function animate(v,g,t){
 const m=g.world15,j=m.shift||m.fleet,d=v.hero.userData.body.userData;
 const bike=j.kind==='moto',bus=j.kind==='bus',delivery=j.kind==='delivery',moving=j.stage==='enter'||j.stage==='exit',exit=j.stage==='exit';
 const ext=d.ext24||0;
 const onboard=j.stage==='ride',cam=v.camera;
 if(bus){
   d.coach20(g,t);
   const coach=v.hero.userData.body;
   coach.rotation.z+=Math.min(.036,g.v*.002)*g.steering;
   coach.rotation.x-=g.braking?Math.min(.017,g.v*.002):0;
   coach.position.y-=.038*(onboard?(j.count-(j.dropped||0))/(ext?50:22):0);

   for(const w of d.wheels){
     w.rotation.x=-m.dist/.46;
     const index=(w.position.x>0?2:0)+(w.position.z>0?1:0);
     w.position.y=.465+(m.springs27?.[index].y||0)+coach.rotation.x*w.position.z-coach.rotation.z*w.position.x-coach.position.y;
   }
 }
 if(d.highStop19)d.highStop19.visible=!!g.braking;d.driver.pose(t,1,0,0,0,0,g.steering,g.gas?1:g.braking?-.8:0);d.driver.root.visible=!m.foot;d.red.color.setHex(g.braking?0xff8164:0xbc2114);
 d.paint.roughness=g.wet?.18:.34;d.paint.color.setHex((L.wallet.owned.includes(['taxi','moto','bus','delivery'].indexOf(j.kind))?({taxi:0x2868bd,moto:0xda132d,bus:0xffbb35,delivery:0xf9fbff})[j.kind]:0)|| (bike?[0xb71828,0x185abe,0xefb922,0x33be98][j.bike]:bus?(j.number29?[0x154887,0xb44f2d,0x307c49,0x573376][j.number29-31]:0x007576):delivery?0xec8727:0xe5ecec));
 d.paint.color.lerp(new T.Color(0x745333),L.wallet.dirt*.31);v.hero.userData.body.rotation.z+=bike?-m.roll*3.3:0;
 const duration=L.duration(j),time=exit?duration-j.timer:j.timer;
 let open=0;
 for(const [i,p] of d.actors.entries()){
   const stays=bus&&(j.exchange||exit&&j.via!==null)&&i>=j.leave21;
   const standing=bus&&p.seat[1]>.48;
   if(bus&&(j.exchange||j.refilled)&&i<j.refill&&p.replaced!==(j.cycle27||0)+(j.exchange?1:0)){
     // Each rig owns its geometry, skeleton and cloth. Retire it on exchange.
     p.root.removeFromParent();
     p.root.traverse(o=>{if(o.isSkinnedMesh){o.geometry.dispose();o.material.dispose()}});
     const next=actor(v.hero.userData.body,i+33+13*(j.cycle27||0),false);
     d.actors[i]={...next,replaced:(j.cycle27||0)+(j.exchange?1:0),seat:p.seat};continue;
   }
   const u=onboard||stays?6:moving?time-(i-(j.exchange?0:(j.dropped||0)))*(bus?.87:1.65):0,walk=ease(u/2.3),enter=ease((u-2.45)/1.4),sit=ease((u-3.35)/1.04),outside=1-walk;
   const gateZ=d.glb17?-.22:bike?.46:bus?(exit?3.5+ext:-3.37):.54,gateX=bike?.56:bus?1.63:1.414;
   // During boarding each traveller closes the gap as the person ahead leaves.

   let x=mix(gateX+2.48+(bus?i%3:i)*.48,gateX,walk),z=gateZ+outside*((j.line27?i*.63:(bus?Math.floor(i/3):i)*.67)+.31),y=-.025;
   if(bus){
     if(j.line27&&moving&&!stays){
       const slot=Math.max(0,-u/.87);
       x=gateX+(1-walk)*(2.48+Math.min(1,slot/3)*(i%2)*.21);
       z=gateZ+(1-walk)*(.31+slot*.63);
     }
     const step=ease((u-2.22)/.93),aisle=ease((u-3.11)/2.23),take=ease((u-5.24)/.73);
     x=mix(x,0,step);z=mix(z,p.seat[2],aisle);x=mix(x,p.seat[0],take);
     y=mix(.002,.532,step)-(standing?0:.425)*take+.035*Math.abs(Math.sin(t*7))*(step-take);
   }
   else if(!delivery){x=mix(x,p.seat[0],enter);z=mix(z,p.seat[2],enter)}
   if(!bus&&!delivery)y=mix(y,p.seat[1],sit)+(bike?.22:bus?.33:.095)*Math.sin(enter*pi);
   const direction=exit?-1:1;
   if(j.stage==='pickup'){
     const dx=j.wait[0]-m.x,dz=j.wait[1]-m.z;
     x=dx*Math.cos(m.a)+dz*Math.sin(m.a)+gateX+2.52+(bus?i%3:i)*.47;
     z=-dx*Math.sin(m.a)+dz*Math.cos(m.a)+gateZ+.31+(j.line27?i*.63:(bus?Math.floor(i/3):i)*.67);
     y=j.wait[2]-m.h;
     if(m.remaining<16){
       const blend=ease((16-m.remaining)/13);
       x=mix(x,gateX+2.48+(bus?i%3:i)*.48,blend);z=mix(z,gateZ+.31+(j.line27?i*.63:(bus?Math.floor(i/3):i)*.67),blend);y=mix(y,0,blend);
     }
   }
   p.root.visible=j.exchange||i>=(j.dropped||0)&&(!delivery||!onboard)&&j.stage!=='done'&&(j.stage!=='pickup'||m.remaining<100);
   if(d.glb17)p.root.scale.y=mix(1,d.cabin18.H,sit);p.root.position.set(x,y,z);p.root.rotation.y=direction*pi*.5*(1-enter)+(delivery?enter*pi/2:0);
   const reach=ease((u-1.8)/.53)*(1-ease((u-2.94)/.61));
   if(bus)p.root.rotation.y=exit?-pi*.5*(1-ease((u-2.75)/.51))+pi*(ease((u-2.75)/.51)-ease((u-5.16)/.71)):direction*(pi*.5+pi*.5*ease((u-2.75)/.51))*(1-ease((u-5.16)/.71));
   p.pose(direction*t,delivery||standing?0:bus?ease((u-5.24)/.73):sit,u>0&&u<(bus?5.24:2.3)?1:bus&&j.line27&&moving&&!stays&&u<=0?.38:0,reach,standing&&onboard?1.12:j.stage==='pickup'&&(!bus||i===0)?.84+.12*Math.sin(t*4):0,bike?reach:0,onboard?g.steering*.48:0);
   if(onboard&&bus){
     const sway=standing?1.18:.54;
     p.root.rotation.z=-sway*(m.roll+(m.bank27||0))+.009*Math.sin(t*1.8+i);
     p.root.rotation.x=Math.min(.11,Math.max(-.11,g.ride.pitch*sway*2.3))+.006*Math.cos(t*2+i);
   }else if(bus){p.root.rotation.z=p.root.rotation.x=0}
   if(delivery&&exit)p.root.rotation.y=pi*.5;
   if(bike)p.root.rotation.z=Math.sin(enter*pi)*.22;
   if(delivery){
     d.parcel.position.set(mix(x-.36,.38,enter),mix(.97,.704,enter),mix(z,.54,enter));
     d.parcel.visible=j.stage!=='done'&&(j.stage!=='pickup'||m.remaining<100);
   }
   open=Math.max(open,ease((u-1.68)/.79)*(1-ease((u-3.91)/.78)));
 }
 if(bus){
   const slide=j.line27&&moving?(j.ready27?1-ease((j.closeTime27||0)/.72):j.exchange?1:ease(j.timer/.68)):moving?ease((time-1.16)/.61)*(1-ease((time-duration+1.8)/.68)):0;
   d.exit23.position.set(1.18+(exit?.14*slide:0),0,3.5+ext-(exit?.894*slide:0));
   const front=exit?0:slide;
   d.gate.position.z=-3.92-front*.52;d.second21.position.z=-3.37+front*.52;
   d.gate.position.x=d.second21.position.x=1.18+front*.12;
 }else if(d.gate)d.gate.rotation.y=open*1.26;
 const passenger=m.cam===6;
 if(d.glb17){
   
   d.gate.rotation.y=open*1.19;
   d.setLights17?.(g,t);d.meter23?.(j,m,g);
   d.cabin18.update(g);
   d.glass18.uniforms.tint18.value=.24+.044*(v.s.tint||0);
   d.glass18.uniforms.sky18.value=1-.86*(g.dark||0);
   d.lamps14.color.setHex(g.braking?0xff6041:0xc21a12);
   d.finish15.value.set(1-g.hp/g.maxHp,m.side||1,L.wallet.dirt);
   d.paint14.clearcoat=.92;d.paint14.clearcoatRoughness=.12;d.paint14.roughness=g.wet?.22:.37;
   d.paint14.envMapIntensity=g.wet?1.45:1.12;
   if(!d.paint14.envMap&&V13.maps.pano13.value){d.paint14.envMap=V13.maps.pano13.value;d.paint14.needsUpdate=true}
 }
 if(moving||passenger||bus||bike||d.glb17){
   const pos=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(v.hero.quaternion).add(v.hero.position);
   if(g.reverse&&!moving&&!m.foot){
     v.hero.visible=true;v.cabin.root.visible=false;
     cam.position.copy(pos(0,bus?2.49:1.09,bus?4.31+ext:2.61));cam.lookAt(pos(0,-.75,10+ext));cam.fov=94;
   }else if(m.orbit22&&m.cam===5&&!moving&&!m.foot){
     const radius=bus?10.8+ext:7.2;
     cam.position.copy(pos(Math.sin(t*.29)*radius,2.46+Math.sin(t*.38)*.57,Math.cos(t*.29)*radius));
     cam.lookAt(pos(0,bus?1.57:.94,0));cam.fov=53;
   }else if(moving){
     v.hero.visible=true;v.cabin.root.visible=false;
     cam.position.copy(pos(j.from===5&&!exit?3.9:bus?6.45:5.98,bus?2.38:1.88,bus?(exit?5.9+ext:-5.75):3.55));
     cam.lookAt(pos(1.39,1.01,bus?(exit?3.25+ext:-1.98):.38));cam.fov=54;
   }else if(passenger){
     v.hero.visible=true;v.cabin.root.visible=false;
     cam.position.copy(pos(bike?1.75:0,bike?1.58:bus?1.875:1.436,bike?-.96:bus?-2.65:-.21));
     cam.lookAt(pos(0,bike?1.23:bus?1.49:1.125,bike?.41:bus?.2:.68));cam.fov=bus?68:88;
     if(bus&&onboard){
       const nearest=d.actors.filter(a=>a.root.visible).sort((a,b)=>a.seat[2]-b.seat[2])[0];
       if(nearest){
         const row=nearest.seat[2],offset=m.close21?.38:0;
         cam.position.copy(pos(0,1.754,row-(m.close21?.76:1.08)));
         cam.lookAt(pos(offset,1.54,row+.1));cam.fov=m.close21?52:68;
       }
     }
   }else if(d.glb17&&m.cam===0&&!g.reverse){
     cam.position.copy(pos(1.39,2.43,7.96));cam.lookAt(pos(-.58,1.1,-4.55));cam.fov=53;
   }else if(bike&&m.cam===0&&!g.reverse){
     cam.position.copy(pos(0,2.26,5.6));cam.lookAt(pos(0,.93,-4));cam.fov=53;
   }else if(bus&&m.cam===0&&!g.reverse){
     cam.position.copy(pos(2.04,3.94,12.04+ext));cam.lookAt(pos(-1.21,1.03,-3.9));cam.fov=50;
   }else if(bus&&m.cam===1&&!g.reverse){
     v.hero.visible=true;v.cabin.root.visible=false;d.driver.root.visible=false;
     cam.position.copy(pos(-.405,1.826,-3.13));cam.lookAt(pos(-.405,-.35,-12));cam.fov=79;
   }else if(bus&&m.cam===4&&!g.reverse){
     cam.position.copy(pos(-(7.71+ext*.57),2.05,-7.84-ext*.38));cam.lookAt(pos(0,1.39,-.35+ext*.5));cam.fov=54;
   }else if(bus&&[2,3].includes(m.cam)&&!g.reverse){
     cam.position.copy(pos(0,m.cam===2?2.74:.68,-4.34));cam.lookAt(pos(0,1.15,-18));
   }else if(bike&&m.cam===1){
     v.cabin.root.visible=false;cam.position.copy(pos(0,1.53,-.18));cam.lookAt(pos(0,1.12,-16));
   }
   cam.updateProjectionMatrix();
 }
 // Keep the skyline in view without inheriting body roll or suspension pitch.
 if(m.cam===5&&!m.orbit22&&!moving&&!m.foot&&!g.reverse&&!m.replay){
   const forward=new T.Vector3(0,0,-1).applyQuaternion(v.hero.quaternion);
   forward.y=0;forward.normalize();
   cam.position.set(m.x,m.h+21,m.z).addScaledVector(forward,-28);
   cam.lookAt(m.x+forward.x*27,m.h+1,m.z+forward.z*27);
   cam.fov=60;cam.updateProjectionMatrix();
   v.hero.visible=true;v.cabin.root.visible=false;
 }
 // A stationary lookout never changes the vehicle transform or driving inputs.
 if(m.look27!==undefined){
   const site=R.site27(m);
   if(!site||site[0]!==m.look27||m.foot||g.v>.12||g.reverse||moving||m.replay||m.cam!==0){
     delete m.look27;
   }else{
     const [id,x,z]=site;
     const dx=x-m.x,dz=z-m.z,len=Math.max(1,Math.hypot(dx,dz)),tower=id===6;
     const high=tower?24:id===11?16:11,back=tower?45:30;
     cam.position.set(m.x-back*dx/len,m.h+high,m.z-back*dz/len);
     cam.lookAt(x,R.network15.points[R.network15.stops[id]][2]+(tower?26:id===11?11:8),z);
     cam.fov=tower?68:60;cam.updateProjectionMatrix();
     v.cabin.root.visible=false;v.hero.visible=true;
   }
 }
}
L.actor=actor;L.ride=ride;L.animate=animate;
})(RW,THREE);
