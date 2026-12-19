// Championship presentation and a bounded replay of the final seconds.
// A recording holds poses, never user input, registration data or room codes.
(function(R){
'use strict';
const colours=['#178ddb','#f65841','#f6ba21','#4bd4c1','#c286ff','#cd365c','#55c190','#6382ff'];
const me={id:7,name:'Appo',country:'RW'};
function flag(code){
 return /^[A-Z]{2}$/.test(code)?String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0))):'';
}
function face(id){
 const c=colours[id%8],skin=['#894326','#dc9a68','#703115','#b26440','#d68851','#683723','#f2be90','#8d4628'][id%8];
 return '<svg class="helmet" viewBox="0 0 52 52" aria-hidden="true">'+
 '<circle cx="26" cy="26" r="25" fill="#081020"/><path fill="'+c+'" d="M4 29Q2 3 26 3T48 29L44 41 30 50H22L8 41Z"/>'+
 '<path fill="#111827" d="M5 19Q26 12 47 19L45 34 36 39H16L7 34Z"/>'+
 '<path fill="'+skin+'" d="M10 21Q26 17 42 21V30L31 35H21L10 30Z"/>'+
 '<path stroke="#151718" stroke-width="2.7" d="M14 22l8 2m8 0 8-2"/>'+
 '<path stroke="white" stroke-width="3" d="M16 27h5m10 0h5"/>'+
 '<path stroke="#181a21" stroke-width="3" d="M19 27h.5m13 0h.5M19 42h14M23 46h6"/>'+
 '<path stroke="#fff" stroke-opacity=".86" stroke-width="4" d="M'+(18+id*2)+' 5l-3 8"/></svg>';
}
const shortTime=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
const groups=[['Ibanze','Basics','Bases'],['Gusubira inyuma','Reverse','Marche arrière'],['Ku ruhande','Parallel','Créneau'],
 ['Hagati y’imodoka','Between cars','Entre voitures'],['Ahafunganye','Narrow reverse','Passage étroit'],['Muri garaje','Underground','Sous-sol'],
 ['Nijoro','Night','Nuit'],['Mu mvura','Rain','Pluie'],['Imodoka nini','SUV','SUV'],['Ikizamini','Expert','Expert']];
const lesson=(i,tr)=>tr(...groups[i]);
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function school(s,tr,btn){
 let html='';
 for(let i=0;i<10;i++){
   html+='<div class="unit"><small>'+lesson(i,tr)+'</small><div>';
   for(let j=i*5;j<i*5+5;j++){
     const open=!j||s.stars[j-1]>0;
     html+=btn('lesson-'+(j+1),'<b>'+(j+1)+'</b><small>'+(open?stars(s.stars[j]||0):'—')+'</small>',j+1===s.school?'chosen':'',open?'':'disabled');
   }
   html+='</div></div>';
 }
 return html;
}
function grid(s,tr,btn){
 const row=(key,list,current)=>'<div class="options">'+list.map((v,i)=>btn(key+'-'+i,v,current===i?'chosen':'')).join('')+'</div>';
 const starters=[{...me,car:s.car},...R.drivers];
 return '<div class="raceOptions"><small>'+tr('Inzenguruko','Laps','Tours')+'</small>'+
 row('laps',[3,5,10],[3,5,10].indexOf(s.laps))+'<small>'+tr('Ubukana','Difficulty','Difficulté')+'</small>'+
 row('skill',['Easy','Medium','Hard','Extreme'],s.difficulty)+'</div>'+
 '<div class="roster">'+starters.map(d=>'<div>'+face(d.id)+'<div><b>'+d.name+' <small>'+flag(d.country)+' '+d.country+'</small></b><span>'+R.cars[d.car][0]+'</span></div></div>').join('')+'</div>';
}
function award(g,tr,btn){
 const podium=g.win&&g.rivals.length?'<div class="podium">'+
 [...g.rivals].sort((a,b)=>g.city?a.s-b.s:a.z-b.z).slice(-2).reverse()
 .flatMap((e,i)=>i?[e.driver]:[e.driver,me]).map((d,i)=>'<div>'+face(d.id)+d.name+'<b>'+[2,1,3][i]+'</b></div>').join('')+'</div>':'';
 return (g.win?'<div class="medal10">🏆</div>':'')+podium+(g.bestLap<Infinity?'<p>'+tr('Igihe cyiza','Best lap','Meilleur tour')+' · '+shortTime(g.bestLap)+'</p>':'')+
 (g.lesson?'<h3 class="amber">'+stars(g.rating||0)+'</h3>':'')+
 (g.t>.15?btn('watch','▶  '+tr('Ongera urebe','Replay finish','Revoir la fin'),'watch'):'');
}
function confetti(element){
 const wrap=document.createElement('div');wrap.className='confetti';
 for(let i=0;i<45;i++){
   const p=document.createElement('i');p.style.cssText='left:'+(i*37%100)+'%;background:'+colours[i%8]+';animation-delay:'+(i%8)*.17+'s';wrap.append(p);
 }
 element.append(wrap);setTimeout(()=>wrap.remove(),4600);
}
function markerText(g){
 return (g.position||1)+' / 8   ·   LAP '+Math.min(g.laps,g.completed+1)+' / '+g.laps+
  '   ·   '+shortTime(g.t-g.splitAt).slice(0,-1);
}
function tags(g,cam,host){
 const cars=g.peer?[g.peer]:g.rivals;
 const p=new THREE.Vector3();
 if(host.children.length!==cars.length){
   host.replaceChildren();
   for(const car of cars){
     const node=document.createElement('div');node.className='pilot';
     node.style.borderLeftColor=colours[car.driver.id%8];host.append(node);
   }
 }
 const occupied=[];
 cars.forEach((car,i)=>{
   const el=host.children[i],d=car.driver;
   if(g.city)p.set(car.x,R.city.altitude(car.x,car.z)+2.45,-car.z);
   else p.set(R.roadX(car.z,g.track)+car.x,R.roadY(car.z,g.track)+2.45,-car.z);
   const distance=p.distanceTo(cam.position);p.project(cam);
   el.hidden=distance>65||p.z<0||p.z>1||Math.abs(p.x)>.88||p.y>.66||p.y<-.55;
   if(el.hidden)return;
   const x=innerWidth*(.5+.5*p.x),y=innerHeight*(.5-.5*p.y);
   if(occupied.some(a=>Math.abs(a.x-x)<82&&Math.abs(a.y-y)<23)){el.hidden=true;return}
   occupied.push({x,y});
   const text=d.name+' · '+d.country;if(el.textContent!==text)el.textContent=text;
   el.style.left=x+'px';el.style.top=y+'px';
 });
}
class Replay{
 constructor(){this.frames=[];this.at=0;this.last=-1}
 add(g,camera){
   if((!g.started&&g.mode!=='online')||g.t-this.last<1/24&&!g.done||['free','roam','endless'].includes(g.mode))return;
   this.last=g.t;
   const frame={...g,ride:{...g.ride},camera};
   for(const key of ['fleet','objects','shot','rivals'])if(g[key])frame[key]=g[key].map(o=>({...o}));
   if(g.suspect)frame.goal=frame.suspect={...g.suspect};
   if(g.peer)frame.peer={...g.peer};
   if(g.boss)frame.boss={...g.boss};
   if(g.city)frame.reverse=g.reverse;
   this.frames[this.at++%360]=frame;
 }
 start(){
   if(!this.frames.length)return false;
   const k=this.at%360;this.poses=this.frames.slice(k).concat(this.frames.slice(0,k));
   this.elapsed=0;this.i=0;return true;
 }
 sample(dt){
   this.elapsed+=dt*.82;
   const t=this.poses[0].t+this.elapsed;
   while(this.i+1<this.poses.length&&this.poses[this.i+1].t<=t)this.i++;
   return t>this.poses.at(-1).t+.45?null:this.poses[this.i];
 }
}
R.tour={grid,award,school,lesson,tags,stars,shortTime,confetti,markerText,Replay};
})(RW);
