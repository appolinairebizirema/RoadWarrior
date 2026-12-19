// Six hand-shaped shells in metres. All silhouettes and lighting patterns
// here are local geometry, with no manufacturer emblems or external calls.
(function(R,T){
'use strict';
const black=0x0b1019,alloy=0xa5afbd,red=0xff1230,ice=0xd2f8ff,pi=Math.PI;
const profiles=[
 // half length, half width, belt, roof, windshield foot, roof edge, rear pillar, deck break, arch, wheel scale
 [2.36, .97,.966,1.401,-1.19,-.37,.62,1.66,1.408,1],
 [2.275,1,.833,1.236,-1.33,-.429,.56,1.592,1.348,.97],
 [2.295,1.046,.87,1.245,-1.375,-.398,.58,1.57,1.391,1.04],
 [2.53,1.023,1.197,1.89,-1.28,-.788,1.858,2.23,1.554,1.203],
 [2.796,1.01,1.168,1.626,-1.219,-.561,1.168,1.86,1.734,1.085],
 [2.37,1.009,1.238,1.976,-1.106,-.866,2.072,2.249,1.445,1.206]
];
function line(b,col,pts,r=.014){
 const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
 b.put(new T.TubeGeometry(path,Math.max(6,pts.length*3),r,6,false),col);
}
function tag(root,text,x,y,z,w=.581,h=.135,col='#ffc143'){
 const map=R.paintTexture(384,90,c=>{
   c.fillStyle=col;c.fillRect(0,0,384,90);c.fillStyle='#0d141f';c.font='bold 57px sans-serif';
   c.textAlign='center';c.fillText(text,192,66,350);
 });
 map.userData.plate=true;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
 m.position.set(x,y,z);root.add(m);return m;
}
function make(id,s,jeep=false){
 const group=new T.Group(),body=new T.Group();group.add(body);
 group.userData={body,realistic:true};
 const u=body.userData;
 const [l,w,b,h,n,a,r,k,ax,ws]=jeep?[2.201,.994,1.206,1.89,-1.078,-.812,1.963,2.09,1.388,1.245]:profiles[id-6],suv=id===9||id===11,fast=id===7||id===8;
 const col=jeep?0xf1a331:R.palette[s.paint]??R.cars[id][5];
 const roof=jeep||id===9?black:id===10?0x9799ac:col;
 const dark=new R.Batch(),skin=new R.Batch(),glass=new R.Batch(),light=new R.Batch(),accent=new R.Batch(),rev=new R.Batch();
 const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:39});
 const lamp=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide});
 Object.assign(u,{wheels:[],inside:[],brakes:[],jets:[],doors:[],head:lamp(ice),tail:lamp(red),signal:lamp(0xffae0a)});
 u.coat=R.lacquer(col,s.pattern);u.glass=R.lacquer([0x31465f,0x0c111c,0x24505c][s.tint],0,true);
 const bell=x=>Math.exp(-x*x),mix=(x,y,v)=>x+(y-x)*v,wide=z=>w*(1-(suv?.025:fast?.14:.077)*Math.pow(Math.abs(z/l),6)-(fast?.046:.015)*bell(z));
 const top=z=>b-(fast?.377:suv?.044:.144)*Math.pow(Math.max(0,-z/l),4)-.043*Math.pow(Math.max(0,z/l),4);
 const bottom=suv?.287:.165,wy=.37*ws,arch=.404*ws;
 const skirt=z=>{const d=Math.abs(Math.abs(z)-ax);return d<=arch?wy+Math.sqrt(Math.max(0,arch*arch-d*d)):bottom};
 const hood=(z,x)=>{
   const hump=bell((Math.abs(z)-ax)/.56);
   return [wide(z)*x,top(z)+.04*(1-x*x)+(.046+.1*fast)*hump*x*x,z];
 };
 const skinAt=(z,q,t)=>{
   const hi=hood(z,q)[1],lo=skirt(z);
   return [q*(wide(z)+.022*Math.sin(pi*t)-.048*bell((t-.2)/.24)),mix(lo,hi,t),z];
 };
 const patch=R.bodyPatch;
 const doorFront=n+.065,doorEnd=fast?.71:.352;
 // Separate waist, hood and deck panels leave an aperture for the cockpit.
 for(const [start,end] of [[-l,n],[k,l]])patch(skin,col,28,26,(x,t)=>hood(mix(start,end,x),2*t-1));
 const rw=w*(suv?.909:fast?.706:.787);
 const roofAt=(x,z)=>[rw*x,h-.038*x*x-(suv?.014:.049)*Math.pow((z-(a+r)*.5)/((r-a)*.5),2),z];
 patch(jeep||id===9||id===10?accent:skin,roof,24,14,(u,v)=>roofAt(2*u-1,mix(a,r,v)));
 for(const [z1,z2] of [[n,a],[k,r]]){
   const pane=(x,t)=>{
     const bot=hood(z1,x*.995),end=roofAt(x,z2);
     return bot.map((p,i)=>mix(p,end[i],t)+(i===1?.036*Math.sin(pi*t)*(1-x*x):0));
   };
   patch(glass,0x22334a,28,12,(u,v)=>pane(2*u-1,v));
   for(const q of [-1,1])line(accent,roof,[pane(q,0),pane(q,.5),pane(q,1)],suv?.053:.044);
 }
 // Painted end caps with continuous shoulder radii.
 for(const q of [-1,1]){
   patch(skin,col,32,10,(u,t)=>{
     const x=2*u-1,z=q*l;
     return [x*wide(z)*(1-.044*(1-t)),mix(bottom,hood(z,x)[1],t),z+q*.032*(1-x*x)*Math.sin(pi*t)];
   });
   const door=new T.Group();body.add(door);u.doors.push(door);door.position.set(q*wide(doorFront),b,doorFront);
   const local=p=>[p[0]-door.position.x,p[1]-b,p[2]-doorFront];
   const ds=new R.Batch(),dg=new R.Batch(),dt=new R.Batch();
   const cuts=[-l,-ax-arch-.001,-ax-arch,-ax+arch,-ax+arch+.001,doorFront,doorEnd,ax-arch-.001,ax-arch,ax+arch,ax+arch+.001,l].sort((x,y)=>x-y);
   for(let j=1;j<cuts.length;j++){
     const lo=cuts[j-1],hi=cuts[j],move=lo>=doorFront&&hi<=doorEnd;
     patch(move?ds:skin,col,Math.ceil((hi-lo)*32)+1,7,(x,t)=>{
       const pt=skinAt(mix(lo,hi,x),q,t);
       return move?local(pt):pt;
     });
   }
   for(const z of [-ax,ax]){
     const wheel=R.alloyWheel(body,q,z,s.rims);wheel.position.set(q*(w-.097),wy,z);wheel.scale.setScalar(ws);u.wheels.push(wheel);
     const archpts=Array.from({length:19},(_,i)=>{
       const t=i*pi/18,Z=z+arch*Math.cos(t);
       return [q*(wide(Z)+.007),wy+arch*Math.sin(t),Z];
     });
     line(accent,suv?black:col,archpts,suv?.031:.013);
     dark.cyl(0x12151d,q*(w-.225),wy,z,arch,.058,0,0,pi/2);
   }
   const seam=doorEnd-(suv?.02:.063);
   const A=hood(n,q),B=roofAt(q,a),C=roofAt(q,r),D=hood(k,q);
   const F=hood(doorEnd,q),E=roofAt(q,seam);
   dg.quad(black,local(A),local(B),local(E),local(F));
   glass.quad(black,F,E,C,D);
   line(dt,black,[local(E),local(F)],.021);
   line(dt,suv?black:alloy,[local(B),local(E)],.016);
   line(dt,id===10?alloy:0x151f2a,[local(A),local(F)],.019);
   if(suv||id===10)line(accent,black,[roofAt(q,r*.62),hood(k*.61,q)],.05);
   dt.box(alloy,.024*q,-.096,doorEnd-doorFront-.161,.04,.032,.177);
   dt.box(black,.082*q,.057,.113,.19,.037,.047,0,.23*q);
   dt.leaf(id===10?alloy:col,.176*q,.106,.127,.15,.074,.091);
   dt.leaf(0x90b4c9,.176*q,.108,.173,.13,.054,.04);
   ds.add(door,u.coat);dg.add(door,u.glass);dt.add(door,metal);
   dark.box(black,.43*q,.57,.163,.524,.59,.27,-.152);
   dark.leaf(black,.43*q,.923,.235,.185,.17,.101);
   dark.box(black,.43*q,.42,-.142,.542,.139,.61);
   accent.box(id===10?alloy:black,q*(w-.04),bottom+.031,0,.121,.079,ax*2-2*arch);
   const rz=l+.045,fy=top(-l)-.105;
   if(jeep){
     // Squared tail lamps, round LED rings and raised fender flares.
     dark.box(black,.787*q,.887,rz,.239,.289,.121);
     light.box(red,.787*q,.909,rz+.065,.181,.193,.028);
     light.box(ice,.787*q,.88,rz+.083,.14,.035,.033);
     dark.cyl(black,q*.625,.898,-l-.063,.171,.115,pi/2);
     light.put(new T.TorusGeometry(.119,.016,8,32),ice,q*.625,.898,-l-.127);
     accent.cyl(alloy,q*.625,.898,-l-.12,.068,.032,pi/2);
     for(const sign of [-1,1]){
       const Z=sign*ax;
       accent.box(black,q*1.014,.994,Z,.226,.109,.948);
       for(const side of [-1,1])accent.box(black,q*1.014,.845,Z+side*.56,.224,.345,.111,-side*.63);
     }
     dark.box(black,.946*q,.698,.073,.16,.1,1.465);
     for(const Z of [-.712,.358])for(const y of [.717,1.06])
       accent.box(col,q*1.014,y,Z,.032,.059,.128);
     accent.box(black,q*.635,h+.011,.476,.067,.095,2.38);
   }else if(id===7){
     dark.cyl(black,q*.694,.661,rz,.167,.061,pi/2);
     light.put(new T.TorusGeometry(.108,.024,8,24),red,q*.694,.661,rz+.035);
     for(let j=0;j<3;j++)dark.box(black,q*.591,.534+j*.051,rz,.286,.024,.02);
     for(let j=0;j<4;j++)light.box(ice,q*(.702+.026*j),.54+.044*j,-l+.047*j,.095,.017,.032);
     accent.box(black,q*.562,.324,-l,.50,.156,.067);
   }else if(id===8){
     line(light,red,[[0,.721,rz],[q*.467,.724,rz],[q*.846,.739,rz]],.018);
     line(accent,alloy,[[q*w,b*.40,-.592],[q*(w+.046),.399,.52],[q*(w+.05),.694,.983],[q*.846,1.051,.863],[q*.75,1.174,.15]],.04);
     for(let j=0;j<4;j++)light.box(ice,q*(.524+.091*j),fy+.043,-l-.03,.065,.041,.035);
   }else if(id===6){
     dark.box(black,q*.168,.459,-l-.026,.322,.512,.094);
     for(let j=0;j<7;j++)accent.box(0x434957,q*(.036+.043*j),.47,-l-.078,.013,.455,.02);
     line(light,red,[[q*.374,.829,rz],[q*.578,.768,rz],[q*.819,.763,rz],[q*.875,.809,rz]],.027);
     for(const m of [.49,.714])line(light,ice,[[q*m,fy+.08,-l-.041],[q*(m+.049),fy,-l-.042],[q*(m+.128),fy,-l-.042]],.019);
     accent.box(black,q*.679,.367,-l,.345,.191,.068);
   }else if(id===9){
     dark.box(black,0,1.04,rz-.025,1.879,.177,.039);
     dark.box(black,.892*q,.788,rz,.082,.644,.074);
     light.box(red,q*.892,.827,rz+.044,.035,.469,.027);
     light.box(ice,q*.662,fy,-l-.018,.461,.066,.084);
     accent.box(black,q*.356,h+.046,.60,.027,.028,2.06);
   }else if(id===10){
     dark.box(black,q*.829,.884,rz,.208,.329,.073);
     light.box(red,q*.829,.884,rz+.045,.147,.266,.03);
     light.box(ice,q*.652,fy,-l-.038,.442,.086,.08);
     accent.box(alloy,q*.393,.732,-l-.045,.046,.755,.06);
   }else{
     dark.box(black,q*.751,.44,rz,.407,.163,.075);
     light.box(red,q*.76,.44,rz+.041,.353,.073,.035);
     dark.cyl(black,.709*q,fy,-l,.195,.098,pi/2);
     light.put(new T.TorusGeometry(.142,.017,6,32),ice,q*.709,fy,-l-.062);
     accent.box(black,q*(w+.023),.77,0,.045,.074,4.421);
   }
   if(!jeep&&(id>=9||id===8)){
     const size=id===8?.265:id===10?.396:.44;
     dark.box(black,q*size*.5,fy*.725,-l-.039,size,.54,.075);
     for(let j=0;j<8;j++)accent.box(id===10?alloy:0x69717a,q*size*(j+.39)/8,fy*.725,-l-.083,.014,.493,.014);
   }
   const m=id===7?.139:.703;
   for(let i=0;i<(id===6?2:1);i++){
     dark.cyl(alloy,q*(m-i*.158),bottom+.108,rz,.084,.127,pi/2);
     dark.cyl(black,q*(m-i*.158),bottom+.108,rz+.014,.068,.113,pi/2);
   }
   const jet=R.glow(body,0x59bfff,q*m,bottom+.108,l+.163,.52,.44,1);
   jet.visible=false;u.jets.push(jet);
   u.brakes.push(R.glow(body,red,q*.741,(jeep?.893:id===11?.44:b-.173),l+.101,.68,.344,.48));
   rev.box(0xf3ffff,q*.436,b-.258,rz,.172,.039,.059);
 }
 dark.box(black,0,.301,0,1.689,.168,l*1.835);
 if(jeep){
   for(let i=-3;i<=3;i++)dark.box(black,i*.128,.87,-l-.059,.081,.446,.062);
   for(const q of [-1,1])dark.box(black,0,.446,q*(l+.052),2.02,.203,.199);
   dark.cyl(black,0,1.12,l+.195,.457,.313,pi/2);
   accent.cyl(0x434952,0,1.12,l+.354,.268,.028,pi/2);
   accent.put(new T.TorusGeometry(.243,.016,6,36),alloy,0,1.12,l+.379);
   for(let j=0;j<8;j++){
     const t=j*pi/4;
     dark.cyl(black,Math.cos(t)*.158,1.12+Math.sin(t)*.158,l+.369,.048,.025,pi/2);
   }
   for(let j=0;j<32;j++){
     const t=j*pi/16;
     dark.box(0x28292d,Math.cos(t)*.454,1.12+Math.sin(t)*.454,l+.195,.032,.054,.32,0,0,t);
   }
   for(const z of [-.225,.048,.322,.597,.871,1.145,1.42])accent.box(black,0,h+.066,z,1.42,.058,.059);
 }else if(id===11){
   dark.cyl(black,0,1.165,2.36,.433,.364,pi/2);
   accent.cyl(col,0,1.165,2.545,.383,.038,pi/2);
   accent.put(new T.TorusGeometry(.383,.023,8,42),alloy,0,1.165,2.569);
 }
 if(id===7)dark.cyl(black,0,bottom+.121,l+.062,.107,.12,pi/2);
 if(!jeep&&(s.spoiler&&id<9||suv)){
   const z=suv?k:l-.195,y=suv?h-.043:top(l)+(s.spoiler===2?.25:.081);
   accent.box(black,0,y,z,w*1.72,.051,.245,-.09);
   if(!suv)for(let q of [-1,1])dark.box(black,q*.581,(y+top(l))*.5,z,.051,y-top(l),.09);
 }
 dark.box(black,0,.51,-.771,1.718,.371,.28);
 accent.box(black,0,bottom,-l,1.828,.061,.119);
 if(id===9||id===10)accent.box(alloy,0,b-.048,l+.026,1.705,.022,.037);
 const plateY=jeep?.456:id===11?.547:id===9?.739:b-.353;
 dark.box(black,0,plateY,l+.021,.643,.186,.063);tag(body,s.plate,0,plateY,l+(jeep?.159:.06));
 skin.add(body,u.coat);glass.add(body,u.glass);dark.add(body,metal);accent.add(body,R.shell);
 u.signature=light.add(body,R.light);u.reverseLights=rev.add(body,R.light);u.reverseLights.visible=false;
 new R.Batch().box(ice,0,b-.191,-l-.07,.194,.032,.021).add(body,u.head);
 new R.Batch().box(red,0,h-.104,k,.377,.022,.026).add(body,u.tail);
 R.glow(group,0x000000,0,.048,0,5.23,8.61,.94,true).material.blending=T.NormalBlending;
 if(s.neon)R.glow(group,[0,0x079fff,0xff1571,0x48ff54][s.neon],0,.05,0,4.1,7.2,.27,true);
 return group;
}
function contractCar(g,s){
 if(!g||!g.job)return;
 if(g.trail)return g.wrangler?make(11,{...s,plate:'WRANGLER',pattern:0,neon:0},true):null;
 const kind=g.job,large=kind==='bus'||kind==='delivery';
 if(large){
   const group=new T.Group(),body=R.fleet(1,kind==='bus'?'bus':'truck');
   group.add(body);group.userData.body=body;
   Object.assign(body.userData,{wheels:[],brakes:[],jets:[]});
   tag(body,kind==='bus'?'KIGALI  •  10':'APPO EXPRESS',0,kind==='bus'?2.71:1.947,kind==='bus'?4.16:3.183,1.575,.332,kind==='bus'?'#ffc238':'#e3ecf6');
   return group;
 }
 const group=make(6,{...s,paint:kind==='taxi'?2:5,pattern:0,neon:0,plate:g.vehicleName});
 const body=group.userData.body,b=new R.Batch();
 b.box(black,0,1.417,.156,.945,.065,.262);
 if(kind==='taxi'){
   b.box(0xffc129,0,1.532,.156,.633,.194,.181);
   tag(body,'TAXI',0,1.533,.257,.594,.169);
   for(let q of [-1,1])for(let i=0;i<16;i++)b.box(black,.985*q,.704-.077*(i%2),i*.086-.815,.025,.073,.087);
 }else{
   b.box(0x12375c,0,.708,2.398,1.804,.137,.043);
   tag(body,'POLICE',0,.708,2.425,.58,.128,'#f3f7ff');
   body.userData.beacons=[-1,1].map(q=>{
     const mat=new T.MeshBasicMaterial({color:q<0?0x177bff:0xff1221});
     return new R.Batch().box(0xffffff,q*.246,1.5,.158,.453,.112,.235).add(body,mat);
   });
 }
 b.add(body,R.solid);return group;
}
R.coachwork=make;R.contractCar=contractCar;
})(RW,THREE);
