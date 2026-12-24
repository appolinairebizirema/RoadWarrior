(function(R,T){
'use strict';
const N=R.network15,models=[],make=R.fleet;
function instance(index){
 if(!models[index]){
   const attr=([type,data],n)=>new T.BufferAttribute(new ({5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[type])(Uint8Array.from(atob(data),x=>x.charCodeAt(0)).buffer),n);
   const [p,n,t,i,image]=window.FleetData19[index];
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',attr(p,3));geo.setAttribute('normal',attr(n,3));geo.setAttribute('uv',attr(t,2));geo.setIndex(attr(i,1));
   const [w,h,len]=[[2.36,3.14,8.2],[1.87,1.71,4.68],[2.15,2.66,6.3],[1.84,1.59,4.58],[1.85,1.46,4.68],[1.98,2.13,4.85],[1.95,1.72,4.68],[2.4,3.3,8.2]][index];
   geo.center();geo.computeBoundingBox();const size=geo.boundingBox.getSize(new T.Vector3());
   geo.scale(w/size.x,h/size.y,len/size.z);geo.rotateY(Math.PI);geo.translate(0,h/2,0);
   const map=new T.TextureLoader().load('data:image/jpeg;base64,'+image);map.flipY=false;map.colorSpace=T.SRGBColorSpace;
   models[index]=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.39,metalness:.25,envMap:V13.maps.pano13?.value??null,envMapIntensity:.69}));
   models[index].name='Transit19-'+index;window.FleetData19[index]=null;
 }
 return models[index].clone();
}
R.trafficAsset19=instance;
R.fleet=(id,kind)=>{
 const o=make(id,kind);if(!window.FleetData19||kind==='bike')return o;
 const d=o.userData;
 d.low=o.children.filter(c=>!c.isSprite&&c!==d.stop&&!d.blink.includes(c)&&!d.lamps.includes(c));
 d.kind=kind;return o;
};
const driver=R.driver;
R.driver=(o,e,t)=>{
 driver(o,e,t);const d=o.userData;
 if(!d.low)return;
 const high=e.near19,model=e.rescue?5:d.kind==='taxi'?(e.variant?1:3):d.kind==='bus'?(e.variant?7:0):d.kind==='truck'?2:e.variant?4:6;
 if(high&&d.current!==model){d.high?.removeFromParent();d.high=instance(model);d.current=model;o.add(d.high)}
 if(d.high)d.high.visible=high;
 for(const item of d.low)item.visible=!high;
 if(e.rescue&&high){
   if(!d.flash){
     d.flash=[-1,1].map(q=>{const light=new T.Mesh(new T.BoxGeometry(.4,.084,.2),new T.MeshBasicMaterial({color:q<0?0x188aff:0xff2723}));light.position.set(q*.28,2.15,-.1);o.add(light);return light});
   }
 }
 d.flash?.forEach((l,i)=>l.visible=!!(e.rescue&&high&&Math.floor(t*6)%2===i));
};
function textPanel(parent,w,h,x,y,z,text,bg,fg,size=51){
 const map=R.paintTexture(768,128,c=>{
   c.fillStyle=bg;c.fillRect(0,0,768,128);c.fillStyle=fg;c.font='900 '+size+'px sans-serif';c.textAlign='center';c.fillText(text,384,86,731);
 });
 map.userData.plate=true;
 const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));
 parent.add(sign);sign.position.set(x,y,z);return sign;
}
R.rear19=(body,j)=>{
 const d=body.userData,b=new R.Batch(),lamp=new R.Batch(),black=0x111920,chrome=0xbdc7cb;
 if(j.kind==='taxi'){
   const tag=textPanel(body,.585,.142,0,V14.models[d.mint].geo.boundingBox.max.y+.065,-.11,'T A X I','#ffc131','#142329',88);
   tag.rotation.y=Math.PI;
   for(const q of [-1,1]){
     const seatbelt=new T.Mesh(new T.BoxGeometry(.053,.716,.018),new T.MeshStandardMaterial({color:0x25282a}));
     seatbelt.position.set(.45*q,1.039*d.cabin18.H,.514);seatbelt.rotation.z=-q*.473;body.add(seatbelt);
   }
   const fare=textPanel(body,.372,.103,0,1.154*d.cabin18.H,d.cabin18.front-.331,'KIGALI • '+(j.price||0)+' RWF','#081e23','#59ffcf',74);
   fare.rotation.x=-.25;
   d.meter23=(trip,m,g)=>{
     const map=fare.material.map,c=map.image?.getContext?.('2d');
     if(!c)return;
     const f=trip.stage==='exit'?1:trip.stage==='ride'?Math.max(trip.fraction23||0,Math.min(1,1-m.remaining/trip.d)):0;
     trip.fraction23=f;
     if(trip.price==null)return;
     const amount=f===1?trip.price:Math.floor(trip.price*f/10)*10;
     if(amount===d.lastFare23)return;
     d.lastFare23=amount;c.fillStyle='#091924';c.fillRect(0,0,768,128);
     c.font='bold 78px monospace';c.textAlign='center';c.fillStyle='#56ffce';
     c.fillText(amount+' RWF',384,91,730);map.needsUpdate=true;
   };
   const back=d.cabin18.back,H=d.cabin18.H;
   for(const q of [-1,1]){
     // Stitched headrests, buckles and piping. Mounted to the cabin, clear of doors.
     for(let i=-5;i<=5;i++){
       b.box(0xdfbe88,q*.412+i*.019,1.28*H,back+.137,.012,.003,.008);
     }
     b.box(0x23262d,q*.238,.745*H,back-.06,.056,.104,.059);
     b.box(0xbd372f,q*.238,.798*H,back-.06,.042,.015,.039);
   }
   b.box(0x12191f,0,1.154*H,d.cabin18.front-.36,.405,.14,.05);
   const roof=V14.models[d.mint].geo.boundingBox.max.y;
   b.box(black,0,roof+.086,-.091,.607,.167,.227);
   lamp.box(0xffc23e,0,roof+.167,-.091,.59,.025,.208);
   tag.position.z=-.212;tag.position.y=roof+.088;
   textPanel(body,.584,.14,0,roof+.088,.027,'T A X I','#ffcb4b','#151b1e',95);
   for(const q of [-1,1]){
     b.box(chrome,q*.255,roof+.017,-.093,.061,.039,.286);
   }
 }
 if(j.kind==='taxi'&&j.vip){
   textPanel(body,.536,.119,0,.731,2.546,'RW   RAE 121 V','#ffc240','#0c1922',81);
   for(const q of [-1,1]){
     b.box(black,.61*q,.34,2.414,.225,.098,.105);
     b.box(chrome,.61*q,.34,2.47,.207,.071,.032);
     b.box(black,.61*q,.34,2.49,.179,.049,.014);
   }
 }else if(j.kind==='taxi'){
   const metal=0x394657;
   for(let n=-7;n<=7;n++){
     const x=n*.039;
     b.box(0x304049,x,.923,2.398-x*x*.27,.042,.034,.022,0,x*.5);
     lamp.box(0xc22f20,x,.931,2.412-x*x*.27,.039,.012,.009,0,x*.5);
   }
   for(const q of [-1,1])for(let i=0;i<3;i++)b.box(0xa7b2b6,q*(.41+i*.16),.58,2.36-.05*i,.027,.027,.013);
   const satin=new T.MeshStandardMaterial({metalness:.69,roughness:.24,color:0xb1bdc9,envMap:V13.maps.pano13?.value??null});
   const bezel=new T.Mesh(new T.TorusGeometry(.063,.012,8,36),satin);
   bezel.scale.x=1.37;bezel.position.set(0,1.113,2.416);body.add(bezel);
   b.box(chrome,0,1.123,2.42,.077,.016,.009,0,0,.69);
   b.box(chrome,.036,1.103,2.42,.054,.014,.009,0,0,-.82);
   for(let i=-3;i<4;i++)b.box(0x263239,i*.081,.386,2.397,.017,.054,.065);
   for(const q of [-1,1]){
     for(let i=0;i<10;i++){
       const x=.28+i*.048,z=2.405-.274*x*x,y=.943+.169*(x-.28);
       b.box(0x3b1920,x*q,y,z,.051,.078,.038,0,.51*x*q,.159*q);
       lamp.box(0xff2c2c,x*q,y,z+.022,.046,.033,.023,0,.51*x*q,.159*q);
     }
     b.box(0x242c32,.458*q,1.824,.14,.044,.041,1.29);
   }
   // Roof lip, defroster lines and wiper, trim following the convex tailgate.
   b.box(metal,0,1.822,2.103,1.415,.044,.177);
   b.box(black,0,1.804,2.157,.62,.056,.074);
   lamp.box(0xfa272a,0,1.8,2.203,.54,.032,.024);
   b.box(black,.12,1.315,2.377,.59,.023,.027,0,0,.09);
   b.cyl(metal,-.164,1.292,2.386,.039,.035,Math.PI/2);
   for(let i=-9;i<=9;i++){
     const x=i*.072,depth=2.377-.275*x*x;
     b.box(chrome,x,1.035,depth,.077,.032,.043,0,.52*x);
     b.box(black,x,.423,depth+.029,.078,.103,.067,0,.52*x);
   }
   for(const q of [-1,1]){
     b.box(black,q*.537,.342,2.331,.249,.098,.082);
     b.box(chrome,q*.537,.34,2.379,.227,.077,.03);
     b.box(0x080b10,q*.537,.34,2.398,.18,.046,.012);
     lamp.box(0xc51d24,q*.655,.542,2.329,.163,.047,.04,0,q*.32);
   }
   b.box(black,0,.758,2.352,.626,.174,.029);
   textPanel(body,.579,.132,0,.76,2.382,'RW   •   RAG 022 T','#ffbd26','#121e27',84);
   textPanel(body,.347,.07,-.456,1.103,2.35,'KIGALI   TAXI','#172632','#ffdc73',74).rotation.y=-.23;
   // Keep the illuminated roof visible independently of the stop lights.
   const tail=new R.Batch();
   for(const q of [-1,1]){
     for(let k=0;k<8;k++){
       const x=.32+.049*k;
       tail.box(0xff3529,q*x,.932+.169*(x-.28),2.449-.274*x*x,.045,.03,.019,0,.51*x*q,.159*q);
     }
     b.box(black,q*.219,.856,2.401,.082,.039,.041);
     b.box(chrome,q*.219,.848,2.424,.067,.012,.012);
   }
   tail.box(0xff2b20,0,1.8,2.217,.532,.034,.012);
   d.highStop19=tail.add(body,R.light);
 }
 if(j.kind==='taxi')lamp.add(body,R.light);
 b.add(body,R.solid);
};
})(RW,THREE);
