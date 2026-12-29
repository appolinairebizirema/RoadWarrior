(function(R,T){
'use strict';
const N=R.network15,{points:P,adj}=N,pi=Math.PI;
function sign(root,name,x,y,z,a,w){
 const venue=root.name?.startsWith('Kigali27-');
 const map=R.paintTexture(768,132,(c,width,height)=>{
   if(venue){
     const accent=name.includes('ARENA')?'#36dcff':name.includes('STADIUM')?'#ffb453':'#ffdb74';
     c.fillStyle='#0c2236';c.fillRect(0,0,width,height);
     c.fillStyle=accent;c.fillRect(0,0,12,height);c.fillRect(25,113,718,4);
     c.fillStyle='#f3fbff';c.textAlign='center';c.font='bold 76px sans-serif';
     c.fillText(name.toUpperCase(),384,91,692);return;
   }
   c.fillStyle='#06443d';c.fillRect(0,0,width,height);c.strokeStyle='#eafff6';c.lineWidth=6;c.strokeRect(6,6,width-12,height-12);
   c.fillStyle='#ffffff';c.font='bold 68px sans-serif';c.textAlign='center';c.fillText(name.toUpperCase(),384,91,720);
 });
 // Give the rear its own winding and UVs. Text reads left-to-right
 // from either side of the shelter without an extra draw call.
 const a0=w/2,b0=w*.086,geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([
   -a0,-b0,0,a0,-b0,0,a0,b0,0,-a0,b0,0,
    a0,-b0,0,-a0,-b0,0,-a0,b0,0,a0,b0,0],3));
 geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2));
 geo.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map}));
 mesh.position.set(x,y,z);mesh.rotation.y=a;mesh.userData.label15=true;root.add(mesh);
}
// World metres, east/south. Keep surveyed anchors on their OSM centres.
// KCC and Amahoro use open parcels next to the stop, not surveyed outlines.
const sites27=[
 [3,458,147,46,46],[11,2715,0,84,70],[10,2848,-206,59,50],
 [6,-3402,-1236,24,20],[12,323,-246,34,24]
];
R.site27=m=>sites27.find(([id])=>N.dist([m.x,m.z],P[N.stops[id]])<47);
function reserved27(x,z){
 return sites27.some(([,a,b,r,s])=>((x-a)/(r+7))**2+((z-b)/(s+7))**2<1);
}
function venue27(parent,i,x,z,rx,rz){
 const [px,pz,h]=P[N.stops[i]],u=new T.Group(),b=new R.Batch(),lit=new R.Batch();
 u.name='Kigali27-'+i;u.position.set(x,h,z);u.rotation.y=Math.atan2(px-x,pz-z);parent.add(u);
 const ivory=0xe7e4d7,navy=0x153447,glass=0x376581,amber=0xffc443;
 const ring=(batch,r,y,w,col)=>{
   batch.put(new T.TorusGeometry(r,w,6,64),col,0,y,0,1,rz/rx,1,pi/2);
 };
 const shell=(rt,rb,y,H,col)=>b.put(new T.CylinderGeometry(rt,rb,H,64),col,0,y,0,1,1,rz/rx);
 shell(rx+3,rx+3,-4.1,8,0x868884);
 if(i===3){
   shell(39,39,2.6,5.3,navy);
   // Radial glazing mullions and a raised circular crown.
   for(let i=0;i<24;i++){
     const a=pi*i/12;
     for(let j=0;j<9;j++){
       const q=pi*(j+.5)/18,r=38.24*Math.cos(q);
       const len=2*Math.sin(pi/36)*Math.hypot(38*Math.sin(q),28.88*Math.cos(q));
       b.box(0x98aec1,r*Math.sin(a),5+28.88*Math.sin(q),r*Math.cos(a),.15,len+.13,.17,-Math.atan2(38*Math.sin(q),28.88*Math.cos(q)),a);
     }
   }
   b.cyl(ivory,0,34,0,4.45,.54);
   ring(lit,4.44,34.27,.13,0xffdb76);
   for(const q of [-1,1]){
     b.box(glass,q*5,2.38,39.18,9.86,4.7,.21);
     for(let k=0;k<5;k++)b.box(ivory,q*(.19+k*2.29),2.36,39.32,.12,4.72,.14);
     b.cyl(ivory,q*9,2.48,42.45,.24,4.98);
   }
   for(let k=0;k<4;k++)b.box(0xc3bbaa,0,.075+k*.15,44.4-.5*k,20-k,.15,1.27);
   b.put(new T.SphereGeometry(38,64,24,0,2*pi,0,pi/2),0x244452,0,5,0,1,.76,1);
   for(let k=0;k<32;k++){
     const q=k/32;
     ring(lit,38.25*Math.sqrt(1-q*q),5+28.88*q,.24,q<.25?0x10c676:q<.5?0xffd233:0x28acff);
   }
   for(let j=0;j<64;j++){
     const t=pi*j/32,X=Math.sin(t),Z=Math.cos(t);
     b.cyl(ivory,39*X,2.6,39*Z,.23,5.3);
     if(Math.abs(t-pi)>2.84)continue;
     b.leaf(0x35744a,43*X,.57,43*Z,2.3,.81,2.3);
     b.leaf(j%2?0xff8080:amber,43*X,1.27,43*Z,.85,.39,.85);
   }
   b.box(ivory,0,5.1,39,22,.42,9);
   sign(u,'Kigali Convention Centre',0,6.9,43.7,0,24);
   // The apron and flower borders extend from the glazed entry to the footpath.
   b.box(0xbab4aa,0,-.14,52,16,.28,15);
   for(const side of [-1,1]){
     for(let k=0;k<7;k++){
       const Z=46+k*2;
       b.box(0xded3c4,side*8,.12,Z,.56,.32,2);
       b.leaf(0x366c44,side*8,.5,Z,.88,.52,1.28);
       for(let j=-1;j<2;j++)b.leaf(j%2?0xfeba52:0xe3526b,side*8+j*.31,.94,Z+j*.42,.28,.15,.29);
       if(k%3===0){
         b.cyl(navy,side*7,.59,Z,.085,1.22);
         lit.cyl(0xffe1a6,side*7,1.24,Z,.14,.26);
       }
     }
   }
 }else if(i===11||i===10){
   const arena=i===10,H=arena?22:28,n=arena?48:80;
   shell(rx-3,rx-7,H/2,H,arena?0x125078:0x7a6557);
   for(let k=0;k<n;k++){
     const t=2*pi*k/n,X=rx*Math.sin(t),Z=rz*Math.cos(t);
     const yaw=Math.atan2(rz*Math.sin(t),rx*Math.cos(t)),span=2*pi*Math.hypot(rx*Math.cos(t),rz*Math.sin(t))/n;
     b.box(ivory,X,H*.51,Z,.39,H,.46,0,yaw);
     for(const q of [-1,1])for(let r=0;r<3;r++){
       const rise=(H-5)/3;
       b.box(arena?(k%3?0x91b9cc:ivory):0xe6cdb0,X,5+(r+.5)*rise,Z,.46,Math.hypot(span,rise),.44,0,yaw,q*Math.atan(span/rise));
     }
     b.box(ivory,X*.94,H,Z*.94,span*1.08,.9,arena?10:17,-.12,yaw);
     if(k%4===0){
       b.box(navy,X,2.1,Z,5.7,4.2,.51,0,yaw);
       lit.box(0xfff9ce,X,H-1,Z,4.8,.54,1.4,0,yaw);
     }
   }
   // Gate canopies, turnstiles, ticket windows and entrance lighting.
   for(let j=0;j<8;j++){
     const t=j*pi/4,X=Math.sin(t),Z=Math.cos(t),x=rx*X,z=rz*Z;
     const yaw=Math.atan2(rz*X,rx*Z),sn=Math.sin(yaw),cs=Math.cos(yaw);
     b.box(arena?navy:0xb7895e,x+sn*1.52,4.6,z+cs*1.52,8.5,.36,3.8,0,yaw);
     lit.box(arena?0x72d9ff:0xffdf92,x+sn*3.4,4.52,z+cs*3.4,8.5,.15,.12,0,yaw);
     for(let k=-3;k<=3;k++){
       b.box(k%2?glass:navy,x+cs*k+sn*.36,1.85,z-sn*k+cs*.36,.94,3.7,.23,0,yaw);
       b.box(ivory,x+cs*k+sn*2.4,.57,z-sn*k+cs*2.4,.16,1.14,1.19,0,yaw);
     }
   }
   if(!arena){
     // Open stadium roof and seating bowl.
     for(let j=0;j<11;j++)ring(b,rx-12-j,26-j*.85,.82,ivory);
     for(const q of [-1,1])for(const r of [-1,1]){
       b.cyl(navy,q*50,24,r*47,.53,48);
       lit.box(0xffffec,q*50,47,r*47,10,4,.7,.21,q*.38);
     }
   }else{
     shell(rx,rx,22,.86,ivory);
     for(let j=0;j<3;j++)ring(b,rx-j*.7,21.65+j*.51,.39,ivory);
     for(let j=0;j<48;j++){
       const t=j*pi/24;
       lit.box(j%4?0x118ccb:0xc3edff,(rx+.35)*Math.sin(t),14,(rz+.35)*Math.cos(t),.14,10+3*Math.sin(t*6),.15);
     }
     for(let k=0;k<6;k++)ring(lit,rx+.45,6+k*.38,.15,k%2?0x049cff:0x48eeff);
     for(const q of [-1,1]){
       b.box(navy,22*q,12,rz,14,7,.5);
       const screen=R.paintTexture(512,240,c=>{
         c.fillStyle='#041a35';c.fillRect(0,0,512,240);
         for(let k=0;k<8;k++){
           c.fillStyle=k%2?'#008ebd':'#0c6eb3';c.fillRect(328+k*27,0,21,240);
         }
         c.fillStyle='#5ce6ff';c.font='bold 33px sans-serif';c.fillText('BK ARENA',26,53);
         c.fillStyle='#ffffff';c.font='bold 64px sans-serif';
         c.fillText(q>0?'KIGALI LIVE':'GAME DAY',25,136,459);
         c.fillStyle='#ffc641';c.font='bold 28px sans-serif';c.fillText(q>0?'IKAZE  •  KIGALI':'GATE 01    →',26,204);
         c.fillStyle='#06112055';for(let j=0;j<240;j+=5)c.fillRect(0,j,512,1);
       });
       const panel=new T.Mesh(new T.PlaneGeometry(13.44,6.35),new T.MeshBasicMaterial({map:screen,toneMapped:false}));
       panel.position.set(22*q,12,rz+.36);panel.userData.direction27=true;u.add(panel);
     }
   }
   for(let a=0;a<4;a++){
     const t=a*pi/2;
     sign(u,arena?'BK ARENA':'AMAHORO STADIUM',Math.sin(t)*(rx+1.5),15.6,Math.cos(t)*(rz+1.5),t,arena?21:33);
   }
 }else{
   const tower=i===6,H=tower?72:24;
   shell(rx,rx,-1,2,navy);
   if(tower){
     shell(17,14,36,H,glass);
     // Tapered window bays with alternating panes and lit offices.
     for(let k=0;k<28;k++){
       const t=k*pi/14,s=Math.sin(t),c=Math.cos(t),yaw=Math.atan2(rz*s,rx*c);
       for(let j=1;j<20;j++){
         const r=14.12+(j+.5)*.15;
         const warm=(k*17+j*13+k*j)%11<2;
         (warm?lit:b).box(warm?0xffdb97:[0x376481,0x5387a4,0x264c62][(j+k)%3],s*r,1.8+j*3.6,c*r*rz/rx,r*.204,3.12,.14,0,yaw);
       }
     }
     for(let j=0;j<20;j++)ring(b,14.3+j*.15,3.6*j,.23,ivory);
     for(let j=-4;j<=4;j++)b.box(ivory,j*1.4,38,14.4,.34,76-1.6*Math.abs(j),1.3);
     b.cyl(0xaabacc,0,78,0,.24,16);lit.cyl(0xff3125,0,86,0,.45,.75);
   }else{
     for(const q of [-1,1]){
       b.box(glass,q*14,12,0,27,24,26);
       for(let k=0;k<7;k++)b.box(ivory,q*14,k*4,0,28,.44,28);
       for(let j=-5;j<=5;j++)b.box(0xbc7746,q*14+j*2.44,12,14,.54,24,.92);
     }
   }
   for(const q of [-1,1])sign(u,tower?'Kigali City Tower':'Kigali Heights',0,H*.77,q*16,q<0?pi:0,23);
 }
 const shellMesh=b.add(u,R.solid);shellMesh.castShadow=true;shellMesh.receiveShadow=true;
 const lights=lit.add(u,R.light);
 if(lights){
   lights.userData.dome45=i===3;lights.material=R.light.clone();lights.userData.venueLight=true;
   (parent.userData.venueLights??=[]).push(lights);
 }
}

const tilesByStop=N.stops.map(i=>N.nearest(P[i][0],P[i][1]).e.tile);
// Original neighbourhood scenes. Only use parcels that clear all nearby road edges.
function district29(group,i){
 const market=[2,17,44].includes(i),industrial=[33,38,39,41,49].includes(i),
 hub=[1,16,32,43].includes(i),villa=[29,30,31].includes(i),air=i===0;
 if(!(market||industrial||hub||villa||air||[7,8,9,47,48].includes(i)))return;
 const [x,z,h]=P[N.stops[i]];
 let best;
 for(let k=0;k<24;k++)for(const r of [25,38,53,68]){
   const a=k*pi/12,X=x+r*Math.sin(a),Z=z+r*Math.cos(a),road=N.nearest(X,Z);
   if(!road||road.gap<road.e.width+9||R.cup25.yard(X,Z)||reserved27(X,Z)||!R.life16.clear19(X,Z))continue;
   const size=Math.min(1,(road.gap-road.e.width-2)/15);
   const score=60*size-r*.32-Math.abs(road.h-h);
   if(!best||score>best.score)best={X,Z,a,size,score,y:road.h};
 }
 if(!best)return;
 const root=new T.Group(),b=new R.Batch(),l=new R.Batch();
 root.name='District29-'+i;group.add(root);
 root.rotation.y=best.a+pi;root.position.set(best.X,best.y,best.Z);root.scale.setScalar(best.size);
 const dark=0x162c39,ivory=0xeae2cf,gold=0xf2a337,teal=0x137976;
 b.box(villa?0x426e38:0x887f72,0,-.86,0,24,1.8,15);
 if(market||i===7){
   for(let k=-2;k<=2;k++){
     const u=k*4.28,paint=[0xb8492d,teal,0xd39528,0x376786,0x8a3331][k+2];
     b.box(0xb99572,u,1.76,-2.4,4.16,3.48,5.6);
     b.box(dark,u,1.55,.443,3.38,2.93,.11);
     for(let j=-3;j<=3;j++)b.box(j%2?paint:ivory,u+j*.586,3.07,2.14,.591,.094,3.93,.177);
     for(const q of [-1,1])b.cyl(dark,u+q*1.82,1.4,3.88,.043,2.8);
     b.box(0x69482f,u,.52,2.72,3.46,.91,.96);
     for(let j=-2;j<=2;j++){
       b.box(0xc79458,u+j*.655,1.04,2.7,.628,.24,.85);
       for(let row=-1;row<=1;row++)b.cyl([0xa32c21,0xe89922,0x5e9134][(k+j+6)%3],u+j*.655+row*.18,1.19,2.72,.115,.24);
     }
     l.box(0xffdf9a,u,2.76,.57,2.63,.075,.064);
   }
   sign(root,i===17?'BIRYOGO   •   CAFÉ':i===7?'NYAMIRAMBO':'ISOKO   •   '+N.names[i],0,4.25,.7,0,13);
 }else if(industrial){
   b.box(0x87979f,0,3.9,-2,21,7.8,8);
   for(let j=-1;j<=1;j++){
     const u=j*6.8;
     b.box(dark,u,2.54,2.04,5.43,4.97,.23);
     for(let t=0;t<12;t++)b.box(0xbcc5c5,u,1.35+t*.31,2.21,4.91,.267,.11);
     b.box(gold,u,.65,2.45,5.66,.24,.97);
     for(const q of [-1,1])b.box(0x335066,u+q*1.64,8.25,-2,3.65,.24,9,0,0,-q*.26);
   }
   sign(root,N.names[i]+'   •   CARGO',0,6.4,2.4,0,12);
 }else if(air||hub){
   b.box(0x274654,0,3,-2.4,22,6,7.8);
   for(let k=-6;k<=6;k++){
     b.box(0x618895,k*1.62,2.6,1.57,1.52,4.92,.16);
     b.box(ivory,k*1.62,2.65,4.82,.113,5.23,.113);
     l.box(0xcaedf9,k*1.62,4.93,3.63,.85,.065,.085);
   }
   b.box(air?ivory:teal,0,5.37,1,23.8,.32,11.6);
   sign(root,air?'KIGALI   •   DEPARTURES':N.names[i]+'   •   BUS',0,5.4,6.86,0,13);
   for(let k=-5;k<=5;k++)b.box(k%2?gold:dark,k*2,.17,6.98,2,.24,.38);
 }else{
   b.box(ivory,0,2.9,-1,16,5.8,9);
   b.box(0x192e32,0,6.13,-1,18,.51,11);
   for(const q of [-1,1]){
     b.box(0x365968,q*4,3.04,3.56,6.44,5.2,.17);
     b.box(ivory,q*4,2.91,4.58,7.4,.25,2.6);
     for(let k=-4;k<=4;k++)b.box(dark,q*4+k*.82,3.51,5.82,.051,1.1,.047);
     l.box(0xffcf83,q*4,4.13,5.82,7,.045,.04);
   }
   sign(root,N.names[i],0,1.02,6.36,0,6);
 }
 const mesh=b.add(root,R.solid);mesh.castShadow=true;mesh.receiveShadow=true;l.add(root,R.light);
}
function landmark(group,point,i){
 const name=N.names[i],b=new R.Batch(),l=new R.Batch(),[x,z,h]=P[point],nb=P[adj[point][0].to];
 const a=Math.atan2(nb[0]-x,nb[1]-z),u=new T.Group();
 // Reserve space around every carriageway, including roads across the next tile.
 const rad=[3,10,11,18].includes(i)?31:24;
 let best=null;
 for(const r of [36,53,71])for(let j=0;j<20;j++){
   const t=a+j*pi/10,X=x-r*Math.cos(t),Z=z+r*Math.sin(t),d=N.nearest(X,Z).gap;
   if(!best||d>best.d)best={X,Z,d,t};
 }
 if(best.d<10){sign(group,name,x,h+6,z,a,12);return}
 u.rotation.y=best.t+pi/2;u.position.set(best.X,h,best.Z);
 u.scale.setScalar(Math.min(1,(best.d-8)/rad));group.add(u);
 const blue=0x183248,white=0xcfd2c5;
 if([3,10,11,18].includes(i)){
   if(i===3)u.add(R.dome());
   else{
     b.put(new T.CylinderGeometry(20,16,13,56),blue,0,5,0,1,1,.8);
     for(let j=0;j<64;j++){
       const t=j*pi/32;
       b.box(white,18*Math.sin(t),5.5,14.7*Math.cos(t),.38,13,.74,.24,t);
       b.box(white,17*Math.sin(t),12,13.7*Math.cos(t),2.2,.55,7,-.15,t);
     }
     l.put(new T.TorusGeometry(20,.24,5,64),0x2fdcee,0,10,0,1,.8,1,pi/2);
   }
 }else{
   const floors=[3,5,2,0,9,2,19,4,3,6,0,0,9,4][i]??(i%5+2);
   b.box(blue,0,floors*1.6-2,0,32,floors*3.2+4,16);
   for(let k=0;k<floors;k++){
     b.box(white,0,3.2*k+3,0,33,.43,17);
     for(let j=-6;j<=6;j++){
       b.box(0x708199,j*2.4,k*3.2+1.4,8.13,.14,3,.3);
       if((j+k*3)%5===0)l.box(0xffd699,j*2.4+1.1,k*3.2+1.7,8.04,1.95,1.9,.09);
     }
   }
   if(!i){
     b.cyl(white,12,14,-7,2.36,31);
     b.put(new T.CylinderGeometry(5.2,3.2,4,10),blue,12,29,-7);
     b.cyl(white,12,31,-7,5.4,.55);
     l.cyl(0xff2424,12,32,-7,.32,1.1);
   }
 }
 sign(u,name,0,6,[3,10,11,18].includes(i)?20:9,0,19);
 b.add(u,R.solid);l.add(u,R.light);
}
const trees45=new Map();
for(const [x,z] of window.City19?.[9]?.[2]||[]){
 const key=Math.floor(x/80)+','+Math.floor(z/80);
 if(!trees45.has(key))trees45.set(key,[]);
 trees45.get(key).push([x,z]);
}
let markers40;
function build(key,items,asphalt){
 if(!markers40){
   markers40=new Map();
   const byNode=new Map();
   for(const [,i,kind] of window.City19?.[7]||[])if(['traffic_signals','hump','crossing','bus_stop'].includes(kind))byNode.set(i,kind);
   const used=new Set();
   for(const e of N.edges)if(e.len>=6)for(const i of [e.a,e.b]){
     if(!byNode.has(i)||used.has(i)||markers40.has(e.id))continue;
     markers40.set(e.id,[byNode.get(i),i===e.a?2:e.len-2]);used.add(i);
   }
 }

 const group=new T.Group(),b=new R.Batch(),l=new R.Batch(),positions=[],uv=[],finish45=[],lane46=[];let surface45=0,active46;
 const art=R.life16.scenery21(group,b,l,sign);
 const vertex=p=>{
   const e=active46;
   const offset=(p[2]-e.p[1])*e.x-(p[0]-e.p[0])*e.z;
   lane46.push(offset,e.width);finish45.push(surface45);positions.push(...p);uv.push(p[0]/5,p[2]/5)};
 const tri=(a,b,c)=>{vertex(a);vertex(b);vertex(c)};
 for(const e of items){
   active46=e;surface45=window.City19?.[9]?.[1]?.[e.id]||(e.dirt?2:0);
   const {p,q,len,x,z,angle,width:W}=e,r=R.random(e.id*43+22);
   const at=(t,d,y)=>[p[0]+x*t-z*d,p[2]+(q[2]-p[2])*t/len+y,p[1]+z*t+x*d];
   function strip(u,v,d,w,h,col){
     b.quad(col,at(u,d,h),at(u,d+w,h),at(v,d+w,h),at(v,d,h));
   }
   R.life16.road19(e,b,strip,at);
   const marker=markers40.get(e.id);
   if(e.kind>=2&&!e.dirt&&len>21){
     for(let u=6;u<len-4;u+=8)for(const side of [-1,1]){
       const k=side*(W-.29);
       strip(u,u+.17,k-.077,.154,.055,0x30343e);
       strip(u+.028,u+.133,k-.054,.108,.066,0xffedc4);
     }
   }
   if(marker){
     const [kind,s]=marker;
     if(kind==='crossing'||kind==='traffic_signals'){
       for(let k=-W+.35;k<W-.3;k+=.75)strip(s-1.25,s+1.25,k,.38,.058,0xe3e1d7);
     }
     if(kind==='hump')for(let k=-W+.25;k<W-.25;k+=.9)strip(s-.24,s+.24,k,.45,.063,0xf2b22b);
     const [px,h,pz]=at(s,W+.68,0);
     if(kind==='traffic_signals'){
       b.cyl(0x33424d,px,h+1.74,pz,.071,3.48);
       b.box(0x101821,px,h+3.4,pz,.42,1.18,.42);
       const bulb=new T.Mesh(new T.SphereGeometry(.24,10,8),new T.MeshBasicMaterial({color:0xff3020}));
       bulb.position.set(px,h+3.76,pz);bulb.userData.signal40={h,phase:e.id%18};
       (group.userData.signals40??=[]).push(bulb);group.add(bulb);
     }
     if(kind==='crossing'){
       b.cyl(0x56616c,px,h+1.27,pz,.045,2.54);
       b.box(0xf0f3ef,px,h+2.42,pz,.81,.81,.085,0,angle);
       b.box(0x155cb1,px,h+2.42,pz,.72,.72,.098,0,angle);
       for(const s44 of [-1,1]){
         const [tx,ty,tz]=at(s+s44*.062,W+.68,2.42);
         b.box(0xffffff,tx,h+2.42,tz,.077,.28,.02,0,angle);
         b.leaf(0xffffff,tx,h+2.64,tz,.07,.07,.07);
         for(const q44 of [-1,1])b.box(0xffffff,tx+q44*z*.062,h+2.24,tz-q44*x*.062,.054,.17,.02,0,angle,q44*.52);
       }
     }
     if(kind==='bus_stop'){
       b.cyl(0x55646a,px,h+1.25,pz,.05,2.5);
       b.box(0x1755bb,px,h+2.3,pz,.85,.65,.12,0,angle);
       l.box(0xddeaff,px,h+2.31,pz,.58,.28,.15,0,angle);
     }
   }
   if(e.dirt&&len>12&&e.id%3===0){
     const d=len*.61;
     for(let i=0;i<9;i++){
       const u=i*2*pi/9,v=(i+1)*2*pi/9;
       b.quad(i%2?0x56412c:0x614b33,at(d,.87,.037),at(d+.77*Math.cos(u),.87+.48*Math.sin(u),.037),at(d+.77*Math.cos(v),.87+.48*Math.sin(v),.037),at(d,.87,.037));
     }
   }
   if(e.kind>=2&&len>24&&!e.dirt)for(const q of [-1,1]){
     for(let k=7;k<len-5;k+=10)strip(k,k+.15,q*(W-.52),q*.09,.047,0xf4d793);
     for(let k=9;k<len-5;k+=28){
       strip(k,k+.82,q*(W-.9),q*.48,.042,0x343c3e);
       for(let j=0;j<6;j++)strip(k+.07+j*.127,k+.115+j*.127,q*(W-.88),q*.44,.045,0x7c8181);
     }
   }
   if(e.kind===1&&e.id%7===0&&len>16){
     // Mark exactly the same speed hump sampled by each wheel.
     const mid=len*.48;
     for(let k=0;k<8;k++){
       const d=-W+2*W*k/8,w=W/4;
       for(const s of [-1,1])b.quad(k%2?0xffc845:0x383739,at(mid,d,.072),at(mid,d+w,.072),at(mid+s*1.15,d+w,.014),at(mid+s*1.15,d,.014));
     }
   }
   const A=at(0,-W,0),B=at(0,W,0),C=at(len,W,0),D=at(len,-W,0);
   tri(A,B,C);tri(A,C,D);
   for(const side of [-1,1]){
     const rim=side*W;
     b.quad(0x78624c,at(0,rim,-.035),at(len,rim,-.035),at(len,rim+side*2.6,-2.8),at(0,rim+side*2.6,-2.8));
   }
   for(const t of [0,len]){
     const center=at(t,0,0);
     const arc=k=>[center[0]+W*Math.cos(k*pi/10),center[1]-.19*W,center[2]+W*Math.sin(k*pi/10)];
     for(let k=0;k<20;k++)tri(center,arc(k),arc(k+1));
   }
   const start=adj[e.a].length>2?W:0,end=len-(adj[e.b].length>2?W:0);
   const slope=Math.atan2(q[2]-p[2],len);
   for(const side of [-1,1]){
     if(end>start&&!e.dirt){
       if(e.kind>=2&&len>22){
         for(let u=start;u<end;u+=7.83){
           const d=side*(W-.97),v=Math.min(end,u+7.83);
           strip(u,v,d,.056*side,.044,0x514e49);
           if(v-u>3)strip(u+.18,u+.84,d-.33*side,.32*side,.041,0x454643);
         }
       }
       if(!e.one&&e.kind>=2)strip(start,end,.11*side,.105*side,.032,0xffca5f);
       strip(start,end,(W-.28)*side,.135*side,.034,0xece9d5);
       for(let t=start;t<end;t+=2){
         const stop=Math.min(t+2,end),[px,,pz]=at((t+stop)/2,(W+1)*side,0);
         const other=N.nearest(px,pz,N.near(px,pz).filter(a=>a!==e));
         if(!other||other.gap>other.e.width+1.12){
           strip(t,stop,W*side,1.85*side,.085,e.kind>=2?0xa69a88:0xb09e89);
           if(e.kind>=2){
             strip(t,stop,(W+.48)*side,.235*side,.097,0xcba459);
             if(!window.mobile16){
               for(let u=t+.49;u<stop;u+=.5)strip(u,Math.min(u+.016,stop),(W+.18)*side,1.64*side,.099,0x73685e);
               for(const line of [.47,.73,1.27])strip(t,stop,(W+line)*side,.018*side,.101,0x786d66);
             }
           }
           strip(t,stop,W*side,.177*side,.109,Math.floor(t/2)%2?0x686861:0xd5ceb6);
           strip(t,Math.min(stop,t+.037),(W+.18)*side,1.62*side,.09,0x625a54);
           b.quad(0x655f59,at(t,W*side,.109),at(stop,W*side,.109),at(stop,W*side,-.12),at(t,W*side,-.12));
         }
       }
       if(e.kind===3)for(let t=start;t<end;t+=6)strip(t,Math.min(end,t+2.6),side*3.24,.105*side,.035,0xfaf5df);
       if(start&&end-start>4&&e.kind>=2)for(let k=0;k<(W-.95)/.79;k++)strip(start,start+2.6,side*(.47+k*.79),side*.4,.06,0xeceeed);
     }
     if(len<6)continue;
     const [a,h,c]=at(len*.5,side*(19+r()*6),0);
     if(R.cup25.yard(a,c))continue;
     const open=reserved27(a,c)||!R.life16.clear19(a,c)||N.nearest(a,c).gap<16.5||N.stops.some(n=>Math.hypot(P[n][0]-a,P[n][1]-c)<40);
     if(!open&&len>8){
       const cbd=N.dist(P[N.stops[6]],[a,c])<730,market=[2,5,7].some(id=>N.dist(P[N.stops[id]],[a,c])<760);
       const floors=cbd?4+Math.floor(r()*8):market?1+Math.floor(r()*3):1+Math.floor(r()**2*5),w=Math.min(12,len*.78),height=floors*3.28;
       art.facade(a,h,c,x,z,side,w,floors,e.id);
       b.box([0x9c7b62,0xc9bdae,0x895748,0xc7b598,0x567182][e.id%5],a,h+height/2-4,c,w,height+9,10,0,-angle+pi/2);
       b.box(floors<3?0xa24632:0x374350,a,h+height+.65,c,w+.8,.49,10.8,0,-angle+pi/2);
       for(let f=0;f<floors;f++){
         for(const q of [-1,1]){
           const X=a+q*x*(w/2+.06),Z=c+q*z*(w/2+.06);
           b.box(0x2b475b,X,h+1.98+f*3.28,Z,.15,1.56,6.2,0,-angle+pi/2);
           b.box(0xcdcbc3,X,h+1.1+f*3.28,Z,.35,.15,6.6,0,-angle+pi/2);
         }
         for(const off of [-.29,0,.29]){
           const X=a+side*z*5.08+x*w*off,Z=c-side*x*5.08+z*w*off;
           (r()<.18?l:b).box(r()<.24?0xe8b16a:0x234156,X,h+2.02+f*3.28,Z,w*.22,1.65,.17,0,-angle+pi/2);
         }
       }
     }
     const [u,y,v]=at(1,side*(W+2.2),0);
     if(N.nearest(u,v).gap<Math.min(W+1.9,7.6))continue;
     if(N.stops.some(n=>(P[n][0]-u)**2+(P[n][1]-v)**2<13**2))continue;
     if(side===1&&e.kind>=2&&len>21&&e.name&&e.id%4===0){
       b.cyl(0x52606a,u,y+1.53,v,.055,3.1);
       sign(group,e.name,u,y+2.81,v,Math.atan2(-x,-z),3.46);
     }
     if(e.id%3===0&&e.kind>0){
       b.cyl(0x424954,u,y+3.3,v,.09,7.4);b.box(0x414953,u+side*z,y+7,v-side*x,2.1,.14,.18,0,-angle);
       l.box(0xffefb4,u+side*z*1.83,y+6.91,v-side*x*1.83,.8,.09,.44,0,-angle);
     }else{
       b.cyl(0x584031,u,y+2,v,.18,5.6);
       art.tree(u,y,v,e.id,r);
       for(let j=-2;j<=2;j++)b.leaf(0x446232,u+x*j*.58,y+.21,v+z*j*.58,.53,.45,.51);
     }
   }
 }
 // Follow the local surface below the asphalt. Broad flat strips can cut through sloping streets.
 const [bx,bz]=key.split(',').map(n=>n*80),grid=[];
 const vicinity=N.near(bx+40,bz+40,2);
 for(let i=0;i<=10;i++){
   grid[i]=[];
   for(let j=0;j<=10;j++){
     const x=bx+8*i,z=bz+8*j,road=N.nearest(x,z);
     const h=terrain27(x,z),blend=road?R.clamp((road.gap-road.e.width)/18,0,1):1;
     let ground=h-(1-blend)*((h-(road?.h??h))+.52);
     ground+=blend*.76*Math.sin(x*.074)*Math.cos(z*.059);
     // A steep side road must not pull a terrain triangle over a lower lane.
     for(const e of vicinity){
       const dx=x-e.p[0],dz=z-e.p[1],t=R.clamp(dx*e.x+dz*e.z,0,e.len);
       if((dx-t*e.x)**2+(dz-t*e.z)**2<(e.width+11.4)**2)
         ground=Math.min(ground,e.p[2]+(e.q[2]-e.p[2])*t/e.len-.61);
     }
     grid[i][j]=[x,ground,z];
     if(i&&j){
       const rise=Math.abs(ground-grid[i-1][j-1][1])+Math.abs(grid[i-1][j][1]-grid[i][j-1][1]);
       const tint=Math.round(3*(Math.sin(x*.046+z*.027)+Math.cos(z*.063)));
       const grass=0x687e43+tint*0x010101-Math.min(10,Math.round(rise))*0x010101;
       b.quad(rise>6?0x7e6147:grass,grid[i-1][j-1],grid[i-1][j],grid[i][j],grid[i][j-1]);
     }
   }
 }
 // Short soil skirts seal the gap to the lower-detail hillside mesh.
 for(const row of [grid[0],grid[10],grid.map(v=>v[0]),grid.map(v=>v[10])]){
   for(let i=1;i<row.length;i++){
     const a=row[i-1],c=row[i];
     b.quad(0x604e37,a,c,[c[0],c[1]-13,c[2]],[a[0],a[1]-13,a[2]]);
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('lane46',new T.Float32BufferAttribute(lane46,2));
 geo.setAttribute('roadType45',new T.Uint8BufferAttribute(finish45,1));
 geo.computeVertexNormals();geo.computeBoundingSphere();
 const road=new T.Mesh(geo,asphalt);road.receiveShadow=true;group.add(road);
 for(const [x,y,z,yaw,id,turn,metres,number] of window.City19[6]?.[key]||[]){
   // A single front face keeps direction arrows out of the opposing lane.
   const target=({14:'MUHIMA',6:'DOWNTOWN',3:'KIGALI CONVENTION',1:'REMERA',10:'BK ARENA',2:'KIMIRONKO',34:'KANOMBE',49:'MASAKA'})[id];
   const map=R.paintTexture(512,176,c=>{
     c.fillStyle='#064a43';c.fillRect(0,0,512,176);
     c.strokeStyle='#effbf3';c.lineWidth=5;c.strokeRect(5,5,502,166);
     c.fillStyle='#ffcb44';c.fillRect(21,22,82,58);
     c.fillStyle='#172b32';c.font='bold 48px sans-serif';c.fillText(String(number),34,69);
     c.fillStyle='#fff';c.font='bold 43px sans-serif';c.fillText(target,122,65,355);
     c.font='bold 40px sans-serif';c.fillText(metres<1000?metres+' m':(metres/1000).toFixed(1)+' km',122,138);
     c.font='bold 76px sans-serif';c.fillText(turn<0?'←':turn>0?'→':'↑',399,146);
   });
   const plate=new T.Mesh(new T.PlaneGeometry(4.54,1.56),new T.MeshBasicMaterial({map}));
   plate.position.set(x,y+3.33,z);plate.rotation.y=yaw;plate.userData.direction27=true;group.add(plate);
   b.box(0x445e62,x-Math.sin(yaw)*.066,y+3.33,z-Math.cos(yaw)*.066,4.6,1.61,.09,0,yaw);
   for(const side of [-1,1])b.cyl(0x65767a,x+side*Math.cos(yaw)*1.58,y+1.2,z-side*Math.sin(yaw)*1.58,.063,3.25);
 }
 R.life16.build19(key,group,b,l,sign);
 for(const site of sites27)if(tilesByStop[site[0]]===key)venue27(group,...site);
 for(let i=0;i<N.stops.length;i++)if(tilesByStop[i]===key){if(i===5)R.cup25.station(group,sign);else {art.shelter(i);district29(group,i)}}
 for(const [x,z] of trees45.get(key)||[]){
   const near=N.nearest(x,z);
   if(!near||near.gap<near.e.width+2||reserved27(x,z)||!R.life16.clear19(x,z))continue;
   const h=height27(x,z),r=1.45+.74*Math.abs(Math.sin(x+z));
   b.cyl(0x604633,x,h+1.48,z,.15,4.5);
   b.leaf(0x225634,x,h+3.8,z,r,r*1.24,r);
   b.leaf(0x49823c,x+.37,h+4.96,z-.27,r*.84,r*1.04,r*.83);
 }
 art.finish();
 const structures=b.add(group,R.solid);if(structures)structures.castShadow=true;
 l.add(group,R.light);
 for(let i=0;i<N.stops.length;i++){
   if(!sites27.some(s=>s[0]===i)&&i!==5&&i<53&&!R.life16.surveyed.has(i)&&tilesByStop[i]===key)landmark(group,N.stops[i],i);
 }
 return group;
}
// World-fixed terrain interpolated from the bundled elevation samples.
// Always sample the same XY at a tile edge, independent of the drawing radius.
const relief=new Map();
function height27(x,z){
 const key=x+','+z;
 if(relief.has(key))return relief.get(key);
 let sum=0,total=0;
 for(const radius of [1,3,6]){
   const edges=N.near(x,z,radius);
   if(!edges.length)continue;
   for(const e of edges){
     const dx=x-e.p[0],dz=z-e.p[1],t=R.clamp(dx*e.x+dz*e.z,0,e.len);
     const d2=(dx-t*e.x)**2+(dz-t*e.z)**2;
     const w=Math.min(40,e.len)/(225+d2)**1.65;
     sum+=w*(e.p[2]+(e.q[2]-e.p[2])*t/e.len);total+=w;
   }
   if(total)break;
 }
 const h=total?sum/total:0;
 if(relief.size>28000)relief.clear();
 relief.set(key,h);return h;
}
function terrain27(x,z){
 const i=Math.floor(x/20)*20,j=Math.floor(z/20)*20,u=(x-i)/20,v=(z-j)/20;
 const row=k=>height27(i,k)*(1-u)+height27(i+20,k)*u;
 return row(j)*(1-v)+row(j+20)*v;
}
R.terrain27=terrain27;
function background27(a,b){
 const root=new T.Group(),batch=new R.Batch(),lit=new R.Batch();
 const rng=R.random((a*491+b*113+810122)|0);
 const at=(i,j)=>{
   const x=80*a+i*20,z=80*b+j*20;
   return [x,height27(x,z)-3.6,z];
 };
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const p=at(i,j),q=at(i,j+1),r=at(i+1,j+1),s=at(i+1,j);
   const grade=Math.abs(p[1]-r[1])+Math.abs(q[1]-s[1]);
   batch.quad(grade>12?0x426346:0x718048,p,q,r,s);
   const x=p[0]+10,z=p[2]+10,h=(p[1]+q[1]+r[1]+s[1])*.25;
   if(grade>12||rng()<.52){
     batch.leaf(0x304e34,x,h+1,z,6,5,6);
   }else{
     const H=3+rng()**3*11;
     batch.box(rng()<.5?0xc8ab88:0xb69987,x,h+H/2-3,z,9,H+6,8);
     batch.box(rng()<.66?0x984729:0x75808c,x,h+H,z,10,.8,9);
     if(rng()>.6)lit.box(0xffbc6f,x,h+H-1.8,z,9.1,.42,8.1);
   }
 }
 const mesh=batch.add(root,R.solid);mesh.userData.backdrop27=true;
 lit.add(root,R.light);return root;
}
function distant27(d,a,b,keys){
 if(d.center===a+','+b+','+keys.size)return;
 d.center=a+','+b+','+keys.size;
 const keep=new Set(),range=window.mobile16?4:5;
 for(let x=a-range;x<=a+range;x++)for(let z=b-range;z<=b+range;z++){
   const k=x+','+z;if(keys.has(k)||(x-a)**2+(z-b)**2>(range+.5)**2)continue;
   keep.add(k);
   if(!d.hills.has(k)){
     const tile=background27(x,z);d.hills.set(k,tile);d.group.add(tile);
   }
 }
 for(const [k,o] of d.hills)if(!keep.has(k)){
   o.removeFromParent();o.traverse(n=>n.geometry?.dispose());d.hills.delete(k);
 }
}
function district(v,g){
 if(!v.district15){
   const group=new T.Group(),road=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.84,metalness:.08,color:0x8e949e,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
   road.userData.rain={value:0};road.userData.beam32={value:new T.Vector4()};road.userData.turn33={value:new T.Vector3()};road.userData.lamp32={value:new T.Vector3()};road.userData.clock31={value:0};
   road.onBeforeCompile=program=>{
     program.uniforms.roadRain=road.userData.rain;program.uniforms.beam32=road.userData.beam32;program.uniforms.turn33=road.userData.turn33;program.uniforms.lamp32=road.userData.lamp32;program.uniforms.clock31=road.userData.clock31;
     for(const key of ['sunDepth','lightFromWorld','shadowWeight','shadowPixel','probeMap','probeMix'])program.uniforms[key+'27']=R.rig[key];
     program.vertexShader='attribute vec2 lane46; varying vec2 road46; attribute float roadType45; varying float finish45; varying vec3 groundPos27;\n'+program.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       road46=lane46;finish45=roadType45;groundPos27=(modelMatrix*vec4(transformed,1.)).xyz;`);
     program.fragmentShader=`
       varying vec2 road46; varying float finish45; varying vec3 groundPos27;
       uniform vec4 beam32;
       uniform vec3 turn33;
       uniform vec3 lamp32;
       uniform sampler2D sunDepth27;
       uniform mat4 lightFromWorld27;
       uniform float shadowWeight27,shadowPixel27,probeMix27;
       uniform samplerCube probeMap27;
     `+program.fragmentShader.replace('#include <output_fragment>',`
       vec2 delta32=groundPos27.xz-beam32.xy;
       float ahead32=dot(delta32,beam32.zw);
       float side32=abs(dot(delta32,vec2(-beam32.w,beam32.z)));
       float beams32=1.-smoothstep(.16,.72,abs(side32-.68)/max(1.,ahead32*.43));
       float throw32=smoothstep(1.45,3.2,ahead32)*(1.-smoothstep(6.,37.,ahead32));
       outgoingLight+=lamp32.x*vec3(.48,.52,.57)*beams32*throw32*(.43+.57*roadRain);
       outgoingLight+=lamp32.y*vec3(.41,.012,.003)*exp(-1.6*abs(side32-.71)-.93*abs(ahead32+2.52));
       float trail34=exp(-3.7*abs(side32-.73)-.36*abs(ahead32+3.55));
       outgoingLight+=roadRain*lamp32.y*vec3(.57,.016,.005)*trail34;
       outgoingLight*=1.-.46*(1.-smoothstep(.61,1.4,side32))*(1.-smoothstep(1.22,2.73,abs(ahead32)))*lamp32.z;
       if(turn33.x>.5){
         float travel33=-ahead32-turn33.z;
         if(travel33>0.&&travel33<5.2){
           float y33=dot(delta32,vec2(-beam32.w,beam32.z))-turn33.y*travel33*travel33;
           float edge33=abs(abs(y33)-1.04);
           float mark33=min(edge33,abs(y33)<1.04?abs(mod(travel33+.03,1.5)-.06):2.);
           vec3 hue33=travel33<1.51?vec3(1.,.025,.01):travel33<3.01?vec3(1.,.53,.015):vec3(.012,.94,.38);
           outgoingLight=mix(outgoingLight,hue33,1.-smoothstep(.027,.057,mark33));
         }
       }
       if(shadowWeight27>.005){
         vec3 coord27=(lightFromWorld27*vec4(groundPos27,1.)).xyz*.5+.5;
         float border27=.5-max(abs(coord27.x-.5),abs(coord27.y-.5));
         if(border27>0.&&coord27.z>0.&&coord27.z<1.){
           float count27=0.;
           for(int j=0;j<2;j++)for(int k=0;k<2;k++){
             vec2 tap27=coord27.xy+(vec2(float(k),float(j))-.5)*shadowPixel27;
             count27+=step(texture2D(sunDepth27,tap27).r+.0008,coord27.z);
           }
           outgoingLight*=1.-smoothstep(0.,.12,border27)*count27*.25*shadowWeight27;
         }
       }
       #ifdef USE_MAP
         if(probeMix27>.01&&puddle15>.04){
           vec3 ray27=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
           outgoingLight=mix(outgoingLight,textureCube(probeMap27,ray27).rgb,
             (.15+.54*fresnel27)*puddle15*probeMix27*(1.-.47*ripples27));
         }
       #endif
       #include <output_fragment>`);

     program.fragmentShader='uniform float clock31,roadRain;\n'+program.fragmentShader.replace('#include <map_fragment>',`
       #ifdef USE_MAP
         vec3 sight15=normalize(vViewPosition)*mat3(viewMatrix);
         float depth15=texture2D(roughnessMap,vMapUv).g-.5;
         vec2 shift15=depth15*.007*sight15.xz/max(.27,abs(sight15.y));
         vec3 fine20=texture2D(map,vMapUv+shift15).rgb;
         vec3 macro20=texture2D(map,vMapUv.yx*.172+.42).rgb;
         float grit20=texture2D(roughnessMap,vMapUv*3.1).r;
         float patches42=smoothstep(.36,.78,texture2D(roughnessMap,vMapUv.yx*.216).g);
         diffuseColor.rgb*=mix(vec3(1.),vec3(.68,.74,.81),patches42*roadRain);
         diffuseColor.rgb*=mix(fine20,macro20,.21)*(.78+.35*grit20);
         diffuseColor.rgb*=1.-.13*smoothstep(.43,.63,texture2D(roughnessMap,vMapUv*.103).r);
         float puddle15=smoothstep(.28,.69,texture2D(roughnessMap,vMapUv*.29).g)*roadRain;
         float seam22=abs(fract(vMapUv.x*.317+.005*sin(vMapUv.y*13.)+.003*sin(vMapUv.y*29.))-.5);
         float wear22=smoothstep(.34,.69,texture2D(roughnessMap,vMapUv*.25).g);
         diffuseColor.rgb*=1.-.36*puddle15-.28*wear22*(1.-smoothstep(.001,.003,seam22));
         diffuseColor.rgb+=vec3(.018,.014,.01)*wear22;
         if(finish45>1.5){
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.177,.087)*(.62+grit20*.73)*(1.-roadRain*.44),.72);
           puddle15*=.46;
         }else if(finish45>.5){
           vec2 stone45=groundPos27.xz*vec2(3.4,6.8);
           stone45.x+=.5*mod(floor(stone45.y),2.);
           vec2 joint45=abs(fract(stone45)-.5);
           float mortar45=smoothstep(.41,.49,max(joint45.x,joint45.y));
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.22,.19)*(.72+grit20*.4)*(1.-.57*mortar45),.62*(1.-smoothstep(8.,27.,length(vViewPosition))));
         }
         float aggregate24=texture2D(map,vMapUv*4.4).r;
         float nearby24=1.-smoothstep(3.,25.,length(vViewPosition));
         diffuseColor.rgb*=1.+nearby24*.24*(aggregate24-.34);
         float fresnel27=pow(1.-abs(sight15.y),4.);
         vec2 rain31=vMapUv*11.;
         float phase31=fract(clock31*1.65+fract(sin(dot(floor(rain31),vec2(51.3,27.7)))*312.22));
         float ring31=1.-smoothstep(.009,.045,abs(length(fract(rain31)-.5)-.47*phase31));
         diffuseColor.rgb+=vec3(.13,.15,.17)*puddle15*nearby24*ring31*(1.-phase31);
         vec2 patch44=vMapUv*vec2(.47,.62);
         float tar44=sin(patch44.y*4.+macro20.r*1.3)+sin(patch44.x*2.7+fine20.g);
         float sheen44=smoothstep(.25,1.85,tar44)*nearby24;
         diffuseColor.rgb*=1.-.082*sheen44;
         diffuseColor.rgb+=vec3(.042,.052,.065)*roadRain*sheen44*fresnel27;
         float width46=road46.y>6.?road46.y*.5:road46.y;
         float tread46=abs(abs(mod(abs(road46.x),width46)-.5*width46)-.78);
         float worn46=(1.-smoothstep(.065,.39,tread46))*(1.-smoothstep(36.,87.,length(vViewPosition)));
         float edge46=smoothstep(road46.y-.75,road46.y,abs(road46.x));
         diffuseColor.rgb*=1.-(.094+.09*roadRain)*worn46-.24*edge46;
         diffuseColor.rgb+=vec3(.035,.025,.018)*edge46*grit20;
         puddle15=clamp(puddle15+.13*worn46*roadRain,0.,1.);
         float streak39=smoothstep(.54,.79,texture2D(roughnessMap,vMapUv*vec2(2.8,.33)).g);
         float spray39=puddle15*nearby24*streak39;
         diffuseColor.rgb*=1.-.11*spray39;
         diffuseColor.rgb+=vec3(.16,.20,.24)*spray39*fresnel27;
         float ripples27=smoothstep(.35,.92,grit20)*nearby24;
         diffuseColor.rgb+=vec3(.095,.123,.162)*puddle15*fresnel27*(1.-.4*ripples27);
       #endif
     `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
       #ifdef USE_MAP
         roughnessFactor=mix(roughnessFactor,.053+.12*ripples27+.045*streak39,puddle15);
       #endif
     `);
   };
   v.scene.add(group);
   v.district15={group,road,tiles:new Map(),hills:new Map(),fleet:[]};
 }
 R.life16.time21.value=g.t;
 const d=v.district15,m=g.world15;
 d.group.visible=true;
 const a=Math.floor(m.x/80),b=Math.floor(m.z/80),keys=new Set(),span=v.s.quality<2?2:3;
 for(let i=a-span;i<=a+span;i++)for(let j=b-span;j<=b+span;j++){
   const key=i+','+j,items=N.buckets.get(key);
   keys.add(key);
   if(!d.tiles.has(key)){const tile=build(key,items||[],d.road);d.tiles.set(key,tile);d.group.add(tile)}
 }
 distant27(d,a,b,keys);
 for(const [key,tile] of d.tiles)if(!keys.has(key)){
   tile.removeFromParent();d.tiles.delete(key);
   tile.traverse(o=>{o.geometry?.dispose();if(o.userData.venueLight||o.userData.signal40)o.material.dispose();if(o.userData.label15||o.userData.direction27){o.material.map.dispose();o.material.dispose()}});
 }
 for(const tile of d.tiles.values())for(const light of tile.userData.venueLights||[]){
   light.material.color.setScalar(.44+1.05*(g.dark||0));
   if(light.userData.dome45){
     const night=g.dark||0,phase=(m.elapsed42??g.t)*.77;
     light.material.color.setRGB(.56+night*(1+.65*Math.sin(phase)),.6+night*(1+.53*Math.sin(phase+2.1)),.68+night*(1+.72*Math.sin(phase+4.2)));
   }
 }
 for(const tile of d.tiles.values())for(const bulb of tile.userData.signals40||[]){
   const {phase,h}=bulb.userData.signal40,t=(g.t+phase)%22;
   bulb.material.color.setHex(t<10?0xfa2610:t<20?0x37fa8b:0xffbe20);
   bulb.position.y=h+(t<10?3.76:t<20?3.04:3.4);
 }
 const maps=V13.maps;
 if(maps.ready13.value&&d.road.map!==maps.rock13.value){
   Object.assign(d.road,{map:maps.rock13.value,normalMap:maps.normal13.value,roughnessMap:maps.rough13.value,needsUpdate:true});
   d.road.normalScale.set(.49,.49);for(const tex of [d.road.map,d.road.normalMap,d.road.roughnessMap])if(tex){tex.anisotropy=window.mobile16?2:8;tex.needsUpdate=true}
 }
 const elapsed=R.clamp(g.t-(m.rainAt22??g.t),0,.3);
 m.rainAt22=g.t;m.water22=Math.max(g.water14||0,g.wet?.76:0,(m.water22||0)-elapsed*.026);
 const on32=!m.foot&&m.light30!==2&&(m.light30===1||g.wet||g.dark>.33);
 d.road.userData.turn33.value.set(g.reverse&&!m.foot?1:0,Math.tan((g.steering||0)*(g.lock27||.6))/5.4,(m.shift||m.fleet)?.kind==='bus'?(window.mobile16?4.8:8.9):2.48);
 d.road.userData.beam32.value.set(m.x,m.z,Math.sin(m.a),-Math.cos(m.a));
 d.road.userData.lamp32.value.set(on32?.36+.64*(g.dark||0):0,!m.foot&&g.braking?.5+.5*m.water22:0,m.foot?0:1);
 d.road.userData.rain.value=m.water22;d.road.userData.clock31.value=g.t;d.road.roughness=.93-.69*m.water22;
 if(maps.pano13.value)maps.pano13.value.mapping=T.EquirectangularReflectionMapping;d.road.envMap=maps.pano13.value;d.road.envMapIntensity=.22+.76*m.water22;
 if(d.peer37)d.peer37.visible=false;
 if(d.room40!==m.groupCache40){
   for(const slot of d.room40?.values()||[])slot.peer37?.removeFromParent();
   d.room40=m.groupCache40;
 }
 if(m.group38&&!d.room40)d.room40=m.groupCache40=new Map();
 for(const slot of d.room40?.values()||[])if(slot.peer37)slot.peer37.visible=false;
 const detailed40=new Set((m.group38||[]).slice().sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z)).slice(0,window.mobile16?3:6));
 for(const car of d.fleet)if(car)car.visible=false;
 (m.group38?(m.cup?m.group38:[...m.traffic,...m.group38]):m.rival36&&!m.cup?[...m.traffic,m.rival36]:m.traffic).forEach((e,j)=>{
   if(!e||!Number.isFinite(e.x)||Math.hypot(m.x-e.x,m.z-e.z)>195)return;
   const online=e===m.rival36||e.remote36;
   if(online&&m.hide37)return;
   if(online&&(!m.group38||detailed40.has(e))&&e.spec37&&e.kind==='sedan'&&!e.rescue){
     let slot=d;
     if(m.group38){
       if(!d.room40.has(e.id))d.room40.set(e.id,{});
       slot=d.room40.get(e.id);
     }
     const a=e.spec37,key=JSON.stringify([a,e.name]);
     if(!a.style&&!V14.models[a.id]){
       if(!e.load37)e.load37=V14.request(a.id).catch(()=>null);
     }else{
       if(slot.key37!==key){
         const peer=V14.car(a.id,{mint14:true,peer37:a,rims:a.rims,paint:a.paint});
         if(peer){
           slot.peer37?.removeFromParent();slot.peer37=peer;slot.key37=key;d.group.add(peer);
         }
       }
       const peer=slot.peer37;
       if(peer&&key===slot.key37){
         const u=peer.userData.body.userData;
         const h=e.y;
         const dt=Math.min(.2,Math.max(0,g.t-(slot.at37??g.t)));slot.at37=g.t;
         const f=1-Math.exp(-dt*19);
         const delta44=e.yaw-(slot.heading44??e.yaw);
         slot.heading44=!dt||slot.heading44==null||Math.hypot(peer.position.x-e.x,peer.position.z-e.z)>7?e.yaw:
           slot.heading44+Math.atan2(Math.sin(delta44),Math.cos(delta44))*f;
         if(!dt||Math.hypot(peer.position.x-e.x,peer.position.z-e.z)>7)peer.position.set(e.x,h+.106,e.z);
         else{peer.position.x+=(e.x-peer.position.x)*f;peer.position.y+=(h+.106-peer.position.y)*f;peer.position.z+=(e.z-peer.position.z)*f}
         {
           const [tilt41,base41]=R.cup25.surface(peer.position.x,peer.position.z,h,slot.heading44,'sedan',false);
           peer.position.y=base41+.106;peer.rotation.set(tilt41,-slot.heading44,R.clamp(-.0025*e.v*(e.steer37||0),-.07,.07),'YXZ');
         }peer.visible=true;
         if(u.paint31)u.paint31.value=a.finish;
         if(u.glass18)u.glass18.uniforms.tint18.value=[.23,.085,.44][a.glass];
         if(u.wet31)u.wet31.value=g.wet?1:0;
         for(const wheel of u.wheels||[]){
           wheel.rotation.x-=(e.reverse37?-1:1)*dt*e.v/(wheel.userData.radius43||.37);
           if(wheel.position.z<0&&(u.style32||!wheel.userData.faceOnly))wheel.rotation.y=-(e.steer37||0)*.44;
         }
         u.hubs43?.();
         for(const lamp of u.brakes)lamp.material.opacity=e.braking?1.2:.35;
         u.setLights17?.({world15:{signal30:e.signal37,light30:e.light37},reverse:e.reverse37,braking:e.braking,dark:g.dark,wet:g.wet},g.t);
         if(m.group38)m.visual40=true;
         m.visual37=key;
         return;
       }
     }
   }
   let o=d.fleet[j];if(o&&o.userData.shape25!==e.kind){o.removeFromParent();o=null}if(!o){o=d.fleet[j]=R.fleet(m.cup?2:j%6,e.kind);o.userData.shape25=e.kind;d.group.add(o)}
   const [pitch,ground]=R.cup25.surface(e.x,e.z,e.y,e.yaw,e.kind,false);
   o.position.set(e.x,ground+.086,e.z);o.rotation.set(pitch,-e.yaw,0,'YXZ');o.visible=true;
   e.near19=Math.hypot(m.x-e.x,m.z-e.z)<(window.mobile16?55:105);e.dir=Math.cos(e.yaw-m.a)<0?-1:1;R.driver(o,e,g.t);
 });
}
R.reserved27=reserved27;R.district15=district;
})(RW,THREE);
