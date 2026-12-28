(function(R,T){
'use strict';
const N=R.network15,L=R.life16,names=N.names,types=['taxi','moto','delivery','bus'],bikes=['City 125','Boxer 150','Sport 155','Electric'],people=['Alice','Eric','Aline','Claude','Ange','Diane'];
const fmt=x=>Math.round(x).toLocaleString('en-US')+' RWF',saveKey='appo.life24';
const wallet={clean:0,origin:5,cash:15000,bank:0,stars:5,trips:0,fuel:100,wear:0,dirt:0,licence:12,owned:[],last:null,ride:0,company:false,staff:[],profit:0,voice:false};
try{Object.assign(wallet,JSON.parse(localStorage.getItem(saveKey)||'{}'))}catch{}
function save(){try{localStorage.setItem(saveKey,JSON.stringify(wallet))}catch{}}
let state,bar,pads,order,dialog,styleIndex=0,gas=0,brake=0,steer=0,mode=0,steeringButton;

const mobile=!!window.RushWheel||window.mobile16;
const clamp=R.clamp;
const routeLength=(i,j)=>N.distances[i][j];
const tiers=[2500,5000,9000,15000,18000,21000,25000,Infinity,Infinity,Infinity],goals=[0,2,4,6,8,10,12,14,16,18];
const level=()=>goals.filter(n=>wallet.clean>=n).length-1;
const limit=i=>i>=7?['Kigali yose','VIP Express','Company'][i-7]:tiers[i]/1000+' km';
const titles24=['Trainee','City Driver','Commuter','Dispatcher','Route Driver','Express','Airport','Long Distance','VIP','Company'];
function dispatch(kind,bike=0){
 const rank=level(),cap=tiers[rank],min=rank?tiers[rank-1]:150;
 function choices(from){
   const list=[];
   for(let to=0;to<names.length;to++){
     if(to===from||routeLength(from,to)>cap)continue;
     const j=offer(kind,from,to,bike);
     if(j.d<=cap)list.push(j);
   }
   return list;
 }
 let list=choices(wallet.origin);
 if(!list.length)list=choices(5);
 const far=list.filter(j=>j.d>min&&j.to!==wallet.previous);
 if(far.length)list=far;
 const j=list[(wallet.trips*7+rank)%list.length];j.rank=rank;
 if(kind==='taxi')j.vip=rank>=8||wallet.trips%2===1;
 return j;
}
function scoreTrip(j,loss){
 j.score=clamp(Math.round(100-(j.unbelt31?20:0)-loss*1.5-12*(j.fines||0)-Math.min(24,(j.harsh||0)*4)),0,100);
 wallet.lastScore=j.score;
 const auto=j.autoMetres||0,manual=j.manualMetres||0;
 const qualified=j.score>=80&&loss<.1&&!j.fines&&!j.wrong&&manual>=j.d*.75&&manual>=3*auto;
 const prev=level();
 j.feedback=loss>=.1?'Wagonze':j.fines?'Amande':j.wrong?'Sens unique':j.score<80?'Fata feri buhoro':!qualified?'Twara 75% muri Manual':'Urugendo rwiza';
 if(qualified){
   wallet.clean++;
   if(level()>prev){
     const awards=wallet.ranks31??=[];
     if(!awards.includes(level())){awards.push(level());j.promotion31=level()*750;wallet.cash+=j.promotion31}
   }
 }if(level()===9)wallet.company=true;
 wallet.previous=j.from;wallet.origin=j.to;
 if(level()>prev)j.feedback='Urwego '+(level()+1)+' · '+limit(level());
 return qualified;
}
function busStop(from,to){
 const a=P16(from),b=P16(to),direct=N.dist(a,b);
 if(direct<1700)return null;
 const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const stops=N.stops.map((n,i)=>i).filter(i=>i!==from&&i!==to&&N.dist(P16(i),a)>250&&N.dist(P16(i),b)>250);
 return stops.filter(i=>routeLength(from,i)+routeLength(i,to)<Math.min(tiers[level()],direct*1.4+600)).sort((x,y)=>N.dist(P16(x),mid)-N.dist(P16(y),mid))[0]??null;
}
const P16=i=>N.points[N.stops[i]];
// Align platforms to incoming directed map segments.
const line28=[5,14,6,3,1,10],bays28=new Map();
const cityLines29=[[5,2],[6,34],[7,1],[43,49],[2,5],[34,6],[1,7],[49,43],[9,4],[38,47],[30,10],[8,6],[5,7],[2,10],[3,0],[38,43],[43,47],[4,6]];
function service29(i){
 const [from,to]=cityLines29[i],j=offer('bus',from,to);
 j.line27=[];j.number29=31+i;j.via=null;j.leave21=j.count;j.refill=0;
 j.d=routeLength(from,to);j.budget30=Math.ceil(100+j.d/7.5);j.elapsed30=0;j.fare29=350+30*Math.ceil(j.d/500);
 j.tickets=j.tickets.map(()=>({stop:to,fare:j.fare29}));
 j.price=Math.round(j.count*j.fare29*(j.owned?1.1:1)*(level()>=8?1.2:1));
 return j;
}
function bay28(id,j){
 const key=(j?.number29||27)+'/'+id;
 if(bays28.has(key))return bays28.get(key);
 const k=line28.indexOf(id),end=N.stops[id],p=N.points[end];
 let prev=k>0?N.stops[line28[k-1]]:35259;
 if(j?.number29)prev=id===j.from?(id===5?35259:N.stopNode(approach(j))):N.stops[j.from];
 if(k>0||j?.number29){
   const tree=N.route(id);
   for(let n=N.points.length;n>0&&tree.next[prev]!==end;n--){
     if(tree.next[prev]<0)throw Error('Unreachable stop '+id);
     prev=tree.next[prev];
   }
 }
 const q=N.points[prev],a=Math.atan2(p[0]-q[0],q[1]-p[1]);
 const bay={x:p[0],z:p[1],h:p[2],a,slope:Math.atan2(p[2]-q[2],N.dist(p,q))};
 bays28.set(key,bay);return bay;
}
function parking28(g){
 const m=g.world15,b=bay28(m.target,m.shift),s=Math.sin(b.a),c=Math.cos(b.a);
 const dx=m.x-b.x,dz=m.z-b.z,d=m.a-b.a;
 const side=dx*c+dz*s,along=dx*s-dz*c;
 if(Math.cos(d)<.978)return 'Gorora bus';
 const front=side+4.32*Math.sin(d),tail=side-(window.mobile16?4.32:7.84)*Math.sin(d);
 if(Math.max(Math.abs(front),Math.abs(tail))>1.18)return (Math.abs(front)>Math.abs(tail)?front:tail)>0?'← Ibumoso':'Iburyo →';
 if(Math.abs(along)>3.6||m.remaining>3.6)return along>0?'Subira inyuma':'Komeza';
 return m.foot||Math.abs(g.v)>=.12?'Feri':'';
}
function express27(){
 const j=offer('bus',5,10),line=line28;
 j.line27=line.slice(2);j.via=line[1];j.leave21=j.refill=Math.ceil(j.count/3);
 j.d=line.slice(1).reduce((d,n,i)=>d+routeLength(line[i],n),0);
 j.onward=450;j.price=Math.round(450*(j.count+4*j.refill)*(j.owned?1.1:1)*(level()>=8?1.2:1));
 j.tickets.forEach((p,i)=>{p.stop=i<j.leave21?j.via:j.to;p.fare=450});
 return j;
}
function offer(kind,from,to,bike=0){
 const via=kind==='bus'?busStop(from,to):null;
 const d=via===null?routeLength(from,to):routeLength(from,via)+routeLength(via,to),count=kind==='taxi'?2:kind==='bus'?Math.min(window.mobile16?22:50,9+level()*(window.mobile16?3:6)):1;
 const leave21=via===null?count:Math.floor(count*.45);
 const tickets=kind==='bus'?Array.from({length:count},(_,i)=>{
   const stop=i<leave21?(via??to):to;
   return {stop,fare:350+Math.round((stop===to?d:routeLength(from,stop))/500)*30};
 }):[];
 const refill=via===null?0:leave21;
 const onward=refill?350+Math.round(routeLength(via,to)/500)*30:0;
 const price=kind==='bus'?tickets.reduce((v,p)=>v+p.fare,0)+refill*onward:Math.round((kind==='moto'?400+d*.26:kind==='delivery'?1250+d*.47:900+d*.69)/100)*100;
 const owned=wallet.owned.includes(['taxi','moto','bus','delivery'].indexOf(kind));
 return {kind,from,to,bike,count,via,refill,onward,tickets,leave21,owned,price:Math.round(price*(owned?1.1:1)*(level()>=8?1.2:1)),d,client:people[(from+to+wallet.trips)%people.length],stage:'pickup',timer:0};
}
function aim(m,target){
 m.target=target;m.lastTarget=null;m.arrived=false;m.autoPath=null;N.gps(m);
}
function approach(j){
 // Find an approach street distinct from the first outbound leg when possible.
 let node=N.stops[j.from],prev=N.route(j.to).next[node],moved=0;
 const seen=new Set([node]);
 for(let i=0;i<32&&moved<85;i++){
   const options=N.reverse[node].filter(e=>!seen.has(e.to)).sort((a,b)=>Number(a.to===prev)-Number(b.to===prev)||b.width-a.width);
   if(!options.length)break;
   const e=options[0];prev=node;node=e.to;seen.add(node);moved+=e.len;
 }
 return -1-node;
}
function start(g,v,j,resume=false){
 const m=g.world15;
 m.fuel=wallet.fuel;g.model=({taxi:1,bus:4,delivery:10,moto:[3,5,7,8][j.bike]})[j.kind];m.shift={...j};j=m.shift;if(j.vip)g.model=2;
 j.savedAt=0;j.nextFine=0;j.speeding=false;
 j.wait=N.points[N.stops[j.from]];m.target=j.from;
 N.reset(m,j.from===5?-35260:approach(j));
 if(j.from===5){
  const [x,z]=j.wait,d=Math.hypot(m.x-x,m.z-z);
  m.x=x+(m.x-x)*14/d;m.z=z+(m.z-z)*14/d;m.a=Math.atan2(x-m.x,m.z-z);
  m.road=N.nearest(m.x,m.z);m.h=m.road.h;N.gps(m);
 }
 if(resume&&j.saved){
   const [x,z,a]=j.saved;m.x=x;m.z=z;m.a=a;m.road=N.nearest(x,z);m.h=m.road.h;
   aim(m,j.exchange?j.transfer:['ride','exit'].includes(j.stage)?(j.via??j.to):j.from);
 }
 g.hp=g.maxHp*(1-wallet.wear/130);
 if(v)v.setCar(g.s.car,{life16:j});
 if(resume&&Number.isFinite(j.hp))g.hp=Math.min(g.hp,j.hp);else j.startHP=g.hp;checkpoint(m);
}
function checkpoint(m){
 const j=m.shift;
 if(!j||j.stage==='done')return;
 const stage=j.line27?j.stage:j.exchange?'enter':j.stage==='exit'?'ride':j.stage==='enter'?'pickup':j.stage;
 wallet.last={...j,hp:m.hp17??j.hp??j.startHP,timer:j.line27?j.timer:0,stage,saved:[m.x,m.z,m.a]};wallet.fuel=m.fuel;save();
}
function duration(j){
 if(j.kind==='bus')return 6.39+((j.exchange?j.refill:j.stage==='exit'?(j.via!==null?j.leave21:j.count-(j.dropped||0)):j.count)-1)*.87;
 return 5.15+((j.stage==='exit'&&(j.via!==null||j.dropped)?3:j.count)-1)*1.65}
function finish(g,j){
 if(j.paid)return;
 j.paid=true;j.stage='done';
 const loss=Math.max(0,j.startHP-g.hp);scoreTrip(j,loss);
 j.stars=Math.max(1,Math.ceil(j.score/20));
 j.reward=Math.round(j.price*(.75+.05*j.stars));
 if(j.budget30&&j.elapsed30<=j.budget30&&j.stars===5&&!j.fines&&!loss){j.reward+=500;j.bonus30=true}
 wallet.streak35=j.score>=90&&!j.fines&&!loss?(wallet.streak35||0)+1:0;
 if(wallet.streak35&&wallet.streak35%3===0){j.reward+=1200;j.clean35=true}
 wallet.stars=(wallet.stars*wallet.trips+j.stars)/(wallet.trips+1);
 const busy=['taxi','moto','bus','delivery'].indexOf(j.kind);
 j.dividend=wallet.staff.filter(id=>id!==busy).length*450;wallet.profit+=j.dividend;wallet.cash+=j.dividend;
 if(wallet.bays33){
   j.rent33=wallet.bays33*250;wallet.cash+=j.rent33;wallet.profit+=j.rent33;
 }
 wallet.trips++;wallet.cash+=j.reward;wallet.wear=clamp(wallet.wear+loss*(wallet.cover29?.25:1),0,95);
 if(wallet.cover29)wallet.cover29--;
 if(j.score>=90&&!j.fines&&!loss)wallet.safe29=(wallet.safe29||0)+1;
 wallet.fuel=g.world15.fuel;wallet.last=null;save();g.emit('perfect');
}
function step(g,dt){
 const m=g.world15,j=m.shift;
 m.hp17=g.hp;if(j&&m.unbelt30&&g.v>1)j.unbelt31=true;if(j?.budget30&&j.stage==='ride'&&!j.signal27)j.elapsed30+=dt;
 if(!j||m.atlas||m.replay)return false;
 if(j.stage==='done')return true;
 if(j.stage==='enter'||j.stage==='exit'){
   g.t+=dt;j.timer+=dt;g.v=0;
   if(j.line27&&j.timer>=duration(j)&&!(j.stage==='exit'&&j.via!==null)){
     j.timer=duration(j);j.ready27=true;
     if(!j.close27)return true;
     j.closeTime27=(j.closeTime27||0)+dt;
     if(j.closeTime27<.72)return true;
     j.ready27=j.close27=false;j.closeTime27=0;
     if(j.stage==='enter')j.signal27=true;
   }m.assist=false;
   if(j.timer>=duration(j)){
     if(j.stage==='exit'&&j.via!==null){
       j.transfer=j.via;j.via=null;j.dropped=j.leave21;
       j.exchange=true;j.stage='enter';j.timer=0;checkpoint(m);
     }else if(j.stage==='exit')finish(g,j);
     else{
       if(j.exchange){
         if(j.line27){
           const next=j.line27[0];j.line27=j.line27.slice(1);
           j.via=next===j.to?null:next;j.cycle27=(j.cycle27||0)+1;
         }
         j.exchange=false;j.refilled=true;j.dropped=0;
         j.tickets=j.tickets.map((ticket,i)=>i<j.refill?{stop:j.via??j.to,fare:j.onward}:ticket);
       }
       j.stage='ride';j.timer=0;aim(m,j.via??j.to);
       m.assist=!!(m.testRoute26&&j.auto);m.cam=j.prevCam;checkpoint(m);
     }
   }
   return true;
 }
 if(j.signal27){g.v=0;return true}
 if(j.line27&&(m.remaining>3.6||parking28(g)))j.open27=false;
 if(m.remaining<=3.6&&g.v<(j.line27?.12:.65)){
   if(j.line27&&!j.open27)return false;
   j.open27=false;if(j.line27&&j.via!==null)j.refilled=false;
   j.auto=!!(j.autoApproach||m.assist);j.prevCam=m.cam;
   j.stage=j.stage==='ride'?'exit':'enter';j.timer=0;
   g.v=g.vx=g.steering=m.roll=m.slide=0;g.reverse=false;m.assist=false;
   return true;
 }
 if(m.remaining>4)j.autoApproach=m.assist;
 if(j.stage==='ride'){
   if(!m.assist&&g.v>13&&g.braking&&!j.stopping&&g.t>(j.cooldown||0)){
     j.harsh=(j.harsh||0)+1;j.cooldown=g.t+4;
   }
   j.stopping=!!g.braking;
   const key=m.assist?'autoMetres':'manualMetres';
   j[key]=(j[key]||0)+g.v*dt;
 }
 const edge=m.road.e;
 if(!m.assist&&g.v>3&&edge.one*(Math.sin(m.a)*edge.x-Math.cos(m.a)*edge.z)*(g.reverse?-1:1)<-.65){
   j.against=(j.against||0)+g.v*dt;
   if(j.against>12&&!j.wrong){j.wrong=true;j.fines=(j.fines||0)+1;state?.().say('Sens unique · Hindukira')}
 }else j.against=0;
 if(!j.savedAt||g.t-j.savedAt>4){checkpoint(m);j.savedAt=g.t}
 const bike=j.kind==='moto',bus=j.kind==='bus';
 g.v=Math.min(g.v,bike?[25,29,35,24][j.bike]:bus?22:42);
 wallet.dirt=Math.min(1,wallet.dirt+dt*g.v*.000077);
 if(g.v>22.23&&!j.speeding&&g.t>(j.nextFine||0)){
   j.speeding=true;j.nextFine=g.t+45;j.fines=(j.fines||0)+1;
   wallet.licence=Math.max(0,wallet.licence-1);wallet.cash=Math.max(0,wallet.cash-500);save();
   state?.().say('80 km/h · −500 RWF');
 }
 if(g.v<18)j.speeding=false;
 return false;
}
function modal(){
 close();dialog=document.createElement('dialog');dialog.className='lifeCard';document.body.append(dialog);
 dialog.addEventListener('keydown',e=>e.stopPropagation());dialog.oncancel=()=>close();dialog.showModal();return dialog;
}
function close(){if(dialog){dialog.close();dialog.remove();dialog=null}}
function offers(kind='taxi',bike=0){
 const box=modal(),j=dispatch(kind,bike),rank=level(),{from,to}=j;
 box.innerHTML=`<header><div><small>APPO　/　KIGALI　37</small><h2>${titles24[rank]} · ${rank+1}/10</h2></div><button id="dismiss">✕</button></header>
 <div class="lifeTabs">${types.map(k=>'<button class="'+(kind===k?'active':'')+'" data-type="'+k+'">'+k.toUpperCase()+'</button>').join('')}</div>
  ${kind==='bus'?'<button class="active" id="express27">27　Nyabugogo → Muhima → Downtown → KCC → Remera → BK Arena</button>':''}
 ${kind==='bus'?'<div class="pair"><select id="cityLine29">'+cityLines29.map(([a,b],i)=>'<option value="'+i+'">'+(31+i)+' · '+names[a]+' → '+names[b]+'</option>').join('')+'</select><button id="cityGo29">Tangira umurongo</button></div>':''}
 <div class="trip"><div><small>${kind==='delivery'?'📦 PARCEL':kind==='bus'?'BUS LINE':j.vip?'VIP SEDAN':'PASSENGER'}</small><h3>${kind==='bus'?j.count+' passengers':j.client+'　·　'+j.count}</h3></div>
 <div><small>${(j.d/1000).toFixed(2)} KM</small><h3>${fmt(j.price)}</h3></div></div>
 ${j.via!==null?'<small>'+j.leave21+' ↓ '+j.refill+' ↑ '+names[j.via]+'　 ·　'+j.count+' ↓ '+names[j.to]+'</small>':''}
 <div class="assignment19"><b>${names[from]}</b> → <b>${names[to]}</b>
 <div>Urwego ${rank+1} · ${limit(rank)}　★ ${wallet.lastScore??'–'}/100　 ${rank===9?'✓':wallet.clean+' / '+goals[rank+1]+' → '+limit(rank+1)}</div>
 <progress max="2" value="${rank===9?2:wallet.clean-goals[rank]}"></progress>
 <small>Twara nibura 75% muri Manual. Irinde kugonga, amande na sens unique.</small></div>
 ${kind==='moto'?'<div class="lifeTabs">'+bikes.map((n,i)=>'<button class="'+(bike===i?'active':'')+'" data-bike="'+i+'">'+n+'</button>').join('')+'</div>':''}
 <div class="pair"><button id="reject">Hakana</button><button class="active" id="accept" ${from===to?'disabled':''}>Emera · Accept →</button></div>
 <div class="lifeTabs"><button id="wallet">Fleet · ${fmt(wallet.cash)}</button>
 ${wallet.last?'<button id="continue16">Komeza · Resume</button>':''}<button id="legacy">Indi mirimo</button></div>`;
 const $=s=>box.querySelector(s);
 if($('#cityGo29'))$('#cityGo29').onclick=()=>launch(service29(+$('#cityLine29').value));
 if($('#express27'))$('#express27').onclick=()=>launch(express27());
 $('#dismiss').onclick=close;
 box.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>offers(b.dataset.type,bike));
 box.querySelectorAll('[data-bike]').forEach(b=>b.onclick=()=>offers(kind,+b.dataset.bike));
 $('#reject').onclick=close;
 $('#wallet').onclick=()=>account(()=>offers(kind,bike));
 $('#legacy').onclick=()=>{close();state().action('classicjobs')};
 $('#accept').onclick=()=>launch(j);
 if($('#continue16'))$('#continue16').onclick=()=>launch({...wallet.last,resume:true});
}
function launch(j){
 if(!wallet.licence||wallet.fuel<1)return account(()=>offers(j.kind,j.bike));
 order=j;close();state().action('open15');
}
function take(g,v){
 if(Number.isInteger(L.demo29)){
   const id=L.demo29;delete L.demo29;
   const m=g.world15;
   g.s={...g.s,car:id};g.car=R.cars[id];g.maxHp=g.hp=g.car[3]+g.s.up.armor*20;
   v.setCar(id);
   m.target=14;N.reset(m,5);
   m.lesson29={hp:g.hp,top:0,pass:null};
   return;
 }
 if(!order){if(!g.s.mint14&&!g.s.hd13&&!wallet.parts29?.[g.s.car]?.style32)L.free(g,v);return}
 if(!order)return;
 const j=order;order=null;start(g,v,j,j.resume);
}
function account(back){
 const box=modal();
 const refresh=()=>account(back);
 box.innerHTML=`<header><h2>Wallet · RWF</h2><button id="return16">←</button></header>
 <div class="trip"><h3>${fmt(wallet.cash)}</h3><h3>MoMo · ${fmt(wallet.bank)}</h3></div>
 <small>SIMULATION　 /　★ ${wallet.stars.toFixed(1)}　 /　${wallet.trips} TRIPS　 /　LICENCE ${wallet.licence}/12</small>
 <div class="pair"><button id="deposit">MoMo + 1,000</button><button id="withdraw">Cash + 1,000</button></div><div id="shop"></div><p></p>`;
 box.querySelector('#return16').onclick=back;
 function pay(name,amount,fn){
   const b=document.createElement('button');box.querySelector('#shop').append(b);
   b.textContent=name+'　·　'+fmt(amount);b.onclick=()=>{if(wallet.cash<amount){box.querySelector('p').textContent='Amafaranga ntahagije';return}
     wallet.cash-=amount;fn();save();refresh()};
 }
 box.querySelector('#deposit').onclick=()=>{if(wallet.cash>=1000){wallet.cash-=1000;wallet.bank+=1000;save();refresh()}};
 box.querySelector('#withdraw').onclick=()=>{if(wallet.bank>=1000){wallet.cash+=1000;wallet.bank-=1000;save();refresh()}};
 pay('Fuel '+Math.floor(wallet.fuel)+'%',wallet.fuel<1?0:Math.ceil(100-wallet.fuel)*18,()=>wallet.fuel=100);
 if(!wallet.cover29)pay('Assurance · 5 trips · −75% wear',750,()=>wallet.cover29=5);
 if(!(wallet.bays33>=4))pay('Parking '+((wallet.bays33||0)+1)+' · +250 RWF / trip',5000,()=>wallet.bays33=(wallet.bays33||0)+1);
 if(!wallet.garage29)pay('Workshop · −50% repair',4500,()=>wallet.garage29=true);
 const stats=document.createElement('small');
 stats.textContent='Streak '+(wallet.streak35||0)+' · 3 = +1200 RWF · Ingendo nziza '+(wallet.safe29||0)+' · Assurance '+(wallet.cover29||0)+' · '+(wallet.garage29?'Workshop ✓':'');
 box.querySelector('#shop').prepend(stats);
 pay('Repair',Math.ceil(wallet.wear*(wallet.garage29?7.5:15)),()=>wallet.wear=0);
 pay('Wash',wallet.dirt>0?300:0,()=>wallet.dirt=0);
 pay('Renew licence',wallet.licence?1200:0,()=>wallet.licence=12);
 if(!wallet.company)pay('Start company',5000,()=>wallet.company=true);
 else box.querySelector('p').textContent='Drivers '+wallet.staff.length+' · Fleet income '+fmt(wallet.profit)+' · Each other staffed vehicle earns 450 per completed job.';
 for(const [i,n] of ['Taxi · Blue','Moto · Crimson','Bus · Gold','Delivery · White'].entries()){
   const cost=[24500,18500,36000,22000][i],owned=wallet.owned.includes(i);
   if(!owned)pay(n+' · Buy',cost,()=>wallet.owned.push(i));
   else{
     const price=Math.round(cost*.75);
     pay(n+' · Sell +'+fmt(price),0,()=>{wallet.cash+=price;wallet.staff=wallet.staff.filter(k=>k!==i);wallet.owned=wallet.owned.filter(k=>k!==i)});
     if(wallet.company&&!wallet.staff.includes(i))pay('Hire driver · '+n,3500,()=>wallet.staff.push(i));
   }
 }
}
function controls(){
 pads=document.createElement('div');pads.className='touch16';pads.hidden=true;
 pads.innerHTML='<div class="steer16"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#08132488"/><path fill="#afbaca" d="M0 29L40 43H60L100 29V43L65 59L55 100H45L35 59L0 43Z"/><circle cx="50" cy="50" r="21" fill="#172434"/><path fill="#ffc144" d="M37 58L47 41H54L63 58H56L50 47L44 58Z"/></svg></div><button id="steerMode">Wheel</button><button id="brake16">FERI</button><button id="gas16">GAZI</button>';
 document.body.append(pads);
 const q=s=>pads.querySelector(s),rim=q('.steer16');
 function hold(el,fn){
   el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);fn(e)};
   el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))fn(e)};
   el.onlostpointercapture=el.onpointercancel=()=>fn(null);
 }
 hold(q('#gas16'),e=>gas=e?1:0);hold(q('#brake16'),e=>brake=e?1:0);
 hold(rim,e=>{const b=rim.getBoundingClientRect();steer=e?clamp((e.clientX-b.left-b.width/2)/(b.width*.39),-1,1):0;rim.style.transform='rotate('+steer*100+'deg)'});
 steeringButton=q('#steerMode');
 steeringButton.onclick=()=>{
   const {s,motion}=state();mode=1-mode;s.tilt=mode===1;motion(true);steeringButton.textContent=mode?'Tilt':'Wheel';
 };
}
function seatView(m){
 m.orbit22=false;
 if(m.cam!==6){m.close21=false;m.cam=6}
 else if(m.shift?.kind==='bus'&&!m.close21)m.close21=true;
 else{m.close21=false;m.cam=0}
}
function drive30(g,k){
 const m=g.world15,{say,snd,s}=state();
 if(k==='f'){if(!m.lock29&&!m.cup&&g.v<.4)L.walk(g);return}
 if(k==='h'){
   m.horn30=g.t+1.8;
   const c=snd?.ctx;
   if(c&&s.sound)for(const hz of [364,455]){
     const o=c.createOscillator(),amp=c.createGain();o.type='sawtooth';o.frequency.value=hz;
     amp.gain.value=.045;amp.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.42);
     o.connect(amp).connect(snd.gain);o.start();o.stop(c.currentTime+.43);
   }
   return;
 }
 if(k==='i'){if(g.v>.3)return say('Hagarara');m.off30=!m.off30;return say(m.off30?'Engine OFF':'Engine ON')}
 if(k==='b'){m.unbelt30=!m.unbelt30;return say(m.unbelt30?'Belt OFF':'Belt ON')}
 if(k==='v'){m.wipe30=((m.wipe30||0)+1)%3;return say(['Wipers AUTO','Wipers ON','Wipers OFF'][m.wipe30])}
 if(k==='l'){m.light30=((m.light30||0)+1)%3;return say(['LED AUTO','LED ON','LED OFF'][m.light30])}
 const signal={q:-1,e:1,x:2}[k];
 m.signal30=m.signal30===signal?0:signal;
 say(['←','Off','→','⚠'][1+m.signal30]);
}
function bind(get){
 state=get;L.state=get;L.raceButton=R.cup25.bind();bar=document.createElement('div');bar.className='lifeHUD';bar.hidden=true;document.body.append(bar);
 if(mobile)controls();
 window.addEventListener('keydown',e=>{
   const {g,page}=get(),k=e.key.toLowerCase();
   if(page==='play'&&g?.world15&&!g.world15.atlas&&!g.world15.cup&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!document.querySelector('dialog[open]')&&['i','b','l','q','e','x','v','h','f'].includes(k)){
     e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)drive30(g,k);return;
   }
   if(e.key!=='8'||get().page!=='play'||!get().g?.world15?.shift||document.querySelector('dialog[open]'))return;
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)seatView(get().g.world15);
 },true);
 window.addEventListener('pagehide',()=>{const m=state().g?.world15;if(m)checkpoint(m)});
}
let previous='';
function hud(page,g){
 if(page!=='play'&&state().view?.tag37)state().view.tag37.hidden=true;
 L.raceButton.hidden=page!=="home";
 if(page==="garage")R.cup25.tools(state().view);
 const m=g?.world15,j=m?.shift,show=page==='play'&&m&&!m.atlas&&!document.body.classList.contains('still');
 if(pads){
   pads.hidden=page!=='play'||!!m?.atlas||document.body.classList.contains('still');
   if(pads.hidden)gas=brake=steer=0;
 }
 document.body.classList.toggle('work16',!!j&&!!show);
 document.body.classList.toggle('inside16',!!show&&!!j&&(m.cam===6||j.stage==='enter'||j.stage==='exit'));
 document.body.style.setProperty('--sweep32',g?.sky===3?'.71s':g?.wet?'1.26s':'1.9s');L.ambience(show?g:null);bar.hidden=!show;document.body.classList.toggle('rain17',!!show&&m.cam===1&&(m.wipe30===1||(!m.wipe30&&!!g.wet))&&!m.foot&&!g.reverse);if(!show)return;
 if(m.cup){
  const count=document.getElementById('count'),guide=document.getElementById('guide');
  if(count)count.textContent=m.cup.time<0?Math.ceil(-m.cup.time):m.cup.time<.8?'GO!':m.cup.result&&m.cup.rank===1?'🏆':'';
  if(guide)guide.textContent=m.cup.playback?'REPLAY':m.cup.online36?'RUSH LINK':"";
  return R.cup25.hud(bar,g);
 }
 L.ui(g);
 const title=j?({pickup:'Fata',enter:j.kind==='delivery'?'Gupakira':j.exchange?'Abandi barinjira':'Barinjira',ride:'Jyana',exit:j.kind==='delivery'?'Gutanga':'Barasohoka',done:(j.clean35?'★ Streak +1200 · ':'✓ ')+fmt(j.reward)+(j.dividend?' + '+fmt(j.dividend):'')+'　★ '+j.stars+' · '+j.score+'/100 · '+j.feedback})[j.stage]:'';
 const scan22=j?.kind==='bus'&&j.stage==='enter'?Math.max(0,Math.min(j.exchange?j.refill:j.count,1+Math.floor((j.timer-2.76)/.87))):0;
 const ticket22=scan22?' · '+scan22+' / '+(j.exchange?j.refill:j.count)+' · '+(j.exchange?j.onward:j.tickets[scan22-1].fare)+' RWF':'';
 const request29=j?.kind==='bus'&&j.stage==='ride'&&m.remaining<115;
 const status=j?(request29?'🔔 STOP · ':j.line27?(j.number29||27)+' · ':'')+title+ticket22+(j.stage==='ride'||j.stage==='pickup'?' · '+names[m.target]+(m.remaining<8?' · STOP':''):''):'';
 const station=L.station(m);
 const near28=j?.line27&&!m.foot&&m.remaining<10&&['ride','pickup'].includes(j.stage);
 const guide28=near28?parking28(g):'';
 const platform=near28&&!guide28;
 const door=j?.signal27?'<button id="signal27">← Erekana · Sohoka</button>':j?.ready27?'<button id="close27">Funga inzugi</button>':platform?'<button id="open27">Fungura inzugi</button>':'';
 const tools=j?.line27?'<button id="tools27">'+(m.tools27?'−':'•••')+'</button>':'';
 const site=j&&!m.foot&&g.v<.12&&!g.reverse&&['ride','pickup'].includes(j.stage)&&R.site27(m);
 const lookout=site?'<button id="look27">'+(m.look27===undefined?'Reba Kigali':'Subira')+'</button>':'';
 let lesson='';
 if(m.lesson29){
   const d=m.lesson29;
   if(d.pass===null){
     d.top=Math.max(d.top,g.v*3.6);
     if(m.remaining<6&&g.v<.12&&!m.foot)d.pass=d.top<=50&&g.hp>=d.hp;
   }
   lesson='<strong>'+(d.pass===null?'Test · Muhima · 50 km/h · Max '+Math.ceil(d.top):d.pass?'✓ Test passed':'Ongera · Max '+Math.ceil(d.top)+' km/h · −'+Math.ceil(d.hp-g.hp)+' HP')+'</strong>';
 }
 const time30=j?.budget30&&j.stage==='ride'?Math.ceil(j.budget30-j.elapsed30):null;
 const dash30=(j?.rent33&&j.stage==='done'?'<strong>Parking +'+fmt(j.rent33)+'</strong>':'')+(j?.stage==='done'&&j.promotion31?'<strong>↑ '+titles24[level()]+' +'+fmt(j.promotion31)+'</strong>':'')+(m.tour30?.length?'<strong>→ '+N.label(m.target)+' · +'+m.tour30.length+'</strong>':'')+
 (time30!==null?'<strong>TIME '+(time30<0?'+':'')+Math.floor(Math.abs(time30)/60)+':'+String(Math.abs(time30)%60).padStart(2,'0')+'</strong>':j?.bonus30?'<strong>+500 RWF ✓</strong>':'');
 const space32=g.reverse?Math.min(10,...m.traffic.filter(Boolean).map(o=>R.cup25.rear36(m,o))):10;
 const content=(g.reverse?'<strong>R · '+(space32<10?Math.max(0,space32).toFixed(1)+' m':'10+ m')+'</strong>':'')+dash30+lesson+door+(guide28?'<strong>'+guide28+'</strong>':'')+lookout+(station&&(!j?.line27||m.fuel<35||m.tools27)&&!m.foot&&g.v<.45&&j?.stage!=='done'?'<button id="pump17">Fuel · '+station+'</button>':'')+(status?'<strong>'+status+'</strong>':'')+
 (j?.stage==='done'?'<button id="again16">Akazi →</button>':
 (m.foot?'<button id="lock29">'+(m.lock29?'Unlock':'Lock')+'</button><button id="walk17" '+(m.lock29?'disabled':'')+'>Enter</button><button id="cam16">Cam</button>'+(!j?'<button id="fleet17">Fleet</button>':''):
 '<button id="hide27">'+(m.hide27?'GPS +':'GPS −')+'</button><button id="cam16">Cam</button>'+tools+((!j?.line27||m.tools27)?'<button id="route16">Map</button><button id="dash30">⚙ '+(m.off30?'OFF':m.signal30===2?'⚠':m.signal30===1?'→':m.signal30===-1?'←':'Drive')+'</button>'+(m.panel30?['I','B','L','Q','E','X','V','H'].map((k,i)=>'<button data-drive="'+k+'">'+['Engine','Belt','Lights','←','→','⚠','Wipers','Horn'][i]+'</button>').join(''):'')+(j?'<button id="seat16">8 · Seat</button><button id="orbit22">360°</button><button id="drone24">Drone</button><button id="photo24">Photo</button>':'')+'<button id="walk17">Walk</button><button id="voice17">'+(wallet.voice&&!m.hide27?'Voice ✓':'Voice')+'</button>':'')));
 if(content===previous&&bar.job27===j&&bar.map27===m)return;bar.job27=j;bar.map27=m;previous=content;bar.innerHTML=content;
 bar.onclick=e=>{
   const {g,action}=state(),m=g.world15;
   if(e.target.dataset.drive)return drive30(g,e.target.dataset.drive.toLowerCase());
   switch(e.target.id){
     case 'dash30':m.panel30=!m.panel30;break;
     case 'open27':if(!parking28(g))j.open27=true;break;
     case 'close27':if(j.ready27)j.close27=true;break;
     case 'signal27':j.signal27=false;m.blink27=g.t+5;checkpoint(m);break;
     case 'pump17':L.fill(g);break;
     case 'lock29':m.lock29=!m.lock29;break;
     case 'walk17':if(!m.lock29)L.walk(g);break;
     case 'fleet17':L.fleet(g,state().view);break;
     case 'voice17':wallet.voice38=false;wallet.voice=!wallet.voice;save();if(wallet.voice){m.hide27=false;L.speak(g,true)}else window.speechSynthesis?.cancel();break;
     case 'look27':
       if(m.look27!==undefined)delete m.look27;
       else if(g.v<.12&&R.site27(m)){m.orbit22=false;m.cam=0;m.look27=R.site27(m)[0]}
       break;
     case 'tools27':m.tools27=!m.tools27;break;
     case 'hide27':m.hide27=!m.hide27;
       if(m.hide27&&wallet.voice)window.speechSynthesis?.cancel();
       m.lastVoice=null;break;
     case 'route16':R.live15.openMap(g);break;

     case 'drone24':m.orbit22=false;m.cam=m.cam===5?0:5;break;
     case 'photo24':{
       const canvas=state().view.renderer?.domElement||Array.from(document.querySelectorAll('canvas')).sort((a,b)=>b.width*b.height-a.width*a.height)[0];
       if(!canvas||!canvas.toBlob)break;
       m.photo24=canvas;break;
     }
     case 'orbit22':m.orbit22=!m.orbit22;m.cam=m.orbit22?5:0;break;
     case 'cam16':m.orbit22=false;if(m.foot){m.foot.first=!m.foot.first;break}m.cam=(m.cam+1)%(m.shift?7:6);break;
     case 'seat16':seatView(m);break;
     case 'again16':action('quit');offers(j.kind,j.bike);break;
   }
 };
}
Object.assign(L,{service29,bay28,parking28,express27,dispatch,level,scoreTrip,modal,close,save,bind,hud,checkpoint,offers,offer,step,approach,start,duration,take,wallet,mobile,
 input:()=>({gas,brake,steer}),restart:j=>order=offer(j.kind,j.from,j.to,j.bike)});
})(RW,THREE);
