(function(R,T){
 // Fit strips to the actual bumper curvature. Skip bad intersections at vents.
 R.lamps17=(body,mesh,id,len,y)=>{
  const u=body.userData,ray=new T.Raycaster(),mat=(color)=>new T.MeshBasicMaterial({color,toneMapped:false});
  // Lamp samples only reach the outer third of the body. Cast against
  // cached end sections, excluding the roof, doors, wheels and floor.
  const geo=mesh.geometry;
  if(!geo.userData.ends18){
    const P=geo.attributes.position,I=geo.index.array,ends=[[],[]];
    for(let i=0;i<I.length;i+=3){
       const a=P.getZ(I[i]),b=P.getZ(I[i+1]),c=P.getZ(I[i+2]);
       if(Math.max(a,b,c)>len*.34)ends[1].push(I[i],I[i+1],I[i+2]);
       if(Math.min(a,b,c)<-len*.34)ends[0].push(I[i],I[i+1],I[i+2]);
    }
    geo.userData.ends18=ends.map(indices=>{
      const end=new T.BufferGeometry();end.setAttribute('position',P);end.setIndex(indices);return end;
    });
  }
  const lamps=u.optics17={head:mat(0xe3e9ed),tail:u.lamps14,reverse:mat(0x685e57),left:mat(0x763612),right:mat(0x763612)};
  const frame=new T.MeshStandardMaterial({color:0x171e27,roughness:.26,metalness:.44});
  const front=[.59,.86,.69,.55,.85,.49,.63,.51,.5,.79,.84,.82][id];
  for(const side of [-1,1])for(const dir of [-1,1]){
    const target=new T.Mesh(geo.userData.ends18[dir===1?1:0],mesh.material);
    const rear=dir===1,h=rear?y+.195:front;
    const surface=(x,height,offset)=>{
      ray.set(new T.Vector3(side*x,height,dir*4),new T.Vector3(0,0,-dir));
      const hit=ray.intersectObject(target,false)[0];
      if(!hit||Math.abs(hit.point.z)<len*.34)return null;
      return hit.point.addScaledVector(ray.ray.direction,-offset);
    };
    function line(a,b,base,rise,radius,material,depth){
      const pts=[];
      for(let i=0;i<=6;i++){
        const p=surface(a+(b-a)*i/6,base+rise*(i/6)**1.6,depth);
        if(!p||i&&Math.abs(p.z-pts[i-1].z)>.12)break;
        pts.push(p);
      }
      if(pts.length<3)return;
      const part=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,radius,6,false),material);
      part.name='Lens17';body.add(part);
    }
    const primary=rear?lamps.tail:lamps.head;
    const count=body.children.length;
    const start=rear?.445:.49,rise=rear?.035:.064;
    line(start,.79,h,rise,.057,frame,.019);
    line(start+.01,.78,h,rise,.027,rear?lamps.tail:lamps.head,.073);
    if(rear)line(start+.014,.765,h+.044,rise,.013,lamps.tail,.064);
    if(!body.children.slice(count).some(c=>c.material===primary)){
      for(const alt of [h-.08,h+.08,h-.14]){
        line(.35,.66,alt,.01,.024,primary,.04);
        if(body.children.slice(count).some(c=>c.material===primary))break;
      }
    }
    line(.634,.766,h-.064,rise*.56,.018,side>0?lamps.right:lamps.left,.033);
    if(rear)line(.474,.604,h-.066,.003,.018,lamps.reverse,.029);
    else line(.555,.674,h-.06,.01,.021,lamps.head,.028);
  }
  u.setLights17=(g,t)=>{
    const dark=g?.dark||0;
    lamps.head.color.setHex(g?.world15?.light30===2?0x39434a:g?.world15?.light30===1||dark>.32||g?.wet?0xe4f8ff:0xb7c9d6);
    lamps.tail.color.setHex(g?.braking?0xff4123:dark>.3?0xf30c19:0xbe0013);
    lamps.reverse.color.setHex(g?.reverse?0xf5ffff:0x54494b);
    const flash=(t%1)<.48,steer=g?.world15?.signal30||g?.steering||0;
    lamps.left.color.setHex(flash&&(steer===2||steer<-.42)?0xffa315:0x653620);
    lamps.right.color.setHex(flash&&steer>.42?0xffa315:0x653620);
  };
 };
})(RW,THREE);
