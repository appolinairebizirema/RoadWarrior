// Reusable street meshes. The forward direction of every vehicle is local -Z.
(function(R,T){
'use strict';
const tau=Math.PI*2,ink=0x101827,glass=0x1b3647;
function coach(bus,id){
 const o=new T.Group(),p=new R.Batch(),d=new R.Batch(),l=new R.Batch();
 const color=bus?0x1baf9a:[0x3055a6,0xa64328,0x587d77][id%3],length=bus?8.2:6.3,z=length/2;
 p.box(color,0,1.05,0,2.28,1.33,length);
 p.box(0xe4e6e9,0,2.04,bus?0:.64,2.26,1.92,bus?length-.035:length-1.31);
 d.box(ink,0,.42,0,1.85,.52,length-.3);
 for(const side of [-1,1]){
   for(const axle of [z-1.41,-z+1.36]){
     d.cyl(0x0b0b10,1.01*side,.44,axle,.446,.33,0,0,Math.PI/2);
     d.cyl(0x959fac,1.183*side,.44,axle,.265,.04,0,0,Math.PI/2);
     d.cyl(ink,1.21*side,.44,axle,.115,.02,0,0,Math.PI/2);
   }
   if(bus){
     d.box(ink,side*1.139,2.075,0,.02,1.085,length-.14);
     for(let n=0;n<7;n++)d.box(glass,side*1.155,2.07,-3.4+n*1.117,.018,.918,1.018);
     p.box(0xfeb32b,side*1.158,1.31,0,.01,.09,length-.07);
   }else{
     p.box(color,side*.56,1.53,-z+.64,1.09,1.83,1.35);
     d.box(glass,side*1.128,2,-z+.56,.026,.63,.89);
     for(let n=0;n<16;n++)d.box(0x9aa4a9,side*1.14,2,n*.301-z+1.49,.03,1.82,.032);
   }
   l.box(0xdbefff,side*.81,.915,-z-.045,.38,.18,.058);
   l.box(0xff2025,side*.955,1.11,z+.032,.172,.53,.07);
   p.box(color,side*.566,2.94,0,1.16,.158,length);
   if(!bus)d.box(ink,.795*side,2.06,z+.035,.058,1.68,.075);
 }
 d.box(glass,0,1.99,-z-.069,2.085,bus?1.22:.73,.035);
 d.box(ink,0,.89,-z-.08,1.14,.47,.045);
 for(let j=0;j<4;j++)d.box(0xc4c8ca,0,.73+j*.108,-z-.105,1.08,.021,.02);
 if(bus){
   d.box(glass,0,2.055,z+.02,2.12,1.04,.04);
   d.box(ink,0,2.72,z+.022,1.5,.29,.03);
   for(let x=-4;x<=4;x++)l.box(0xffaf32,x*.119,2.718,z+.051,.082,.088,.019);
 }else d.box(ink,0,2.065,z+.032,.03,1.82,.04);
 l.box(0xffb516,0,.79,z+.03,.52,.147,.032);
 d.box(0x28333e,0,.493,z+.03,2.33,.18,.125);
 p.add(o,R.shell);d.add(o,R.solid);l.add(o,R.light);
 return o;
}
function bike(){
 const o=new T.Group(),d=new R.Batch(),l=new R.Batch();
 for(const z of [-.724,.724]){
   d.cyl(0x08090d,0,.308,z,.307,.161,0,0,Math.PI/2);
   d.cyl(0x989fa9,0,.308,z,.186,.171,0,0,Math.PI/2);
   d.box(0x495569,0,.527,z*.81,.21,.51,.11,-.38);
 }
 d.leaf(0x2040ac,0,.738,-.17,.289,.28,.49);
 d.box(ink,0,.713,.35,.44,.155,.79);
 d.box(ink,0,1.05,-.526,.83,.078,.07);
 d.leaf(0xff721f,0,1.169,-.09,.31,.47,.255,-.255);
 d.leaf(0xfc3820,0,1.695,-.23,.22,.232,.224);
 d.box(ink,0,1.717,-.386,.361,.114,.11);
 for(const side of [-1,1]){
   d.box(0x1a2537,side*.242,.609,-.03,.125,.55,.18,-.16);
   d.box(ink,side*.317,1.20,-.33,.127,.138,.578,-.52);
 }
 l.box(0xff1c0a,0,.846,.797,.31,.109,.059);
 l.box(0xe7ffff,0,.901,-.753,.23,.21,.052);
 d.add(o,R.solid);l.add(o,R.light);return o;
}
function fleet(id,kind){
 let o;
 if(kind==='bike')o=bike();
 else if(kind==='bus'||kind==='truck')o=coach(kind==='bus',id);
 else o=R.car(kind==='taxi'?2:id,{},kind);
 const large=kind==='bus'||kind==='truck',x=large?.92:kind==='bike'?.075:.733,z=R.lengthOf(kind)*.5+.093;
 if(kind==='taxi'){
   const sign=new R.Batch();
   sign.box(ink,0,1.657,0,.66,.181,.29);
   for(let i=-3;i<=3;i++)sign.box(i%2?0xffc700:0x151a24,.084*i,1.647,.16,.084,.137,.038);
   sign.add(o,R.light);
 }
 const red=new R.Batch();
 for(const q of [-1,1])red.box(0xff220d,q*x,large?1.06:.805,z,.23,.067,.06);
 o.userData.stop=red.add(o,R.light);
 o.userData.blink=[];
 for(const q of [-1,1]){
   const b=new R.Batch();b.box(0xffac0f,q*(x+.105),large?1.23:.843,z,.182,.091,.05);
   o.userData.blink.push(b.add(o,R.light));
 }
 o.userData.lamps=[];
 for(const q of [-1,1]){
   o.userData.lamps.push(R.glow(o,0xc1e4ff,q*x,large?.93:.74,-z,1.81,1.26,.8));
   if(kind==='bike')break;
 }
 const pad=R.glow(o,0x000000,0,.052,0,large?5:kind==='bike'?1.87:3.4,2*z+1.9,.82,true);
 pad.material.blending=T.NormalBlending;
 return o;
}
function driver(o,e,time){
 const {lamps,stop,blink}=o.userData;
 stop.visible=!!e.braking;
 blink.forEach((b,i)=>b.visible=e.indicator===2*i-1&&time% .68<.35);
 for(const lamp of lamps)lamp.visible=e.dir<0;
}
function walker(color){
 const o=new T.Group(),d=new R.Batch();
 d.leaf(0x85472c,0,1.63,0,.137,.178,.14);
 d.leaf(0x151114,0,1.751,0,.143,.093,.145);
 d.leaf(color,0,1.184,0,.212,.392,.149);
 d.add(o,R.solid);o.userData.joints=[];
 for(const arm of [false,true])for(const side of [-1,1]){
   const joint=new T.Group(),limb=new R.Batch();
   joint.position.set(side*(arm?.211:.101),arm?1.43:.893,0);
   limb.box(arm?color:0x1e293e,0,arm?-.206:-.295,0,arm?.089:.126,arm?.452:.615,.135);
   if(arm)limb.box(0x864830,0,-.52,0,.078,.235,.077);
   else{
     limb.box(0x1e293e,0,-.68,0,.099,.31,.121);
     limb.box(0xdce4ed,0,-.846,-.061,.143,.093,.245);
   }
   limb.add(joint,R.solid);o.add(joint);o.userData.joints.push(joint);
 }
 return o;
}
class Crossing{
 constructor(scene){
   const o=this.root=new T.Group(),d=new R.Batch();scene.add(o);
   d.box(0x1e2934,7.37,3.2,2,.16,6.4,.16);
   d.box(0x172536,1.65,6.23,2,11.66,.16,.16);
   this.rows={};
   for(const x of [-2.3,4.68])d.box(0x0c1217,x,5.803,2,2.36,.892,.27);
   for(const [key,col,k] of [['red',0xff2609,-1],['amber',0xffad10,0],['green',0x15f667,1]]){
     const pair=this.rows[key]=new T.Group();o.add(pair);
     const dots=new R.Batch();
     for(const x of [-2.3,4.68]){
       const pos=x+k*.675;
       d.cyl(0x323840,pos,5.80,2.15,.245,.1,Math.PI/2);
       dots.cyl(col,pos,5.80,2.23,.208,.064,Math.PI/2);
       R.glow(pair,col,pos,5.8,2.31,2.18,2.18,.83);
     }
     dots.add(pair,R.light);
   }
   d.add(o,R.solid);
   this.people=[0x48a4ff,0xfcb42a,0xf2edec].map(walker);
   for(const person of this.people)o.add(person);
 }
 update(view,g){
   const sig=g&&g.signal,o=this.root;
   o.visible=!!(sig&&sig.at-g.z<174);if(!o.visible)return;
   view.place(o,0,sig.at);
   for(const k in this.rows)this.rows[k].visible=sig.color===k;
   this.people.forEach((a,i)=>{
     const u=R.clamp((sig.phase-i*.28)/6.32,0,1),q=i===1?-1:1;
     a.position.set((u*18-9)*q,.02,(i-1)*1.06);a.rotation.y=-q*Math.PI/2;
     const stride=Math.sin(u*69)*.44;
     a.userData.joints.forEach((j,n)=>j.rotation.x=stride*[1,-1,-1,1][n]);
   });
 }
}
Object.assign(R,{fleet,driver,Crossing,walker});
})(RW,THREE);
