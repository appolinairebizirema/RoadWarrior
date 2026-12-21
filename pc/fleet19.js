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
   const metal=0x394657;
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
   textPanel(body,.579,.132,0,.76,2.382,'RW   •   RAG 019 T','#ffbd26','#121e27',84);
   textPanel(body,.54,.089,0,1.123,2.375,'K I G A L I    T A X I','#12232c','#ffd14e',62);
   d.highStop19=lamp.add(body,R.light);
 }else if(j.kind==='bus'){
   // Glazed destination box, service hatch, vent slats, marker and tail lamp stacks.
   const z=4.1;
   b.box(black,0,2.16,z+.026,2.37,1.73,.097);
   b.box(0x233542,0,2.028,z+.081,2.075,.924,.026);
   b.box(0x0a1119,0,2.016,z+.102,.038,.924,.02);
   for(let i=0;i<8;i++)b.box(0x3b5158,0,1.64+i*.104,z+.101,2.023,.008,.014);
   b.box(black,0,1.002,z+.083,1.68,.405,.068);
   for(let i=0;i<6;i++)b.box(0x44545d,0,.845+i*.058,z+.127,1.58,.022,.027);
   b.box(black,0,.396,z+.062,2.35,.23,.12);
   b.box(chrome,0,.437,z+.13,2.17,.028,.034);
   b.box(0xfaca39,0,1.306,z+.105,2.34,.052,.033);
   b.box(0xddddda,0,3.137,.25,1.71,.18,2.66);
   for(let i=0;i<10;i++)b.box(black,0,3.228,.6+i*.082,1.236,.015,.034);
   for(const q of [-1,1]){
     b.box(black,q*1.018,.89,z+.11,.261,.769,.102);
     b.box(0x24303b,q*1.1,2.06,z+.106,.105,1.507,.04);
     lamp.box(0xffb53a,q*1.034,2.96,z+.112,.165,.045,.038);
     for(let i=0;i<4;i++)lamp.box([0xe9edf0,0xf12c1c,0xd92116,0xff990e][i],q*1.018,.63+i*.17,z+.172,.164,.102,.039);
     b.box(0x151e27,q*.82,.245,z-.91,.477,.35,.06);
     for(let k=0;k<5;k++)b.cyl(0xdfb338,q*.717,1.872,-2.31+k*1.12,.019,2.22);
     b.box(chrome,q*.716,2.658,-.16,.051,.048,5.77);
     b.box(0x25333d,q*1.294,2.094,-3.92,.226,.434,.16);
     b.box(0x6b8991,q*1.294,2.094,-3.823,.185,.356,.039);
   }
   lamp.add(body,R.light);
   const route=N.names[j.to].split(' - ')[0].toUpperCase();
   textPanel(body,2.09,.333,0,2.712,z+.132,String(j.to+101)+'   '+route,'#090f10','#ffb32b',78);
   textPanel(body,1.32,.179,0,1.452,z+.133,'K I G A L I   •   T R A N S I T','#10232c','#eff9f5',49);
   textPanel(body,.675,.154,0,.652,z+.142,'RW   RAB 419 B','#ffba22','#101e29',84);
   const stop=new R.Batch();stop.box(0xff4934,0,2.964,z+.14,.87,.044,.015);
   for(const q of [-1,1])stop.box(0xff5240,1.018*q,.885,z+.203,.173,.256,.036);
   d.highStop19=stop.add(body,R.light);
 }
 b.add(body,R.solid);
};
})(RW,THREE);
