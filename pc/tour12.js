// Desktop showroom, route book and still photography
(function(R,T){
'use strict';
let state,orbit,menu,saveNext=false;
const open={lid:false,pane:false};
const routes=[
 ['Airport → Remera',151,-220,-Math.PI/2,14],
 ['Remera → Kimironko',115.6,-88,0,1],
 ['Kimihurura → Kacyiru',24,-115.6,Math.PI/2,11],
 ['Nyabugogo → Downtown',-171,-3.6,Math.PI/2,16],
 ['Nyamirambo → Rebero',-164,-115.6,Math.PI/2,13]
];
function book(){
 const {page,action}=state();
 if(menu){menu.remove();menu=null;return}
 if(page!=='home')return state().say('Home → F4');
 const panel=menu=document.createElement('dialog');
 panel.style.cssText='background:#091728f5;color:white;border:1px solid #49708b;border-radius:18px;padding:26px;width:min(480px,88vw);font:16px system-ui';
 panel.innerHTML='<small style="color:#68eedb;letter-spacing:3px">APPO　 /　 RW　 12</small><h2>Choose a drive</h2>';
 const choices=[...routes.map(x=>x[0]),...R.tracks.slice(1,4).map(x=>x[0]),'Close'];
 choices.forEach((name,i)=>{
   const b=document.createElement('button');
   b.textContent=(i<5?'CITY　':i<8?'ROAD　':'')+name;
   b.style.cssText='display:block;width:100%;padding:9px 14px;margin:4px 0;text-align:left;background:#163046;color:#edfaff;font:600 15px system-ui;border:0;border-radius:6px';
   b.onmouseenter=()=>b.style.background='#147c81';b.onmouseleave=()=>b.style.background='#163046';
   b.onclick=()=>{
     book();
     if(i===8)return;
     if(i>=5){action('mode-free');action('map-'+(i-4));action('play');return}
     action('urban-roam');
     const [title,x,z,a,dest]=routes[i],{g,say}=state();
     Object.assign(g,{x,z,a,v:0,vx:0});g.choose(dest);say(title,3200);
   };
   panel.append(b);
 });
 panel.oncancel=e=>{e.preventDefault();book()};
 document.body.append(panel);panel.showModal();
}
function toggle(k){open[k]=!open[k]}
function bind(get){
 state=get;
 window.addEventListener('keydown',e=>{
   if(e.target.matches?.('input,textarea,select'))return;
   const k=e.key.toLowerCase()==='i'?'f6':e.key.toLowerCase(),{page,s,g,say,snd,persist}=get();
   if(menu&&k!=='f4'){e.stopImmediatePropagation();return}
   if(orbit||['f4','f6','f7','f8'].includes(k)||page==='garage'&&['b','n'].includes(k)){
     if(e.altKey||e.ctrlKey||e.metaKey)return;
     e.preventDefault();e.stopImmediatePropagation();
     if(e.repeat&&!orbit)return;
     if(orbit){
       if(k==='escape'||k==='f6'){orbit=null;document.body.classList.remove('still');return}
       if(k==='enter')saveNext=true;
       if(k==='arrowleft')orbit.a-=.12;
       if(k==='arrowright')orbit.a+=.12;
       if(k==='arrowup')orbit.h+=.06;
       if(k==='arrowdown')orbit.h-=.06;
       if(k==='+'||k==='=')orbit.d-=.5;
       if(k==='-')orbit.d+=.5;
       return;
     }
     if(k==='f4')return book();
     if(k==='f6'){
       if(page!=='play'||g.mode==='online')return say('Photo · offline drive only');
       snd.step(null);
       orbit={a:-(g.a||0)+.65,h:.22,d:6};document.body.classList.add('still');return;
     }
     if(k==='f7'||k==='f8'){
       const weather=k==='f7',key=weather?'weather':'period';
       const names=weather?['Auto','Clear','Rain','Storm','Fog','Snow']:['Auto','Day','Dusk','Night'];
       s[key]=(s[key]+1)%names.length;persist();say(names[s[key]]);return;
     }
     toggle(k==='b'?'lid':'pane');
   }
 },true);
 window.addEventListener('pointermove',e=>{if(orbit&&e.buttons){orbit.a-=e.movementX*.009;orbit.h+=e.movementY*.006}});
 window.addEventListener('wheel',e=>{if(orbit)orbit.d+=e.deltaY*.006});
 const style=document.createElement('style');
 style.textContent='.still #app,.still #wind,.still #notice{visibility:hidden}.still:after{content:"PHOTO    /    Drag • Zoom ± • Enter PNG • Esc";position:fixed;bottom:4%;left:50%;transform:translateX(-50%);background:#061526cc;padding:10px 20px;color:white;font:14px system-ui;pointer-events:none}';
 document.head.append(style);
}
function photo(){
 if(!orbit)return false;
 if(state().page!=='play'){orbit=null;document.body.classList.remove('still');return false}
 const {view:v}=state(),cam=v.camera,hero=v.hero,p=hero.position;
 orbit.d=R.clamp(orbit.d,3.4,19);orbit.h=R.clamp(orbit.h,.01,1.44);
 const {d,h,a}=orbit,r=d*Math.cos(h);
 cam.position.set(p.x+r*Math.sin(a),p.y+.74+d*Math.sin(h),p.z+r*Math.cos(a));
 cam.lookAt(p.x,p.y+.74,p.z);
 const old=hero.visible,cab=v.cabin.root.visible;
 hero.visible=true;v.cabin.root.visible=false;
 v.renderer.setRenderTarget(null);v.renderer.render(v.scene,cam);
 hero.visible=old;v.cabin.root.visible=cab;
 if(saveNext){
   saveNext=false;
   const link=document.createElement('a');link.download='Appo-'+Date.now()+'.png';
   link.href=v.renderer.domElement.toDataURL();link.click();
 }
 return true;
}
function engine(body,id,b,start,end){
 const m=new R.Batch(),z=(start+end)/2,d=end-start;
 m.box(0x101822,0,b-.23,z,1.74,.14,d);
 m.box(0x303746,0,b-.14,z,.85,.12,d*.76);
 for(const q of [-1,1]){
   m.box(0xb52517,q*.285,b-.072,z,.19,.075,d*.68);
   for(let i=0;i<6;i++)m.cyl(0xa9b6be,q*.48,b-.088,z+(i-2.5)*d*.112,.028,.32,0,0,q*1.22);
 }
 m.box(0xc1c8ce,0,b-.051,z,.065,.02,d*.6);
 m.add(body,new T.MeshStandardMaterial({vertexColors:true,metalness:.38,roughness:.43}));
}
function trim(body,id,w,b,h,l,col){
 body.userData.coat.uniforms.rough12.value=[.17,.23,.15,.18,.29,.13,.16,.14,.11,.21,.12,.26][id];
 const m=new R.Batch(),ink=0x14212c;
 m.box(ink,0,b-.13,-.61,1.61,.17,.35);
 m.box(0x24586b,0,b-.04,-.493,.44,.23,.034);
 m.put(new T.TorusGeometry(.158,.022,8,30),ink,-.46,b-.05,-.34,1,1,1,-.42);
 for(const q of [-1,1]){
   m.box(col,q*.435,.74,.015,.045,.35,.042,-.18);
   m.box(ink,q*.43,.65,.92,.55,.6,.21,-.21);
   if(id===3||id===0)m.box(ink,q*.55,b+.14,l-.28,.04,.34,.09);
   if(id===4||id===1||id===10)m.box(ink,q*w*.7,h+.01,.34,.044,.065,2.39);
   if(id===5)for(const sign of [-1,1])m.box(0xfa142c,q*.64,b-.17,l+.086,.44,.028,.03,0,0,q*sign*.34);
   if(id===0)for(const x of [.49,.78])m.put(new T.TorusGeometry(.096,.025,8,32),0xf31926,q*x,b-.135,l+.089);
 }
 if(id===3||id===0)m.box(ink,0,b+.31,l-.27,1.89,.052,.26);
 if(id===4)for(let z=.55;z<2.4;z+=.64)m.box(ink,0,.84,z,1.49,.72,.16);
 m.add(body,new T.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.25}));
}
const checks=[[-112,53],[112,-52],[0,167],[-224,-60],[224,58]];
function street(root){
 const kit=new R.Batch();
 for(const [x,z] of checks){
   const y=R.city.altitude(x,z);
   for(let i=-8;i<=8;i++)kit.box(i%2?0x171923:0xfcb934,x+i*.92,y+.049,-z,.92,.093,.62);
   for(const q of [-1,1]){
     const X=x+q*8.61,Y=R.city.altitude(X,z);
     kit.cyl(0x70808e,X,Y+1.73,-z,.058,3.46);
     kit.box(0xfaba13,X,Y+3.19,-z,.4,.52,.42);
     kit.cyl(0x142431,X,Y+3.25,-z+q*.22,.113,.09,Math.PI/2);
     for(let j=-8;j<=8;j++){
       const Z=z+j*1.2;
       kit.box(0x393f46,x+q*7.94,R.city.altitude(x+q*7.94,Z)+.022,-Z,.31,.04,1.18);
     }
   }
 }
 kit.add(root,R.solid);
}
function road(g,dt){
 if(g.trail||g.mode!=='roam')return;
 const near=checks.find(([x,z])=>Math.abs(g.x-x)<8&&Math.abs(g.z-z)<1.1);
 if(near&&near!==g.bump12){
   g.ride.bounce+=Math.min(1.68,g.v*.14);
   if(g.v>16.67)state().say('Camera  •  '+Math.round(g.v*3.6)+' / 60 km/h');
   g.v*=.95;
 }
 g.bump12=near;
}
function update(v,g,t,hero){
 if(g?.city&&!g.trail&&v.urban&&!v.urban.street12){street(v.urban.root);v.urban.street12=true}
 const u=hero.userData.body.userData;
 if(!u.lid)return;
 const garage=!g&&state().page==='garage';
 u.lid.rotation.x=T.MathUtils.lerp(u.lid.rotation.x,garage&&open.lid?(u.rear?-1.1:1.1):0,.23);
 for(const pane of u.windows){
   pane.scale.y=T.MathUtils.lerp(pane.scale.y,garage&&open.pane?.015:1,.22);
   pane.visible=pane.scale.y>.03;
 }
}
R.tour12={bind,update,photo,engine,trim,toggle,road};
})(RW,THREE);
