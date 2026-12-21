// Split the original indexed surfaces into independent pivots, keeping UVs and normal maps.
(function(R,T){
const axles=[[-.281,.28],[-.315,.273],[-.319,.275],[-.273,.315],[-.322,.344],[-.302,.301],[-.308,.281],[-.277,.32],[-.278,.322],[-.3,.288],[-.313,.285],[-.321,.241]];
R.split15=function(body,id,len,mesh,rims=0){
 const u=body.userData,geo=mesh.geometry,pos=geo.attributes.position,idx=geo.index.array;
 u.finish15={value:new T.Vector3(0,1,0)};
 mesh.material.onBeforeCompile=program=>{
   program.uniforms.finish15=u.finish15;
   program.uniforms.liveCube16=R.rig.probeMap;
   program.uniforms.liveMix16=R.rig.probeMix;
   const header='uniform vec3 finish15; varying vec3 shell15;\n';
   program.vertexShader=header+program.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     shell15=position;
     float impact15=smoothstep(.62,.88,position.x*finish15.y)*exp(-pow(abs(position.z+.38),2.)*2.);
     transformed.x-=finish15.y*finish15.x*impact15*.16;
   `);
   program.fragmentShader='uniform samplerCube liveCube16; uniform float liveMix16;\n'+header+program.fragmentShader.replace('#include <output_fragment>',`
     if(liveMix16>.001){
       vec3 v16=normalize(vViewPosition);
       vec3 ray16=reflect(-v16,normal)*mat3(viewMatrix);
       float f16=pow(1.-clamp(dot(v16,normal),0.,1.),3.);
       outgoingLight=mix(outgoingLight,textureCube(liveCube16,ray16).rgb,liveMix16*(.085+.51*f16)*(1.-roughnessFactor*.65));
     }
     #include <output_fragment>`).replace('#include <map_fragment>',`#include <map_fragment>
     float dust15=.5+.24*sin(shell15.y*72.+sin(shell15.z*18.))+.26*cos(145.*shell15.z+87.*shell15.y);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.085,.042),dust15*finish15.z*(1.-smoothstep(.13,.68,shell15.y))*.62);
     float scuff15=smoothstep(.62,.88,shell15.x*finish15.y)*exp(-pow(abs(shell15.z+.38),2.)*1.4);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25),scuff15*finish15.x*smoothstep(.76,.99,sin(shell15.y*210.+shell15.z*8.)));
   `);
 };
 geo.computeBoundingBox();
 const roof=geo.boundingBox.max.y,rad=[.335,.405,.362,.356,.338,.37,.358,.355,.349,.387,.397,.39][id];
 const [f,r]=axles[id].map(k=>k*len),bins=Array.from({length:9},()=>[]);
 const back=[3,5,7,8].includes(id),waist=roof*.62;
 for(let j=0;j<idx.length;j+=3){
   let x=0,y=0,z=0;
   for(let k=j;k<j+3;k++){let i=idx[k];x+=pos.getX(i)/3;y+=pos.getY(i)/3;z+=pos.getZ(i)/3}
   let side=x>0?1:0,p=0,ax=z<0?f:r;
   if(Math.hypot(y-rad,z-ax)<rad*1.16)p=0;
   else if(Math.abs(x)>.697&&z>f+.455&&z<.38&&y>.28&&y<roof*.908)p=5+side;
   else if(Math.abs(x)<.705&&y>roof*.395&&z<-.292*len)p=7;
   else if(Math.abs(x)<.71&&y>roof*.45&&z>.327*len)p=8;
   bins[p].push(idx[j],idx[j+1],idx[j+2]);
 }
 body.remove(mesh);
 const dark=new R.Batch(),liner=new T.MeshStandardMaterial({color:0x171b23,roughness:.78,side:T.DoubleSide});
 const silver=new T.MeshStandardMaterial({color:0xbec7d3,metalness:.64,roughness:.28,envMap:V13.maps.pano13?.value??null});
 const rotor=new T.MeshStandardMaterial({color:0x323741,metalness:.47,roughness:.52});
 const part=(i,x,y,z)=>{
   const g=new T.BufferGeometry();
   for(const key of ['position','uv','normal'])g.setAttribute(key,geo.attributes[key]);
   g.setIndex(bins[i]);const pivot=new T.Group(),piece=new T.Mesh(g,mesh.material);
   piece.position.set(-x,-y,-z);pivot.position.set(x,y,z);pivot.add(piece);body.add(pivot);return pivot;
 };
 part(0,0,0,0);u.doors=[];u.windows=[];u.rear=back;
 for(const q of [-1,1]){
   for(const z of [f,r]){
     // These GLBs weld tyre vertices to the fender. Keep their outer skin
     // intact and spin only a fitted wheel face inside each tyre.
     let x=0;
     for(let j=0;j<pos.count;j++){
       if(Math.hypot(pos.getY(j)-rad,pos.getZ(j)-z)<rad*.67)x=Math.max(x,q*pos.getX(j));
     }
     const wheel=new T.Group(),face=new T.Group();
     wheel.position.set(q*(x+.009),rad,z);wheel.userData.faceOnly=true;
     face.rotation.y=q*Math.PI/2;wheel.add(face);body.add(wheel);
     const radius=rad*(id===4?.52:.636);
     const disk=(geometry,mat,depth)=>{
       const o=new T.Mesh(geometry,mat);o.position.z=depth;face.add(o);
     };
     disk(new T.CircleGeometry(radius,40),liner,0);
     disk(new T.RingGeometry(radius*.29,radius*.78,40),rotor,.002);
     disk(new T.TorusGeometry(radius*.94,.011,6,40),silver,.006);
     disk(new T.CircleGeometry(radius*.22,24),silver,.016);
     disk(new T.CircleGeometry(radius*.125,24),liner,.017);
     const count=[5,6,8,10][rims%4];
     for(let k=0;k<count;k++)for(const side of [-1,1]){
       const spoke=new T.Mesh(new T.BoxGeometry(radius*.092,radius*.84,.016),silver);
       const a=k*Math.PI*2/count+side*.092;
       spoke.position.set(-Math.sin(a)*radius*.56,Math.cos(a)*radius*.56,.008);
       spoke.rotation.z=a+side*.112;face.add(spoke);
     }
     u.wheels.push(wheel);
   }
   const door=part(q<0?5:6,q*.86,waist,f+.455);u.doors.push(door);
   dark.box(0x111827,q*.674,waist*.75,-.21,.048,waist*.93,1.24);
   dark.box(0x38272a,q*.415,waist*.78,.14,.55,.65,.18,-.18);
   dark.box(0x2a2226,q*.415,waist*.51,-.14,.55,.16,.56);
 }
 const front=part(7,0,waist,-.292*len),deck=part(8,0,waist,.327*len);
 u.lid=back?deck:front;u.boot=back?front:deck;
 for(const q of [-1,1])dark.box(0x0f1520,0,waist*.56,len*.36*q,1.23,.12,len*.17);
 dark.add(body,R.solid);
 const bay=new T.Group();body.add(bay);u.bay=bay;bay.visible=false;
 RW.tour12.engine(bay,id,waist*.86,back?.33*len:-.48*len,back?.46*len:-.32*len);
 const lamp=c=>new T.MeshBasicMaterial({color:c});
 u.head=lamp(0xffffff);u.tail=u.lamps14;u.signal=lamp(0xffae14);
 u.parts15=bins.filter(x=>x.length).map(x=>x.length/3);
};
})(RW,THREE);
