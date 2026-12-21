// Original rigged characters. Profiles are expressed in metres, facing -Z.
// Each character uses a single indexed skin with joint blends at sleeve seams.
(function(R,T){
 const pi=Math.PI;
 R.person21=function(parent,k,helmet=false,driver=false,street=false){
  const root=new T.Group(),bones=[],pos=[],idx=[],rgb=[],ids=[],weights=[];
  const lite=street||window.mobile16,seg=lite?8:14,rand=R.random(623+k*139);
  function bone(p,x,y,z){
   const b=new T.Bone();b.position.set(x,y,z);b.userData.index=bones.length;
   b.userData.base=new T.Vector3(x,y,z);if(p){p.add(b);b.userData.base.add(p.userData.base)}
   bones.push(b);return b;
  }
  const hip=bone(null,0,.86,0),spine=bone(hip,0,0,0),neck=bone(spine,0,.566,-.015);
  const skin=[0x804834,0x603224,0x9d5a40,0x673628,0x8e5034,0x582f23,0x995739][k%7];
  const shirt=driver?(helmet?0xf7e235:0x4288b4):[0xb34a2e,0x177c74,0xe7b44d,0x705277,0x3b6f99,0x9b3443,0xe8dfc9,0x287464,0xc97442][k%9];
  const pants=[0x283646,0x20242c,0x39536d,0x443836][k%4],hair=0x191314,shoe=k%3?0x201f24:0xc9c4bc;
  const female=!driver&&k%2===0,build=driver?1:.87+rand()*.19;
  const scale=driver?1:.94+rand()*.1;
  function loft(b,c,rows,n=seg){
   const base=b.userData.base,first=pos.length/3,col=new T.Color(c);
   for(let j=0;j<rows.length;j++){
    const [y,w,d,z=0,x=0,lum=1,blend=0]=rows[j];
    for(let i=0;i<n;i++){
     const a=2*pi*i/n;
     pos.push(base.x+x+w*Math.sin(a),base.y+y,base.z+z+d*Math.cos(a));
     const f=lum*(.981+.038*rand());rgb.push(col.r*f,col.g*f,col.b*f);
     ids.push(b.userData.index,b.parent?.userData.index||0,0,0);weights.push(1-blend,blend,0,0);
     if(j){
      const u=first+(j-1)*n+i,v=first+(j-1)*n+(i+1)%n;
      idx.push(u,v,u+n,v,v+n,u+n);
     }
    }
   }
   const last=first+n*(rows.length-1);
   for(let i=1;i<n-1;i++)idx.push(first,first+i+1,first+i,last,last+i,last+i+1);
  }
  function oval(b,c,x,y,z,w,h,d,n=seg){
   loft(b,c,[[-1,.08],[-.66,.76],[0,1],[.68,.74],[1,.07]].map(([a,r])=>[y+h*a,w*r,d*r,z,x,1+a*.16]),n);
  }
  function band(b,c,y,w,d,h,z=0,x=0){loft(b,c,[[y,w,d,z,x],[y+h,w,d,z,x]])}
  const W=.196*build;
  loft(hip,pants,[[-.095,.133,.097,.015],[-.029,.173,.129,.008],[.086,.157,.11]]);
  loft(spine,shirt,[[.015,.181,.124,0,0,.72],[.053,.178,.124],[.078,.169,.115],[.11,.174,.119],[.18,.159,.108],[.34,W,.133,-.007],[.416,W+.015,.118],[.48,W+.013,.102],[.524,.128,.09],[.541,.073,.069]]);
  band(spine,skin,.505,.056,.058,.116,-.011);
  band(spine,driver?0xe0edfa:shirt,.515,.088,.08,.038);
  if(k%3===1||driver){
   for(let i=0;i<3;i++)band(spine,driver?0xe7f1ed:0xf8dbb3,.282+i*.037,W+.007,.139,.009,-.006);
  }
  if(!driver&&k%4===2){
   oval(spine,0x503329,0,.248,.143,.145,.202,.072);
   for(const q of [-1,1])band(spine,0x392a24,.254,.023,.018,.243,-.108,q*.136);
  }
  // Chin, jaw, cheekbone, temples and cranium.
  loft(neck,skin,[[.027,.039,.052,-.047,0,.7],[.045,.065,.082,-.029],[.083,.087,.097,-.013],[.132,.099,.109,-.008],[.17,.098,.11,-.004],[.211,.098,.107],[.254,.079,.087],[.277,.046,.052]],lite?12:20);
  loft(neck,hair,[[.179,.101,.111,.001],[.219,.105,.116,.007],[.266,.089,.101,.013],[.29,.049,.069,.012],[.297,.015,.019]]);
  if(female){
   if(k%4===0)oval(neck,hair,0,.267,.095,.088,.089,.096);
   else for(let i=-3;i<=3;i++)oval(neck,hair,i*.027,.151,.081-Math.abs(i)*.012,.028,.144,.039,6);
   for(let i=0;i<9;i++)oval(neck,hair,Math.sin(i*.698)*.09,.249,Math.cos(i*.698)*.089,.038,.049,.04,6);
  }else if(k%3===1)loft(neck,0x39211d,[[.022,.041,.062,-.045],[.047,.071,.088,-.025],[.062,.079,.098,-.011]]);
  for(const q of [-1,1]){
   oval(neck,skin,q*.097,.123,-.002,.016,.029,.019);
   if(female)oval(neck,0xe6af48,q*.106,.099,-.012,.006,.009,.007,6);
   oval(neck,0xd0b6a1,q*.039,.139,-.108,.019,.006,.006);
   oval(neck,0x251716,q*.038,.139,-.114,.007,.007,.004);
   oval(neck,hair,q*.041,.159,-.108,.026,.005,.006);
   if(!street)oval(neck,0xf5ebdf,q*.038+.002,.141,-.118,.0018,.0018,.0018,5);
  }
  loft(neck,skin,[[.096,.016,.009,-.116],[.104,.02,.014,-.12],[.113,.013,.017,-.12],[.15,.008,.007,-.11]]);
  oval(neck,0x642f28,0,.075,-.112,.03,.007,.006);
  oval(neck,0x331b1b,0,.077,-.119,.028,.0018,.002);
  const hat=bone(neck,0,.16,0);
  if(helmet){
   oval(hat,driver?0xba3321:0x14747a,0,.032,.018,.143,.16,.156);
   oval(hat,0x152531,0,.005,-.082,.14,.084,.092);
   band(spine,0xf8f2bd,.377,W+.024,.146,.039);
  }
  const limbs=[];
  for(const q of [-1,1]){
   const leg=bone(hip,q*.09,0,0),knee=bone(leg,0,-.404,0);
   loft(leg,pants,[[-.431,.06,.067],[-.362,.073,.078],[-.22,.082,.095],[-.096,.092,.106],[.016,.085,.11]]);
   loft(knee,pants,[[-.369,.065,.069],[-.345,.057,.062],[-.321,.064,.065],[-.249,.055,.061,.012],[-.134,.071,.079,.016],[-.046,.061,.072],[.018,.062,.062,0,0,1,.24]]);
   loft(knee,shoe,[[-.438,.064,.129,-.052],[-.412,.066,.134,-.055],[-.389,.062,.118,-.048],[-.353,.053,.067,.002]]);
   band(knee,0xa7a6a3,-.445,.066,.133,.015,-.054);
   const arm=bone(spine,q*W,.47,0),elbow=bone(arm,0,-.286,0);
   loft(arm,skin,[[-.31,.044,.047],[-.225,.054,.057],[-.146,.052,.063],[-.06,.051,.058]]);
   loft(arm,shirt,[[-.199,.063,.066],[-.18,.064,.07],[-.056,.071,.077],[.01,.057,.064],[.038,.029,.035,0,-q*.021,1,.38]]);
   loft(elbow,skin,[[-.254,.032,.03],[-.16,.042,.041],[-.076,.052,.051],[.023,.041,.044,0,0,1,.22]]);
   oval(elbow,skin,0,-.3,-.008,.033,.073,.044);
   oval(elbow,skin,-q*.022,-.286,-.046,.015,.037,.016,6);
   if(q<0)band(elbow,0x242831,-.232,.038,.037,.022);
   limbs.push({leg,knee,arm,elbow,q});
  }
  const phone=bone(limbs[1].elbow,0,-.311,-.05);
  if(!driver&&!helmet&&k%2)band(phone,0x162029,-.071,.052,.012,.142);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));geo.computeVertexNormals();
  const mesh=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.76}));
  mesh.add(hip);const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);mesh.frustumCulled=false;
  geo.addEventListener('dispose',()=>skeleton.dispose());mesh.castShadow=true;
  root.add(mesh);parent.add(root);mesh.scale.set(build,scale,1);
  const a={root,pose(t,s,walk=0,reach=0,wave=0,put=0,turn=0,pedal=0){
   const stride=Math.sin(7.3*t)*walk,read=!driver&&!helmet&&s>.97&&k%2;
   hip.position.y=.855+.035*Math.abs(stride)+s*(.86/scale-.855);
   spine.rotation.set(-.09*walk-.22*reach-.14*s*Number(helmet)+.014*Math.sin(t*2+k),.084*stride,.03*stride);
   neck.rotation.set(read?-.31:-.043*s,.23*Math.sin(.86*t+k)+turn*.25,.028*Math.cos(1.14*t+k));
   hat.scale.setScalar(driver||put>.5||s>.1?1:.001);phone.scale.setScalar(read?1:.001);
   for(const {q,leg,knee,arm,elbow} of limbs){
    leg.rotation.x=q*stride*.49+s*(helmet?1.23:1.52);leg.rotation.z=q*(.012+s*(helmet?.36:.034));
    knee.rotation.x=-.064-Math.max(0,-q*stride)*.59-s*1.48+(driver&&q===1?pedal*.22:0);
    arm.rotation.x=-q*stride*.41+.062+s*(driver?.91:.245)+reach*.97+(q>0?wave*2.02:0)+put*1.68;
    arm.rotation.z=q*(.097+put*.28);
    if(driver&&s){arm.rotation.x+=q*turn*.32;arm.rotation.z+=turn*.24}
    elbow.rotation.x=.18+s*(driver?.47:read&&q>0?1.92:1.07)+put*1.16+reach*.2;
   }
  }};
  a.pose(0,0);return a;
 };
})(RW,THREE);
