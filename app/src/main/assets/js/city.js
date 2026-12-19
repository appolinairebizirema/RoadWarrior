// City coordinates in metres, east +x, north +z. The renderer negates z.
(function(R){
'use strict';
const {clamp}=R, PI=Math.PI, Q=PI/2, S=112, end=2*S;
const point=(x,z)=>({x,z}),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const heading=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const snap=v=>clamp(Math.round(v/S)*S,-end,end);
const altitude=(x,z)=>3.9*Math.sin((z+40)*.021)+1.8*Math.cos(x*.029)+
  (x>=-96&&x<=-16&&Math.abs(z-S)<18?2.7*Math.sin((x+96)*PI/80)**2:0);
const places=[
 ['Remera Dome',4,-68],['Kimironko Market',160,116],['Nyamirambo Plaza',-164,-108],
 ['Kigali Heights',-108,174],['Bizi-P Garage',116,-161],['Hilltop Hotel',52,228],
 ['Lake Fuel',-172,116],['City Park',-60,-220],['Central Parking',19,-153]
].map(([name,x,z],id)=>({name,x,z,id}));
const lots=[point(19,-153),point(131,-161),point(-93,174)];
const modes=['roam','circuit','clock','parking'];
const crossings=[point(0,-112),point(112,0),point(-112,0),point(0,112),point(112,112),point(-112,-112)];
const busStops=[point(5,-136),point(52,107),point(-107,-56)];
function road(x,z,pad=0){
 if(Math.max(Math.abs(x),Math.abs(z))>end+8.2-pad)return false;
 const d=Math.hypot(x,z);
 if(d<7.4+pad)return false;
 if(d<19-pad||Math.min(Math.abs(snap(x)-x),Math.abs(snap(z)-z))<=8.2-pad)return true;
 return lots.some(p=>Math.abs(x-p.x)<=13-pad&&Math.abs(z-p.z)<=14-pad);
}
function fits(x,z,a){
 // Check both ends, so the wheelbase cannot rotate through a building.
 for(const k of [-1.62,0,1.62])if(!road(x+k*Math.sin(a),z+k*Math.cos(a),1.08))return false;
 return true;
}
function phase(j,t){
 const u=(t+crossings.indexOf(j)*3+1)%26;
 return {ns:u<9?2:u<11?1:0,ew:u>=11&&u<20?2:u>=20&&u<22?1:0,walk:u>=22,u};
}
const nodes=[];
for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)nodes.push(point(i*S,j*S));
const edges=[];
nodes.forEach((a,i)=>{for(let j=i+1;j<nodes.length;j++)if(dist(a,nodes[j])===S)edges.push([a,nodes[j]])});
function closest(p){
 let best={gap:Infinity};
 for(const pair of edges){
   const [a,b]=pair,foot=point(clamp(p.x,a.x,b.x),clamp(p.z,a.z,b.z)),gap=dist(foot,p);
   if(gap<best.gap)best={pair,foot,gap};
 }
 return best;
}
// Shortest route over the grid, with partial costs for the two end streets.
function route(start,goal){
 if(dist(start,goal)<26&&Array.from({length:11},(_,i)=>i/10).every(t=>road(start.x+(goal.x-start.x)*t,start.z+(goal.z-start.z)*t)))return [point(start.x,start.z),goal];
 const A=closest(start),B=closest(goal);
 const cost=new Map(),via=new Map(),open=new Set(nodes);
 for(const n of A.pair)cost.set(n,dist(A.foot,n));
 while(open.size){
   let curr;
   for(const n of open)if(cost.has(n)&&(!curr||cost.get(n)<cost.get(curr)))curr=n;
   if(!curr)break;
   open.delete(curr);
   for(const n of open)if(dist(n,curr)===S&&(!cost.has(n)||cost.get(n)>cost.get(curr)+S)){
     cost.set(n,cost.get(curr)+S);via.set(n,curr);
   }
 }
 const middle=[];
 if(A.pair!==B.pair){
   let n=B.pair.reduce((a,b)=>cost.get(a)+dist(a,B.foot)<cost.get(b)+dist(b,B.foot)?a:b);
   while(n){middle.unshift(n);n=via.get(n)}
 }
 const path=[];
 for(const p of [A.foot,...middle,B.foot,goal]){
   if(path.length&&dist(p,path.at(-1))<.05)continue;
   if(path.length>=2&&Math.abs(angle(heading(path.at(-2),path.at(-1))-heading(path.at(-1),p)))<.001)path.pop();
   path.push(p);
 }
 // Route around the central island counterclockwise, including mid-circle reroutes.
 const pts=[point(start.x,start.z)];
 function add(p){if(dist(pts.at(-1),p)>.08)pts.push(p)}
 for(let i=0;i<path.length;i++){
   const p=path[i],prev=pts.at(-1),d=Math.hypot(p.x,p.z);
   if(d<10&&i<path.length-1)continue;
   const u=heading({x:0,z:0},prev),v=heading({x:0,z:0},p);
   let arc=(u-v+2*PI)%(2*PI);
   if(Math.hypot(prev.x,prev.z)>8&&d>10&&arc>.45&&arc<5.84&&
      (Math.hypot(prev.x,prev.z)<19||Math.abs(prev.x*p.z-prev.z*p.x)<.1&&prev.x*p.x+prev.z*p.z<0||
       (i>0&&!path[i-1].x&&!path[i-1].z))){
     for(let j=0,m=Math.ceil(arc/.39);j<=m;j++)add(point(13*Math.sin(u-arc*j/m),13*Math.cos(u-arc*j/m)));
   }
   add(p);
 }
 return pts;
}
function directions(start,goal){
 const line=route(start,goal);
 let total=0,next=0,turn=0;
 for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],len=dist(a,b);
   if(!turn&&len>2&&!(i===line.length-1&&len<7)){
     const bearing=heading(a,b),diff=angle(bearing-start.a);
     if(total<8&&len>11&&Math.abs(diff)>2.4){turn=3;next=0}
     else if((i>1||len>9)&&Math.abs(diff)>.74){turn=Math.sign(diff);next=total}
   }
   total+=len;
 }
 return {line,total,next:turn?next:total,turn};
}
// Lane-centred paths with quadratic corner fillets sampled in metres.
function pathOf(raw,lane=3.6){
 const pts=[],turns=raw.map(([x,z])=>point(x,z));
 const offset=(a,b)=>{const h=heading(a,b);return point(lane*Math.cos(h),-lane*Math.sin(h))};
 for(let i=0;i<turns.length;i++){
   const b=turns[i],a=turns[(i+turns.length-1)%turns.length],c=turns[(i+1)%turns.length];
   const v=offset(a,b),w=offset(b,c);
   const m=point(b.x+v.x+w.x,b.z+v.z+w.z),fa=heading(a,b),fb=heading(b,c);
   const r=10.5,from=point(m.x-r*Math.sin(fa),m.z-r*Math.cos(fa)),to=point(m.x+r*Math.sin(fb),m.z+r*Math.cos(fb));
   for(let n=0;n<=12;n++){
     const t=n/12,k=1-t;
     pts.push(point(k*k*from.x+2*t*k*m.x+t*t*to.x,k*k*from.z+2*t*k*m.z+t*t*to.z));
   }
 }
 let length=0;
 pts.forEach((p,i)=>{const b=pts[(i+1)%pts.length];p.at=length;p.a=heading(p,b);p.len=dist(p,b);length+=p.len});
 return {pts,length};
}
function sample(path,d){
 const s=(d%path.length+path.length)%path.length;
 let lo=0,hi=path.pts.length;
 while(lo+1<hi){let m=(lo+hi)>>1;if(path.pts[m].at<=s)lo=m;else hi=m}
 const p=path.pts[lo];
 return {x:p.x+Math.sin(p.a)*(s-p.at),z:p.z+Math.cos(p.a)*(s-p.at),a:p.a};
}
const paths=[
 [[0,-224],[0,-112],[112,-112],[112,-224]],
 [[-224,-112],[-224,112],[224,112],[224,-112]],
 [[-112,-224],[-112,224],[112,224],[112,-224]],
 [[224,224],[-224,224],[-224,-224],[224,-224]],
 [[112,112],[-112,112],[-112,-112],[112,-112]],
 [[224,-224],[-112,-224],[-112,112],[224,112]],
 [[-112,-224],[-112,-112],[0,-112],[0,-224]]
];
// Ordinary traffic stays on the perimeter of the roundabout block.
const routes=paths.map((r,i)=>pathOf(r,i===2||i===0?4.35:3.5));
const raceLoop=[[0,-224],[0,-112],[112,-112],[112,112],[-112,112],[-112,-224]];
const circuit=pathOf(raceLoop,2.8);
const gridStart=circuit.pts[12].at-183-circuit.pts[12].z;
const raceGates=raceLoop.slice(1).concat([[0,-224],[0,-183]]).map(p=>point(...p));
const timed=[point(0,-112),point(-112,-112),point(-112,112),point(112,112),point(112,224)];
function position(car){
 Object.assign(car,sample(car.path,car.s));
 const ahead=sample(car.path,car.s+9);car.turn=angle(ahead.a-car.a);
 car.indicator=Math.abs(car.turn)>.15?Math.sign(car.turn):0;
}
function vehicle(path,s,type,speed,paint){
 const e={path,s,type,speed,paint,v:speed,wait:0,cool:0};position(e);return e;
}
function traffic(g,dt){
 const fleet=g.fleet,nearby=[g,...fleet];
 for(const e of fleet){
   let target=e.speed*(Math.abs(e.turn)>.18?.63:1);
   const sn=Math.sin(e.a),cs=Math.cos(e.a);
   for(const j of crossings){
     const x=j.x-e.x,z=j.z-e.z,along=x*sn+z*cs;
     if(along<10||along>45||Math.abs(x*cs-z*sn)>7)continue;
     const state=phase(j,g.t),green=Math.abs(cs)>.7?state.ns:state.ew;
     if(green!==2)target=Math.min(target,Math.sqrt(Math.max(0,10*(along-12.8-R.lengthOf(e.type)/2))));
   }
   for(const b of nearby){
     if(e===b)continue;
     const x=b.x-e.x,z=b.z-e.z,d=x*sn+z*cs;
     if(d<.1||d>28||Math.abs(x*cs-z*sn)>2.22)continue;
     const room=d-(R.lengthOf(e.type)+R.lengthOf(b.type))*.5-2;
     target=Math.min(target,Math.sqrt(10*Math.max(0,room)));
   }
   e.cool-=dt;
   if(e.type==='bus'&&e.cool<=0)for(const p of busStops){
     const x=p.x-e.x,z=p.z-e.z,d=x*sn+z*cs;
     if(Math.abs(x*cs-z*sn)>3.5||d<-.5||d>25)continue;
     target=Math.min(target,Math.sqrt(Math.max(0,9*d)));
     if(d<.55){e.wait=4;e.cool=12;break}
   }
   if(e.wait>0){e.wait-=dt;target=0}
   e.braking=target<e.v-.2||target<.5;
   e.v+=clamp(target-e.v,-10*dt,3*dt);
   e.s+=e.v*dt;position(e);
   if(dist(e,g)<5&&e.v>6&&!e.near)g.emit(e.x<g.x?'passL':'passR');
   e.near=dist(e,g)<7;
 }
}

// Cast three short rays from the active bumper. Measure against the
// drivable boundary, wheel stops and oriented footprints of nearby vehicles.
const stops=lots.flatMap(p=>[-2,-1,0,1,2].map(k=>point(p.x+3.6,p.z+3.9*k)));
function clearance(g){
 const sn=Math.sin(g.a),cs=Math.cos(g.a),sign=g.reverse?-1:1;
 const cars=g.fleet.concat(g.rivals).filter(e=>dist(e,g)<13);
 const blocks=stops.filter(p=>dist(p,g)<9);
 for(let i=0;i<=16;i++){
   const d=i*.25,along=sign*(2.16+d);
   for(const side of [-.93,0,.93]){
     const x=g.x+along*sn+side*cs,z=g.z+along*cs-side*sn;
     if(!road(x,z,.18))return d;
     for(const b of blocks)if(Math.abs(x-b.x)<.21&&Math.abs(z-b.z)<1.28)return d;
     for(const e of cars){
       const s=Math.sin(e.a),c=Math.cos(e.a),dx=x-e.x,dz=z-e.z;
       if(Math.abs(s*dx+c*dz)<=R.lengthOf(e.type)/2&&Math.abs(c*dx-s*dz)<=R.widthOf(e.type))return d;
     }
   }
 }
 return Infinity;
}
// Each district has five painted rows. Keep all starts inside the lot,
 // including the narrow approach to the second and third lots.
function school(level){
 const k=clamp(level|0,1,50)-1,group=Math.floor(k/5),n=k%5;
 const lot=lots[group%3],row=[0,1,-1,2,-2][n],parallel=group===2||group===9;
 const backwards=group===1||group===4||group===7||group===9;
 const dir=backwards?-1:1;
 const x=lot.x-(parallel?4:0),z=lot.z+3.9*row;
 const goal={x,z,name:'P'+(k+1)};
 const start=parallel?{x:x-4,z:lot.z+(row>0?-7:7),a:row>0?0:PI}:
   {x:lot.x-(k===0?15:10.2),z:lot.z+3.9*row*(group<2?.74:.32),a:Q*dir};
 const blocks=[];
 const add=(x,z,a)=>blocks.push({x,z,a,type:'sedan',v:0,paint:(blocks.length+group)%6,parked:true});
 if(parallel){
   goal.z=lot.z+row*1.55;
   start.z=lot.z+(row>0?-8:8);
   start.a=((row>0)===backwards)?PI:0;
   for(const q of [-1,1])add(x,goal.z+q*5.95,0);
 }else if(group>=3){
   for(let j=-2;j<=2;j++)if(j!==row)add(lot.x,lot.z+3.9*j,Q);
 }
 return {level:k+1,lot,group,n,goal,start,blocks,parallel,backwards,suv:group===8,
  night:group===6||group===9,rain:group===7||group===9,covered:group===5,
  target:group===0?12:parallel?46:group===1?21:28};
}
function grid(g){
 const field=[];
 for(let id=0;id<7;id++){
   const driver=R.drivers[id],lane=id%2?-5.6:0;
   const car=vehicle(circuit,gridStart+8+Math.floor(id/2)*8,'rival',
     [11.6,14.3,17.6,21][g.s.difficulty]*(.88+.021*id),driver.car);
   Object.assign(car,{id,driver,lane,offset:lane,wait:0,v:0});
   car.x+=lane;field.push(car);
 }
 return field;
}
function runGrid(g,dt){
 const field=[...g.rivals,g,...g.fleet];
 let rank=1;
 const back=g.stage?g.targets[g.stage-1]:g.targets.at(-1);
 const leg=dist(back,g.goal);
 const along=clamp(leg-dist(g,g.goal),0,leg);
 const progress=g.completed+(g.targets.slice(0,g.stage).reduce((d,b,j)=>d+dist(b,g.targets[(j+6)%7]),0)+along)/1120;
 for(const e of g.rivals){
   const sx=Math.sin(e.a),cz=Math.cos(e.a);
   let speed=e.speed*(Math.abs(e.turn)>.3?.68:1);
   e.wait-=dt;
   for(const b of field){
     if(b===e)continue;
     const dx=b.x-e.x,dz=b.z-e.z;
     const ahead=dx*sx+dz*cz,side=dx*cz-dz*sx;
     if(ahead<0||ahead>22||Math.abs(side)>2.35)continue;
     const other=e.lane<0?0:-5.6,shift=other-e.offset;
     if(e.wait<0&&Math.abs(e.turn)<.12&&field.every(o=>o===e||
      Math.hypot(o.x-e.x-cz*shift,o.z-e.z+sx*shift)>10)){
        e.lane=other;e.wait=1.6;
     }
     if(ahead<13)speed=Math.min(speed,Math.max(0,(b.v||0)+(ahead-7)*1.8),Math.max(0,(ahead-4.7)/dt));
   }
   e.braking=e.v>speed+.15;e.v+=clamp(speed-e.v,-22*dt,7*dt);
   e.s+=dt*e.v;
   position(e);
   const offset=e.offset+clamp(e.lane-e.offset,-dt*5,dt*5);
   const x=e.x+Math.cos(e.a)*offset,z=e.z-Math.sin(e.a)*offset;
   if(fits(x,z,e.a)){e.offset=offset;e.x=x;e.z=z}
   else{e.offset=e.lane=0}
   if(Math.abs(e.lane-e.offset)>.2)e.indicator=Math.sign(e.lane-e.offset);
   const f=(e.s-gridStart)/circuit.length;
   if(f>progress)rank++;
   if(f>=g.laps&&!e.finished)e.finished=g.t;
 }
 g.position=rank;
}
const saveKey='appo_city_7';
function readCity(){
 const empty={fuel:100,x:2,z:-183,a:0,dest:0,best:{},visited:0};
 try{
   const p=JSON.parse(localStorage.getItem(saveKey));
   if(p&&[p.x,p.z,p.a].every(Number.isFinite)&&fits(p.x,p.z,p.a)&&places[p.dest]){
     const best={};
     for(const m of [...modes,'circuit3','circuit5','circuit10'])if(Number.isFinite(p.best?.[m])&&p.best[m]>0)best[m]=p.best[m];
     return {...empty,fuel:Number.isFinite(p.fuel)?clamp(p.fuel,0,100):100,x:p.x,z:p.z,a:p.a,dest:p.dest|0,visited:p.visited|0,best};
   }
 }catch(_){}
 return empty;
}
class City{
 constructor(s,mode='roam',emit=()=>{},fresh=false){
   const file=readCity(),roam=mode==='roam',park=mode==='parking';
   Object.assign(this,{city:true,mode,s,car:R.cars[s.car],track:R.tracks[0],emit,file,
     x:2,z:-183,a:0,v:0,vx:0,y:0,miles:0,gear:1,rpm:940,shift:0,range:'D',coastBack:false,
     ride:new R.Chassis(),engine:!roam||file.fuel>0,fuel:roam?file.fuel:100,
     proximity:Infinity,ping:0,scan:0,
     lights:true,indicate:0,steering:0,hand:false,braking:false,hurt:0,t:0,started:false,
     done:false,win:false,saveIn:3,refresh:0,stage:0,hold:0,limit:mode==='clock'?82:mode==='circuit'?115:0,
     targets:park?[places[8]]:mode==='clock'?timed:mode==='circuit'?raceGates:null,
     dest:roam?file.dest:8,fleet:[],rivals:[],paid:false,autoBlink:0,manual:0});
   if(!this.engine)this.rpm=0;
   if(roam&&!fresh)Object.assign(this,{x:file.x,z:file.z,a:file.a});
   this.health=100;this.bumps=0;this.completed=this.splitAt=this.lastLap=0;this.bestLap=Infinity;
   this.laps=mode==='circuit'?s.laps:1;this.position=mode==='circuit'?8:1;
   if(mode==='circuit')this.limit=this.laps*[150,130,112,95][s.difficulty];
   if(park){
     this.lesson=school(s.school);Object.assign(this,this.lesson.start);
     this.targets=[this.lesson.goal];this.indicate=0;
     if(this.lesson.suv)this.car=R.cars[2];
   }
   const kinds=['bus','taxi','sedan','bike','truck','sedan'];
   for(let i=0;i<routes.length;i++){
     const p=routes[i],count=Math.ceil(p.length/180);
     for(let j=0;j<count;j++){
       const kind=kinds[(i+j)%6],e=vehicle(p,(j+.24)*p.length/count,kind,kind==='bus'?9:11+(j%4),j%5);
       if(i===0&&j===0){e.s=p.pts[12].at-153-p.pts[12].z;position(e)}
       if(i===6&&j===1){e.s=p.pts[38].at+145+p.pts[38].z;position(e)}
       if(dist(e,this)>18&&this.fleet.every(k=>dist(e,k)>12))this.fleet.push(e);
     }
   }
   if(park)this.fleet=this.lesson.blocks;
   if(mode==='circuit'){
     this.fleet=this.fleet.filter(e=>e.path===routes[3]);
     this.rivals=grid(this);
   }
   if(R.work){
     const runner=mode==='police'?vehicle(circuit,gridStart+35,'rival',15,1):null;
     if(runner){runner.name='GT 01';this.fleet=this.fleet.filter(e=>e.path===routes[3])}
     R.work.start(this,runner);R.work.sky(this);
   }
   if(!this.job&&!this.lesson)this.health=100-(s.wear[s.car]||0);
   this.navigate();
 }
 get reverse(){return this.range==='R'||(this.range==='N'&&this.coastBack)}
 set reverse(on){this.range=on?'R':'D'}
 select(range){
   if(!['P','R','N','D','S'].includes(range))return false;
   const backwards=this.reverse;
   if(this.v>.15&&(range==='P'||(range!=='N'&&backwards!==(range==='R'))))return false;
   if(this.v<=.15){this.v=0;this.gear=1;this.shift=0}
   this.coastBack=backwards;this.range=range;
   this.scan=0;this.navigate();return true;
 }
 ignition(){
   if(this.v>.15||!this.fuel)return false;
   this.engine=!this.engine;this.v=0;this.gas=false;this.rpm=this.engine?940:0;
   this.emit(this.engine?'ignition':'shutdown');return true;
 }
 get atPump(){return this.mode==='roam'&&dist(this,places[6])<12}
 refuel(){
   if(this.v>.15||this.mode!=='roam'||(!this.atPump&&this.fuel>0))return false;
   // Emergency reserve if stranded. It covers a route across the district.
   this.fuel=this.atPump?100:15;this.save();return true;
 }
 sensors(dt){
   if(this.trail)return;
   this.scan-=dt;this.ping-=dt;
   if(!this.engine||this.range==='P'||this.v>5.6){
     this.proximity=Infinity;this.scan=this.ping=0;return;
   }
   if(this.scan<=0){
     this.scan=.08;
     this.proximity=clearance(this);
   }
   if(this.proximity<Infinity&&this.ping<=0){
     this.emit('sonar');this.ping=.105+this.proximity*.17;
   }
 }
 navigate(){
   this.goal=this.targets?this.targets[this.stage]:places[this.dest];
   this.nav=this.trail?{line:[{x:this.x,z:this.z},...this.targets.slice(this.stage)],turn:0,total:dist(this,this.goal),next:dist(this,this.goal)}:directions(this,this.goal);this.refresh=.18;
   // Show the upcoming turn before the checkpoint is reached.
   const next=this.targets?.[this.stage+1];
   if(next&&!this.nav.turn){
     const bend=angle(heading(this.goal,next)-this.a);
     if(Math.abs(bend)>.71)this.nav.turn=Math.sign(bend);
   }
   this.signal=null;
   if(this.mode==='roam'&&!this.reverse)for(const j of crossings){
     const dx=j.x-this.x,dz=j.z-this.z;
     const sn=Math.sin(this.a),cs=Math.cos(this.a);
     const along=sn*dx+cs*dz;
     if(along>10&&along<53&&Math.abs(cs*dx-sn*dz)<8){
       const state=phase(j,this.t);
       this.signal={light:Math.abs(cs)>.7?state.ns:state.ew,walk:state.walk,dist:along-10};break;
     }
   }
 }
 choose(id){
   if(this.mode!=='roam'||!places[id])return;
   this.dest=id;this.arrived=false;this.navigate();this.save();
 }
 save(){
   if(this.mode==='roam')Object.assign(this.file,{fuel:this.fuel,x:this.x,z:this.z,a:this.a,dest:this.dest});
   try{localStorage.setItem(saveKey,JSON.stringify(this.file));return true}catch(_){return false}
 }
 reset(){
   this.ride=new R.Chassis();
   this.v=this.steering=this.vx=0;this.reverse=false;this.hand=false;
   if(this.trail){
     const p=R.work.trail[this.stage];Object.assign(this,{x:p.x,z:p.z,a:heading(p,this.goal)});
   }else if(this.lesson)Object.assign(this,this.lesson.start);
   else{
     const p=closest(this).foot;
     if(Math.hypot(p.x,p.z)<24){this.x=3.6;this.z=-28;this.a=0}
     else{
       const ns=snap(p.x)===p.x;
       this.a=ns?(Math.cos(this.a)<0?PI:0):(Math.sin(this.a)<0?-Q:Q);
       this.x=p.x+3.6*Math.cos(this.a);this.z=p.z-3.6*Math.sin(this.a);
     }
   }
   this.navigate();
 }
 finish(win){
   if(this.done)return;
   this.done=true;this.win=win;
   if(win){
     if(this.lesson){
       const l=this.lesson,k=l.level-1;
       this.rating=1+(this.bumps===0?1:0)+(this.t<=l.target?1:0);
       this.s.stars[k]=Math.max(this.rating,this.s.stars[k]||0);
       this.s.times[k]=Math.min(this.s.times[k]||Infinity,Math.ceil(this.t*100));
     }
     const key=this.mode==='circuit'?this.mode+this.laps:this.mode;
     this.file.best[key]=Math.min(this.file.best[key]||Infinity,this.t);
     this.prize=this.mode==='circuit'?180:this.mode==='parking'?45:120;
     if(this.job){
       this.s.workWins[R.work.ids.indexOf(this.job)]++;
       this.prize=this.estimate+Math.max(0,25-this.bumps*5);
     }
     this.s.coins+=this.prize;this.s.xp+=this.prize;R.save(this.s);
   }
   this.save();this.emit(win?'win':'over');
 }
 check(dt){
   if(this.job)return R.work.check(this,dt);
   const d=dist(this,this.goal);
   if(this.mode==='roam'){
     if(d<9&&!this.arrived){
       this.arrived=true;this.file.visited|=1<<this.dest;this.emit('arrive');this.save();
     }else if(d>17)this.arrived=false;
   }else if(this.mode==='parking'){
     const l=this.lesson,dx=Math.abs(this.x-this.goal.x),dz=Math.abs(this.z-this.goal.z);
     const target=l.parallel?l.start.a:(l.backwards?-Q:Q);
     const tolerance=l.suv?.69:l.group===9?.6:.91;
     this.aligned=Math.abs(angle(this.a-target))<.235&&
       (l.parallel?dx<tolerance&&dz<1.15:dx<1.26&&dz<tolerance)&&(!l.backwards||this.usedReverse);
     this.hold=this.aligned&&this.v<.12?this.hold+dt:0;
     if(this.hold>1.2)this.finish(true);
   }else if(d<(this.mode==='circuit'&&this.stage===6?5:16)){
     if(this.stage===this.targets.length-1){
       if(this.mode==='circuit'){
         R.split(this);
         if(this.completed>=this.laps){
           this.position=1+this.rivals.filter(e=>e.finished).length;
           this.finish(this.position===1);
         }else{this.stage=0;this.navigate()}
       }else this.finish(true);
     }else{this.stage++;this.navigate();this.emit('ding')}
   }
   if(this.limit&&this.t>=this.limit)this.finish(false);
 }
 contact(){
   if(this.hurt||this.v<.4)return;
   this.hurt=1;this.bumps++;this.emit('hit');
   this.health=clamp(this.health-Math.round(3+this.v*.55),5,100);
 }
 step(dt,i={}){
   if(this.done)return;
   R.gears(this,dt,i);R.work?.sky(this);R.work?.engage(this,i);
   const engaged=this.range!=='N'&&this.range!=='P';
   this.started=this.started||!!(this.engine&&engaged&&i.gas);
   if(!this.started&&this.mode!=='roam'){
     if(this.engine)this.rpm+=((this.range==='N'&&i.gas?4900:940)-this.rpm)*Math.min(1,dt*9);
     this.sensors(dt);return;
   }
   this.t+=dt;this.saveIn-=dt;this.refresh-=dt;
   this.hurt=Math.max(0,this.hurt-dt);
   this.hand=!!i.hand;this.braking=this.hand||!!i.brake||this.range==='P';
   this.gas=this.engine&&!!i.gas&&!this.braking;
   this.skid=this.hand&&this.v>6;
   let max=this.reverse?7:this.mode==='parking'?6.7:this.job==='bus'?19:this.job==='delivery'?23:this.car[2]*.77+this.s.up.engine;
   if(this.trail){
     this.rough=R.work.off(this);
     max=Math.min(max,this.rough>7?10:24);
   }
   max=Math.min(max,this.gearCap??Infinity);
   const sport=this.range==='S';
   const power=(1-(100-this.health)*.002)*(this.job==='bus'?5:sport?11.5:9)*(1-.85*this.v/Math.max(1,max))*(this.grip||1)*(this.ratio||1);
   const accel=this.hand?-28:this.braking?-18*(this.grip||1):!engaged||this.detached?-.85:this.gas?power:-2.7;
   const grade=this.trail?(R.work.hill(this.x+Math.sin(this.a),this.z+Math.cos(this.a))-R.work.hill(this.x,this.z))*(this.reverse?-1:1):0;
   this.v=clamp(this.v+dt*(accel-(this.braking?0:grade*3)),0,this.detached?Infinity:Math.max(max,this.v-9*dt));
   if(this.engine){
     if(engaged)R.Race.prototype.drivetrain.call(this,dt);
     else this.rpm+=((this.gas?4900:940)-this.rpm)*Math.min(1,dt*9);
     if(this.mode==='roam'){
       this.fuel=Math.max(0,this.fuel-dt*(.008+this.v*.007+(this.gas?.065:0))*(sport?1.25:1));
       if(!this.fuel){this.engine=this.gas=false;this.rpm=0;this.emit('shutdown');this.save()}
     }
   }
   const steer=clamp((i.steer||0)*this.s.steer,-1,1);
   this.steering+=(steer-this.steering)*(1-Math.exp(-dt*13));
   this.vx=this.steering*11;
   if(Math.abs(steer)>.3){this.autoBlink=.86;this.lastSide=Math.sign(steer)}
   this.autoBlink-=dt;this.indicate=this.manual||(this.autoBlink>0?this.lastSide:0);
   const sign=this.reverse?-1:1;
   const yaw=(this.job==='bus'?.62:this.lesson?.suv?.81:1)*(this.grip||1)*this.steering*Math.min(this.v/4.7,2.4/(1+this.v*.022))*(this.hand?1.42:1);
   let a=this.a+sign*yaw*dt;
   const correction=Math.round(a/Q)*Q-a;
   if(!this.trail&&!steer&&Math.abs(correction)<.35&&Math.hypot(this.x,this.z)>20&&this.v>1)a+=correction*Math.min(1,dt*5);
   const dx=Math.sin(a)*this.v*dt*sign,dz=Math.cos(a)*this.v*dt*sign;
   let x=this.x+dx,z=this.z+dz;
   if(this.trail){
     x=clamp(x,-226,226);z=clamp(z,-226,226);
   }else if(!fits(x,z,a)){
     this.contact();
     if(fits(x,this.z,a)&&Math.abs(dx)>.001)z=this.z;
     else if(fits(this.x,z,a)&&Math.abs(dz)>.001)x=this.x;
     else{x=this.x;z=this.z;a=this.a;this.v=0}
     this.v*=.91;
   }
   if(!this.lesson&&!this.trail)traffic(this,dt);
   if(this.suspect){
     const e=this.suspect;
     e.v=(Math.abs(e.turn)>.19?8.6:15)+Math.min(2,this.shiftNumber*.3);
     e.s+=dt*e.v;position(e);
   }
   if(this.rivals.length)runGrid(this,dt);
   for(const e of [...this.fleet,...this.rivals]){
     const l=(x-e.x)*Math.sin(e.a)+(z-e.z)*Math.cos(e.a);
     const w=(x-e.x)*Math.cos(e.a)-(z-e.z)*Math.sin(e.a);
     if(Math.abs(l)<R.lengthOf(e.type)*.5+(this.job==='bus'?3.6:this.job==='delivery'?2.5:1.55)&&Math.abs(w)<(e.type==='bike'?1.22:this.lesson?.suv?2.08:1.92)&&
        dist({x,z},e)<dist(this,e)){
       this.contact();
       x=this.x;z=this.z;this.v=0;break;
     }
   }
   if(this.reverse&&this.v>.1)this.usedReverse=true;
   this.miles+=sign*Math.hypot(x-this.x,z-this.z);
   this.x=x;this.z=z;this.a=angle(a);
   this.ride.step(this,dt);
   if(!this.trail)this.sensors(dt);else this.ride.heave+=Math.min(.056,(this.rough||0)*.006)*Math.sin(this.miles*1.87)*Math.min(1,this.v/8);
   this.check(dt);
   if(this.refresh<=0)this.navigate();
   if(this.saveIn<0&&this.mode==='roam'){this.save();this.saveIn=3}
 }
}
Object.assign(R,{City,city:{school,road,fits,clearance,route,directions,places,lots,crossings,phase,busStops,dist,angle,heading,altitude,edges,nodes,modes,snap,readCity}});
})(RW);
