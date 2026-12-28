// World coordinates in metres. East is X, south is Z.
(function(R){
const [points,links,stops,names,streets]=Kigali15,adj=points.map(()=>[]),buckets=new Map(),clamp=R.clamp;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const [direction,unpaved,roundabouts,buildings,distances]=window.City19;
const reverse=points.map(()=>[]),dirt=new Set(unpaved),rings=new Set(roundabouts);
const edges=links.map(([a,b,kind,street],id)=>{
 const p=points[a],q=points[b],len=dist(p,q),x=(q[0]-p[0])/len,z=(q[1]-p[1])/len;
 const width=[3.1,3.8,5.1,6.4][kind];
 const edge={width,kind,name:streets[street],a,b,p,q,len,x,z,id,angle:Math.atan2(x,-z)};
 edge.one=direction[id]||0;edge.dirt=dirt.has(id);edge.roundabout=rings.has(id);
 function link(u,v){adj[u].push({to:v,len,width});reverse[v].push({to:u,len,width,dirt:edge.dirt,climb:Math.max(0,points[v][2]-points[u][2])})}
 if(edge.one>=0)link(a,b);
 if(edge.one<=0)link(b,a);
 const key=Math.floor((p[0]+q[0])/160)+','+Math.floor((p[1]+q[1])/160);
 edge.tile=key;if(!buckets.has(key))buckets.set(key,[]);
 buckets.get(key).push(edge);return edge;
});
function near(x,z,r=1){
 const list=[],a=Math.floor(x/80),b=Math.floor(z/80);
 for(let i=a-r;i<=a+r;i++)for(let j=b-r;j<=b+r;j++){
   const items=buckets.get(i+','+j);if(items)list.push(...items);
 }
 return list;
}
function nearest(x,z,list=near(x,z)){
 let best=Infinity,result;
 for(const e of list){
   const d=clamp((x-e.p[0])*e.x+(z-e.p[1])*e.z,0,e.len),u=e.p[0]+e.x*d,v=e.p[1]+e.z*d;
   const gap=(x-u)**2+(z-v)**2;
   if(gap<best){best=gap;result={e,x:u,z:v,d,gap:Math.sqrt(gap),h:e.p[2]+(e.q[2]-e.p[2])*d/e.len}}
 }
 return result;
}
// Cache a reverse shortest-path tree for each destination.
// Dijkstra in road metres. Bound the cache so cycling stops cannot retain 53 trees.
const cache=new Map();
function stopNode(id){return id<0?-id-1:stops[id]}
// Index each street once. Negative destinations are graph nodes, not mission IDs.
const street29=new Map(),markers29=new Map();
function roads29(){
 if(street29.size)return street29;
 for(const e of edges){
   if(!e.name||!e.name.trim())continue;
   const old=street29.get(e.name);
   if(!old||old.len<e.len)street29.set(e.name,e);
 }
 for(const [name,e] of street29){
   // Select an endpoint without stealing another street's label at a junction.
   const node=[e.a,e.b].find(n=>!markers29.has(-1-n))??e.a;
   e.pin29=-1-node;
   if(!markers29.has(e.pin29))markers29.set(e.pin29,name);
 }
 return street29;
}
let junctions33;
function crossings33(){
 if(junctions33)return junctions33;
 const byNode=new Map();junctions33=[];
 for(const e of edges){
   if(!e.name?.trim())continue;
   for(const n of [e.a,e.b]){
     if(adj[n].length+reverse[n].length<3)continue;
     let set=byNode.get(n);
     if(!set)byNode.set(n,set=new Set());
     set.add(e.name.trim());
   }
 }
 for(const [node,set] of byNode)if(set.size>1){
   const label=[...set].sort().join(' × '),id=-1-node;
   junctions33.push([label,id]);
   if(!markers29.has(id))markers29.set(id,label);
 }
 return junctions33;
}
const labels34=new Map((window.City19[7]||[]).map(([name,i])=>[-1-i,name.replace(/[<>&]/g,'')]));
function label(id){
 if(labels34.has(id))return labels34.get(id);
 if(id>=0)return names[id];
 if(markers29.has(id))return markers29.get(id);
 const p=points[stopNode(id)];return nearest(p[0],p[1]).e.name||'Map pin';
}
function route(id,main=false){
 const key=main===2?'hill'+id:main?'main'+id:id;
 if(cache.has(key))return cache.get(key);
 const end=stopNode(id),cost=new Float64Array(points.length).fill(Infinity),next=new Int32Array(points.length).fill(-1);
 const heap=[end],prio=[0];cost[end]=0;
 while(heap.length){
   const u=heap[0],value=prio[0],last=heap.pop(),tail=prio.pop();
   if(heap.length){
     let i=0;
     while(i*2+1<heap.length){
       let j=2*i+1;if(prio[j+1]<prio[j])j++;
       if(prio[j]>=tail)break;
       heap[i]=heap[j];prio[i]=prio[j];i=j;
     }
     heap[i]=last;prio[i]=tail;
   }
   if(value!==cost[u])continue;
   for(const {to,len,width,dirt,climb} of reverse[u]){
     const v=value+(main===2?climb*12:0)+len*(main===2?1:main?(dirt?5:width<3.5?1.8:width<4?1.35:1):1);if(cost[to]<=v)continue;
     cost[to]=v;next[to]=u;
     let i=heap.length;
     while(i>0){
       const j=(i-1)>>1;if(prio[j]<=v)break;
       heap[i]=heap[j];prio[i]=prio[j];i=j;
     }
     heap[i]=to;prio[i]=v;
   }
 }
 // Through exit for the westbound platform at Nyabugogo. A shortest path
 // from the centre node would require reversing a long coach at the kerb.
 if(!main&&(id===14||id===2)&&stops[5]===35260&&next[35262]===60196){
   for(const n of [35261,35260]){
     const edge=adj[n].find(o=>o.to===n+1);
     if(!edge)throw Error('Nyabugogo access changed');
     next[n]=edge.to;cost[n]=edge.len+cost[edge.to];
   }
 }
 if(cache.size>=3)cache.delete(cache.keys().next().value);
 // Keep route choice separate from the odometer.
 if(main){
   cost.fill(Infinity);cost[end]=0;
   for(let i=0;i<points.length;i++){
     if(Number.isFinite(cost[i]))continue;
     const pending=[];let n=i;
     while(n>=0&&!Number.isFinite(cost[n])&&pending.length<points.length){pending.push(n);n=next[n]}
     while(pending.length&&n>=0){const prev=pending.pop();cost[prev]=cost[n]+dist(points[prev],points[n]);n=prev}
   }
 }
 const tree={cost,next};cache.set(key,tree);return tree;
}
function gps(m){
 const {e,d}=m.road,{cost,next}=route(m.target,m.shift?false:m.main31);
 const a=e.one===1&&d>.1?Infinity:cost[e.a]+d,b=e.one===-1&&e.len-d>.1?Infinity:cost[e.b]+e.len-d;
 m.remaining=Math.min(a,b);m.path=[];
 if((m.target===14||m.target===2)&&m.shift?.line27&&[35259,35260,35261].includes(e.a)&&Math.abs(e.b-e.a)===1&&Math.min(e.a,e.b)>=35259){
   const exit=Math.max(e.a,e.b);
   m.remaining=cost[exit]+(exit===e.b?e.len-d:d);
   for(let n=exit;n!==-1&&m.path.length<points.length;n=next[n])m.path.push(n);
   return;
 }
 for(let n=a<b?e.a:e.b;n!==-1&&m.path.length<points.length;n=next[n])m.path.push(n);
}
function reset(m,id){
 m.autoPath=null;m.arrived=false;const [x,z,h]=points[stopNode(id)];m.x=x;m.z=z;m.h=h;m.road=nearest(x,z);gps(m);
 const p=points[m.path.find(n=>n!==stopNode(id))??adj[stopNode(id)][0].to];m.a=Math.atan2(p[0]-x,z-p[1]);
}
function start(g){
 const m=g.world15={target:1,cam:0,fuel:100,temp:26,roll:0,side:0,dist:0,traffic:[],trail:[],slide:0,history:[],assist:false};
 reset(m,0);g.started=true;g.step=step;g.signals=false;g.hp=g.maxHp;g.v=0;
 return m;
}
function turn(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function steerTo(m){
 let p=points[m.path[0]];if(!p)return 0;
 for(let j=1;j<m.path.length&&Math.hypot(p[0]-m.x,p[1]-m.z)<13;j++)p=points[m.path[j]];
 return turn(Math.atan2(p[0]-m.x,m.z-p[1])-m.a);
}
// Follow the selected polyline without jumping to a parallel street at a tight turn.
function follow(m,distance){
 let path=m.autoPath;
 if(!path||m.autoTarget!==m.target){
   path=m.autoPath=m.path.slice();m.autoTarget=m.target;
 }
 while(path.length){
   const p=points[path[0]],dx=p[0]-m.x,dz=p[1]-m.z,l=Math.hypot(dx,dz);
   if(l>distance){
     m.x+=dx*distance/l;m.z+=dz*distance/l;
     const diff=turn(Math.atan2(dx,-dz)-m.a);
     m.a+=diff*.18;
     break;
   }
   m.x=p[0];m.z=p[1];distance-=l;path.shift();
 }
}
// Four damped wheel contacts. Sample in world space so both axles encounter
// the same feature, even when reversing. Coordinates are in metres, time in s.
function setup29(g){return R.life16?.wallet?.parts29?.[g.s?.car]}
function tyres29(g){
 const set=setup29(g)?.tyres;
 const psi=setup29(g)?.psi37;
 const grip=psi===1?(g.world15?.road?.e?.dirt?1.08:.958):psi===2?(g.wet?.915:.982):1;
 return grip*(set===1?(g.wet?1.14:.97):set===2?(g.wet?.91:1.075):1);
}
function springs27(g,dt){
 const m=g.world15,{e}=m.road,kind=(m.shift||m.fleet)?.kind,bus=kind==='bus';
 const track=bus?1.059:.79,front=bus?2.16:1.4,rear=bus?(window.mobile16?2.51:6.02):1.4;
 const sn=Math.sin(m.a),cs=Math.cos(m.a),s=m.springs27??=Array.from({length:4},()=>({y:0,v:0}));
 const out=g.ride.travel14??=[0,0,0,0];
 const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps;
 const omega=bus?18:[25,31,20][setup29(g)?.springs||0];
 for(let k=0;k<4;k++){
   const w=s[k],side=k<2?-track:track,f=k%2?-rear:front;
   const x=m.x+cs*side+sn*f,z=m.z+sn*side-cs*f;
   const dx=x-e.p[0],dz=z-e.p[1],al=dx*e.x+dz*e.z,ac=dx*e.z-dz*e.x;
   const edge=clamp((Math.abs(ac)-e.width+.24)*2,0,1);
   const hole31=e.dirt&&e.len>12&&e.id%3===0?.057*Math.exp(-((al-e.len*.61)**2/.36+(ac-.87)**2/.22)):0;
   const bump=e.kind===1&&e.id%7===0&&e.len>16?.056*Math.max(0,1-Math.abs(al-e.len*.48)/1.15):0;
   const surface=(e.dirt?.031:.005)*(Math.sin(x*2.6+z*1.6)+.58*Math.cos(z*4.5-x*1.9));
   w.target=clamp(bump-hole31+surface+edge*.064+(g.flat14&&k===0?.031*Math.cos(m.dist*3):0),-.08,.11);
   for(let n=0;n<steps;n++){
     w.v+=h*(omega*omega*(w.target-w.y)-1.36*omega*w.v);
     w.y=clamp(w.y+w.v*h,-.09,.12);
   }
   out[k]=w.y;
 }
 const [a,b,c,d]=out;
 m.lift27=(a+b+c+d)*.25;
 m.tilt27=(a+c-b-d)/((front+rear)*2);
 m.bank27=(c+d-a-b)/(4*track);
}
function step(dt,i){
 const g=this,m=g.world15;
 if(m.replay||m.atlas)return;
 if(typeof document!=="undefined"&&document.documentElement||!m.testRoute26)m.assist=false;
 if(m.assist&&(i.steer||i.gas||i.hand||i.brake))m.assist=false;
 if(m.assist){
   const diff=steerTo(m),target=Math.min(16,Math.max(3,15-18*Math.abs(diff)),Math.sqrt(m.remaining*4));
   i={...i,gas:g.v<target,throttle:.63,pressure:.42,brake:g.v>target+1,holdReverse:false,steer:clamp(diff*1.8,-1,1)};
 }
 i=R.gears(g,dt,i);g.t+=dt;R.work.sky(g);R.work.engage(g,i);
 g.braking=!!(i.brake||i.hand);g.gas=!!(i.gas&&!m.off30&&!g.braking&&m.fuel>0);
 g.boost=g.gas&&i.boost&&g.nitro>1;g.nitro=clamp(g.nitro+dt*(g.boost?-17:4),0,g.cap);
 V14.drive(g,dt,i);
 const dir=g.reverse?-1:1,steer=clamp(i.steer||0,-1,1);
 m.temp+=dt*((g.braking?g.v*.29:0)+Math.abs(m.slide)*.51-(m.temp-26)*.035);
 const grip=g.grip*tyres29(g)*(g.wet?.83:1)*(m.road.e.dirt?.86:1)*clamp(1-Math.max(0,m.temp-92)*.004,.64,1);
 const limit=g.reverse?7:g.car[2]*(g.boost?1.2:1)*(.69+.31*g.hp/g.maxHp)*(g.flat14?.62:1),torque=.72+.28*Math.sin(g.rpm/7500*Math.PI);
 const grade=(m.road.e.q[2]-m.road.e.p[2])/m.road.e.len*(Math.sin(m.a)*m.road.e.x-Math.cos(m.a)*m.road.e.z);
 const bus=(m.shift||m.fleet)?.kind==='bus',mass=bus?1.45+(m.shift?.count||0)*.004:1;
 // Progressive fade after sustained braking. Cool more quickly in moving air.
 m.heat29=clamp((m.heat29||0)+dt*((g.braking&&!i.hand?g.v*.007*mass:0)-.018-g.v*.00065),0,1);
 const cfg32=setup29(g),turbo32=cfg32?.turbo32&&!bus;
 const fade=1-.22*Math.max(0,m.heat29-.55)/.45;
 const force=g.braking?-(i.hand?6.1:10.3*fade*(cfg32?.noABS32&&g.wet&&g.v>5?.73:1))*grip/mass*(i.hand?1:i.pressure??1):g.gas&&!g.detached&&g.v<g.gearCap?(bus?4:g.boost?(cfg32?.nos38?21:19):g.car[4]*([1,1.04,1.09,1.14][cfg32?.engine38||0]||1)*(turbo32?1.098:.97))*torque*grip*g.ratio*(i.throttle??1)*(1-.8*g.v/limit)*(g.shift>0?.55:1): -2.2-.002*g.v*g.v;
 g.v=clamp(g.v+dt*(force-(g.v>.5&&!g.braking?9.81*grade*dir:0)),0,limit);
 m.fuel=Math.max(0,m.fuel-(m.off30?0:dt)*(g.gas?.009+.0008*g.v:.001));
 if(!m.fuel&&g.v<.1)m.fuel=12;
 g.steering+=(steer-g.steering)*(1-Math.exp(-dt*(bus?5.6:8)));
 g.skid=!!((i.hand||cfg32?.noABS32&&g.braking&&g.wet)&&g.v>6);
 g.lock27=(bus?.64:.71)/(1+.041*g.v);
 const yaw=g.steering*dir*g.v*Math.tan(g.lock27)/(bus?5.3:2.68);
 const cap=10.6*grip/Math.max(1,g.v),actual=clamp(yaw,-cap,cap)*(g.skid?1.3:1);
 const excess=clamp(yaw-actual,-.52,.52);
 g.skid ||= Math.abs(excess)>.12&&g.v>9;
 const prev25={x:m.x,z:m.z,a:m.a};
 m.a+=actual*dt;m.slide+=(((i.hand?-.36:-.047)*actual-.27*excess)*g.v-m.slide)*Math.min(1,dt*6*grip);g.vx=m.slide;
 const vx=Math.sin(m.a)*g.v*dir+Math.cos(m.a)*m.slide,vz=-Math.cos(m.a)*g.v*dir+Math.sin(m.a)*m.slide;
 if(m.assist)follow(m,g.v*dt);else{m.autoPath=null;m.x+=vx*dt;m.z+=vz*dt;}
 let road=nearest(m.x,m.z);
 const edgeLimit=road.e.width-.55;
 if(road.gap>edgeLimit){
   if(road.gap>edgeLimit+2.35&&road.gap>m.road.gap){
     if(g.v>6&&g.hurt<=0){g.hp=Math.max(10,g.hp-9);g.emit('hit');g.hurt=.8;m.side=Math.sign(steer||1)}
     Object.assign(m,prev25);road=nearest(m.x,m.z);g.v=m.slide=0;
   }else g.v*=Math.exp(-dt*1.1);
 }
 const box=R.cup25.body(m);
 if(m.traffic.some(o=>R.cup25.overlap(box,o))||[...m.cross20?.values()||[]].some(p=>R.cup25.inside(box,p.x,p.z))){
   if(m.assist){
     // Clear a blocked auto route at a standstill, without driving through the queued car.
     m.hold25=(m.hold25||0)+dt;m.autoPath=null;
     if(m.hold25>2.5)m.traffic.forEach((o,j)=>{if(R.cup25.overlap(box,o))delete m.traffic[j]});
   }else if(g.v>4&&!g.hurt){g.emit('hit');g.hurt=.8;g.hp=Math.max(10,g.hp-8)}
   Object.assign(m,prev25);road=nearest(m.x,m.z);g.v=m.slide=0;
 }else m.hold25=0;
 g.hurt=Math.max(0,g.hurt-dt);m.road=road;m.h+=(road.h-m.h)*Math.min(1,dt*19);
 m.dist+=g.v*dir*dt;g.z+=g.v*dt;g.x=0;g.drivetrain(dt);g.ride.step(g,dt);springs27(g,dt);
 m.roll+=(clamp(actual*g.v*.006,-.13,.13)-m.roll)*dt*6;
 if(m.assist&&m.autoPath){
   m.path=m.autoPath;
   const n=m.path[0];
   m.remaining=n==null?0:Math.hypot(points[n][0]-m.x,points[n][1]-m.z)+route(m.target).cost[n];
 }else if(m.lastEdge!==road.e||m.lastTarget!==m.target||!m.navAt||g.t-m.navAt>.12){
   gps(m);m.navAt=g.t;m.lastEdge=road.e;m.lastTarget=m.target;
 }
 if(m.remaining<12&&!m.arrived){m.arrived=true;if(m.assist)g.v=0;m.assist=false;m.autoPath=null;g.emit('perfect')}
 if(m.remaining>22)m.arrived=false;
 if(m.arrived&&m.tour30?.length&&!m.shift){
   m.target=m.tour30.shift();m.arrived=false;m.autoPath=null;gps(m);
 }
 if(!m.lastFrame||g.t-m.lastFrame>.06){
   m.lastFrame=g.t;m.history.push([m.x,m.h,m.z,m.a,m.dist]);if(m.history.length>220)m.history.shift();
 }
 traffic(g,dt);
}
function traffic(g,dt){
 const m=g.world15;
 const C=R.cup25,hero=C.body(m);
 if(typeof document!=="undefined"&&document.documentElement||!m.testRoute26)C.queueSpace(g,m.traffic,g.t);
 if(!m.pool||g.t>m.scan){m.pool=near(m.x,m.z,2);m.scan=g.t+1}
 for(let j=0;j<8+g.s.density*5;j++){
   let e=m.traffic[j];
   if(!e||Math.hypot(e.x-m.x,e.z-m.z)>210){
     const edge=m.pool[(j*29+Math.floor(g.t*2))%m.pool.length];
     if(!edge||Math.hypot(edge.q[0]-m.x,edge.q[1]-m.z)<36||Math.hypot(edge.p[0]-m.x,edge.p[1]-m.z)<36)continue;
     e=m.traffic[j]={variant:Math.floor(j/6)%2,rescue:j===8,a:edge.one===-1?edge.b:edge.a,b:edge.one===-1?edge.a:edge.b,width:edge.width,d:0,v:7,kind:['bike','taxi','sedan','bus','sedan','truck'][j%6],turns:0};
   }
   const previous=Number.isFinite(e.x)?{...e}:null;
   const a=points[e.a],b=points[e.b],l=dist(a,b),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;
   e.x=a[0]+e.d*x-e.width*.48*z;e.z=a[1]+e.d*z+e.width*.48*x;e.y=a[2]+(b[2]-a[2])*e.d/l;e.yaw=Math.atan2(x,-z);
   const gap=Math.hypot(m.x-e.x,m.z-e.z),ahead=(m.x-e.x)*x+(m.z-e.z)*z;
   const urgent=!e.rescue&&((g.t<m.horn30&&ahead<0&&gap<17&&e.width>3.4)||m.traffic.some(o=>o?.rescue&&Math.hypot(o.x-e.x,o.z-e.z)<25&&Math.cos(o.yaw-e.yaw)>.7&&(o.x-e.x)*x+(o.z-e.z)*z<0));
   e.pull=(e.pull||0)+clamp((urgent?1:0)-(e.pull||0),-dt,dt);
   e.yield25=(e.yield25||0)+clamp((m.assist&&gap<27?Math.max(0,3.5-e.width*.48):0)-(e.yield25||0),-dt,dt*1.65);
   e.x-=z*(e.pull+e.yield25);e.z+=x*(e.pull+e.yield25);
   const crossing=m.cross20?.get(e.a+','+e.b)??m.cross20?.get(e.b+','+e.a);
   const yieldToWalker=crossing&&((crossing.x-e.x)*x+(crossing.z-e.z)*z)>1&&Math.hypot(crossing.x-e.x,crossing.z-e.z)<Math.max(9,e.v*1.28);
   if(e.kind==='bus'&&l-e.d<15&&e.visited20!==e.b&&stops.includes(e.b)){
     e.stop=g.t+5;e.visited20=e.b;
   }
   const rearGap=C.clearance(e,hero);
   // Yield to cross traffic predicted to arrive first. Slot order breaks ties.
   const crossing29=!m.assist&&l-e.d<18&&l-e.d>3&&m.traffic.some((o,k)=>{
     if(!o||o===e||e.b!==o.b||o.a===e.a||Math.abs(Math.cos(o.yaw-e.yaw))>.78)return false;
     const gap=dist(points[o.a],b)-o.d;
     if(gap>19||gap<=0)return false;
     const lead=(l-e.d)/Math.max(e.v,3)-gap/Math.max(o.v,3);
     return lead>.55||Math.abs(lead)<=.55&&k<j;
   });
   const walking31=m.foot&&(m.foot.x-e.x)*x+(m.foot.z-e.z)*z>0&&Math.abs((m.foot.x-e.x)*z-(m.foot.z-e.z)*x)<2.1&&Math.hypot(m.foot.x-e.x,m.foot.z-e.z)<6+e.v*1.1;
   const wait=walking31||rearGap<C.buffer(e,true)+(g.reverse?5:g.v<1?1.4:0)+e.v*.32||m.traffic.some(o=>o&&o!==e&&C.clearance(e,o)<C.buffer(e)+e.v*.48&&Math.cos(e.yaw-o.yaw)>.52);
   e.braking=wait||walking31||crossing29||!!yieldToWalker||e.stop>g.t;e.v+=clamp((e.braking?0:9+j%5)-e.v,-11*dt,3*dt);if(e.yieldUntil26>g.t){
     e.braking=true;e.v=0;
     if(e.backUntil26>g.t&&!yieldToWalker){
       e.d-=1.7*dt;
       if(e.d<0){
         const prev=e.backEdges26?.at(-1);
         if(prev){
           e.backEdges26=e.backEdges26.slice(0,-1);e.b=e.a;e.a=prev.a;e.width=prev.width;
           e.d+=dist(points[e.a],points[e.b]);e.turns=Math.max(0,e.turns-1);
         }else e.d=0;
       }
     }
   }else e.d+=dt*e.v;
   if(R.cup25.overlap(e,R.cup25.body(m))||m.traffic.some(o=>o!==e&&R.cup25.overlap(e,o))||(m.foot&&R.cup25.inside(e,m.foot.x,m.foot.z))){
     if(!previous)delete m.traffic[j];
     else m.traffic[j]={...previous,braking:true,v:0,d:Math.max(0,previous.d-(previous.v||0)*dt)};
     continue;
   }
   if(!m.assist&&gap<2.7&&g.v>4&&!g.hurt){g.hp=Math.max(10,g.hp-12);g.v*=.46;g.hurt=1;g.emit('hit');m.side=Math.sign(e.x-m.x)}
   if(l-e.d<18){
     const options=adj[e.b].filter(k=>k.to!==e.a),list=options.length?options:adj[e.b],q=points[list[(j+e.turns)%list.length].to];
     const angle=turn(Math.atan2(q[0]-b[0],b[1]-q[1])-e.yaw);
     e.indicator=Math.abs(angle)>.37?Math.sign(angle):0;
   }else e.indicator=0;
   if(e.d>=l){
     let options=adj[e.b].filter(k=>k.to!==e.a);if(!options.length)options=adj[e.b];
     e.backEdges26=[...(e.backEdges26||[]).slice(-2),{a:e.a,width:e.width}];
     e.a=e.b;const option=options[(j+e.turns++)%options.length];e.b=option.to;e.width=option.width;e.d-=l;
     if(e.kind==='bus'&&e.turns%15===0)e.stop=g.t+3.5;
   }
 }
}
R.network15={crossings33,tyres29,roads29,springs27,buildings,distances,reverse,stopNode,label,points,edges,adj,stops,names,buckets,dist,near,nearest,route,start,reset,gps,steerTo};
})(RW);
