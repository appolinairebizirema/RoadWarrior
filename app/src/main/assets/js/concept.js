// Indexed geometry from the bundled Car Concept GLB. The reader is deliberately
// specific to its static, uncompressed primitives (float attributes, ushort indices).
(function(R,T){
'use strict';
let cached, pending;
function prepare(encoded){
 const raw=atob(encoded), bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 const data=new DataView(bytes.buffer),size=data.getUint32(12,true),base=28+size;
 if(data.getUint32(0,true)!==0x46546c67||data.getUint32(4,true)!==2)throw Error('Car Concept GLB');
 const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+size)));
 function read(index){
   const a=doc.accessors[index],v=doc.bufferViews[a.bufferView];
   const N={SCALAR:1,VEC2:2,VEC3:3}[a.type],C=a.componentType===5126?Float32Array:Uint16Array;
   if(!N||v.byteStride&&v.byteStride!==C.BYTES_PER_ELEMENT*N)throw Error('Unexpected model data');
   return new C(bytes.buffer,base+(v.byteOffset||0)+(a.byteOffset||0),a.count*N);
 }
 function texture(i){
   const image=doc.images[doc.textures[i].source],v=doc.bufferViews[image.bufferView];
   const start=base+v.byteOffset;
   const url=URL.createObjectURL(new Blob([bytes.slice(start,start+v.byteLength)],{type:image.mimeType}));
   const done=()=>URL.revokeObjectURL(url);
   const map=new T.TextureLoader().load(url,done,undefined,done);
   map.flipY=false;map.colorSpace=T.SRGBColorSpace;return map;
 }
 const parts=new Map(),p=new T.Vector3();
 function visit(i,parent,part){
   const n=doc.nodes[i],name=n.name||'',matrix=new T.Matrix4();
   if(/SteeringEmblem|License Plate/.test(name))return;
   if(n.matrix)matrix.fromArray(n.matrix);
   else if(n.translation)matrix.setPosition(...n.translation);
   const wheel=/^Wheel(Front|Rear)[LR]$/.test(name);
   const door=/^BodyDoor[LR]Color1$/.test(name);
   // Authored wheels are posed and steered. Give each axle an unsteered
   // pivot so that all four turn about their own local X axes on the road.
   if(wheel)matrix.makeTranslation(...n.matrix.slice(12,15));
   matrix.premultiply(parent);
   if(door||wheel||!part){
     const at=new T.Vector3().setFromMatrixPosition(matrix);
     if(!door&&!wheel)at.set(0,0,0);
     part={name,at,door,wheel,sets:new Map()};parts.set(name,part);
   }
   if(n.mesh!=null)for(const prim of doc.meshes[n.mesh].primitives){
     const id=prim.material;
     const kind=({0:'dark',1:'glass',5:'steel',6:'seat',8:'dash',10:'carbon',11:'paint',12:'signal',13:'tail',14:'head',15:'glass',16:'brake',17:'disc',18:'tyre',19:'tread',20:'rim',21:'rim',28:'carbon'})[id]||'inside';
     const group=part.sets.get(kind)||{pos:[],normal:[],uv:[],index:[]};part.sets.set(kind,group);
     const a=prim.attributes,xyz=read(a.POSITION),norm=read(a.NORMAL);
     const uv=read(kind==='tyre'?a.TEXCOORD_0:(a.TEXCOORD_1??a.TEXCOORD_0??a.POSITION));
     const start=group.pos.length/3;
     for(let k=0;k<xyz.length;k+=3){
       p.fromArray(xyz,k).applyMatrix4(matrix).sub(part.at);
       group.pos.push(p.x,p.y,p.z);
       p.fromArray(norm,k).transformDirection(matrix);
       group.normal.push(p.x,p.y,p.z);
       group.uv.push(uv[k/3*2],uv[k/3*2+1]);
     }
     for(const j of read(prim.indices))group.index.push(j+start);
   }
   for(const child of n.children||[])visit(child,matrix,part);
 }
 const transform=new T.Matrix4().makeRotationY(Math.PI);transform.setPosition(0,.006,.23);
 visit(doc.scenes[0].nodes[0],transform,null);
 for(const part of parts.values()){
   for(const [key,b] of part.sets){
     const g=new T.BufferGeometry();g.setIndex(b.index);
     g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
     g.setAttribute('normal',new T.Float32BufferAttribute(b.normal,3));
     g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
     g.userData.shared=true;g.computeBoundingSphere();part.sets.set(key,g);
   }
 }
 if(parts.size!==7)throw Error('Expected body, two doors and four wheels');
 cached={parts,ao:texture(2),tyre:texture(11)};
 return cached;
}
R.loadConcept=function(){
 if(cached)return Promise.resolve(cached);
 if(pending)return pending;
 pending=new Promise((resolve,reject)=>{
   function parse(){
     try{resolve(prepare(window.RW_CAR_CONCEPT_GLB))}
     catch(error){reject(error)}
     finally{delete window.RW_CAR_CONCEPT_GLB}
   }
   if(window.RW_CAR_CONCEPT_GLB){parse();return}
   const script=document.createElement('script');
   script.src='models/CarConcept.js';script.onload=parse;
   script.onerror=()=>reject(Error('Car Concept unavailable'));document.head.appendChild(script);
 });
 return pending;
};
// Share static vertex buffers between garage previews; only the materials,
// name plate and movable part transforms belong to each car.
function coat(color,pattern,glass=false){
 const original=R.shell;
 const uniforms={...R.rig,baseTint:{value:new T.Color(color)},pattern:{value:pattern},wear:{value:0}};
 const vertexShader=original.vertexShader.replace('varying vec3 N, P, base;', 'varying vec3 N, P, base; varying vec3 local; uniform vec3 baseTint;')
   .replace('vec4 world=modelMatrix*vec4(position,1.);','vec3 v=position;v.z-=wear*smoothstep(1.55,2.2,v.z)*(.13+.09*sin(v.x*13.));v.y+=wear*smoothstep(1.6,2.1,-v.z)*.135;vec4 world=modelMatrix*vec4(v,1.);')
   .replace('void main(){','uniform float wear;void main(){')
   .replace('base=color;', 'base=baseTint;local=position;');
 const fragmentShader=original.fragmentShader.replace('uniform sampler2D studio;', 'uniform sampler2D studio; varying vec3 local; uniform float wear,pattern;')
   .replace('float fog=',`float stripe=1.-smoothstep(.034,.042,abs(abs(local.x)-mix(.075,.285,step(1.5,pattern))));
     finish=mix(finish,mix(vec3(.85,.91,.96),vec3(.008,.012,.02),step(1.5,pattern)),stripe*step(.5,pattern)*smoothstep(.68,.84,local.y)*.9);
     float scuff=sin(263.*local.y+local.x*32.+3.*sin(local.x*10.))*.5+.5;
     finish=mix(finish,vec3(.19,.14,.12),wear*smoothstep(.75,.99,scuff)*smoothstep(.84,1.,abs(local.x)));
     #ifdef GLAZING
     vec2 ray=local.xy-vec2(.26,1.);
     float crack=abs(sin(8.*atan(ray.y,ray.x)+sin(length(ray)*64.)*.26));
     finish=mix(finish,vec3(.81,.93,1.),step(.35,wear)*(1.-smoothstep(.0,.046,crack))*(1.-smoothstep(.0,.65,length(ray))));
     #endif
     float fog=`);
 const m=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,defines:glass?{GLAZING:1}:{},side:T.DoubleSide});
 if(glass){m.transparent=true;m.opacity=.79;m.depthWrite=false;m.fragmentShader=m.fragmentShader.replace('haze,fog),1.','haze,fog),.76')}
 return m;
}
// Coachwork profiles share the four mechanical pivots and UVs of Car Concept.
// Shape the roof, bonnet, intake and shoulder sections in body coordinates.
// Split doors follow the same profile while the wheel hubs remain circular.
function panels(source,id,part){
 if(part.wheel)return source;
 const g=source.clone();g.userData.shared=false;
 const p=g.attributes.position,at=part.at;
 const bell=t=>Math.exp(-t*t),sat=x=>Math.max(0,Math.min(1,x));
 for(let i=0;i<p.count;i++){
   const x=p.getX(i)+at.x,y=p.getY(i)+at.y,z=p.getZ(i)+at.z;
   const side=Math.abs(x),up=sat((y-.74)/.36),roof=up*bell((z-.27)/1.18);
   const nose=sat((-z-1.15)*.98),tail=sat((z-1.4)*1.4);
   const sweep=bell((z-.67)/.46)*sat((side-.65)*3)*bell((y-.64)/.3);
   let dx=0,dy=0,dz=0;
   if(id===0){dy=.085*roof;dx=-.055*sweep;dz=-.06*nose}
   if(id===1){dy=.049*roof-.093*nose*y;dx=.04*tail-.08*sweep;dz=-.09*roof}
   if(id===2||id===3){
     const crown=id===2?.247:.207;
     dy=roof*(crown+.025*bell((z+.16)/.47))-.10*tail*up+.067*nose*side*side;
     dx=-.046*roof+.032*tail-.061*nose*(1-side*.28);
     dz=.15*roof+.077*nose*(side*side+.35);
   }
   if(id===4){dy=.095*roof-.058*nose+.034*up*tail;dx=.048*tail-.087*sweep;dz=-.077*roof}
   if(id===5){dy=-.11*nose*y+.016*roof;dx=.073*tail-.119*sweep;dz=-.11*nose-.14*roof+.05*tail}
   p.setXYZ(i,x+Math.sign(x)*dx-at.x,y+dy-at.y,z+dz-at.z);
 }
 g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function signature(body,id,col){
 const b=new R.Batch(),led=new R.Batch(),reverse=new R.Batch(),dark=0x0c1018,red=0xff1627;
 const porsche=id===2||id===3;
 // Follow the curved rear quarter instead of mounting a flat light board.
 const depth=(x,y)=>2.15-.09*x*x-.065*x**4-.39*(y-.74)-1.85*(y-.74)**2+
   (id===5?.088:porsche?.054:id===4||id===1?.021:0);
 function strip(side,points,r=.015){
   const path=dz=>new T.CatmullRomCurve3(points.map(([x,y])=>
     new T.Vector3(x*side,y,depth(x,y)+dz)),false,'centripetal');
   const count=points.length*4;
   b.put(new T.TubeGeometry(path(.012),count,r*2.6,7,false),0x0e1019);
   led.put(new T.TubeGeometry(path(.041),count,r,7,false),red);
 }
 const port=(x,y,z,size)=>{
   b.cyl(0x131921,x,y,z-.023,size*1.2,.153,Math.PI/2);
   b.cyl(0x6e7882,x,y,z,size,.117,Math.PI/2);
   b.cyl(0x060810,x,y,z+.017,size*.89,.101,Math.PI/2);
   b.put(new T.TorusGeometry(size*.965,.005,5,24),0xd1c7b1,x,y,z+.062);
 };
 for(const q of [-1,1]){
   reverse.box(0xddffff,q*.38,.49,2.193,.16,.039,.026);
   if(porsche){
     // Continuous rear light bridge, raised oval headlamps and wing vents.
     strip(q,[[0,.789],[.36,.789],[.65,.793],[.89,.794],[.994,.786]],.014);
     strip(q,[[.67,.743],[.8,.745],[.924,.755],[.993,.784]],.013);
     b.cyl(dark,q*.66,.79,-1.918,.179,.059,1.02);
     led.put(new T.TorusGeometry(.138,.015,6,28),0xe6ffff,q*.66,.814,-1.95,1,1,1,-.53);
     for(const k of [-1,1])led.box(0xfaffff,q*.66+k*.052,.81,-1.965,.039,.042,.039);
     if(id===3){
       for(let j=0;j<5;j++)b.box(0x090d11,q*.848,.897,-1.32+j*.055,.241,.03,.028);
       b.box(dark,q*.57,1.244,1.665,.045,.62,.117,-.33);
       b.box(dark,q*.962,1.46,1.87,.03,.213,.433);
     }
   }else{
     if(id===0){
       strip(q,[[.286,.765],[.382,.805],[.54,.821],[.724,.812],[.908,.776],[.962,.738],[.875,.717],[.664,.714]],.016);
       for(let j=0;j<5;j++){
         const x=.498+.054*j;
         b.box(0x19202b,q*x,.757,depth(x,.757)+.013,.019,.063,.041,0,.17*q,-q*.42);
       }
     }else if(id===4){
       strip(q,[[.428,.753],[.538,.83],[.806,.824],[.929,.741],[.826,.675],[.538,.682],[.428,.753]],.019);
       for(let j=0;j<3;j++)b.box(0x101824,q*.673,.719+j*.034,depth(.67,.74)+.008,.315,.022,.023,0,.201*q);
       b.box(col,.842*q,.46,-2.055,.216,.135,.053);
       led.put(new T.TorusGeometry(.114,.016,5,6),0xe3ffff,.84*q,.46,-2.107,1,.8,1);
     }else{
       for(let j=0;j<(id===5?3:2);j++){
         const x=(id===5?.357:.502)+j*.21;
         strip(q,[[x+.166,.825],[x+.057,.777],[x,.765],[x+.059,.744],[x+.166,.691]],id===5?.014:.018);
         if(id===1)strip(q,[[x-.11,.765],[x,.765]],.013);
       }
       for(const a of [-1,1])led.box(0xe6fdff,q*.71,.624+a*.044,-2.036,.245,.022,.022,0,q*.3,q*a*.42);
     }
     for(let j=0;j<5;j++)b.box(0x101720,q*.367,1.148-j*.032,1.018+j*.153,.65,.036,.068,.18);
   }
   // Distinct low, centre and high-mounted exhaust layouts.
   const [ox,oy]=[[.379,.637],[.616,.237],[.69,.235],[.122,.218],[.109,.61],[.136,.553]][id];
   port(q*ox,oy,id===5?2.206:id===4?2.18:2.153,id===4?.099:id===0?.083:.094);
   if(id===1||id===2)port(q*(ox+.19),oy,2.146,.081);
   if(id===5||id===1){
     b.box(dark,q*.749,1.061,1.79,.067,.268,.102,.24);
     b.box(0x10141a,q*.884,.159,1.91,.088,.119,.471);
   }
   if(id===4||id===5)b.box(col,q*1.065,.257,.195,.055,.082,1.85,.015,0,.15*q);
 }
 if(id===3)b.box(0x141821,0,1.489,1.83,1.95,.047,.33,.09);
 if(id===5)b.box(0x181b21,0,1.206,1.915,1.947,.04,.23,.15);
 if(id===2)b.box(col,0,1.042,1.831,1.63,.092,.32,.09);
 // Driver with a helmet, smoked visor and harness behind the windscreen.
 b.leaf(0x242636,-.412,.756,.174,.222,.223,.155);
 b.put(new T.SphereGeometry(.134,14,10),col,-.412,.945,.114,1,1.13,1);
 b.put(new T.SphereGeometry(.123,14,8),0x151e2d,-.412,.954,.063,1,.56,.93);
 for(let q of [-1,1])b.box(0xe4431e,-.412+q*.108,.771,.021,.056,.285,.03,0,0,q*.25);
 b.add(body,R.solid);body.userData.signature=led.add(body,R.light);
 body.userData.reverseLights=reverse.add(body,R.light);
 body.userData.reverseLights.visible=false;
}
R.damage=function(body,g){
 const d=body.userData,loss=g?1-(g.city?g.health/100:g.hp/g.maxHp):0;
 if(!d.coat)return;
 d.coat.uniforms.wear.value=loss;
 d.signature.position.z=-.08*loss;
 d.reverseLights.visible=!!g?.reverse;
 d.signature.visible=loss<.72||!!g.braking;
 d.head.color.setHex(loss>.55?0x526177:0xdeefff);
 d.glass.uniforms.wear.value=loss;
};


R.lacquer=coat;
R.concept=function(id,s){
 if(!cached)return null;
 const group=new T.Group(),body=new T.Group();
 group.add(body);group.userData.body=body;group.userData.realistic=true;
 const info=body.userData;Object.assign(info,{wheels:[],doors:[],brakes:[],jets:[],inside:[]});
 const col=R.palette[s.paint]??R.cars[id][5];
 const tint=[0x23415b,0x070c18,0x287087][s.tint||0];
 const mat=(color,opts={})=>new T.MeshPhongMaterial({color,side:T.DoubleSide,shininess:38,...opts});
 const led=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
 const dark=(color)=>mat(color,{map:cached.ao,specular:0x10151b});
 const mats={paint:coat(col,s.pattern),glass:coat(tint,0,true),carbon:coat(0x192432,0),
   dark:dark(0x374352),inside:dark(0x2f343b),steel:mat(0x939eaf),seat:dark(0x952529),
   dash:led(0xd55b15),rim:mat([0xc8d3e4,0xf5af47,0x57cbff,0xf24e37][s.rims||0],{shininess:70,specular:0xffffff}),
   tyre:mat(0x767676,{map:cached.tyre}),tread:mat(0x15171b),brake:mat(0xe93115),disc:mat(0x4e5155),
   head:led(0xdeefff),tail:led(0xfa1025),signal:led(0x551603)};
 info.glass=mats.glass;info.head=mats.head;info.coat=mats.paint;info.tail=mats.tail;info.signal=mats.signal;
 for(const part of cached.parts.values()){
   const pivot=new T.Group();pivot.position.copy(part.at);body.add(pivot);
   if(part.wheel){pivot.rotation.order='YXZ';info.wheels.push(pivot)}
   if(part.door){pivot.rotation.order='YXZ';info.doors.push(pivot)}
   for(const [kind,geometry] of part.sets){
     const mesh=new T.Mesh(panels(geometry,id,part),mats[kind]);pivot.add(mesh);
     if(['inside','dash','steel','seat'].includes(kind))info.inside.push(mesh);
   }
 }
 const trim=new R.Batch();
 if(s.spoiler===1&&id!==3&&id!==5&&id!==2){
   // A low lip across the rear deck.
   trim.box(0x151a22,0,1.017,1.883,1.67,.037,.124,-.085);
   for(const x of [-.52,.52])trim.box(0x151724,x,.968,1.886,.061,.092,.105);
 }
 if(s.spoiler===2&&id!==3){
   trim.box(0x11151b,0,1.153,1.937,2.06,.046,.23,.09);
   for(const q of [-1,1]){
     trim.box(0x262937,q*.63,.925,1.90,.04,.44,.09,.25);
     trim.box(0x141820,q*1.02,1.144,1.93,.046,.117,.295);
   }
 }
 // Splitter, horizontal coolers and a recessed plate frame.
 trim.box(0x0b101a,0,.139,2.099,1.704,.066,.202);
 trim.box(0x1e2435,0,.102,2.128,1.755,.026,.176);
 trim.box(0x0a1017,0,.315,2.133,.69,.215,.121);
 const tall=id===2||id===4;
 for(const q of [-1,1]){
   const height=tall?.235:.149, cy=.448;
   trim.box(0x101521,q*.613,cy,2.115,.518,height,.087,0,q*.116);
   const count=tall?4:(id===5?1:2);
   for(let i=1;i<=count;i++)trim.box(0x39404b,q*.613,cy+height*(i/(count+1)-.5),2.165,.474,.012,.018,0,q*.116);
   trim.box(0x9b1518,q*.779,cy+height*.5,2.149,.16,.027,.025,0,q*.116);
 }
 for(let i=-3;i<=3;i++)trim.box(0x101215,i*.112,.149,2.145,.022,.122,.15,.21);
 for(const q of [-1,1]){
   const [ox,oy]=[[.379,.637],[.616,.237],[.69,.235],[.122,.218],[.109,.61],[.136,.553]][id];
   info.brakes.push(R.glow(body,0xff071a,q*.46,.972,1.932,1.3,.58,.63));
   const flame=new T.Group(),plume=new R.Batch();
   flame.position.set(q*ox,oy,2.241);
   plume.put(new T.ConeGeometry(.067,.28,7),0x4797ff,0,0,.124,1,1,1,Math.PI/2);
   plume.put(new T.ConeGeometry(.037,.47,7),0xffd581,0,0,.26,1,1,1,Math.PI/2);
   plume.add(flame,R.light);body.add(flame);
   R.glow(flame,0x42bdff,0,0,.083,.56,.48,.88);
   R.glow(flame,0xff6d1a,0,0,.305,.29,.27,.87);
   info.jets.push(flame);
   R.glow(group,0xff190d,q*.49,.041,2.54,1.01,2.54,.47,true);
 }
 trim.add(body,R.solid);signature(body,id,col);
 const tag=R.paintTexture(256,72,(c,w,h)=>{
   c.fillStyle='#ffbb2c';c.fillRect(0,0,w,h);c.fillStyle='#123a85';c.fillRect(0,0,35,h);
   c.fillStyle='white';c.font='bold 16px sans-serif';c.fillText('RW',3,43);
   c.fillStyle='#151924';c.font='900 52px sans-serif';c.textAlign='center';c.fillText(s.plate,145,55,199);
 });
 tag.userData.plate=true;
 const license=new T.Mesh(new T.PlaneGeometry(.61,.155),new T.MeshBasicMaterial({map:tag}));
 license.position.set(0,.317,2.202);body.add(license);
 const blob=R.glow(group,0x000000,0,.046,0,4.8,8,.94,true);blob.material.blending=T.NormalBlending;
 for(const w of info.wheels){
   const patch=R.glow(group,0x000000,w.position.x,.050,w.position.z,1.6,2.2,1,true);
   patch.material.blending=T.NormalBlending;
 }
 if(s.neon)R.glow(group,[0,0x079fff,0xff1571,0x48ff54][s.neon],0,.058,0,4.7,5.4,.33,true);
 body.scale.set([1,1.02,1.005,.985,1.015,1.02][id],[1,.995,1,1,.99,.985][id],[1,1.013,1.04,.96,.98,1.03][id]);
 return group;
};
})(RW,THREE);
