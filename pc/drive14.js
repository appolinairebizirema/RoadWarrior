(function(T){
'use strict';
const models=[],pending=new Map(),lengths=[4.62,4.93,5.08,4.48,4.43,4.6,4.82,4.56,4.59,4.88,5.05,4.57];
const flip=Array(12).fill(true);
function script(src){
 return new Promise((resolve,reject)=>{
   const tag=document.createElement('script');tag.src=src;
   tag.onload=()=>{tag.remove();resolve()};tag.onerror=()=>{tag.remove();reject(Error(src))};document.head.append(tag);
 });
}
function request(id){
 if(!pending.has(id))pending.set(id,script('models/body'+id+'.js').then(()=>models[id]));
 return pending.get(id);
}
// The selected Mint files each contain one indexed primitive and embedded JPEGs.
function receive(id,encoded){
 const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0)),head=new DataView(bytes.buffer);
 if(head.getUint32(0,true)!==0x46546c67)throw Error('GLB');
 const len=head.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+len)));
 const p=doc.meshes[0].primitives[0],geo=new T.BufferGeometry();
 function attr(i,n){
   const a=doc.accessors[i],v=doc.bufferViews[a.bufferView];
   const Type=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array})[a.componentType];
   return new T.BufferAttribute(new Type(bytes.buffer,28+len+(v.byteOffset||0)+(a.byteOffset||0),a.count*n),n);
 }
 geo.setAttribute('position',attr(p.attributes.POSITION,3));geo.setAttribute('uv',attr(p.attributes.TEXCOORD_0,2));
 geo.setAttribute('normal',attr(p.attributes.NORMAL,3));geo.setIndex(attr(p.indices,1));
 geo.center();geo.computeBoundingBox();
 const box=geo.boundingBox.getSize(new T.Vector3()),h=[1.39,1.91,1.49,1.34,2.01,1.21,1.46,1.25,1.24,1.72,1.85,1.94][id];
 geo.scale((id===4?2.03:1.97)/box.x,h/box.y,lengths[id]/box.z);
 geo.translate(0,h/2,0);if(flip[id])geo.rotateY(Math.PI);geo.userData.shared=true;
 function texture(k,color=false){
   const src=doc.images[doc.textures[k].source],v=doc.bufferViews[src.bufferView],offset=28+len+(v.byteOffset||0);
   const url=URL.createObjectURL(new Blob([bytes.subarray(offset,offset+v.byteLength)],{type:src.mimeType}));
   const tex=new T.TextureLoader().load(url,()=>URL.revokeObjectURL(url));tex.flipY=false;
   if(color)tex.colorSpace=T.SRGBColorSpace;return tex;
 }
 const mr=texture(1);
 models[id]={geo,map:texture(0,true),normalMap:texture(2),roughnessMap:mr,metalnessMap:mr};
}
function car(id,s){
 const slot32=id,style32=s.peer37?s.peer37.style:(s.mint14&&RW.life16?.wallet?.parts29?.[id]?.style32||0);
 if(style32)id=[0,0,1,6,9,0,1,0,6,0,1,0,9][RW.coach38[style32-13]?.[1]??style32];
 const model=style32?{geo:RW.shell32(style32,lengths[id])}:models[id];if(!model)return null;
 const {geo,...maps}=model,hero=new T.Group(),body=new T.Group();
 hero.add(body);
 const kit38=s.peer37?s.peer37.kit:RW.life16?.wallet?.parts29?.[slot32]?.aero38;
 const spec39=s.peer37||RW.life16?.wallet?.parts29?.[slot32]||{};
 if(spec39.pipe39||spec39.wing39){
   const trim=new RW.Batch(),z=lengths[id]/2;
   for(const side of [-1,1]){
     for(let j=0;j<(spec39.pipe39||0);j++){
       const x=side*(.715-j*.155);
       trim.cyl(0xadb4bf,x,.245,z+.073,.076,.19,Math.PI/2);
       trim.cyl(0x11141b,x,.245,z+.17,.061,.01,Math.PI/2);
     }
     if(spec39.wing39){
       const y=.86+spec39.wing39*.16;
       trim.box(0x182027,side*.51,(y+.65)/2,z-.22,.051,y-.65,.11);
       trim.box(0x16191c,side*.445,y,z-.22,.89,.049,.24);
       trim.box(0x2c343e,side*.887,y,z-.22,.02,.12,.27);
     }
   }
   trim.add(body,RW.solid);
 }
 if(kit38){
   const kit=new RW.Batch(),z=lengths[id]*.45;
   for(const sign of [-1,1]){
     kit.box(0x182028,sign*.93,.174,0,.116,.062,2.16);
     kit.box(0x141920,sign*.51,.86,z,.051,.37,.115);
   }
   kit.box(0x162031,0,1.05,z,1.9,.062,.26);
   kit.box(0x151920,0,.179,-z-.19,1.85,.054,.239);kit.add(body,RW.solid);
 }hero.userData={body,realistic:true};
 const mat=new T.MeshStandardMaterial({...maps,metalness:.74,roughness:.84,envMapIntensity:.8});
 if(s.paint>=0)mat.color.setHex(RW.palette[s.paint]).lerp(new T.Color(0xffffff),.38);
 if(style32){mat.userData.customPaint=true;if(!(s.paint>=0))mat.color.setHex(RW.coach38[style32-13]?.[8]??[0,0x117c95,0xc07b39,0x831c39,0x27435a,0xb82410,0x244639,0xe9ac34,0x243875,0x008f84,0xb19051,0xeaaa1a,0x32466b][style32])}
 if(style32&&Number.isInteger(spec39.rgb42)&&spec39.rgb42>=0&&spec39.rgb42<=0xffffff)mat.color.setHex(spec39.rgb42);
 const mesh=new T.Mesh(geo,mat);body.add(mesh);mesh.name='Mint';
 const u=body.userData;Object.assign(u,{ride40:spec39.ride40,slot32,style32,mint:id,wheels:[],jets:[],brakes:[],inside:[],paint14:mat});
 RW.glow(hero,0,.048,0,4.26,7.84,.89,true).material.blending=T.NormalBlending;
 for(const q of [-1,1])u.brakes.push(RW.glow(body,0xff2315,.68*q,.73,lengths[id]/2,.52,.23,.19));
 // Raycast the actual shell to avoid placing lamps and plates in mid-air.
 const rear=(x,y)=>{
   const ray=new T.Raycaster(new T.Vector3(x,y,4),new T.Vector3(0,0,-1));
   return ray.intersectObject(mesh,false)[0]?.point.z??lengths[id]*.49;
 };
 const y=[.54,.76,.62,.55,.57,.46,.54,.49,.47,.68,.72,.75][id];
 const plate=RW.paintTexture(512,118,c=>{
   c.fillStyle='#e8a826';c.fillRect(0,0,512,118);c.fillStyle='#0a4784';c.fillRect(0,0,57,118);
   c.fillStyle='white';c.font='bold 28px sans-serif';c.fillText('RW',6,70);
   c.textAlign='center';c.fillStyle='#181818';c.font='900 76px sans-serif';c.fillText(s.peer37?s.peer37.plate:(RW.life16?.wallet?.parts29?.[slot32]?.plate33||s.plate||'RAG 012 A'),282,87,431);
 });
 plate.userData.plate=true;
 const tag=new T.Mesh(new T.PlaneGeometry(.556,.128),new T.MeshBasicMaterial({map:plate}));
 tag.position.set(0,y,Math.max(rear(0,y),rear(.22,y))+.028);body.add(tag);
 u.lamps14=new T.MeshBasicMaterial({color:0xff2531});
 for(const q of [-1,1]){
   const h=y+.195,points=[];
   for(let j=0;j<9;j++){
     const x=q*(.505+j*.04),z=rear(x,h);
     points.push(new T.Vector3(x,h+j*.004,z+.018));
   }
   const lens=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),14,.016,6,false),u.lamps14);
   body.add(lens);
 }
 return hero;
}
window.V14={request,receive,car,models};
})(THREE);
(function(T,A){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),profiles=Heights14.map(line=>{
 // Average the radar samples over the width of short road transitions.
 let heights=line.map((_,i)=>[-2,-1,0,1,2].reduce((sum,d)=>sum+line[clamp(i+d,0,line.length-1)]*(3-Math.abs(d)),0)/9);
 for(let i=1;i<heights.length;i++)heights[i]=clamp(heights[i],heights[i-1]-5.6,heights[i-1]+5.6);
 return heights;
});
function altitude(z,t){
 const p=profiles[t[7]-9],n=p.length-1;
 // Mirror the return leg for seamless free driving.
 const pos=Math.abs(z/35)%(2*n),x=Math.min(pos,2*n-pos),i=Math.min(n-1,Math.floor(x));
 return p[i]+(p[i+1]-p[i])*(x-i);
}
let state,info,loading=false,mode8=false,announce=0,navVoice=false;
function surface(key,encoded){
 const target=V13.maps[{diff:'rock13',nor_gl:'normal13',rough:'rough13'}[key]];
 const im=new Image();im.onload=()=>{
   const tex=new T.Texture(im);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;tex.needsUpdate=true;
   target.value.dispose();target.value=tex;
 };im.src='data:image/jpeg;base64,'+encoded;
}
async function quality(view){
 if(mode8||view.s.preset<3||view.renderer.capabilities.maxTextureSize<8192)return;
 mode8=true;
 for(const key of ['diff','rough','nor_gl']){
   await new Promise((ok,fail)=>{
     const s=document.createElement('script');s.src='models/'+key+'8.js';s.onload=()=>{s.remove();ok()};s.onerror=fail;document.head.append(s);
   });
 }
}
function bind(get){
 state=get;
 info=document.createElement('div');info.id='telemetry14';
 info.style.cssText='position:fixed;left:50%;bottom:2%;transform:translateX(-50%);padding:6px 12px;color:#dcffef;background:#071b28e3;font:600 12px system-ui;border-radius:8px;z-index:12;pointer-events:none;white-space:nowrap';
 info.hidden=true;document.body.append(info);
 info.onclick=()=>{
   const {page,g,say}=get();
   if(page==='play'&&g?.flat14&&g.v<.4){
     g.flat14=false;g.heat14=55;say('Pit service • OK');
   }
 };
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||e.target.matches('input,textarea'))return;
   const k=e.key.toLowerCase(),{page,g,say}=get();
   if(page==='garage'&&k==='m'){e.preventDefault();e.stopImmediatePropagation();toggle()}
   if(page==='play'&&k==='f9'){
     e.preventDefault();
     if(g?.world15){
       const life=RW.life16,m=g.world15;
       life.wallet.voice=m.hide27||!life.wallet.voice;life.wallet.voice38=false;
       if(life.wallet.voice){m.hide27=false;life.speak(g,true)}
       else window.speechSynthesis?.cancel();
       life.save();say(life.wallet.voice?'Voice GPS • On':'Voice GPS • Off');return;
     }
     navVoice=!navVoice;announce=0;
     say(navVoice?'Voice GPS • On':'Voice GPS • Off');
   }
   if(page==='play'&&k==='f10'&&g.v<.4){e.preventDefault();g.flat14=false;g.heat14=55;say('Pit service • OK')}
 },true);
}
async function toggle(){
 const {view,s,say}=state(),id=view.carId;
 if(loading)return;
 s.hd13=false;
 if(s.mint14){s.mint14=false;view.setCar(id);return}
 loading=true;
 try{
   await A.request(id);
   if(state().page==='garage'&&view.carId===id){
     s.mint14=true;view.setCar(id);say(A.names[id]+' · GLB');
   }
 }catch(e){console.error(e);say('GLB unavailable')}
 finally{loading=false}
}
function hud(page,g){
 if(!info)return;
 const {s,view}=state();
 document.body.classList.toggle('mint14',!!s.mint14);
 info.hidden=page!=='play'||document.body.classList.contains('still')||!g;
 if(view)quality(view).catch(()=>state().say('Using 4K'));
 if(info.hidden)return;
 const route=g.track?.route13;
 const h=route?Math.round(altitude(g.z,g.track))+' m　':'';
 const mobile=!!window.mobile16;
 const voice=g.world15?(!g.world15.hide27&&RW.life16.wallet.voice):navVoice;
 info.style.pointerEvents=g.flat14&&g.v<.4?'auto':'none';
 const msg=h+Math.round(g.heat14||28)+'°C　'+(g.abs14?'ABS　':'')+(g.tc14?'TCS　':'')+(g.flat14?(g.v>=.4?'TYRE • STOP':mobile?'SANA IPINE':'TYRE • F10'):g.heat14>112?'COOL ENGINE':voice?'GPS ON':mobile||g.world15?.hide27?'':'F9 GPS');
 if(info.textContent!==msg)info.textContent=msg;
 if(navVoice&&!g.world15&&g.t>announce&&'speechSynthesis'in window){
   let text='';
   if(g.city&&g.nav)text=(g.nav.turn===3?'Turn around':g.nav.turn===1?'Right':g.nav.turn===-1?'Left':'Continue')+' in '+Math.round(g.nav.next)+' meters';
   else if(route){
     const delta=RW.slope(g.z+90,g.track)-RW.slope(g.z,g.track);
     text=Math.abs(delta)>.125?(delta>0?'Right bend ahead':'Left bend ahead'):'Continue for '+Math.max(0,(g.track[6]-g.z)/1000).toFixed(1)+' kilometers';
   }
   announce=g.t+12;
   if(text&&!speechSynthesis.speaking){const u=new SpeechSynthesisUtterance(text);u.lang='en-US';speechSynthesis.speak(u)}
 }
}
function drive(g,dt,i){
 if(g.mode==='online')return;
 const load=g.gas?clamp(g.rpm/6700,0,1.2):0;
 g.heat14=(g.heat14??28)+dt*(.98+load*1.65+(g.boost?2:0)-((g.heat14??28)-27)*(.017+g.v*.00018));
 const loss=g.city?100-g.health:100*(1-g.hp/g.maxHp);
 if(loss>(g.lastLoss14??loss)+6&&loss>43&&g.v>9)g.flat14=true;
 g.lastLoss14=loss;
 const wet=g.wet?g.sky===3?1:.76:0;
 g.water14=(g.water14??wet)+(wet-(g.water14??wet))*dt*(wet?.42:.051);
 g.grip=Math.min(g.grip||1,1-.18*g.water14);
 g.abs14=!!(g.braking&&!i.hand&&g.v>9&&g.grip<.96);
 g.tc14=!!(g.gas&&g.water14>.28&&g.v<13&&!i.hand);
 if(g.tc14)g.grip*=.83;
 if(g.abs14)g.grip*=.94+.07*Math.sin(g.t*91);
 if(g.flat14){g.grip*=.71;g.v*=Math.exp(-dt*.16)}
 if(g.heat14>112&&g.gas)g.grip*=.64;
 if(g.track?.route13&&!g.reverse&&!g.braking&&g.v>.25){
   const grade=(altitude(g.z+1,g.track)-altitude(g.z-1,g.track))*.5;
   g.v=Math.max(0,g.v-9.81*grade*dt);
 }
 g.ride.travel14??=[0,0,0,0];
 for(let j=0;j<4;j++){
   const distance=(g.city?g.miles:g.z)+(j%2?1.36:-1.36),x=g.x+(j<2?-.85:.85);
   const travel=.008*Math.sin(distance*2+x)+.006*Math.cos(distance*4.4-x)+(g.flat14&&j===0?.04*Math.cos(distance*3):0);
   g.ride.travel14[j]+=(travel-g.ride.travel14[j])*Math.min(1,dt*17);
 }
}
function setup(v,g,t,hero,cockpit){
 const u=hero.userData.body.userData;
 if(cockpit&&g){
   v.camera.rotateX(g.ride.pitch*.22+Math.min(1,g.v/28)*.0019*Math.sin(39*t));
   v.camera.rotateZ(-g.ride.roll*.22);
 }
 if(u.damage38)u.damage38.value=Math.min(1,Math.max((RW.life16?.wallet?.wear||0)/100,g?.maxHp?1-g.hp/g.maxHp:0));
 if(u.paint14){
   u.lamps14.color.setHex(g?.braking?0xff6848:0xc41528);
   const tex=V13.maps.pano13.value;
   if(!u.paint14.envMap){
     tex.mapping=T.EquirectangularReflectionMapping;
     u.paint14.envMap=tex;u.paint14.needsUpdate=true;
   }
   u.paint14.envMapIntensity=(1-.76*(g?.dark||0))*(g?.wet?.85:1.18);
   u.paint14.roughness=g?.wet?.56:.86;
   const wear=g?1-(g.city?g.health/100:g.hp/g.maxHp):0;
   hero.userData.body.scale.z=1-.06*wear;
 }
}
function verge(group,t,start){
 const r=RW.random(921+start+t[7]),b=new RW.Batch(),lit=new RW.Batch();
 for(const q of [-1,1]){
   const at=(s,d)=>[RW.roadX(s,t)+q*d,RW.roadY(s,t),-s];
   if(start>=0&&start%480===0&&q===1){
     const [sx,sy,sz]=at(start+23,10.4);
     const tm=RW.paintTexture(512,168,c=>{
       c.fillStyle='#065347';c.fillRect(0,0,512,168);c.strokeStyle='white';c.lineWidth=5;c.strokeRect(6,6,500,156);
       c.fillStyle='#ffffff';c.font='bold 44px sans-serif';c.fillText('↑  '+t[0].split('→')[1].trim(),18,65,467);
       c.font='bold 33px sans-serif';c.fillText((Math.max(0,t[6]-start)/1000).toFixed(1)+' km   •   RWANDA',23,126);
     });
     const sign=new T.Mesh(new T.PlaneGeometry(4.2,1.38),new T.MeshBasicMaterial({map:tm}));
     sign.position.set(sx,sy+3.2,sz);sign.rotation.y=-.22;sign.name='route14';group.add(sign);
     b.cyl(0xa1a8ab,sx,sy+1.37,sz,.079,2.97);
   }
   const [x,y,z]=at(start,10.1),[X,Y,Z]=at(start+48,10.1);
   b.cyl(0x55483b,x,y+4,z,.105,8.6);b.box(0x4e4f52,x,y+7.65,z,2.35,.12,.17);
   for(const k of [-.83,.83]){
     const curve=new T.CatmullRomCurve3([new T.Vector3(x+k,y+7.8,z),new T.Vector3((x+X)/2+k,(y+Y)/2+6.5,z-24),new T.Vector3(X+k,Y+7.8,Z)]);
     b.put(new T.TubeGeometry(curve,12,.023,4),0x171a21);
   }
   for(let j=0;j<3;j++){
     const [a,h,c]=at(start+6+j*16,11.6+r()*1.8);
     b.cyl(0x634735,a,h+2.7,c,.17,6.2);
     if(r()<.48){
       for(let i=0;i<10;i++){
         const p=i*2.399;
         b.leaf(0x366c39,a+Math.sin(p)*1.32,h+5.68+r(),c+Math.cos(p)*1.32,.47,.15,1.98,.28,p,0);
       }
     }else{
       for(let i=0;i<13;i++)b.leaf(i%3===0?0x554182:i%2?0x9670bf:0x396039,a+3*r()-1.5,h+4.92+r()*1.55,c+3*r()-1.5,1.25,.97,1.21);
     }
   }
   for(let j=0;j<40;j++){
     const [a,h,c]=at(start+48*r(),7.58+r()*.32);
     b.leaf(j%3?0x876344:0x838477,a,h+.025,c,.033+r()*.07,.015,.055);
   }
 }
 b.add(group,RW.solid);
}
Object.assign(A,{bind,drive,setup,altitude,surface,toggle,verge,hud});
})(THREE,V14);
