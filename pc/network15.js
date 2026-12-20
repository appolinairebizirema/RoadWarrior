// World coordinates in metres. East is X, south is Z.
(function(R){
const [points,links,stops,names]=Kigali15,adj=points.map(()=>[]),buckets=new Map(),clamp=R.clamp;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const edges=links.map(([a,b],id)=>{
 const p=points[a],q=points[b],len=dist(p,q),x=(q[0]-p[0])/len,z=(q[1]-p[1])/len;
 const edge={a,b,p,q,len,x,z,id,angle:Math.atan2(x,-z)};
 adj[a].push({to:b,len});adj[b].push({to:a,len});
 const key=Math.floor((p[0]+q[0])/160)+','+Math.floor((p[1]+q[1])/160);
 if(!buckets.has(key))buckets.set(key,[]);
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
const cache=[];
function route(id){
 if(cache[id])return cache[id];
 const end=stops[id],cost=points.map(()=>Infinity),next=points.map(()=>-1),todo=[end];
 cost[end]=0;
 while(todo.length){
   const u=todo.pop();
   for(const {to,len} of adj[u]){
     if(cost[to]<=cost[u]+len)continue;
     cost[to]=cost[u]+len;next[to]=u;todo.push(to);
   }
 }
 return cache[id]={cost,next};
}
function gps(m){
 const {e,d}=m.road,{cost,next}=route(m.target);
 const a=cost[e.a]+d,b=cost[e.b]+e.len-d;
 m.remaining=Math.min(a,b);m.path=[];
 for(let n=a<b?e.a:e.b;n!==-1&&m.path.length<points.length;n=next[n])m.path.push(n);
}
function reset(m,id){
 const [x,z,h]=points[stops[id]];m.x=x;m.z=z;m.h=h;m.road=nearest(x,z);gps(m);
 const p=points[m.path.find(n=>n!==stops[id])??adj[stops[id]][0].to];m.a=Math.atan2(p[0]-x,z-p[1]);
}
function start(g){
 const m=g.world15={target:1,cam:0,fuel:100,temp:26,roll:0,side:0,dist:0,traffic:[],trail:[],slide:0,history:[],assist:false};
 reset(m,0);g.started=true;g.step=step;g.signals=false;g.hp=g.maxHp;g.v=0;
 return m;
}
function turn(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function steerTo(m){
 let p=points[m.path[0]];
 for(let j=1;j<m.path.length&&Math.hypot(p[0]-m.x,p[1]-m.z)<13;j++)p=points[m.path[j]];
 return turn(Math.atan2(p[0]-m.x,m.z-p[1])-m.a);
}
function step(dt,i){
 const g=this,m=g.world15;
 if(m.replay)return;
 if(m.assist&&(i.steer||i.gas||i.hand||i.brake))m.assist=false;
 if(m.assist){
   const diff=steerTo(m),target=Math.min(16,Math.max(3,15-18*Math.abs(diff)),Math.sqrt(m.remaining*4));
   i={...i,gas:g.v<target,throttle:.63,pressure:.42,brake:g.v>target+1,holdReverse:false,steer:clamp(diff*1.8,-1,1)};
 }
 i=R.gears(g,dt,i);g.t+=dt;R.work.sky(g);R.work.engage(g,i);
 g.braking=!!(i.brake||i.hand);g.gas=!!(i.gas&&!g.braking&&m.fuel>0);
 g.boost=g.gas&&i.boost&&g.nitro>1;g.nitro=clamp(g.nitro+dt*(g.boost?-17:4),0,g.cap);
 V14.drive(g,dt,i);
 const dir=g.reverse?-1:1,steer=i.steer||0;
 m.temp+=dt*((g.braking?g.v*.29:0)+Math.abs(m.slide)*.51-(m.temp-26)*.035);
 const grip=g.grip*clamp(1-Math.max(0,m.temp-92)*.004,.64,1);
 const limit=g.reverse?7:g.car[2]*(g.boost?1.2:1),torque=.72+.28*Math.sin(g.rpm/7500*Math.PI);
 const grade=(m.road.e.q[2]-m.road.e.p[2])/m.road.e.len*(Math.sin(m.a)*m.road.e.x-Math.cos(m.a)*m.road.e.z);
 const force=g.braking?-(i.hand?15:19*grip)*(i.hand?1:i.pressure??1):g.gas?(g.boost?19:g.car[4]*.97)*torque*grip*(i.throttle??1)*(1-.8*g.v/limit)*(g.shift>0?.55:1): -2.2-.002*g.v*g.v;
 g.v=clamp(g.v+dt*(force-(g.v>.5&&!g.braking?9.81*grade*dir:0)),0,limit);
 m.fuel=Math.max(0,m.fuel-dt*(g.gas?.009+.0008*g.v:.001));
 if(!m.fuel&&g.v<.1)m.fuel=12;
 g.steering+=(steer-g.steering)*Math.min(1,dt*8);
 g.skid=!!(i.hand&&g.v>6);
 const yaw=g.steering*dir*Math.min(g.v*.215,1.76/(1+g.v*.021))*(g.skid?1.32:1);
 m.a+=yaw*dt;m.slide+=((g.skid?-.36:-.047)*yaw*g.v-m.slide)*Math.min(1,dt*6*grip);g.vx=m.slide;
 const vx=Math.sin(m.a)*g.v*dir+Math.cos(m.a)*m.slide,vz=-Math.cos(m.a)*g.v*dir+Math.sin(m.a)*m.slide;
 m.x+=vx*dt;m.z+=vz*dt;
 let road=nearest(m.x,m.z);
 if(road.gap>7.35){
   m.x=road.x+(m.x-road.x)*7.28/road.gap;m.z=road.z+(m.z-road.z)*7.28/road.gap;
   if(g.v>6&&g.hurt<=0){g.hp=Math.max(10,g.hp-9);g.emit('hit');g.hurt=.8;m.side=Math.sign(steer||1)}
   g.v*=Math.exp(-dt*5);m.slide=0;
 }
 g.hurt=Math.max(0,g.hurt-dt);m.road=road;m.h+=(road.h-m.h)*Math.min(1,dt*19);
 m.dist+=g.v*dir*dt;g.z+=g.v*dt;g.x=0;g.drivetrain(dt);g.ride.step(g,dt);
 m.roll+=(clamp(yaw*g.v*.006,-.13,.13)-m.roll)*dt*6;
 gps(m);
 if(m.remaining<12&&!m.arrived){m.arrived=true;m.assist=false;g.emit('perfect')}
 if(m.remaining>22)m.arrived=false;
 if(!m.lastFrame||g.t-m.lastFrame>.06){
   m.lastFrame=g.t;m.history.push([m.x,m.h,m.z,m.a,m.dist]);if(m.history.length>220)m.history.shift();
 }
 traffic(g,dt);
}
function traffic(g,dt){
 const m=g.world15;
 if(!m.pool||g.t>m.scan){m.pool=near(m.x,m.z,2);m.scan=g.t+1}
 for(let j=0;j<8+g.s.density*5;j++){
   let e=m.traffic[j];
   if(!e||Math.hypot(e.x-m.x,e.z-m.z)>210){
     const edge=m.pool[(j*29+Math.floor(g.t*2))%m.pool.length];
     if(!edge||Math.hypot(edge.p[0]-m.x,edge.p[1]-m.z)<36)continue;
     e=m.traffic[j]={a:edge.a,b:edge.b,d:0,v:7,kind:['bike','taxi','sedan','bus','sedan','truck'][j%6],turns:0};
   }
   const a=points[e.a],b=points[e.b],l=dist(a,b),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;
   e.x=a[0]+e.d*x-3*z;e.z=a[1]+e.d*z+3*x;e.y=a[2]+(b[2]-a[2])*e.d/l;e.yaw=Math.atan2(x,-z);
   const gap=Math.hypot(m.x-e.x,m.z-e.z),ahead=(m.x-e.x)*x+(m.z-e.z)*z;
   const wait=(gap<13&&ahead>0&&Math.abs((m.x-e.x)*z-(m.z-e.z)*x)<2.4)||m.traffic.some(o=>o&&o!==e&&Math.hypot(e.x-o.x,e.z-o.z)<8&&(o.x-e.x)*x+(o.z-e.z)*z>0&&Math.cos(e.yaw-o.yaw)>.7);
   e.braking=wait||e.stop>g.t;e.v+=clamp((e.braking?0:9+j%5)-e.v,-11*dt,3*dt);e.d+=dt*e.v;
   if(gap<2.7&&g.v>4&&!g.hurt){g.hp=Math.max(10,g.hp-12);g.v*=.46;g.hurt=1;g.emit('hit');m.side=Math.sign(e.x-m.x)}
   if(e.d>=l){
     let options=adj[e.b].filter(k=>k.to!==e.a);if(!options.length)options=adj[e.b];
     e.a=e.b;e.b=options[(j+e.turns++)%options.length].to;e.d-=l;
     if(e.kind==='bus'&&e.turns%15===0)e.stop=g.t+3.5;
   }
 }
}
R.network15={points,edges,adj,stops,names,buckets,dist,near,nearest,route,start,reset,gps,steerTo};
})(RW);
