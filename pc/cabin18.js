// Geometry and upholstery for the twelve local GLBs. Units are metres, front is -Z.
(function(R,T){
'use strict';
const pi=Math.PI;
// Subdivide along the tangent planes at both ends of each edge. Preserve UV seams
// and hard creases. Mobile keeps the original outer mesh to conserve GPU memory.
R.refine18=geo=>{
 if(window.mobile16||geo.userData.refined18)return;
 const {position:P,normal:N,uv:U}=geo.attributes,faces=geo.index.array;
 const pos=Array.from(P.array),norm=Array.from(N.array),uv=Array.from(U.array),ids=[],edges=new Map();
 const a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3(),m=new T.Vector3(),diff=new T.Vector3();
 function mid(i,j){
   const key=Math.min(i,j)*P.count+Math.max(i,j);
   if(edges.has(key))return edges.get(key);
   a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,j);n.fromBufferAttribute(N,i);m.fromBufferAttribute(N,j);
   diff.subVectors(b,a);a.lerp(b,.5);
   if(n.dot(m)>.6&&diff.lengthSq()<.22){
     a.addScaledVector(n,-.095*diff.dot(n)).addScaledVector(m,.095*diff.dot(m));
   }
   const k=pos.length/3;edges.set(key,k);
   pos.push(a.x,a.y,a.z);n.add(m).normalize();norm.push(n.x,n.y,n.z);
   uv.push((U.getX(i)+U.getX(j))*.5,(U.getY(i)+U.getY(j))*.5);
   return k;
 }
 for(let i=0;i<faces.length;i+=3){
   const x=faces[i],y=faces[i+1],z=faces[i+2],xy=mid(x,y),yz=mid(y,z),zx=mid(z,x);
   ids.push(x,xy,zx,xy,y,yz,zx,yz,z,xy,yz,zx);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(ids);geo.computeBoundingBox();geo.computeBoundingSphere();geo.userData.refined18=true;
};
function node(p,x=0,y=0,z=0){
 const o=new T.Group();p.add(o);o.position.set(x,y,z);return o;
}
const sphere=new T.SphereGeometry(1,16,10);
const disc=new T.CircleGeometry(1,32);
function cushion(b,c,x,y,z,w,h,d,r=0){
 b.put(sphere,c,x,y,z,w*.5,h*.5,d*.5,r);
}
function pipe(b,c,r,pts){
 const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
 const geo=new T.TubeGeometry(curve,Math.max(8,pts.length*3),r,6,false);b.put(geo,c);geo.dispose();
}
function plate(parent,map,x,y,z,w,h){
 map.userData.plate=true;
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));
 parent.add(o);o.position.set(x,y,z);return o;
}
function panel(w,h,draw){return R.paintTexture(w,h,draw)}
function instruments(c){
 c.fillStyle='#081222';c.fillRect(0,0,768,248);
 for(let j=0;j<2;j++){
   const x=j?598:170;
   c.lineWidth=9;c.strokeStyle='#294052';c.beginPath();c.arc(x,128,101,.71*pi,2.29*pi);c.stroke();
   for(let k=0;k<=40;k++){
     const a=pi*(.71+1.58*k/40),d=k%5?88:78;
     c.strokeStyle=k>33?'#ff6549':'#a9ecef';c.lineWidth=k%5?2:4;
     c.beginPath();c.moveTo(x+d*Math.cos(a),128+d*Math.sin(a));c.lineTo(x+96*Math.cos(a),128+96*Math.sin(a));c.stroke();
     if(k%5===0){
       c.fillStyle='#e8faff';c.textAlign='center';c.font='bold 19px sans-serif';
       c.fillText(j?k/5:k*6,x+64*Math.cos(a),135+64*Math.sin(a));
     }
   }
 }
 c.font='bold 21px sans-serif';c.fillStyle='#a9ecef';c.fillText('km/h',170,187);c.fillText('×1000',598,187);
 c.fillStyle='#6bf8c5';c.font='bold 23px sans-serif';c.fillText('K I G A L I',384,52);
 c.strokeStyle='#6d90b1';c.lineWidth=4;
 for(const side of [-1,1]){c.beginPath();c.moveTo(384+side*17,89);c.lineTo(384+side*78,219);c.stroke()}
 c.fillStyle='#e7eff7';c.fillRect(369,146,30,49);
}
function screen(c){
 c.fillStyle='#0d2030';c.fillRect(0,0,512,296);
 c.strokeStyle='#2b485b';c.lineWidth=7;
 for(let k=-2;k<10;k++){
   c.beginPath();c.moveTo(k*93,0);c.lineTo(k*93-282,296);c.stroke();
   c.beginPath();c.moveTo(0,k*72);c.lineTo(512,k*72+181);c.stroke();
 }
 c.lineJoin='round';c.lineWidth=15;c.strokeStyle='#37e1cc';c.beginPath();c.moveTo(240,296);c.lineTo(240,165);c.lineTo(375,96);c.lineTo(410,0);c.stroke();
 c.fillStyle='#092231';c.fillRect(0,0,512,55);
 c.fillStyle='#f7ffff';c.font='bold 26px sans-serif';c.fillText('KIGALI     /     NAV',22,37);
 c.fillStyle='#ffc13a';c.beginPath();c.moveTo(240,184);c.lineTo(268,247);c.lineTo(240,233);c.lineTo(212,247);c.fill();
}
R.cabin18=(body,id,roof,len)=>{
 const u=body.userData,suv=[1,4,9,10,11].includes(id),sport=[3,5,7,8].includes(id);
 const style=suv?'Touring':sport?'Sport':'Executive';
 const interior=node(body),H=roof/1.89;
 interior.name=style+' • cabin';interior.scale.y=H;
 const b=new R.Batch(),lit=new R.Batch(),ink=0x171d25,edge=0x343945,metal=0xb3b7be;
 const hide=[null,0x985632,0xe4d9bf,0x802034][R.life16?.wallet?.parts29?.[u.slot32]?.trim32]||(suv?0xa15a35:sport?0x822735:0xbfa889),insert=sport?0x38202a:suv?0x75432d:0x877665;
 const strip=sport?0xfc584d:suv?0xffc37d:0x60ddfc;
 const back=sport?.37:.655,front=sport?-.31:-.48;
 const rearWall=sport?.82:suv?1.52:1.12;
 const dashZ=front-.57;
 b.box(ink,0,.341,(rearWall+dashZ)/2,1.55,.11,rearWall-dashZ+.38);
 b.box(edge,0,.69,rearWall,1.46,.76,.1);
 b.box(ink,0,1.075,rearWall-.07,1.45,.07,.21);
 // Return surfaces close gaps between a one-sided exterior scan and the dashboard.
 const {x:f0,y:f1,z:r1,w:r0}=u.surface17.profile17.value;
 const Z=value=>(value-120)*len/234;
 const start=Z(f1)+.108,end=Z(r1)-.092;
 const sillZ=Math.max(dashZ-.44,Math.min(dashZ-.13,Z(f0)));
 const shelfZ=Math.min(rearWall+.41,Math.max(rearWall,Z(r0)-.12));
 const felt=0x373e49,rail=0x232933;
 b.box(felt,0,1.743,(start+end)/2,1.22,.064,Math.max(.37,end-start));
 b.box(rail,0,1.702,start,1.26,.102,.124);
 b.box(rail,0,1.691,end,1.25,.122,.144);
 b.box(ink,0,1.052,(dashZ+.14+sillZ)/2,1.55,.174,dashZ+.19-sillZ);
 b.box(ink,0,1.161,sillZ+.037,1.49,.064,.114);
 b.box(ink,0,1.119,(shelfZ+rearWall)/2,1.46,.14,.18+shelfZ-rearWall);
 b.box(rail,0,1.205,shelfZ,1.42,.105,.115);
 for(const q of [-1,1]){
   pipe(b,rail,.067,[[q*.744,1.066,sillZ],[q*.689,1.361,(start+sillZ)*.5],[q*.58,1.716,start]]);
   pipe(b,rail,.093,[[q*.694,1.058,shelfZ],[q*.654,1.352,(end+shelfZ)*.5],[q*.555,1.694,end]]);
   pipe(b,rail,.061,[[q*.583,1.701,start],[q*.619,1.741,(start+end)/2],[q*.583,1.695,end]]);
   b.box(rail,.731*q,1.098,(rearWall+dashZ)/2,.113,.087,rearWall-dashZ);
   b.cyl(0x11161c,.516*q,1.187,shelfZ-.118,.079,.018);
   b.box(0x11161c,.454*q,1.143,sillZ+.128,.32,.01,.047);
 }
 
 // Scalloped leather seat shells, piping, bolsters, adjustable head restraints.
 function seat(x,z,rear){
   const w=rear?.53:.565;
   b.box(ink,x,.545,z,w*.86,.16,.47);
   cushion(b,hide,x,.674,z,w,.19,.57);
   cushion(b,insert,x,.723,z-.037,w*.64,.103,.466);
   b.box(insert,x,1.011,z+.19,w*.74,.545,.12,-.115);
   cushion(b,hide,x,1.04,z+.232,w,.708,.167,-.115);
   for(const q of [-1,1]){
     cushion(b,hide,x+q*w*.385,1.017,z+.143,.116,.665,.177,-.12);
     cushion(b,hide,x+q*w*.38,.72,z-.01,.136,.159,.534);
     pipe(b,0xe4b999,.004,[[x+q*.155,.77,z-.232],[x+q*.155,.78,z+.058],[x+q*.155,1.03,z+.095],[x+q*.155,1.294,z+.143]]);
     b.cyl(metal,x+q*.075,1.369,z+.235,.012,.149);
   }
   for(let k=0;k<6;k++)b.box(hide,x,.832+k*.073,z+.098+k*.009,.274,.016,.02);
   cushion(b,hide,x,1.485,z+.232,.354,.267,.191);
   cushion(b,insert,x,1.487,z+.158,.241,.18,.054);
   b.box(0xe34438,x-Math.sign(x)*.283,.73,z+.096,.044,.071,.061);
 }
 for(const q of [-1,1]){
   seat(.405*q,front,false);
   if(!sport)seat(.405*q,back,true);
   const hinge=u.doors[q<0?0:1],panelRoot=node(hinge,-hinge.position.x,-hinge.position.y,-hinge.position.z);
   panelRoot.scale.y=H;
   const door=new R.Batch();
   door.box(ink,.793*q,.77,front+.056,.067,.621,.893);
   door.box(hide,.75*q,.875,front+.071,.036,.202,.73);
   door.box(metal,.727*q,.986,front-.141,.026,.043,.156);
   door.box(edge,.707*q,.789,front+.053,.109,.07,.437);
   door.cyl(0x0a0f16,.75*q,.623,front-.197,.087,.041,0,0,pi/2);
   for(let i=0;i<4;i++)door.box(0x10161b,.682*q,.831,front-.081+i*.039,.039,.016,.027);
   door.add(panelRoot,R.solid);
   b.box(ink,.775*q,.787,back,.084,.66,.875);
   b.box(hide,.725*q,.883,back,.04,.181,.681);
   b.box(metal,.7*q,.974,back-.185,.032,.033,.13);
   b.box(edge,.687*q,.81,back,.125,.061,.375);
   b.box(ink,.687*q,1.419,.084,.06,.722,.064);
   b.box(0x2b3038,.635*q,1.684,front-.055,.362,.05,.192);
   pipe(b,ink,.017,[[.65*q,1.606,.106],[.659*q,1.188,.047],[.67*q,.765,-.063]]);
 }
 if(!sport){b.box(hide,0,1,back+.194,.335,.589,.178);b.box(insert,0,.684,back,.325,.128,.48)}
 // Centre console, selector, two cup holders and a three-pedal footwell.
 b.box(ink,0,.579,front-.077,.235,.391,1.046);
 b.box(hide,0,.785,front+.204,.248,.095,.42);
 for(const q of [-1,1])b.cyl(metal,.05*q,.78,front-.109,.041,.008);
 b.box(metal,0,.836,front-.268,.054,.132,.065,-.27);
 cushion(b,ink,0,.905,front-.247,.087,.091,.113);
 for(let i=0;i<3;i++){
   const x=-.57+i*.144;
   b.box(metal,x,.482,dashZ+.082,.083,.145,.022,-.28);
   for(let k=0;k<4;k++)b.box(ink,x,.442+.025*k,dashZ+.107,.066,.01,.007);
 }
 b.box(ink,0,.926,dashZ,1.57,.328,.315);
 b.box(insert,0,1.012,dashZ+.157,1.49,.135,.065);
 lit.box(strip,0,1.062,dashZ+.197,1.47,.009,.012);
 b.box(ink,-.405,1.154,dashZ+.079,.5,.202,.19);
 plate(interior,panel(768,248,instruments),-.405,1.161,dashZ+.177,.478,.154);
 for(const q of [-1,1]){
   for(let k=0;k<11;k++)b.box(metal,.344*q+k*.022*q,1.094,dashZ+.185,.012,.002,.003);
   b.box(strip,.615*q,.802,front-.04,.012,.018,.46);
 }
 const needles=[];
 for(const x of [-.538,-.272]){
   const needle=node(interior,x,1.159,dashZ+.181),nb=new R.Batch();
   nb.box(0xff4c2f,.025,0,0,.055,.005,.002);nb.add(needle,R.light);needles.push(needle);
 }
 b.box(ink,0,1.147,dashZ+.158,.328,.209,.072);
 const display=panel(512,296,screen);
 plate(interior,display,0,1.147,dashZ+.196,.308,.178);
 let nextRefresh=-1,lastWorld,lastHidden;
 function refresh(g){
   const m=g?.world15;
   if(!m||(!g.inside&&m.cam!==1))return;
   if(m===lastWorld&&g.t<nextRefresh&&m.hide27===lastHidden)return;
   const c=display.image?.getContext?.('2d');if(!c)return;
   nextRefresh=g.t+.25;lastWorld=m;lastHidden=m.hide27;
   c.fillStyle='#071922';c.fillRect(0,0,512,296);
   c.fillStyle='#88f6e0';c.font='bold 32px sans-serif';
   c.fillText(m.hide27?'KIGALI   /   DRIVE':R.network15.label(m.target),18,42,476);
   if(!m.hide27){
     const sn=Math.sin(m.a),cs=Math.cos(m.a);
     c.save();c.beginPath();c.rect(0,54,512,165);c.clip();
     c.lineWidth=13;c.strokeStyle='#42e7ba';c.lineJoin='round';
     c.beginPath();c.moveTo(256,203);
     for(const n of m.path.slice(0,18)){
       const p=R.network15.points[n],x=p[0]-m.x,z=p[1]-m.z;
       c.lineTo(256+1.45*(x*cs+z*sn),203+1.45*(z*cs-x*sn));
     }
     c.stroke();c.restore();
     c.fillStyle='#ffb847';c.fillRect(244,192,24,22);
   }else{
     c.font='bold 72px sans-serif';c.fillText(Math.round(g.v*3.6)+' km/h',24,168);
   }
   c.fillStyle='#d6f3ff';c.font='bold 35px monospace';
   c.fillText((g.reverse?'R':g.gear||'N')+'   '+Math.round(g.rpm||0)+' RPM    '+Math.round(m.fuel)+'%',18,276,478);
   display.needsUpdate=true;
 }

 for(const x of [-.668,.255,.622]){
   b.box(ink,x,1.013,dashZ+.191,.134,.067,.04);
   for(let k=0;k<4;k++)b.box(metal,x,.992+k*.014,dashZ+.212,.126,.005,.007);
 }
 for(let k=-1;k<=1;k++)b.cyl(metal,k*.081,.936,dashZ+.182,.029,.053,pi/2);
 const pivot=node(interior,-.405,1.082,dashZ+.352);pivot.rotation.x=-.24;
 const wheel=node(pivot),rim=new R.Batch();
 rim.put(new T.TorusGeometry(.174,.018,10,48),ink);
 rim.put(new T.TorusGeometry(.172,.003,6,48),hide,0,0,.017);
 rim.box(metal,0,-.023,0,.322,.049,.024);
 rim.box(metal,0,-.103,0,.048,.129,.031);
 cushion(rim,ink,0,0,.014,.165,.138,.083);
 rim.cyl(metal,0,0,.055,.023,.006,pi/2);
 for(const q of [-1,1])for(let i=0;i<3;i++)rim.box(ink,q*(.094+.019*i),-.02,.016,.014,.025,.009);
 rim.add(wheel,R.solid);
 b.box(ink,0,1.638,dashZ+.21,.277,.087,.046);
 b.box(0x8497a9,0,1.638,dashZ+.235,.253,.064,.006);
 b.box(ink,0,1.737,dashZ+.262,.038,.102,.054);
 b.add(interior,R.solid);lit.add(interior,R.light);
 u.cabin18={root:interior,wheel,needles,style,H,front,back,
  update(g){refresh(g);wheel.rotation.z=-(g?.steering||0)*2.22;
    needles[0].rotation.z=pi*(1.29-1.58*Math.min(1,(g?.v||0)*3.6/240));
    needles[1].rotation.z=pi*(1.29-1.58*Math.min(1,(g?.rpm||0)/8000))}};
};
})(RW,THREE);
