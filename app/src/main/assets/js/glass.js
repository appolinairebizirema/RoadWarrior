// A pair of low resolution reflected views. Reuse the center mirror's
// projection shader, but sample from the two actual door positions.
(function(R,T){
'use strict';
function mirrors(base,v,g,t){
 if(!g.inside||v.s.quality===0)return;
 if(!base.sides){
   base.sides=[-1,1].map(q=>new T.WebGLRenderTarget(146,70));
   base.sideTime=-10;base.phase=0;
 }
 const r=v.renderer,cam=base.camera,M=base.quad,old=M.material.uniforms.image.value;
 const aspect=v.camera.aspect,wide=aspect>1,width=wide?.119:.181;
 const angle=g.city?g.a:Math.atan(R.slope(g.z,v.track)),sn=Math.sin(angle),cs=Math.cos(angle);
 const H=g.trail?R.work.hill:R.city.altitude;
 const x=g.x+(g.city?0:R.roadX(g.z,v.track)),y=g.city?H(x,g.z):R.roadY(g.z,v.track)+g.y;
 if(t-base.sideTime>(v.s.quality===1?.105:.067)){
   base.sideTime=t;const j=base.phase++%2,q=j?1:-1;
   const h=g.job==='bus'?2.12:1.29;
   cam.position.set(x+cs*q*1.12,y+h,-g.z+sn*q*1.12);
   cam.lookAt(x-16*sn+4.8*cs*q,y+.64,-g.z+16*cs+4.8*sn*q);
   cam.fov=32;cam.aspect=146/70;cam.updateProjectionMatrix();
   const visible=v.cabin.root.visible;v.cabin.root.visible=false;
   try{r.setRenderTarget(base.sides[j]);r.render(v.scene,cam)}
   finally{r.setRenderTarget(null);v.cabin.root.visible=visible;cam.aspect=3.55;cam.fov=31;cam.updateProjectionMatrix()}
 }
 const pos=M.position.clone(),scale=M.scale.clone();
 try{
   r.autoClear=false;
   for(let j=0;j<2;j++){
     M.scale.set(width,width*aspect/2.08,1);
     M.position.set((j?1:-1)*(1-width-.017),wide?.097:.034,0);
     M.material.uniforms.image.value=base.sides[j].texture;
     r.render(base.screen,base.ortho);
   }
 }finally{M.material.uniforms.image.value=old;r.autoClear=true;M.position.copy(pos);M.scale.copy(scale)}
}
function dress(cab,g){
 const id=g.model??g.s.car;
 if(cab.decorId===id)return;
 if(cab.trim){
   for(const m of [cab.trim,cab.hands]){
     m.removeFromParent();m.traverse(k=>{if(k.geometry)k.geometry.dispose()});
   }
 }
 cab.decorId=id;cab.trim=new T.Group();cab.hands=new T.Group();
 const c=R.cars[id][5],s=new R.Batch(),l=new R.Batch(),w=new R.Batch(),h=new R.Batch();
 const grand=id===10||id===9,sport=[0,1,4,5,7,8].includes(id),accent=grand?0xd9bc7b:c;
 for(const q of [-1,1]){
   s.box(grand?0x804733:0x131b29,.791*q,-.231,.07,.544,.131,.038,0,0,.038*q);
   l.box(accent,.769*q,-.161,.113,.523,.012,.025,0,0,.034*q);
   if(grand||id===11||id===6){
     for(let i=0;i<2;i++){
       const cx=q*(.65+i*.174);
       s.cyl(0x050b15,cx,-.136,.112,.079,.041,Math.PI/2);
       s.put(new T.TorusGeometry(.079,.009,6,28),accent,cx,-.136,.136);
       for(let j=-1;j<=1;j++)s.box(0x546279,cx,-.136+j*.031,.136,.124,.008,.011);
     }
   }
   if(sport){
     s.box(0x343e50,q*.347,-.126,.157,.072,.341,.014,0,0,.25*q);
     l.box(accent,q*.353,.024,.166,.081,.028,.015);
   }
   // Gloved palms, curled fingers and thumbs move with the wheel.
   h.leaf(0x1b2231,q*.491,.019,.043,.096,.142,.077,0,0,q*.19);
   h.leaf(0x323c4b,q*.491,.045,.096,.078,.109,.045);
   for(let j=0;j<4;j++){
     const dy=.118-j*.042;
     h.leaf(0x131a26,q*(.449+j*.006),dy,.081,.061,.027,.034,0,0,.13*q);
   }
   h.leaf(0x272e3a,q*.409,-.021,.089,.037,.084,.042,0,0,-q*.51);
   h.box(accent,q*.513,-.069,.094,.146,.023,.048,0,0,.24*q);
   h.leaf(grand?0x463032:0x101621,q*.575,-.194,.165,.094,.225,.088,-.48,0,q*.51);
   w.box(accent,q*.313,.052,.071,.25,.014,.017,0,0,q*.17);
 }
 if(sport)w.box(black(),0,-.442,.05,.482,.072,.082);
 function black(){return 0x12161c}
 w.put(new T.TorusGeometry(.087,.007,5,id===11?8:32),accent,0,0,.121);
 s.add(cab.trim,R.solid);l.add(cab.trim,R.light);w.add(cab.hands,R.solid);h.add(cab.hands,R.solid);
 cab.trim.traverse(m=>m.layers.set(1));cab.hands.traverse(m=>m.layers.set(1));
 cab.wheel.add(cab.hands);cab.root.add(cab.trim);
}
const drops=Array.from({length:138},(_,i)=>[i*.618%1,i*.37371%1,.68+(i%7)*.22]);
const pt=new T.Vector3();
function glass(canvas,v,g,t){
 const wet=g.inside&&g.wet,reverse=g.city&&g.reverse;
 const damaged=(g.city?g.health:100*g.hp/g.maxHp)<45;
 const crack=damaged&&g.inside;
 if(!(wet||damaged||reverse||g.stormFlash)){canvas.hidden=true;return}
 canvas.hidden=false;
 const w=innerWidth,h=innerHeight;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const c=canvas.getContext('2d');c.clearRect(0,0,w,h);
 const stroke=(col,r)=>{c.strokeStyle=col;c.lineWidth=r;c.stroke()};
 if(g.stormFlash){c.fillStyle='#b4d6ff56';c.fillRect(0,0,w,h)}
 if(wet){
   const y=h*.662,arm=Math.min(h*.63,w*.89),a=-.102-(1-Math.cos(t*4.35))*1.13;
   for(const [u,f,r] of drops){
     const x=u*w,p=((f+t*.025*r)%1)*y;
     if(p<y&&p>y-arm&&t*3%1<.7&&Math.abs(Math.atan2(p-y,x-w*.25)-a)<.38)continue;
     c.beginPath();c.ellipse(x,p,r,r*1.6,.31,0,6.29);c.fillStyle='#2644605c';c.fill();stroke('#f0faff9e',.78);
   }
   c.save();c.beginPath();c.rect(0,0,w,y);c.clip();
   for(const s of [.17,.57]){
     const x=w*s;
     c.beginPath();c.moveTo(x,y);c.arc(x,y,arm*.9,a,a+.23);c.closePath();c.fillStyle='#a4cdf01a';c.fill();
     c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*arm*.87,y+Math.sin(a)*arm*.87);stroke('#0c1119',5);stroke('#536373',1.1);
   }
   c.restore();
 }
 if(reverse){
   // Project the edges of a bicycle-model reversing path onto the live rear camera.
   const H=g.trail?R.work.hill:R.city.altitude;
   const edge=(d,q)=>{
     const curve=-g.steering/4.7,u=g.a+curve*d;
     const x=g.x+(Math.abs(curve)<.0001?-Math.sin(g.a)*d:(Math.cos(u)-Math.cos(g.a))/curve)+q*1.1*Math.cos(u);
     const z=g.z+(Math.abs(curve)<.0001?-Math.cos(g.a)*d:(Math.sin(g.a)-Math.sin(u))/curve)-q*1.1*Math.sin(u);
     pt.set(x,H(x,z)+.14,-z).project(v.camera);
     return [(pt.x+1)*w/2,(1-pt.y)*h/2];
   };
   c.lineCap='round';
   for(let j=0;j<3;j++){
     const start=(g.job==='bus'?4.4:g.job==='delivery'?3.3:2.4)+j*1.62;
     c.beginPath();for(let q of [-1,1]){
       c.moveTo(...edge(start,q));for(let i=1;i<=12;i++)c.lineTo(...edge(start+i*.132,q));
       c.lineTo(...edge(start+1.584,q*.64));
     }
     stroke(['#ff3d32','#ffb12b','#4ef1af'][j],3.3);
   }
 }
 if(crack){
   const x=w*.78,y=h*.29;
   for(let j=0;j<11;j++){
     c.beginPath();c.moveTo(x,y);
     for(let n=1;n<7;n++){const a=j*.571+.109*Math.sin(n*67+j);c.lineTo(x+Math.cos(a)*n*17,y+Math.sin(a)*n*16)}
     stroke('#dce5f688',1);
   }
 }
 if(damaged){
   for(let i=0;i<11;i++){
     const p=(t*.77+i*.173)%1;
     const x=w*(.44+.095*p*Math.cos(5*i+p)),y=h*((g.inside?.58:.49)-p*.23),r=(.023+.091*p)*Math.min(w,h);
     const a=c.createRadialGradient(x,y,0,x,y,r);
     a.addColorStop(0,'rgba(37,38,42,'+(.47*(1-p))+')');a.addColorStop(1,'transparent');
     c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2);
   }
 }
}
Object.assign(R,{mirrors,dress,glass});
})(RW,THREE);
