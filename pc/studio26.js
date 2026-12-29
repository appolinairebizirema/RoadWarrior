(function(R,T){
'use strict';
const C=R.cup25;
function build(){
 const room=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.05,68);
 room.background=new T.Color(0x101f2a);
 const cube=new T.BoxGeometry(1,1,1),paint=new Map();
 function block(color,x,y,z,w,h,d,light=false){
   const key=color+'-'+light;
   if(!paint.has(key))paint.set(key,light?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.44,metalness:.24}));
   const o=new T.Mesh(cube,paint.get(key));o.position.set(x,y,z);o.scale.set(w,h,d);room.add(o);return o;
 }
 const floor=block(0x243446,0,-.045,0,24,.08,19);
 floor.material=floor.material.clone();floor.material.transparent=true;floor.material.opacity=.84;floor.material.depthWrite=false;floor.renderOrder=6;
 const static43=new R.Batch(),led43=new R.Batch();
 for(let i=-8;i<=8;i++){
   static43.box(0x121e28,i*1.25,.001,0,.014,.002,16);
   static43.box(0x121e28,0,.001,i*1.25,21,.002,.014);
   static43.box(0x23303b,i*1.25,2.55,-6.7,1.23,5.1,.1);
 }
 for(const q of [-1,1]){
   block(0x1a242f,q*9.4,2,0,.1,6,17);
   block(0xf5b83b,q*3.46,.006,0,.05,.005,6.8,true);
   block(0xa2edff,q*3.55,.009,0,.026,.005,6.8,true);
   for(let j=-2;j<=2;j++){
     if(q<0)static43.box(0x0e1922,j*3.65,2.3,-6.49,.29,4.6,.19);
     if(q<0)led43.box(0xb5efff,j*3.65,2.8,-6.34,.065,3.6,.055);
     led43.box(0xe5faff,q*2.18,4.52,j*2.6,3.84,.065,.22);
   }
   const light=new T.PointLight(q===1?0xa7deff:0xffe5c9,19,13,2);
   light.position.set(3.1*q,3.5,1.4*q);room.add(light);
 }
 for(const sign of [-1,1]){
   for(let k=0;k<11;k++)led43.box(0x8ee8ff,sign*3.33,.008,(k-5)*.61,.07,.007,.31,0,sign*.48);
   static43.box(0x364657,sign*3.7,.004,0,.19,.006,7.14);
 }
 static43.add(room,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.26}));
 led43.add(room,new T.MeshBasicMaterial({vertexColors:true}));
 room.add(new T.HemisphereLight(0xe6f5ff,0x8494aa,1.22));
 const key=new T.DirectionalLight(0xffffff,1.04);key.position.set(-2,6,4);room.add(key);
 const panel=R.paintTexture(1024,192,ctx=>{
  ctx.fillStyle='#0b1926';ctx.fillRect(0,0,1024,192);
  ctx.fillStyle='#68f9d7';ctx.font='italic 900 102px sans-serif';ctx.fillText('APPO   /   46',64,119);
  ctx.fillStyle='#ffc346';ctx.fillRect(64,144,870,7);
 });
 const logo=new T.Mesh(new T.PlaneGeometry(5.9,1.1),new T.MeshBasicMaterial({map:panel}));
 logo.position.set(-1.95,2.48,-6.12);room.add(logo);
 for(const x of [-5.7,-4.1,4.8]){
   block(0xbf3627,x,.58,-5.28,1.44,1.06,.82);
   block(0x111a23,x,1.14,-5.28,1.5,.11,.92);
   for(let i=0;i<5;i++)block(0x99b9c9,x,.24+i*.18,-4.85,1.28,.043,.038);
   for(let i=0;i<7;i++)block(0x9daab4,x-.6+i*.19,1.78,-6.18,.053,.58-i*.04,.05);
 }
 for(let j=0;j<4;j++){
   const tyre=new T.Mesh(new T.TorusGeometry(.32,.113,12,36),new T.MeshStandardMaterial({color:0x12161a}));
   tyre.rotation.x=Math.PI/2;tyre.position.set(-4.6,.12+.23*j,-3.72);room.add(tyre);
 }
 const person=R.person21(room,6,false,false,true);person.root.position.set(-3.32,0,-3.87);person.root.rotation.y=2.64;
 const shade=R.paintTexture(256,256,ctx=>{
   const grad=ctx.createRadialGradient(128,128,0,128,128,128);
   grad.addColorStop(0,'#000000ef');grad.addColorStop(.56,'#000000a6');grad.addColorStop(1,'#00000000');
   ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
 });
 const shadow=new T.Mesh(new T.PlaneGeometry(4.45,6.8),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.021;shadow.renderOrder=7;room.add(shadow);
 const mirror=new T.Group();mirror.scale.y=-1;room.add(mirror);
 const lift=new T.Group();room.add(lift);
 const legs=[];
 for(const side of [-1,1]){
   const ram=block(0x93a2a9,side*.68,.01,0,.16,.01,1.5);
   legs.push(ram);
   const rail=block(0xefa623,side*.68,0,0,.29,.1,3.65);lift.add(rail);
   for(const end of [-1,1])lift.add(block(0x1e292f,side*.68,.047,end*1.45,.4,.05,.48));
 }
 return {lift,legs,up:false,room,camera,shadow,person,mirror,zoom:1,solo:0,lamps:true,lower:0};
}
C.tools=v=>{
 const box=document.querySelector('.garageTools');
 if(!box||box.querySelector('.bay26'))return;
 const state=v.studio26??=build();
 const group=document.createElement('span');group.className='bay26';
 function option(label,fn){
  const el=document.createElement('button');el.type='button';el.textContent=label;
  el.onclick=e=>{e.stopPropagation();fn(el)};group.append(el);
 }
 state.solo=0;
 option('Pro',()=>{
   const L=R.life16,w=L.wallet,card=L.modal(),idx=v.carId??0;
   const parts=w.parts29??={};const config=parts[idx]??={tyres:0,springs:0};
   let draft35=config.plate33||'',page46=0;
   card.classList.add('pro46');
   const menu=()=>{
     const oldScroll=card.scrollTop;
     card.innerHTML='<header><h2><small>GARAGE　 /　 PRO 46</small>'+(R.styles32[config.style32]||V14.names[idx])+'</h2><button id="done29">✕</button></header><div class="trip"><b>'+w.cash+' RWF</b><span>Wear '+Math.round(w.wear)+'% · Fuel '+Math.round(w.fuel)+'%</span></div><div class="pair" id="tune29"></div><div class="pair" id="service29"></div><p id="note29">Road · Wet · Sport    /    Comfort · Track · Gravel</p>';
     card.querySelector('#done29').onclick=L.close;
     const plate=document.createElement('input');plate.placeholder='RAG 012 A';plate.maxLength=10;plate.value=draft35;plate.oninput=()=>draft35=plate.value;
     plate.id='plate33';plate.style.cssText='width:100%;background:#ffce48;color:#101725;text-transform:uppercase;padding:8px;font-weight:bold';
     card.querySelector('#note29').before(plate);
     function action(id,label,price,fn){
       const el=document.createElement('button');el.textContent=label+(price?' · '+price+' RWF':'');
       el.onclick=()=>{if(price>w.cash){card.querySelector('#note29').textContent='Amafaranga ntahagije';return}
         w.cash-=price;fn();L.save();if(card.open)menu()};
       card.querySelector(id).append(el);
     }
     action('#tune29','Tyres • '+['Road','Wet','Sport'][config.tyres],0,()=>config.tyres=(config.tyres+1)%3);
     action('#tune29','Springs • '+['Comfort','Track','Gravel'][config.springs],0,()=>config.springs=(config.springs+1)%3);
     if(v.hero?.userData.body?.userData.rearDoors30?.length)action('#tune29','Rear doors '+(state.rear30?'✓':''),0,()=>{state.rear30=!state.rear30});
     action('#service29','Test drive',0,()=>{
       L.close();L.demo29=idx;L.state().action('open15');
     });
     action('#tune29','Paint • '+['Pearl','Satin','Metallic','Carbon','Matte'][config.finish31||0],0,()=>config.finish31=((config.finish31||0)+1)%5);
     action('#tune29','Inspect • '+['Off','Front L','Front R','Rear L','Rear R'][state.panel31||0],0,()=>{
       state.panel31=((state.panel31||0)+1)%(v.hero?.userData.body?.userData.rearDoors30?.length?5:3);
       v.doors=false;state.rear30=false;state.solo=0;
     });
     const catalog=document.createElement('select');
     catalog.id='catalog38';catalog.setAttribute('aria-label','Vehicle design');
     catalog.style.cssText='width:100%;font:bold 16px system-ui;color:#9bf7db;background:#112f41;padding:10px;border:1px solid #388885;border-radius:10px;margin:6px 0';
     R.styles32.forEach((name,i)=>catalog.add(new Option(name,i,false,i===(config.style32||0))));
     catalog.onchange=()=>{config.style32=Number(catalog.value);refreshCar();L.save();menu()};
     const search=document.createElement('input');search.placeholder='Shaka imodoka · '+(R.styles32.length-1)+' GLB';search.type='search';
     search.style.cssText='width:100%;background:#101f2d;color:white;border:1px solid #3d546a;padding:9px;border-radius:9px';
     search.oninput=()=>{for(const o of catalog.options)o.hidden=!o.selected&&!o.text.toLowerCase().includes(search.value.trim().toLowerCase())};
     const fav44=w.garageFav44??=[];
     const star44=document.createElement('button'),filter44=document.createElement('button');
     star44.textContent=fav44.includes(config.style32)?'★ Saved':'☆ Save car';
     star44.disabled=!config.style32;
     star44.onclick=()=>{const k=fav44.indexOf(config.style32);if(k<0)fav44.push(config.style32);else fav44.splice(k,1);L.save();menu()};
     let only44=false;
     const update44=()=>{for(const o of catalog.options)o.hidden=!o.selected&&((only44&&!fav44.includes(+o.value))||!o.text.toLowerCase().includes(search.value.trim().toLowerCase()))};
     filter44.textContent='★ Garage ('+fav44.length+')';
     filter44.onclick=()=>{only44=!only44;filter44.textContent=only44?'All cars':'★ Garage ('+fav44.length+')';update44()};
     search.oninput=update44;
     card.querySelector('#tune29').before(search,catalog,star44,filter44);
     if(config.style32){
       const row=document.createElement('div');
       row.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:#91ffdb;margin:6px 0';
       const rgb=document.createElement('input');rgb.type='text';rgb.maxLength=7;rgb.setAttribute('aria-label','HEX paint');
       rgb.style.cssText='font:700 15px monospace;width:96px;padding:8px;background:#092331;color:white;border-radius:7px';
       rgb.value='#'+(v.hero?.userData.body?.userData.dye42?.getHexString()||'2064cf');
       const sample=document.createElement('span');sample.style.cssText='height:22px;width:22px;border-radius:50%;background:'+rgb.value;
       const apply=document.createElement('button'),reset=document.createElement('button');
       apply.textContent='Apply RGB';reset.textContent='Factory paint';
       const ok=()=>/^#?[0-9a-f]{6}$/i.test(rgb.value.trim());
       rgb.oninput=()=>{apply.disabled=!ok();if(ok())sample.style.background='#'+rgb.value.trim().replace('#','')};
       apply.onclick=()=>{if(ok()){config.rgb42=parseInt(rgb.value.trim().replace('#',''),16);refreshCar();L.save();menu()}};
       reset.onclick=()=>{delete config.rgb42;refreshCar();L.save();menu()};
       row.append(sample,rgb,apply,reset);catalog.after(row);
     }
     function refreshCar(){
       state.panel31=0;state.rear30=false;v.doors=false;v.s.mint14=true;v.s.hd13=false;v.setCar(idx);
       if(!config.style32&&!v.hero.userData.body.userData.paint14)V14.request(idx).then(()=>{
         if(v.carId===idx&&!config.style32&&L.state().page==='garage')v.setCar(idx)
       }).catch(()=>L.state().say('Standard'));
     }
     action('#tune29','Body • '+R.styles32[config.style32||0],0,()=>{
       config.style32=((config.style32||0)+1)%R.styles32.length;
       state.panel31=0;state.rear30=false;v.doors=false;
       v.s.mint14=true;v.s.hd13=false;v.setCar(idx);
       if(!config.style32&&!v.hero.userData.body.userData.paint14)V14.request(idx).then(()=>{
          if(v.carId===idx&&!config.style32&&L.state().page==='garage')v.setCar(idx)
       }).catch(()=>L.state().say('Standard'));
     });
     action('#tune29','Seats • '+['Original','Cognac','Ivory','Crimson'][config.trim32||0],0,()=>{
       config.trim32=((config.trim32||0)+1)%4;v.setCar(idx);
     });
     action('#tune29','Turbo '+(config.turbo32?'✓':''),config.turbo32||config.paid32?0:3200,()=>{
       config.turbo32=!config.turbo32;config.paid32=true;
     });
     action('#tune29','Exhaust • '+['Standard','Dual','Quad'][config.pipe39||0],0,()=>{config.pipe39=((config.pipe39||0)+1)%3;v.setCar(idx)});
     action('#tune29','Wing • '+['Stock','Sport','GT'][config.wing39||0],0,()=>{config.wing39=((config.wing39||0)+1)%3;v.setCar(idx)});
     action('#tune29','Rims • '+['Five','Six','Eight','Ten'][v.s.rims||0],0,()=>{v.s.rims=((v.s.rims||0)+1)%4;v.setCar(idx)});
     action('#tune29','Ride height • '+['Factory','Low','Raised'][config.ride40||0],0,()=>{config.ride40=((config.ride40||0)+1)%3;v.setCar(idx)});
     action('#tune29','Engine • '+['Stock','V6','V8','V12','V10','Electric'][config.engine38||0],config.swap38?0:5000,()=>{config.swap38=true;config.engine38=((config.engine38||0)+1)%6});
     action('#tune29','Nitro • '+(config.nos38?'Race':'Stock'),config.nosPaid38?0:2200,()=>{config.nosPaid38=true;config.nos38=!config.nos38});
     action('#tune29','Aero kit '+(config.aero38?'ON':'OFF'),config.kitPaid38?0:1500,()=>{config.kitPaid38=true;config.aero38=!config.aero38;v.setCar(idx)});
     action('#tune29','Pressure • '+[32,28,36][config.psi37||0]+' PSI',0,()=>config.psi37=((config.psi37||0)+1)%3);
     action('#tune29','Glass • '+['Light','Clear','Dark'][config.glass37||0],0,()=>config.glass37=((config.glass37||0)+1)%3);
     action('#tune29','ABS '+(config.noABS32?'OFF':'ON'),0,()=>config.noABS32=!config.noABS32);
     action('#service29','Save plate',0,()=>{
       draft35=config.plate33=plate.value.toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim();
       v.setCar(idx);
     });
     action('#service29','Lamp test • '+['Off','Left','Right','Brake','Reverse'][state.light35||0],0,()=>{state.light35=((state.light35||0)+1)%5});
     action('#service29','Steering • '+['Centre','Left','Right'][state.steer35||0],0,()=>{state.steer35=((state.steer35||0)+1)%3});
     action('#service29','Wash',w.dirt>0?300:0,()=>{w.dirt=0;state.wash31=performance.now();L.close()});
     action('#service29','Repair',Math.ceil(w.wear*(w.garage29?7.5:15)),()=>{w.wear=0;state.up=true});
     action('#service29','Fill',Math.ceil(100-w.fuel)*18,()=>w.fuel=100);
     action('#service29','View • '+['Studio','Front','Rear','Side','Top','Underbody'][state.view29||0],0,()=>{state.view29=((state.view29||0)+1)%6;if(state.view29===5)state.up=true;v.orbit=false});
     const tabs=document.createElement('nav'),model=document.createElement('section');
     tabs.className='nav46';model.className='model46';
     const tune=card.querySelector('#tune29'),service=card.querySelector('#service29');
     for(let el=search;el&&el!==tune;){const next=el.nextSibling;model.append(el);el=next}
     tune.before(tabs,model);
     
     service.before(plate);
     const labels=['Imodoka','Design','Performance','Service'];
     const controls=[...tune.children];
     function show46(i){
       page46=i;model.hidden=i!==0;plate.hidden=service.hidden=i!==3;
       tune.hidden=i===3;
       for(const el of controls){
         const group=/^(Body|Inspect|Rear doors)/.test(el.textContent)?0:/^(Seats|Paint|Exhaust|Wing|Rims|Ride height|Glass|Aero)/.test(el.textContent)?1:2;
         el.hidden=group!==i;
       }
       for(const [j,el] of [...tabs.children].entries())el.setAttribute('aria-pressed',String(i===j));
       card.querySelector('#note29').textContent=['Shaka imodoka · Select a GLB body','Paint, trim & wheels','Tyres, suspension & power','Plate · Test drive · Maintenance'][i];
     }
     for(const [i,name] of labels.entries()){
       const el=document.createElement('button');el.textContent=name;el.onclick=()=>{show46(i);card.scrollTop=0};tabs.append(el);
     }
     show46(page46);card.scrollTop=oldScroll;
   };menu();
 });
 const keys33=new Set();
 if(!v.keys33){
   v.keys33=keys33;
   window.addEventListener('keydown',e=>{
     if(!v.studio26?.walk32||R.life16.state().page!=='garage'||document.querySelector('dialog[open]'))return;
     if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();keys33.add(e.code)}
   },true);
   window.addEventListener('keyup',e=>keys33.delete(e.code));
   window.addEventListener('blur',()=>keys33.clear());
 }
 option('Walk',el=>{
   v.keys33.clear();state.distance33=4.25;state.angle33=0;state.walk32=!state.walk32;el.textContent=state.walk32?'Exit':'Walk';v.orbit=false;state.view29=0;
 });
 option('L',()=>{state.solo=state.solo===-1?0:-1;v.doors=!!state.solo});
 option('R',()=>{state.solo=state.solo===1?0:1;v.doors=!!state.solo});
 option('Close',()=>{state.walk32=false;state.steer35=0;state.light35=0;state.lower=0;v.keys33.clear();v.orbit=false;
   for(const el of group.children)if(['Exit','Lower','Low'].includes(el.textContent))el.textContent=({Exit:'Walk',Lower:'Lift',Low:'Ride'})[el.textContent];state.solo=0;state.panel31=0;state.rear30=false;v.doors=false;v.boot=false;state.up=false;state.view29=0;state.zoom=1});
 option('Lift',el=>{state.up=!state.up;el.textContent=state.up?'Lower':'Lift'});
 option('Sun',el=>{
   const sky=state.room.children.find(o=>o.isHemisphereLight);
   state.night36=!state.night36;el.textContent=state.night36?'Night':'Sun';
   if(sky){sky.intensity=state.night36?.32:1.22;sky.color.setHex(state.night36?0x6893cb:0xe6f5ff)}
   for(const light of state.room.children)if(light.isDirectionalLight)light.intensity=state.night36?.21:1.04;
 });
 option('LED',()=>state.lamps=!state.lamps);
 option('−',()=>state.zoom=Math.min(1.24,state.zoom+.09));
 option('+',()=>state.zoom=Math.max(.67,state.zoom-.09));
 option('360°',()=>v.orbit=!v.orbit);
 option('Ride',el=>{state.lower=state.lower?0:.064;el.textContent=state.lower?'Low':'Ride'});
 box.querySelector('[data-act=doors]')?.addEventListener('click',()=>{state.panel31=0;state.rear30=false;if(state.solo){state.solo=0;v.doors=false}});
 box.append(group);
};
C.studio=(v,t)=>{
 const s=v.studio26??=build(),{room,camera,shadow,mirror,person}=s;
 const h=v.hero,b=h.userData.body,u=b.userData,old=h.parent,p=h.position.clone(),q=h.quaternion.clone(),y=b.position.y;
 person.pose(t,0,0,0,.8+.15*Math.sin(t*3));
 const plate34=document.querySelector('.garage [data-act=plate]');
 const custom34=R.life16.wallet.parts29?.[v.carId]?.plate33;
 if(plate34){
   plate34.dataset.base??=plate34.textContent;
   const val=custom34||plate34.dataset.base;
   if(plate34.textContent!==val)plate34.textContent=val;
 }
 camera.aspect=v.camera.aspect;camera.position.set(0,2.36,10.54*Math.max(1,1.5/camera.aspect)*s.zoom);
 if(s.view29){
   const [x,y,z]=[[0,0,0],[2.1,1.64,-5.9],[-1.78,1.78,5.85],[5.9,1.36,.07],[.001,8,.05],[1.4,.23,3.35]][s.view29];
   camera.position.set(x,y,z).multiplyScalar(s.zoom).applyAxisAngle(T.Object3D.DEFAULT_UP,v.angle);
   camera.lookAt(0,s.view29===5?.94:.91+(s.up?.78:0),0);
 }else camera.lookAt(0,.88,0);
 if(s.walk32){
   const now=performance.now(),dt=Math.min(.06,(now-(s.last33??now))/1000);s.last33=now;
   const key=k=>Number(v.keys33?.has('Key'+k)||false);
   s.angle33+=(key('D')-key('A'))*dt*1.48;
   s.distance33=R.clamp(s.distance33+dt*(key('S')-key('W'))*2.5,2.8,6.1);
   const d=Math.max(2.75,s.distance33*s.zoom);
   camera.position.set(Math.sin(s.angle33)*d,1.58,Math.cos(s.angle33)*d);
   camera.lookAt(0,1,0);
 }
 camera.translateX(camera.position.length()*camera.aspect*(s.walk32?.122:.155));camera.updateProjectionMatrix();
 s.lift.position.y+=((s.up?.85:-.12)-s.lift.position.y)*.084;
 s.lift.rotation.y=v.angle;
 for(const ram of s.legs){
   ram.scale.y=Math.max(.001,s.lift.position.y);ram.position.y=ram.scale.y/2;
   ram.position.set(Math.sign(s.legs.indexOf(ram)-.5)*.68,ram.position.y,0).applyAxisAngle(new T.Vector3(0,1,0),v.angle);
 }
 h.position.set(0,.036+Math.max(0,s.lift.position.y+.08),0);h.rotation.set(0,v.angle,0);b.position.y=y-s.lower;
 shadow.rotation.z=v.angle;
 room.add(h);
 try{
  if(u.paint14){
   u.struts29?.();
   if(u.glass18)u.glass18.uniforms.tint18.value=[.23,.085,.44][R.life16.wallet.parts29?.[v.carId??0]?.glass37||0];
   if(u.paint31)u.paint31.value=R.life16.wallet.parts29?.[v.carId??0]?.finish31||0;
   const washing=performance.now()-(s.wash31??-10000);
   if(u.damage38)u.damage38.value=(R.life16.wallet.wear||0)/100;
   if(u.wipers45)for(const arm of u.wipers45)arm.rotation.z=washing>0?.09+.66*(1-Math.cos(t*5)):.045;
   if(u.soil45)u.soil45.value=0;
   if(u.wet31)u.wet31.value=R.clamp(2-washing/2800,0,1);
   if(!s.water31&&washing<5600){
     const positions=new Float32Array(3*450);
     s.water31=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(positions,3)),new T.PointsMaterial({color:0xcbefff,size:.037,transparent:true,opacity:.81}));
     s.water31.frustumCulled=false;room.add(s.water31);
   }
   if(s.water31){
     s.water31.visible=washing<4500;
     const pos=s.water31.geometry.attributes.position;
     if(s.water31.visible)for(let j=0;j<pos.count;j++)pos.setXYZ(j,1.3*Math.sin(j*137),3.4-((washing*.006+j*.177)%3.4),2.65*Math.sin(washing*.00138)+.32*Math.cos(j*47));
     pos.needsUpdate=true;s.water31.rotation.y=v.angle;
   }
   for(const door of [...(u.doors||[]),...(u.rearDoors30||[])]){
    const side=Math.sign(door.position.x);
    const selected=(u.rearDoors30?.includes(door)?2:0)+(side<0?1:2);
    const open=s.panel31===selected||(s.rear30&&u.rearDoors30?.includes(door))||v.doors&&(!s.solo||s.solo===side);
    door.userData.swing=(door.userData.swing||0)+((open?1:0)-(door.userData.swing||0))*.21;
    door.rotation.set(0,side*door.userData.swing*1.09,0);
   }
   const steer35=[0,-1,1][s.steer35||0];
    if(u.cabin18?.wheel)u.cabin18.wheel.rotation.z=-steer35*2.22;
    for(const wheel of u.wheels||[])if(wheel.position.z<0&&(u.style32||!wheel.userData.faceOnly))wheel.rotation.y=-steer35*.46;
    u.hubs43?.();
    u.setLights17?.({lights:s.lamps,braking:s.light35===3,steering:[0,-1,1,0,0][s.light35||0],reverse:s.light35===4},t);
  }
  if(s.last!==h){
    mirror.clear();s.last=h;
    if(!window.mobile16&&v.s.quality>0)h.traverse(o=>{
      if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.count<80||o.material.transparent)return;
      const copy=new T.Mesh(o.geometry,o.material);copy.matrixAutoUpdate=false;copy.userData.source=o;mirror.add(copy);
    });
  }
  h.updateMatrixWorld(true);
  for(const copy of mirror.children){const o=copy.userData.source;copy.visible=o.visible;copy.matrix.copy(o.matrixWorld);copy.matrixWorldNeedsUpdate=true}
  v.renderer.render(room,camera);
 }finally{
  old?.add(h);h.position.copy(p);h.quaternion.copy(q);b.position.y=y;
 }
};
})(RW,THREE);
