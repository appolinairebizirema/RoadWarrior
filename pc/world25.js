(function(R,T){
'use strict';
const N=R.network15,P=N.points,L=R.life16,C=R.cup25={},clip=R.clamp;
let config=['Sprint',6,3,1];
C.bind=()=>{
 const b=document.createElement('button');b.id='cup25';b.hidden=true;b.textContent='🏁  SIGANWA   ·   8';document.body.append(b);
 b.onclick=()=>{
  const box=L.modal();
  box.innerHTML=`<header>NYABUGOGO　 /　 KN 1 <button>×</button></header>
  <div class="pair"><label>Isiganwa<select><option>Sprint</option><option>Circuit</option><option>Elimination</option><option>400 m</option></select></label>
  <label>Unyura<select>${[6,7,14].map(n=>'<option value="'+n+'">'+N.names[n]+'</option>').join('')}</select></label></div>
  <div class="pair"><label>Inshuro<select><option>3</option><option>5</option><option>10</option></select></label>
  <label>Urwego<select><option value="0">Easy</option><option value="1">Normal</option><option value="2">Hard</option></select></label></div>
  <p>Imodoka ikurikira umuhanda. Tanga umuriro, fata feri mu makoni, unyure ku bandi ukoresheje ← →.</p>
  <button id="grid25" class="active" style="width:100%">TANGIRA　 /　 8 RACERS</button>`;
  const fields=[...box.querySelectorAll('select')];
  fields.forEach((f,i)=>f.value=config[i]);
  (fields[0].onchange=()=>{fields[1].disabled=fields[0].value==='400 m';fields[2].disabled=fields[0].value!=='Circuit'})();
  box.querySelector('header button').onclick=L.close;
  box.querySelector('#grid25').onclick=()=>{config=fields.map((f,i)=>i?+f.value:f.value);L.close();L.state().action('run25')};
 };
 return b;
};
function course(type,target){
 const nodes=[60197,17372,60198,60199,35262,60196,96454],ds=[0];
 for(const id of [target,...(['Circuit','Elimination'].includes(type)?[-60198]:[])]){
  const next=N.route(id).next;
  while(next[nodes.at(-1)]>=0&&nodes.length<P.length)nodes.push(next[nodes.at(-1)]);
 }
 for(let i=1;i<nodes.length;i++)ds.push(ds[i-1]+N.dist(P[nodes[i-1]],P[nodes[i]]));
 return {nodes,ds,length:ds.at(-1)};
}
function point(c,d){
 d=((d%c.length)+c.length)%c.length;
 let lo=0,hi=c.ds.length-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(c.ds[mid]<=d)lo=mid;else hi=mid}
 const a=P[c.nodes[lo]],b=P[c.nodes[hi]],q=(d-c.ds[lo])/(c.ds[hi]-c.ds[lo]);
 return {x:a[0]+q*(b[0]-a[0]),z:a[1]+q*(b[1]-a[1]),y:a[2]+q*(b[2]-a[2]),hi};
}
function angle(p,q){return Math.atan2(q.x-p.x,p.z-q.z)}
function place(c,r,d,lane){
 const p=point(c,d),before=point(c,Math.max(0,d-3)),after=point(c,Math.min(c.finish-.01,d+3)),yaw=angle(before,after);
 // Round the corners where two road segments meet.
 p.x=(before.x+p.x*2+after.x)/4;p.z=(before.z+p.z*2+after.z)/4;
 Object.assign(r,{d,lane,x:p.x+lane*Math.cos(yaw),z:p.z+lane*Math.sin(yaw),yaw,y:p.y,hi:p.hi});
}
C.start=(g,args=config)=>{
 const [type,target,count,level]=args,m=g.world15,c=m.cup=course(type,target);
 Object.assign(c,{type,level,time:-3,laps:type==='Elimination'?7:type==='Circuit'?count:1,lap:1,rank:8});
 c.finish=type==='400 m'?428:c.length*c.laps-.02;
 c.cars=['Keza','Kenny','Aline','Eric','Diane','Dan','Sam','YOU'].map((name,j)=>{
  const r={name,j,v:0,kind:j%3?'sedan':'taxi',variant:j%2,side:j%2?1:-1};
  place(c,r,28-3.8*j,r.side*1.42);return r;
 });
 m.target=target;m.traffic=c.cars.slice(0,7);g.step=race;sync(m);
};
function sync(m){
 const c=m.cup,r=c.cars[7];
 Object.assign(m,{x:r.x,z:r.z,h:r.y,a:r.yaw,dist:r.d,road:N.nearest(r.x,r.z),remaining:c.finish-r.d,path:c.nodes.slice(r.hi,r.hi+70)});
 c.rank=1+c.cars.filter(o=>!o.out&&o.d>r.d).length;
 c.lap=Math.min(c.laps,1+Math.floor(r.d/c.length));
}
function race(dt,i){
 const g=this,m=g.world15,c=m.cup,r=c.cars[7];
 if(c.result||m.replay||m.atlas)return;
 c.time+=dt;if(c.time<0)return;
 g.t+=dt;R.work.sky(g);g.reverse=false;g.braking=!!(i.hand||i.brake);g.gas=!!(i.gas&&!g.braking);
 g.boost=g.gas&&i.boost&&g.nitro>1;g.nitro=clip(g.nitro+dt*(g.boost?-17:4),0,g.cap);
 g.steering+=((i.steer||0)-g.steering)*Math.min(1,dt*9);
 V14.drive(g,dt,i);
 const field=c.cars.filter(o=>!o.out).sort((a,b)=>b.d-a.d);
 for(const o of field){
  if(o.done)continue;
  const ahead=field.findLast(b=>b!==o&&b.d>o.d&&b.d-o.d<19&&Math.abs(b.lane-o.lane)<2.15);
  const pt=x=>point(c,Math.min(c.finish-.01,o.d+x)),bend=1-Math.cos(angle(pt(0),pt(10))-angle(pt(10),pt(30)));
  let lane,speed;
  if(o===r){
   lane=clip(o.lane+g.steering*dt*5,-1.7,1.7);
   speed=clip(o.v+dt*(g.braking?-19:g.gas?(g.boost?17:9)*(i.throttle??1):-3),0,g.car[2]*(g.boost?1.2:1));
   if(speed>29-10*bend)speed=Math.max(0,speed-dt*bend*34);
  }else{
   if(ahead&&Math.abs(o.lane-o.side*1.42)<.07&&!field.some(b=>b!==o&&Math.abs(b.d-o.d)<8&&b.lane*o.side<0))o.side*=-1;
   lane=o.lane+clip(o.side*1.42-o.lane,-dt*3,dt*3);
   const goal=(29+6*c.level-o.j*.85+2*Math.sin(o.d*.018+o.j))/(1+bend*2.8);
   speed=o.v+clip(goal-o.v,-16*dt,(6+c.level+.24*o.j)*dt);
  }
  const old={...o},blocked=()=>field.some(b=>b!==o&&!b.done&&Math.abs(o.y-b.y)<3&&
    ((Math.abs(b.d-o.d)<5.3&&Math.abs(b.lane-o.lane)<2.16)||C.overlap(o,b)));
  const advance=l=>place(c,o,Math.min(c.finish,old.d+speed*dt),l);
  advance(lane);if(blocked())advance(old.lane);
  if(blocked()){
    Object.assign(o,old);speed=0;o.stuck=(old.stuck||0)+dt;
    // Recover from a boxed-in corner on a free lane behind the contact.
    if(o.stuck>1.25){
      recover:for(let back=0;back<=42&&back<old.d;back+=3){
       for(const side of [-old.side,old.side]){
        place(c,o,old.d-back,side*1.46);
        if(!blocked()&&(back||Math.abs(o.lane-old.lane)>2)){
          o.side=side;o.stuck=0;break recover;
        }
        Object.assign(o,old);
       }
      }
    }
  }else o.stuck=0;
  o.braking=speed<old.v;o.v=speed;
  if(o.d>=c.finish){o.done=true;o.time=c.time}
 }
 g.v=r.v;g.z=r.d;g.drivetrain(dt);g.ride.step(g,dt);sync(m);
 c.rank=1+c.cars.filter(o=>o!==r&&!o.out&&(o.done||o.d>r.d)).length;
 if(c.type==='Elimination'&&field.length>2&&field[0].d>=c.length*(9-field.length)){
   const last=field.at(-1);last.out=true;if(last===r)c.result='ELIMINATED';
 }
 if(r.out)c.rank=field.length;
 if(r.done)c.result='FINISH';
 if(c.result){g.v=0;g.gas=false;g.emit('perfect')}
 m.traffic=c.cars.slice(0,7).map(o=>o.out||o.done?null:o);
 if(!m.history.length||g.t-(m.at25||0)>.065){m.at25=g.t;m.history.push([m.x,m.h,m.z,m.a,m.dist]);if(m.history.length>220)m.history.shift()}
}
C.hud=(bar,g)=>{
 const c=g.world15.cup;
 const label=c.result||(c.time<0?'NYABUGOGO  ·  '+Math.ceil(-c.time):c.time<1?'GO!':c.type);
 const html='<strong>'+label+'　 P'+c.rank+' / '+c.cars.filter(o=>!o.out).length+'</strong><strong>LAP '+c.lap+'/'+c.laps+'　 '+Math.max(0,c.time).toFixed(1)+' s</strong>'+(c.result?'<button style="pointer-events:auto" id="again25">↻ Ongera</button><button style="pointer-events:auto" id="end25">Home</button>':'');
 if(html!==bar.innerHTML){bar.innerHTML=html;if(c.result){bar.querySelector('#again25').onclick=()=>L.state().action('run25');bar.querySelector('#end25').onclick=()=>L.state().action('home')}}
};
// Oriented footprints, with the extra coach section behind its front axle.
C.body=m=>({x:m.x,z:m.z,yaw:m.a,kind:m.shift?.kind||m.fleet?.kind,hero:true});
function rect(o){
 const a=o.yaw,s=Math.sin(a),c=Math.cos(a),bus=o.kind==='bus',ext=o.hero&&bus&&!window.mobile16?1.76:0;
 return [o.x-s*ext,o.z+c*ext,s,c,bus?4.32+ext:o.kind==='truck'?3.3:o.kind==='moto'||o.kind==='bike'?1.23:2.54,bus?1.31:o.kind==='moto'||o.kind==='bike'?.52:1.07];
}
C.overlap=(u,v)=>{
 if(!v||Math.abs(u.x-v.x)>17||Math.abs(u.z-v.z)>17)return false;
 const [x,z,s,c,l,w]=rect(u),[X,Z,S,D,L,W]=rect(v),a=Math.abs(s*S+c*D),b=Math.abs(s*D-c*S),i=x-X,j=z-Z;
 return Math.abs(i*s-j*c)<l+a*L+b*W&&Math.abs(i*c+j*s)<w+b*L+a*W&&Math.abs(i*S-j*D)<L+a*l+b*w&&Math.abs(i*D+j*S)<W+b*l+a*w;
};
C.inside=(o,x,z)=>{
 const [u,v,s,c,l,w]=rect(o);
 return Math.abs((x-u)*s-(z-v)*c)<l+.26&&Math.abs((x-u)*c+(z-v)*s)<w+.26;
};
C.unsafe=(m,x,z)=>C.inside(C.body(m),x,z)||m.traffic.some(o=>o&&Math.abs(o.x-x)<7&&C.inside(o,x,z));
C.surface=(x,z,h,a,kind,hero)=>{
 const truck=kind==='bus',front=truck?4.18:2.3,back=truck?(hero&&!window.mobile16?7.7:4.18):2.32;
 const s=Math.sin(a),c=Math.cos(a),pool=N.near(x,z);
 const height=d=>{
   const y=N.nearest(x+s*d,z-c*d,pool)?.h??h;
   return h+clip(y-h,-.34*Math.abs(d),.34*Math.abs(d));
 };
 const f=front*.66,b=back*.74,grade=(height(f)-height(-b))/(f+b);
 return [Math.atan(grade),Math.max(h,height(front)-front*grade,height(-back)+back*grade)];
};
const base=P[35260],rot=Math.atan2(14,32),co=Math.cos(rot),si=Math.sin(rot);
C.yard=(x,z)=>{
 const dx=x-base[0],dz=z-base[1],u=co*dx-si*dz,v=-si*dx-co*dz;
 return Math.abs(u)<48&&v>2&&v<48;
};
C.queue=(o,i)=>{
 const u=-30+Math.floor(i/5)*10+(i%2)*1.16,v=5.5+i%5*1.03;
 o.position.set(base[0]+co*u-si*v,base[2]+.19,base[1]-si*u-co*v);o.rotation.y=rot+.23*Math.sin(i);
};
C.station=(parent,sign)=>{
 const yard=new T.Group(),b=new R.Batch();
 yard.position.set(base[0],base[2],base[1]);yard.rotation.y=rot;parent.add(yard);
 b.box(0x585b60,0,-.17,-24,81,.4,40);
 b.box(0xaca99b,0,.11,-8,79,.16,7);
 for(let i=-3;i<=3;i++){
   const x=i*10;
   for(const q of [-4,4]){
    b.box(0x1b4352,x+q,2,-9,.18,4,.18);
    b.box(0xffdf8d,x+q,.045,-19,.12,.02,13);
   }
   b.box(0x307780,x,4.06,-8,9.97,.23,6.6);
   b.box(0xf3ba44,x,3.89,-4.72,9.96,.18,.13);
   b.box(0x283a48,x,1.73,-35,9.96,3.55,7);
   b.box(0x78a7ad,x,1.74,-31.47,8.4,1.77,.15);
   b.box(0xb85d41,x,3.65,-35,10,.26,8);
   sign(yard,['Kimironko','Muhima','Downtown','Gare Nyabugogo','Nyamirambo','Remera','Kicukiro'][i+3],x,3.21,-4.57,0,6.4);
   if(window.FleetData19)for(const q of [-1,1]){
    const car=R.trafficAsset19(q===1&&i%2===0?1:i%2?0:7);
    car.geometry=car.geometry.clone();car.position.set(x+q*2,.06,-17);car.rotation.y=Math.PI;yard.add(car);
   }
 }
 for(const x of [-19,19])b.box(0x184552,x,3,-4.74,.25,6,.25);
 sign(yard,'NYABUGOGO  •  GARE',-19,5.7,-4.5,0,14);
 sign(yard,'NYABUGOGO  •  GARE',0,5.7,-5,Math.PI/2,12);
 b.box(0x184552,0,2.4,-9,.21,4.8,.21);
 b.add(yard,R.solid);
};
})(RW,THREE);
