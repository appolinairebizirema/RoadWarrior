// City coach. Z is aft. Each end is lofted through its belt, shoulders and roof.
(function(R,T){
const pi=Math.PI;
R.coach20=function(body,j,wheel){
 const d=body.userData,paint=d.paint,envMap=V13.maps.pano13?.value??null;
 const metal=(color,roughness=.34,metalness=.29)=>new T.MeshStandardMaterial({color,roughness,metalness,envMap,side:T.DoubleSide});
 const ink=metal(0x101923),trim=metal(0x303c48),ivory=metal(0xe8f1ee),silver=metal(0xc1ccd2,.21,.76);
 const glass=new T.MeshPhysicalMaterial({color:0x224255,transparent:true,opacity:.59,depthWrite:false,side:T.DoubleSide,metalness:.38,roughness:.11,clearcoat:1,envMap,envMapIntensity:1.3});
 for(const mat of [glass,paint]){
   mat.onBeforeCompile=program=>{
     program.uniforms.scene22=R.rig.probeMap;
     program.uniforms.mix22=R.rig.probeMix;
     program.uniforms.water22=R.rig.surfaceWater;
     program.fragmentShader='uniform samplerCube scene22; uniform float mix22,water22;\n'+program.fragmentShader.replace('#include <output_fragment>',`
       vec3 sight22=normalize(vViewPosition);
       float glint22=pow(1.-abs(clamp(dot(normal,sight22),-1.,1.)),3.);
       if(mix22>.01){
         vec3 reflected22=reflect(-sight22,normal)*mat3(viewMatrix);
         outgoingLight=mix(outgoingLight,textureCube(scene22,reflected22).rgb,mix22*(.13+.62*glint22+.085*water22));
       }
       #include <output_fragment>`);
   };
 }
 paint.side=T.DoubleSide;paint.clearcoat=1;paint.clearcoatRoughness=.12;
 const light=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const led=light(0xff2220),white=light(0xfff8dc),amber=light(0xffa126),turn=[light(0xff890a),light(0xff890a)],reverse=light(0xebffff);
 const ext=d.ext24=window.mobile16?0:3.51;
 const b=new R.Batch(),lit=new R.Batch();
 function add(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
 const part=(mat,geo,x,y,z,p=body)=>add(p,new T.Mesh(geo,mat),x,y,z);
 function box(mat,x,y,z,w,h,l,p){return part(mat,new T.BoxGeometry(w,h,l),x,y,z,p)}
 function panel(mat,x,y,z,w,h,r,depth=.03,p){
   const s=new T.Shape(),a=w/2,c=h/2;
   s.moveTo(r-a,-c);s.lineTo(a-r,-c);s.quadraticCurveTo(a,-c,a,r-c);
   s.lineTo(a,c-r);s.quadraticCurveTo(a,c,a-r,c);s.lineTo(r-a,c);
   s.quadraticCurveTo(-a,c,-a,c-r);s.lineTo(-a,r-c);s.quadraticCurveTo(-a,-c,r-a,-c);
   const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:6});
   geo.center();return part(mat,geo,x,y,z,p);
 }
 function line(mat,points,r){
   return part(mat,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),points.length*4,r,7,false),0,0,0);
 }
 function label(str,w,h,y,z,bg,fg,size,x=0){
   const tex=R.paintTexture(1024,160,c=>{
     c.fillStyle=bg;c.fillRect(0,0,1024,160);c.fillStyle=fg;c.textAlign='center';
     c.font='bold '+size+'px sans-serif';c.fillText(str,512,80+size*.34,975);
     if(size===112){c.fillStyle='#00000066';for(let a=0;a<160;a+=6)c.fillRect(0,a,1024,1)}
   });tex.userData.plate=true;
   const mat=light(0xffffff);mat.map=tex;
   const o=part(mat,new T.PlaneGeometry(w,h),x,y,z);if(z<0)o.rotation.y=pi;return o;
 }
 const route=(j.line27?(j.number29||'27'):j.to>=0?101+j.to:'GPS')+'   '+(R.network15.names[j.to]||'KIGALI').split(' - ')[0].toUpperCase();
 box(ink,0,.35,ext/2,2.02,.25,7.85+ext);
 box(ink,0,.265,3.49+ext,2.114,.223,1.083);
 box(trim,0,.226,4.045+ext,2.07,.129,.102);
 for(const q of [-1,1]){
   if(q<0)box(ink,.941*q,.251,3.102+ext,.413,.389,.14);
   box(ink,.893*q,.458,2.51+ext,.292,.782,.698);
   const stripe=label(j.line27?'K I G A L I    •    '+(j.number29||27):'K I G A L I    •    2 4',2.27,.283,.84,.23,'#073746','#ffffff',88,q*1.213);
   stripe.rotation.y=q*pi/2;
   line(silver,[[q*1.21,1.087,1.51],[q*1.21,1.054,2.11],[q*1.21,1.035,2.79],[q*1.21,.76,3.14]],.024);
 }
 box(trim,0,.498,ext/2,2.36,.084,7.82+ext);
 box(ivory,0,3.025,ext/2,2.13,.119,7.89+ext);
 R.shell24(body,{paint,glass,ink,ivory,silver,
   fabric:metal(0x145876,.89,.01),welt:metal(0x4eaeb5,.73,.02),trim:metal(0x192f42,.75,.06)});
 if(j.line27){
   // Low-profile roof ventilation, radiator slats and reflective edge tape.
   b.box(0xe4e7df,0,3.17,ext*.5+.35,1.73,.17,2.34);
   for(let k=0;k<14;k++)b.box(0x263d48,0,3.26,ext*.5-.53+k*.134,1.37,.016,.069);
   for(let q of [-1,1]){
     for(let k=0;k<6;k++)b.box(0x122633,q*.586,.816+k*.053,4.205+ext,.51,.028,.027);
     for(let k=0;k<3;k++)lit.box(k%2?0xffe5aa:0xe45131,q*(.64+.16*k),.39,4.219+ext,.148,.055,.026);
   }
 }
 for(const q of [-1,1]){
   const aft=q>0?ext:0;
   panel(ink,0,2.764,q*4.137+aft,2.1,.368,.105,.096);
   label(route,1.89,.27,2.766,q*4.19+aft,'#080d11','#ffb632',112);
   panel(ink,0,.505,q*4.241+aft,.72,.21,.048);
   label('RW   RAB  524  B',.636,.144,.505,q*4.26+aft,q>0?'#ffbe27':'#eaf1f4','#06131e',108);
   for(const s of [-1,1]){
     b.box(0x131e27,s*1.14,2.09,q*3.919+aft,.13,1.71,.18);
     b.box(0x131e27,s*1.09,2.08,q*3.987+aft,.087,1.7,.107);
     lit.box(0xffb836,.91*s,2.972,4.006*q+aft,.117,.034,.043);
   }
 }
 // The front entrance sits ahead of the axle. Skirt panels include real arch cut-outs.
 for(const q of [-1,1]){
   const begin=q<0?-3.94:-2.82,end=(q<0?3.94:3.07)+ext;
   for(const z of [-2.16,2.51+ext]){
     wheel(q*1.059,.465,z,.46);
     const hub=d.wheels.at(-1),hubBatch=new R.Batch();
     for(let i=0;i<44;i++){
       const angle=i*pi/22;
       hubBatch.box(0x1a1c20,0,.454*Math.cos(angle),.454*Math.sin(angle),.193,.013,.032,angle);
     }
     hubBatch.cyl(0x5b6066,q*.123,0,0,.268,.023,0,0,pi/2);
     hubBatch.cyl(0xb1bbc3,q*.143,0,0,.245,.061,0,0,pi/2);
     for(let k=0;k<10;k++){
       const a=k*pi/5;
       for(const [r,c,radius] of [[.194,0x17222a,.034],[.096,0xe2e8ef,.013]])hubBatch.cyl(c,q*.179,Math.sin(a)*r,Math.cos(a)*r,radius,.019,0,0,pi/2);
     }
     hubBatch.add(hub,R.solid);
     line(ink,Array.from({length:17},(_,i)=>[1.191*q,.463+.536*Math.sin(i*pi/16),z+.536*Math.cos(i*pi/16)]),.033);
     b.box(0x141a20,q*.991,.273,z+.56,.352,.38,.047);
   }
   const mid=(begin+end)/2,len=end-begin;
   const panes=ext?9:6;
   for(const [y,h,col] of [[1.4,.124,0x0a1520],[1.244,.155,0xe8f3ea],[1.127,.044,0xf9ba2b],[2.773,.26,0x101b24],[2.998,.185,0xeaf1f1],[2.444,.039,0x121924]])b.box(col,q*1.19,y,mid,.034,h,len);
   for(let i=0;i<=panes;i++)b.box(0x101a21,1.181*q,2.05,begin+i*len/panes,.069,1.48,.072);
   for(let i=-1;i<=(ext?4:1);i++){
     b.box(0x153039,q*1.195,.692,i*1.14,.012,.708,.017);
     b.box(0x172733,q*1.198,.943,i*1.14+.24,.016,.042,.147);
   }
   if(q<0)for(let k=0;k<8;k++)b.box(0x17272f,q*1.196,.55+k*.066,3.485+ext,.018,.035,.702);
   for(let z of [-2.8,0,3.63+ext])lit.box(0xff9e22,q*1.204,.433,z,.017,.048,.151);
   // Wheel arch rub strips, side marker lights and tinted opening vents
   for(let i=0;i<panes;i++){
     const a=begin+len*(i+.5)/panes;
     b.box(0x304456,q*1.189,2.555,a,.017,.034,len/panes-.065);
     b.box(0x899499,q*1.196,2.515,a,.014,.021,.159);
     if(Math.min(Math.abs(a+2.16),Math.abs(a-2.51-ext))>.6)lit.box(0xffbc4c,q*1.201,.535,a,.032,.029,.101);
   }
   for(let t=begin+.124;t<end-.1;t+=.33)b.box(0x9bb9b8,1.204*q,1.31,t,.014,.017,.018);
   // Interior
   for(let k=0;k<(window.mobile16?5:12);k++){
     const z=-1.62+k*(window.mobile16?1.052:.702);
     for(const col of [.464,.918]){
       const x=q*col;
       b.box(0x222e3b,x,.714,z,.087,.355,.231);
       // Seams and grab handles sit on the GLB cushions.
       for(let stitch=0;stitch<4;stitch++)b.box(0x4799a8,x,1.09+stitch*.087,z+.112+stitch*.007,.298,.006,.008);
       b.box(0xf4b93a,x,1.665,z+.268,.22,.02,.027);
       for(const side of [-1,1])b.box(0xf4b93a,x+side*.107,1.631,z+.268,.021,.07,.027);
     }
     b.cyl(0xffb527,q*.263,1.957,z+.267,.017,1.314);
     b.box(0xf8af32,q*.255,2.449,z-.18,.026,.222,.028);
     b.box(0xffbd37,q*.255,2.324,z-.18,.03,.031,.157);
   }
   b.box(0xfabc2f,q*.26,2.56,.35+ext/2,.046,.048,6.13+ext);
   b.box(0x9cabac,q*.894,2.624,.31+ext/2,.451,.073,6.58+ext);
   for(let i=0;i<(ext?47:30);i++)b.box(0x2b404a,q*.88,2.581,-2.63+i*.206,.278,.016,.054);
   lit.box(0xfffce2,q*.685,2.944,.23+ext/2,.084,.022,6.63+ext);
   line(ink,[[q*1.07,2.73,-3.917],[q*1.431,2.7,-4.19],[q*1.42,2.42,-4.23]],.036);
   panel(ink,1.42*q,2.231,-4.236,.235,.512,.096,.174);
   panel(silver,1.42*q,2.231,-4.138,.191,.431,.069);
 }
 // Sliding rear exit in its own opening behind the rear axle.
 d.exit23=add(body,new T.Group(),1.18,0,3.5+ext);
 box(ink,0,.571,0,.052,.61,.854,d.exit23);
 box(glass,0,1.857,0,.041,1.979,.84,d.exit23);
 for(const q of [-1,1]){
   box(ink,0,1.609,q*.403,.064,2.66,.043,d.exit23);
   box(amber,-.079,1.36,q*.307,.036,.936,.04,d.exit23);
 }
 box(amber,0,.442,0,.07,.056,.849,d.exit23);
 box(trim,1.19,.258,3.5+ext,.246,.086,.87);
 const exitSign=label('EXIT',.73,.151,2.926,3.5+ext,'#053b31','#f0fff7',103,1.227);
 exitSign.rotation.y=pi/2;
 d.gate=add(body,new T.Group(),1.18,0,-3.92);
 d.second21=add(body,new T.Group(),1.18,0,-3.37);
 for(const door of [d.gate,d.second21]){
   box(ink,0,.529,.275,.056,.488,.55,door);
   box(glass,0,1.83,.275,.038,2.143,.55,door);
   for(const z of [.019,.524])box(ink,0,1.617,z,.072,2.61,.04,door);
   box(amber,0,.481,.275,.063,.042,.55,door);
   box(silver,-.064,1.45,.216,.036,.7,.038,door);
 }
 panel(trim,.704,1.385,-2.799,.226,.299,.047,.106);
 b.cyl(0x343835,.704,.952,-2.799,.032,.854);
 panel(ink,.704,1.429,-2.858,.183,.103,.019);
 lit.box(0x36ffe2,.704,1.434,-2.88,.128,.028,.01);
 b.box(0xffba31,1.212,.327,-3.37,.164,.059,1.1);
 b.box(0x272d30,1.194,.257,-3.37,.211,.084,1.1);
 b.box(0x1a222c,0,2.51,4.152+ext,.139,.092,.076);
 b.cyl(0x657584,0,2.51,4.203+ext,.031,.068,pi/2);
 b.cyl(0x10171c,0,2.51,4.241+ext,.019,.024,pi/2);
 b.cyl(0x82939b,-.791,.221,4.14+ext,.078,.243,pi/2);
 b.cyl(0x091118,-.791,.221,4.267+ext,.061,.017,pi/2);
 for(const q of [-1,1]){
   line(ivory,[[q*1.205,.516,.44],[q*1.205,.613,1.44],[q*1.205,1.105,2.01],[q*1.205,1.22,3.14]],.051);
   line(amber,[[q*1.206,.435,.44],[q*1.206,.512,1.44],[q*1.206,1.033,2.01],[q*1.206,1.151,3.14]],.025);
   line(led,[[q*1.053,1.25,4.195+ext],[q*1.042,1.549,4.189+ext],[q*.883,1.602,4.169+ext],[q*.639,1.553,4.173+ext]],.018);
   b.box(0x253038,q*.701,1.27,4.17+ext,.174,.046,.04);
 }
 // Recessed engine grille, polished blade and wraparound running lights.
 panel(ink,0,1.392,4.16+ext,2.015,.352,.137,.058);
 label('K I G A L I    •    T R A N S I T',1.346,.168,1.398,4.196+ext,'#101a23','#e2eef3',72);
 panel(trim,0,.927,4.164+ext,1.545,.528,.095,.053);
 panel(ink,0,.925,4.196+ext,1.468,.453,.069);
 for(let i=0;i<9;i++)b.box(0x596572,0,.738+i*.047,4.215+ext,1.378,.014,.018);
 for(let i=-3;i<=3;i++)b.box(0x172531,i*.18,.937,4.218+ext,.016,.415,.017);
 // Rear camera, reflective safety strip and inset service access.
 panel(ink,0,2.573,4.185+ext,.19,.088,.057);
 box(silver,0,2.575,4.22+ext,.064,.044,.024);
 for(const side of [-1,1]){
   for(let i=0;i<4;i++)b.box(i%2?0xffe1a2:0xc13728,side*(.45+i*.137),.553,4.246+ext,.128,.044,.02);
   b.box(0x192732,side*.58,1.546,4.176+ext,.176,.064,.036);
   b.box(0x9aaab3,side*.58,1.535,4.198+ext,.125,.016,.021);
 }
 panel(led,0,2.982,4.075+ext,.782,.047,.022);
 for(const q of [-1,1]){
   const x=q*.952;
   for(let bolt=0;bolt<6;bolt++)b.cyl(0x9da9ab,q*.77,.735+bolt*.077,4.203+ext,.012,.026,pi/2);
   line(silver,[[0,1.259,4.2+ext],[q*.72,1.259,4.19+ext],[q*.86,1.174,4.17+ext]],.014);
   for(let i=0;i<8;i++)lit.box(0xf92e22,q*(.805-i*.082),1.211,4.211+ext,.063,.021,.02);
   for(let i=0;i<20;i++)b.box(0x0c2028,1.203*q,.691+i*.017,-.716,.013,.006,.552);
   for(let i=0;i<6;i++)b.box(0x22373f,q*1.202,.942,-1.473+i*.428,.016,.052,.135);
   panel(ink,x,1.062,4.121+ext,.307,1.268,.138,.124);
   panel(d.red,x,1.097,4.19+ext,.235,.999,.115);
   panel(trim,x,1.116,4.208+ext,.159,.825,.075);
   for(let i=0;i<4;i++)panel(led,x,1.208+i*.067,4.232+ext,.119,.037,.017);
   panel(turn[+(q>0)],x,1.034,4.234+ext,.136,.105,.025);
   panel(reverse,x,.84,4.234+ext,.13,.112,.031);
   panel(ink,.639*q,.465,4.217+ext,.448,.122,.058);
   panel(d.red,.639*q,.47,4.238+ext,.32,.048,.022);
   line(silver,[[0,.643,4.23+ext],[q*.68,.643,4.219+ext],[q*.811,.711,4.199+ext]],.018);
   panel(ink,q*.817,.894,-4.168,.566,.321,.13,.109);
   panel(white,q*.817,.934,-4.23,.415,.067,.029);
   panel(turn[+(q>0)],q*.956,.822,-4.23,.134,.06,.027);
   const wiper=add(body,new T.Group(),q*.288,1.426,-4.195);
   box(ink,.19*q,.196,0,.018,.565,.021,wiper).rotation.z=-q*.77;
   box(ink,q*.366,.625,0,.028,.815,.032,wiper).rotation.z=-q*.14;
   (d.wipers23??=[]).push(wiper);
 }
 panel(ink,0,.906,-4.172,.968,.341,.106);
 for(let i=0;i<4;i++)b.box(0x91a1aa,0,.809+i*.063,-4.199,.884,.017,.023);
 for(let i=0;i<9;i++)b.box(0x668491,0,1.627+i*.096,4.155+ext,1.57,.004,.007);
 panel(ivory,0,3.162,.65,1.66,.222,.104,2.92);
 for(let k=0;k<2;k++){
   b.cyl(0x2e3740,0,3.283,.034+k*1.25,.528,.025);
   for(let n=-6;n<=6;n++)b.box(0x819099,0,3.301,.034+k*1.25+n*.076,Math.sqrt(.28-n*n*.0058)*2,.009,.018);
 }
 box(trim,-.321,1.126,-3.815,1.626,.449,.439);
 const steer=part(ink,new T.TorusGeometry(.236,.023,10,42),-.405,1.381,-3.613);
 steer.rotation.x=-.89;
 for(let a=0;a<3;a++){const v=a*pi/1.5;box(trim,.104*Math.sin(v),.104*Math.cos(v),0,.045,.244,.047,steer).rotation.z=-v}
 const insideSign=label('KIGALI',1.68,.19,2.656,-3.801,'#061419','#ffbf3b',106);
 const meter=label('RPM    FUEL',.441,.142,1.369,-3.593,'#05202b','#64edeb',94,.128);
 const dash=label('0   km/h',.456,.137,1.344,-3.577,'#07192a','#7cffe4',103,-.405);
 const bell29=label('STOP',.49,.105,2.425,-3.795,'#b02322','#fff9d6',110);
 const reader=label('TAP   •   KIGALI',.214,.068,1.418,-2.716,'#092023','#e0ff73',83,.704);
 const roofLine=label(j.line27?(j.number29?route:'27  •  VIA KCC  •  BK ARENA'):'KIGALI  •  METRO 24',2.18,.207,2.81,.5+ext*.51,'#091924','#ffce62',96,1.211);
 roofLine.rotation.y=pi/2;
 const cabinLamp=new T.PointLight(0xffe0b3,0,5.6,1.4);
 body.add(cabinLamp);cabinLamp.position.set(0,2.6,-.86);
 const brake=new R.Batch();brake.box(0xff3832,0,2.99,4.098+ext,.88,.053,.035);d.highStop19=brake.add(body,R.light);
 b.add(body,R.solid);lit.add(body,R.light);
 d.coach20=(g,t)=>{
   const ride=g.world15.shift;
   bell29.visible=ride?.stage==='ride'&&g.world15?.remaining<115;
   const dest=ride?.stage==='pickup'?ride.from:ride?.exchange?ride.transfer:ride?.via??ride?.to;
   if(dest!=null&&dest!==d.dest23){
     const tex=insideSign.material.map,c=tex.image?.getContext?.('2d');
     if(c){
       c.fillStyle='#061419';c.fillRect(0,0,1024,160);c.fillStyle='#ffcd57';
       c.textAlign='center';c.font='bold 96px monospace';
       c.fillText('NEXT  •  '+R.network15.label(dest).toUpperCase(),512,114,995);
       tex.needsUpdate=true;d.dest23=dest;
     }
   }
   const scanned=ride?.stage==='enter'&&ride.timer>2.76?Math.min(ride.exchange?ride.refill:ride.count,1+Math.floor((ride.timer-2.76)/.87)):0;
   const fareMap=reader.material.map;
   if(scanned!==d.scan22&&fareMap.image?.getContext){
     const c=fareMap.image.getContext('2d');c.fillStyle=scanned?'#135543':'#092023';c.fillRect(0,0,1024,160);
     c.font='bold 99px sans-serif';c.fillStyle='#e0ff73';c.textAlign='center';
     c.fillText(scanned?scanned+'   '+(ride.exchange?ride.onward:ride.tickets[scanned-1].fare)+' RWF':'TAP  •  KIGALI',512,115,960);
     fareMap.needsUpdate=true;d.scan22=scanned;
   }
   cabinLamp.intensity=.68+1.92*(g.dark||0);
   for(const arm of d.wipers23)arm.rotation.z=g.wet?.55*(1-Math.cos(5*t))*Math.sign(arm.position.x):0;
   steer.rotation.z=-g.steering*2.7;reverse.color.setHex(g.reverse?0xffffff:0x71858b);
   turn.forEach((m,i)=>m.color.setHex((g.world15?.blink27>g.t?i===0:(i?1:-1)*g.steering>.23)&&t% .78<.39?0xffbc22:0x964413));
   const speed=Math.round(g.v*3.6),map=dash.material.map;
   const fuel=Math.round(g.world15.fuel),rpm=Math.round((g.rpm||700)/100)*100;
   if(meter.material.map.image?.getContext&&d.meterKey!==rpm+':'+fuel){
     const map=meter.material.map,c=map.image.getContext('2d');
     c.fillStyle='#061524';c.fillRect(0,0,1024,160);c.font='bold 77px sans-serif';c.fillStyle='#f6bd48';
     c.textAlign='center';c.fillText(rpm+' RPM    '+fuel+'% FUEL',512,91,985);
     c.fillStyle='#40cbd1';c.fillRect(21,119,9.8*fuel,18);
     map.needsUpdate=true;d.meterKey=rpm+':'+fuel;
   }
   if(speed!==d.speed20&&map.image?.getContext){
     const c=map.image.getContext('2d');c.fillStyle='#07192a';c.fillRect(0,0,1024,160);
     c.font='bold 98px sans-serif';c.fillStyle='#7cffe4';c.textAlign='center';c.fillText(speed+' km/h   D'+Math.min(6,1+Math.floor(speed/15)),512,115);
     map.needsUpdate=true;d.speed20=speed;
   }
 };
};
})(RW,THREE);
