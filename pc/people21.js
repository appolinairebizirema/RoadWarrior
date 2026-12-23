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
  const pants=[0x283646,0x20242c,0x39536d,0x443836][k%4],hair=k%9===7?0x59514e:k%4===1?0x2c1b17:0x191314,shoe=k%3?0x201f24:0xc9c4bc;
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
  if(!helmet&&(driver||k%3===0)){
    for(const q of [-1,1])for(let i=0;i<9;i++){
      oval(spine,driver?0xe9ebdc:0xeac296,q*(.031+.008*i),.457+.009*i,-.118+.005*i,.012,.012,.007,6);
    }
    for(let i=0;i<4;i++)oval(spine,0xf4debf,0,.211+.069*i,-.146,.006,.006,.004,5);
    band(spine,driver?0x172d44:0xd59854,.36,.048,.007,.055,-.139,.103);
    band(spine,0xf3f2e0,.382,.039,.008,.009,-.145,.103);
  }
  if(!driver&&!helmet&&k%4===0){
    loft(spine,0x2b4359,[[.117,.173,.122],[.257,.18,.124],[.433,.222,.134],[.473,.206,.131],[.496,.163,.109]]);
    for(const q of [-1,1])for(let i=0;i<6;i++)oval(spine,0xe8d7ac,q*(.052+i*.006),.34+i*.026,-.129,.005,.005,.005,6);
  }
  if(!driver&&k%4===2){
   oval(spine,0x503329,0,.248,.143,.145,.202,.072);
   for(const q of [-1,1])band(spine,0x392a24,.254,.023,.018,.243,-.108,q*.136);
  }
  // Parametric head with continuous cheek, brow, socket, lip and jaw contours.
  const eyes=[],tone=new T.Color(skin),lip=tone.clone().lerp(new T.Color(0x843c36),.49);
  const jaw=(female?.93:1.02)*(.93+rand()*.14),wide=.91+rand()*.16;
  const smile=k%3===1?.004:k%3===2?-.001:0;
  const profile=[[.021,.016,.043,-.055],[.035,.049,.069,-.038],[.06,.073*jaw,.088,-.02],[.105,.087,.101,-.008],[.135,.091,.105,-.003],[.176,.093,.111,0],[.211,.09,.105,.005],[.251,.076,.088,.004],[.275,.05,.062,.004],[.286,.009,.014,.004]];
  const bell=(x,y,w,h)=>Math.exp(-(x*x/w/w+y*y/h/h));
  const facePoint=(y,a)=>{
    y=Math.max(profile[0][0],Math.min(profile[profile.length-1][0],y));
    const j=Math.max(1,profile.findIndex(p=>p[0]>=y)),lo=profile[j-1],hi=profile[j],f=(y-lo[0])/(hi[0]-lo[0]);
    const at=n=>lo[n]+(hi[n]-lo[n])*f,x=at(1)*Math.sin(a)*wide,X=Math.abs(x),front=Math.max(0,-Math.cos(a));
    const socket=bell(X-.036,y-.137,.025,.015),brow=bell(X-.038,y-.157,.036,.011);
    const cheek=bell(X-.051,y-.111,.026,.024),mouth=bell(x,y-.077,.043,.024);
    const z=at(3)+at(2)*Math.cos(a)+front*(.006*socket-.006*brow-.008*cheek-.006*mouth-.006*bell(x,y-.053,.026,.013));
    return [x,y,z,1+front*(.095*cheek-.22*socket-.16*bell(x,y-.096,.02,.006))];
  };
  const ny=street?10:lite?28:44,nx=street?12:lite?32:52,off=pos.length/3;
  const detailed=!street&&!helmet;
  const voice=bone(neck,0,.066,-.106);
  if(detailed){
    // The sculpt and its eyelid/mouth topology come from MakeHuman (CC0).
    const {p,i}=R.parts24('head').face,base=neck.userData.base;
    const cheek=.94+rand()*.12,nose=.93+rand()*.18;
    for(let j=0;j<p.length;j+=3){
      const u=-p[j],v=p[j+1],w=p[j+2],X=Math.abs(u);
      const noseMask=bell(u,v-6.93,.175,.205);
      const x=u*.108*wide*(1+(jaw-1)*bell(u,v-6.5,.89,.38)+(cheek-1)*bell(X-.49,v-6.95,.25,.3));
      const y=.136+(v-7.284)*.107+smile*bell(X-.19,v-6.61,.13,.13);
      const z=-(w-.6)*.114-(nose-1)*.088*noseMask;
      pos.push(base.x+x,base.y+y,base.z+z);
      const lipMask=w>1.455?bell(u,v-6.603,.236,.081):0;
      const gain=(.967+rand()*.066)*(1-.28*bell(X-.31,v-7.29,.23,.118)-.34*bell(X-.078,v-6.851,.066,.049)-.26*bell(u,v-6.59,.214,.018));
      const shade=tone.clone().lerp(lip,lipMask);
      if(w>1.24&&bell(X-.321,v-7.47,.212,.044)>.41)shade.multiplyScalar(.29);
      rgb.push(shade.r*gain,shade.g*gain,shade.b*gain);
      const bend=w>1.27&&v<6.594?bell(u,v-6.53,.32,.23):0;
      ids.push(neck.userData.index,voice.userData.index,0,0);weights.push(1-bend,bend,0,0);
    }
    for(const index of i)idx.push(index+off);
    root.userData.face24=true;
  }else for(let j=0;j<=ny;j++)for(let i=0;i<nx;i++){
    const [x,y,z,v]=facePoint(.021+.265*j/ny,2*pi*i/nx),base=neck.userData.base;
    pos.push(x+base.x,y+base.y,z+base.z);
    const gain=v*(.96+.075*rand());
    rgb.push(tone.r*gain,tone.g*gain,tone.b*gain);ids.push(neck.userData.index,0,0,0);weights.push(1,0,0,0);
    if(j){const u=off+(j-1)*nx+i,w=off+(j-1)*nx+(i+1)%nx;idx.push(u,w,u+nx,w,w+nx,u+nx)}
  }
  const style=k%6;
  loft(neck,hair,[[.192,.094*wide,.111,.003],[.215,.098*wide,.113,.004],[.253,.085,.101,.007],[.282,.06,.075,.006],[.297,.017,.024]]);
  oval(neck,hair,0,.177,.063,.09,.094,.059);
  if(female&&style===0)oval(neck,hair,0,.275,.092,.078,.078,.078);
  if(female&&style===2)for(let i=-6;i<=6;i++){
    const x=i*.015;oval(neck,hair,x,.122,.066-Math.abs(x)*.54,.014,.156+.015*rand(),.031,6);
  }
  if(!street&&!helmet&&(style===4||style===1||style===2)){
    for(let n=0;n<(lite?56:105);n++){
      const a=n*2.39996,h=rand()*.93,r=Math.sqrt(1-h*h),f=style===4?1.15:1;
      oval(neck,n%3?hair:0x2b201d,Math.sin(a)*r*.094*f,.207+h*.093*f,.006+Math.cos(a)*r*.108*f,.018,.023,.017,5);
    }
  }
  if(!female&&style===3)loft(neck,0x251917,[[.018,.025,.045,-.054],[.032,.056,.075,-.033],[.054,.073,.09,-.019],[.065,.078,.094,-.017]]);
  for(const q of [-1,1]){
   if(!detailed){oval(neck,skin,q*.09*wide,.122,0,.016,.029,.017);
   oval(neck,0x52291e,q*.101*wide,.124,-.007,.005,.017,.009);}
   if(female)oval(neck,0xe6af48,q*.096,.094,-.012,.005,.008,.006,6);
   const eye=bone(neck,q*.0334*wide,.136,detailed?-.074:-.101);
   eye.rotation.y=-q*.29;eyes.push(eye);
   if(detailed){
     oval(eye,0xbda292,0,0,0,.018,.0136,.0174);
     oval(eye,0x381b10,0,0,-.017,.0073,.0073,.0023);
     oval(eye,0x140d08,0,0,-.019,.0038,.0038,.0014);
     oval(eye,0xfff3e4,.0028,.0026,-.0204,.0011,.001,.0006,6);
   }else{
   oval(eye,0xe5d6c7,0,0,0,.017,.0062,.0047);
   oval(eye,0x34211b,0,0,-.003,.0059,.0059,.003);
   oval(eye,0x130e0c,0,0,-.005,.0031,.0031,.0018);
   if(!street)oval(eye,0xfff4dd,.002,.002,-.007,.0014,.0014,.001,5);
   for(let i=-4;i<=4;i++){
     const dx=i*.0041,z=-.105+.007*i/4;
     oval(neck,hair,q*(.035*wide+dx*1.32),.156+.003*Math.cos(i*.61),z-.001,.0048,.0029,.0026,5);
     if(!street)oval(neck,0x49261f,q*(.035*wide+dx),.137+.005*(1-i*i/16),z-.001,.0034,.0016,.002,5);
   }
   }
   if(!street&&k%5===3&&!helmet){
     for(let a=0;a<24;a++){
       const t=pi*a/12;
       oval(neck,0x201e21,q*(.036+.03*Math.cos(t)),.136+.019*Math.sin(t),-.115+.007*Math.cos(t),.0044,.003,.0025,5);
     }
     oval(neck,0x352f30,q*.005,.14,-.123,.007,.002,.002);
     oval(neck,0x241d1d,q*.076,.14,-.055,.003,.003,.061);
   }
   if(detailed)continue;
   oval(neck,skin,q*.012,.101,-.113,.009,.006,.008);
   oval(neck,0x321914,q*.009,.099,-.121,.004,.002,.002,6);
  }
  if(!detailed){loft(neck,skin,[[.098,.01,.01,-.112],[.105,.015,.016,-.115],[.111,.012,.014,-.115],[.14,.008,.011,-.105],[.158,.009,.009,-.101]]);
  for(let i=-5;i<=5;i++){
    const x=i*.0046,y=.077+(.003+smile)*Math.abs(i)/5,z=-.113+.005*i*i/25;
    oval(neck,lip,x,y+.002+Math.sin(Math.abs(i)*.85)*.001,z,.0047,.0038,.0039,6);
    oval(neck,lip,x,y-.003,z,.0043,.004,.0038,6);
    oval(neck,0x421f19,x,y,z-.0035,.004,.0008,.001,5);
  }
  }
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
   oval(elbow,skin,0,-.286,-.008,.03,.048,.04);
   for(let digit=0;digit<4;digit++)oval(elbow,skin,.004,-.333,-.035+digit*.018,.014,.032+.007*Math.sin(digit),.009,6);
   oval(elbow,skin,-q*.022,-.286,-.046,.015,.037,.016,6);
   if(q<0)band(elbow,0x242831,-.232,.038,.037,.022);
   limbs.push({leg,knee,arm,elbow,q});
  }
  const phone=bone(limbs[1].elbow,0,-.311,-.05);
  if(!driver&&!helmet&&k%2){
    band(phone,0x162029,-.071,.052,.012,.142);
    band(phone,0x83acc1,-.061,.045,.006,.119,.008);
  }
  if(!driver&&!helmet&&k%6===4){
    const bag=bone(hip,-.307,-.591,.095);
    band(bag,0x613822,-.188,.139,.118,.373);
    for(const q of [-1,1])band(bag,0x233241,.161,.008,.009,.279,0,q*.064);
    band(bag,0x191e24,.416,.083,.014,.028);
    for(const q of [-1,1])oval(bag,0x141719,.073*q,-.202,.05,.026,.027,.023);
    root.userData.case24=bag.userData.index;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));geo.computeVertexNormals();
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.76});
  if(detailed){
    cloth.emissive.setHex(0x190d09);
    cloth.emissiveIntensity=.29;
  }
  if(!street)cloth.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 suit22;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n suit22=position;');
    shader.fragmentShader='varying vec3 suit22;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(suit22.y>.92&&suit22.y<1.38){
        float crease=sin(128.*suit22.y+sin(24.*suit22.x)*2.+suit22.z*5.);
        float weave=sin(suit22.x*650.)*sin(suit22.y*540.);
        diffuseColor.rgb*=.96+.042*weave+.064*crease;
      }`);
  };
  const mesh=new T.SkinnedMesh(geo,cloth);
  mesh.add(hip);const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);mesh.frustumCulled=false;
  geo.addEventListener('dispose',()=>skeleton.dispose());mesh.castShadow=true;
  root.add(mesh);parent.add(root);mesh.scale.set(build,scale,1);
  const a={root,pose(t,s,walk=0,reach=0,wave=0,put=0,turn=0,pedal=0){
   const blink=Math.max(.028,Math.min(1,Math.abs(Math.sin((t+k*1.33)*(.7+.03*(k%5))))*13));
   voice.position.y=.066-(reach>.2||wave>.1?.0036*Math.abs(Math.sin(t*11+k)):0);
   eyes.forEach(e=>{
     e.scale.y=blink;
     e.rotation.x=s>.97&&!driver&&k%2?-.12:.045*Math.sin(t*1.3+k);
     e.rotation.y=-Math.sign(e.position.x)*(detailed?.13:.29)+.083*Math.sin(t*1.77+k);
   });
   if(root.userData.case24)bones[root.userData.case24].scale.setScalar(walk&&s<.05&&!reach?1:.001);
   const stride=Math.sin((6.85+(k%5)*.19)*t+.74*k)*walk;
   const read=!driver&&!helmet&&s>.97&&k%2&&Math.sin(.48*t+k)>.12;
   hip.position.y=.855+.035*Math.abs(stride)+s*(.86/scale-.855);
   spine.rotation.set(-.09*walk-.22*reach-.14*s*Number(helmet)+.014*Math.sin(t*2+k),.084*stride,.03*stride);
   const glance=driver?0:.41*Math.pow(Math.max(0,Math.cos(.63*t+1.4*k)),6)*(k%3?1:-1);
   neck.rotation.set(read?-.24:-.043*s,read?.09:.18*Math.sin(.86*t+k)+turn*.25+glance,.028*Math.cos(1.14*t+k));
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
