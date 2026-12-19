// Real Drive routes, contracts and weather. No server calls.
(function(R){
'use strict';
const {clamp}=R,{dist,places,heading,angle}=R.city;
const catalog={
 taxi:['Taxi Driver',125,6,'01','TAXI'],
 delivery:['Delivery Mission',180,9,'02','CARGO'],
 bus:['Bus Driver',260,9,'03','BUS'],
 police:['Police Officer',310,6,'04','POLICE'],
 trail:['Off-road',350,11,'05','4×4']
};
const ids=Object.keys(catalog);
const trucks=['Jeep Wrangler','Range Rover','Mercedes-AMG G 63'];
const stops=[['Nyabugogo',5,-136],['Remera',52,107],['Kimironko',115,65],['Kicukiro',107,-56],['Kigali Heights',-108,174]];
const path=[[-149,-202],[-145,-159],[-100,-122],[-33,-133],[36,-165],[120,-131],[165,-58],[146,5],[78,55],[32,45],[-19,-4],[-89,1],[-146,61],[-130,121],[-66,174],[29,192],[112,134],[166,169]];
const trail=path.map(([x,z],i)=>({x,z,name:'Ridge '+i}));
const hill=(x,z)=>.087*z+6*Math.sin(.030*x+.008*z)+3.2*Math.cos(.04*z-.007*x)+1.7*Math.sin(.065*x-.027*z)+.19*Math.sin(.18*x)*Math.sin(.27*z);
function off(p){
 let d=Infinity;
 for(let i=1;i<trail.length;i++){
   const a=trail[i-1],b=trail[i],dx=b.x-a.x,dz=b.z-a.z;
   const k=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz),0,1);
   d=Math.min(d,Math.hypot(p.x-a.x-dx*k,p.z-a.z-dz*k));
 }
 return d;
}
function start(g,suspect){
 const kind=g.mode,idx=ids.indexOf(kind),spec=catalog[kind];
 if(!spec)return;
 g.job=kind;g.model=spec[2];g.prize=0;g.hold=0;
 g.car=R.cars[g.model];g.health=100;
 const n=g.s.workWins[idx],p=i=>({...places[i]});
 g.estimate=spec[1];g.shiftNumber=n+1;
 g.vehicleName=spec[4];
 if(kind==='taxi'){
   g.targets=[[0,1],[4,5],[7,3],[2,8]][n%4].map(p);
 }else if(kind==='delivery'){
   g.targets=[[4,2,1],[8,3,5],[0,7,6]][n%3].map(p);g.limit=210;
 }else if(kind==='bus'){
   g.targets=stops.map(([name,x,z])=>({name,x,z}));
   if(n%2)g.targets.reverse();
   g.passengers=0;
 }else if(kind==='police'){
   g.siren=true;g.suspect=suspect;g.targets=[suspect];g.limit=155;
 }else{
   g.trail=true;g.wrangler=g.s.trailCar===0;g.model=g.s.trailCar===1?9:11;
   g.vehicleName=trucks[g.s.trailCar];g.car=g.wrangler?['Jeep Wrangler',0,41,185,10,0xf1a331]:R.cars[g.model];
   Object.assign(g,trail[0]);g.a=heading(g,trail[1]);g.targets=trail.slice(1);g.fleet=[];g.limit=220;
 }
}
function check(g,dt){
 const d=dist(g,g.goal);
 if(g.limit&&g.t>=g.limit){g.finish(false);return}
 if(g.trail){
   if(d>11)return;
 }else{
   const intercept=g.job==='police';
   const can=intercept?d<15&&g.siren&&Math.abs(g.v-g.goal.v)<10&&Math.abs(angle(g.a-g.goal.a))<1.35:
     d<(g.job==='bus'?11:9)&&g.v<.35;
   g.hold=can?g.hold+dt:0;
   if(g.hold<(intercept?1.6:1.1))return;
 }
 if(g.job==='bus')g.passengers+=3+g.stage;
 if(g.stage===g.targets.length-1){g.finish(true);return}
 g.stage++;g.hold=0;g.emit('ding');g.navigate();
}
function sky(g){
 const t=g.t||0,work=g.lesson;
 const time=g.s.period;
 const phase=(t/178+.31)%1;
 const sun=Math.sin(phase*6.2831853);
 g.dark=work?.night?1:time===1?0:time===2?.44:time===3?1:clamp(.43-sun*1.68,0,1);
 const automatic=g.city||g.track[2]==='rain'?[1,2,3,2,4,1]:[1,1,2,1,4,1];
 const w=work?(work.rain?2:1):g.s.weather||automatic[Math.floor(t/37)%6];
 g.sky=w;g.wet=w===2||w===3;g.stormFlash=w===3&&((t%12<.14)||(t%12>.27&&t%12<.36))?1:0;
 g.grip=g.wet?(w===3?.77:.88):1;
}
function gear(g,k,clutch){
 if(!g.s.manualBox||g.reverse||g.city&&!['S','D'].includes(g.range))return 'drive';
 if(!clutch)return 'clutch';
 const next=clamp(g.gear+k,0,6);
 if(next>0&&g.v>g.car[2]*[0,.28,.45,.63,.79,.98,1.6][next]*1.14)return 'fast';
 g.gear=next;g.shift=.18;g.emit('tap');return 'ok';
}
function engage(g,input){
 g.clutch=!!(g.s.manualBox&&input.clutch);
 const manual=g.s.manualBox&&!g.reverse&&(!g.city||['D','S'].includes(g.range));
 g.detached=!!(g.clutch||manual&&g.gear===0);
 g.gearCap=manual?g.car[2]*[0,.28,.45,.63,.79,.98,1.6][g.gear]:Infinity;
 g.ratio=manual&&g.gear>1?clamp(.3+g.v/g.car[2]*3/(g.gear-1),.3,1):1;
}
function wear(g){
 if(g.job||g.lesson||g.mode==='online'||g.mode==='duo')return;
 const id=g.s.car;
 const value=g.city?100-g.health:100*(1-g.hp/g.maxHp);
 g.s.wear[id]=clamp(Math.round(value),0,80);
 R.save(g.s);
}
R.work={ids,trucks,catalog,start,check,trail,hill,off,sky,gear,engage,wear};
})(RW);
