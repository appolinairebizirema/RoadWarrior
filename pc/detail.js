// Cockpit instruments, wheel hardware and persistent world-space tyre marks.
(function(R,T){
'use strict';
const look=R.look={yaw:0,pitch:0,pressed:false,active:false};
window.addEventListener('pointerdown',e=>{
 if(e.button===2&&look.active&&document.getElementById('drive')){
   e.preventDefault();look.pressed=true;
 }
});
window.addEventListener('contextmenu',e=>{if(look.active&&document.getElementById('drive'))e.preventDefault()});
window.addEventListener('pointermove',e=>{
 if(!look.pressed)return;
 look.yaw=R.clamp(look.yaw-e.movementX*.005,-1.31,1.31);
 look.pitch=R.clamp(look.pitch-e.movementY*.003,-.21,.23);
});
for(const evt of ['pointerup','pointercancel','blur'])window.addEventListener(evt,()=>look.pressed=false);
function panel(cab){
 const texture=R.paintTexture(512,240,()=>{});
 const casing=new R.Batch();
 casing.box(0x0d1119,.846,-.156,.18,.558,.282,.046,.03,-.12);
 casing.box(0x465264,.846,-.156,.198,.54,.265,.021,.03,-.12);
 casing.add(cab.root,R.solid).layers.set(1);
 const screen=new T.Mesh(new T.PlaneGeometry(.516,.242),new T.MeshBasicMaterial({map:texture}));
 screen.layers.set(1);screen.position.set(.846,-.156,.212);screen.rotation.set(.03,-.12,0);
 cab.root.add(screen);
 const c=texture.image.getContext('2d');
 return (g,t)=>{
   if(t-(cab.updatePanel||0)<.08)return;
   cab.updatePanel=t;
   const bar='#'+R.cars[g.model??g.s.car][5].toString(16).padStart(6,'0');
   const city=g.city&&!g.trail;
   c.fillStyle='#071420';c.fillRect(0,0,512,240);
   c.fillStyle=bar;c.fillRect(0,0,512,7);
   c.fillStyle='#e9f6ff';c.font='bold 21px sans-serif';
   c.fillText(g.vehicleName||R.cars[g.s.car][0],16,36,226);
   c.font='bold 83px sans-serif';c.fillText(Math.round(g.v*3.6),12,127);
   c.fillStyle='#86ecd9';c.font='bold 23px sans-serif';c.fillText('KM/H',173,127);
   c.fillStyle='#234257';c.fillRect(15,149,213,12);
   c.fillStyle=g.rpm>6180?'#ff531e':'#67eaca';c.fillRect(15,149,Math.min(213,g.rpm*.029),12);
   c.fillStyle='#ffca59';c.font='bold 35px sans-serif';c.fillText(g.reverse?'R':(g.range||'D')+' '+g.gear,14,209);
   c.fillStyle='#e8f2ff';c.font='bold 22px sans-serif';c.fillText(Math.round(g.rpm)+' RPM',107,207);
   c.save();c.beginPath();c.rect(241,9,270,231);c.clip();
   c.fillStyle='#0e2436';c.fillRect(241,9,270,231);
   c.translate(379,125);c.lineWidth=8;c.lineCap='round';c.lineJoin='round';
   if(city){
      c.rotate(-g.a);c.scale(1.32,1.32);
      c.translate(-g.x,g.z);
      c.strokeStyle='#4a6580';c.beginPath();
      for(const [a,b] of R.city.edges){c.moveTo(a.x,-a.z);c.lineTo(b.x,-b.z)}
      c.stroke();c.strokeStyle='#26ead6';c.lineWidth=5;
      c.beginPath();c.moveTo(g.x,-g.z);for(const p of g.nav?.line||[])c.lineTo(p.x,-p.z);c.stroke();
   }else{
      c.strokeStyle='#50d8f3';c.beginPath();
      for(let i=-18;i<=90;i+=2){
        let x=g.trail?(i>0?R.city.angle(R.city.heading(g,g.goal)-g.a)*i:0):R.roadX(g.z+i,g.track)-R.roadX(g.z,g.track)-g.x;
        c.lineTo(R.clamp(x*2,-110,110),-i*2);
      }
      c.stroke();
   }
   c.restore();
   c.fillStyle='#ffb735';c.beginPath();c.moveTo(379,104);c.lineTo(396,144);c.lineTo(379,135);c.lineTo(362,144);c.fill();
   c.fillStyle='#04111ee6';c.fillRect(241,189,271,51);
   c.fillStyle='white';c.font='bold 21px sans-serif';
   c.fillText(g.trail?'4×4   /   '+(g.stage+1):city?(g.goal?.name||'KIGALI')+'   '+Math.round(g.nav?.total||0)+' m':g.track[0]+'   '+Math.floor(g.z)+' m',249,220,248);
   texture.needsUpdate=true;
 };
}
function fitWheels(hero){
 const body=hero.userData.body,data=body.userData;
 const disc=new T.MeshStandardMaterial({color:0x817971,metalness:.62,roughness:.39,side:T.DoubleSide,emissive:0xff3906});
 const rubber=new T.MeshStandardMaterial({color:0x222529,metalness:0,roughness:.87});
 const wheels=[];
 for(const wheel of data.wheels){
    let real=false;
    wheel.traverse(o=>{if(o.name==='disc'){o.material.dispose();o.material=disc;real=true}});
    if(real)continue;
    const side=Math.sign(wheel.position.x),grooves=new R.Batch();
    for(let j=0;j<43;j++){
      const angle=j*Math.PI*2/43;
      for(const half of [-1,1]){
        grooves.box(0x383937,.071*half,.362*Math.cos(angle),.362*Math.sin(angle),.107,.008,.031,angle,half*.17,0);
      }
    }
    const tread=grooves.add(wheel,rubber);wheels.push(tread);
    const plate=new T.Mesh(new T.RingGeometry(.102,.214,36),disc);
    plate.position.x=side*.148;plate.rotation.y=Math.PI/2;wheel.add(plate);
 }
 return {wheels,disc,heat:0,mud:0};
}
class Tyres{
 constructor(view){
   const geo=new T.BufferGeometry();
   this.points=new T.BufferAttribute(new Float32Array(6*3*240),3);
   geo.setAttribute('position',this.points);
   this.rubber=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x050808,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
   this.rubber.frustumCulled=false;this.rubber.layers.set(1);view.scene.add(this.rubber);
   this.dust=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({map:R.flares,color:0xe5a775,opacity:.11,size:.61,transparent:true,depthWrite:false}));
   this.dust.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(96*3),3));
   this.dust.layers.set(1);this.dust.frustumCulled=false;view.scene.add(this.dust);
   this.last=null;this.slot=0;
 }
 update(v,g,hero,cab,level){
   const dust=this.dust;
   this.rubber.visible=!!g&&level>0;dust.visible=false;
   if(this.source!==g){
     this.source=g;this.points.array.fill(0);this.points.needsUpdate=true;this.last=null;
   }
   if(!g||!level)return;
   const position=hero.position,rot=hero.quaternion;
   if(g.trail&&g.v>3&&!cab&&!g.wet){
     dust.visible=true;dust.position.copy(position);dust.quaternion.copy(rot);
     const a=dust.geometry.attributes.position;
     for(let j=0;j<a.count;j++){
       const t=(g.t*1.95+j*.419)%1;
       a.setXYZ(j,(j%2?1:-1)*(.77+t*(j%7)*.16),.15+t*(1.1+j%9*.08),1.58+t*.39*g.v);
     }
     a.needsUpdate=true;
   }
   if((!g.skid&&!(g.braking&&g.v>12)&&!(g.trail&&g.wet))||g.v<2||g.y>.1){this.last=null;return}
   const band=[];
   for(const x of [-.94,-.742,.742,.94]){
      const p=new T.Vector3(x,0,1.43).applyQuaternion(rot).add(position);
      p.y=.054+(g.trail?R.work.hill(p.x,-p.z):g.city?R.city.altitude(p.x,-p.z):R.roadY(-p.z,g.track));
      band.push(p);
   }
   if(this.last){
     const length=band[0].distanceTo(this.last[0]);if(length<.32)return;
     if(length<7)for(const i of [0,2]){
       let base=this.slot*6;
       for(const p of [band[i],this.last[i],band[i+1],band[i+1],this.last[i],this.last[i+1]])this.points.setXYZ(base++,p.x,p.y,p.z);
       this.slot=(this.slot+1)%240;this.points.needsUpdate=true;
     }
   }
   this.last=band;
 }
}
R.detailPC=(v,g,t,hero,cab,level)=>{
 const a=v.cabin;
 look.active=!!cab;
 if(!cab){look.pressed=false;look.pitch=look.yaw=0}
 else{
    if(!look.pressed){look.yaw*=.8;look.pitch*=.8}
    a.root.rotation.set(-look.pitch,-look.yaw,0,'XYZ');
    a.root.position.x=Math.sin(look.yaw);
    a.root.position.z=-Math.cos(look.yaw);
    a.root.position.y+=Math.sin(look.pitch)+.094;
    if(!a.display)a.display=panel(a);
    a.display(g,t);
 }
 const data=hero.userData.body.userData,fx=hero.userData.finish||(hero.userData.finish=fitWheels(hero));
 const dt=R.clamp(t-(fx.last||t),0,.13);fx.last=t;
 const heat=g?.braking&&g.v>4?g.v*.058:0;
 fx.heat=R.clamp(fx.heat+(heat-.22)*dt,0,1.4);fx.disc.emissiveIntensity=Math.max(0,fx.heat-.28)*2;
 for(const tread of fx.wheels)tread.visible=level>0;
 if(g&&data.coat?.uniforms?.mud){
   fx.mud=R.clamp(fx.mud+dt*g.v*(g.trail?(g.wet?.0031:.001):g.wet?.000085:.000018),0,.82);
   data.coat.uniforms.mud.value=fx.mud;
 }
 if(!v.tyres)v.tyres=new Tyres(v);
 v.tyres.update(v,g,hero,cab,level);
 if(g?.city){
    v.spray.update(g,hero,level>0&&!cab&&g.wet);
    if(g.job==='bus'||g.job==='taxi')R.board?.(v,g,t,hero);
 }
 R.living?.(v,g,t,level);
};
})(RW,THREE);
