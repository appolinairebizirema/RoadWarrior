// Shared room controller for a PeerJS host or the optional Node relay.
(function(root){
'use strict';
function room(track,clock=Date.now){
 const members=new Map();
 let roomFinish=0,go=0,weather=0;
 const country=v=>typeof v==='string'&&/^[A-Z]{2}$/.test(v)?v:'';
 function sendAll(p){for(const m of members.values())m.send(p)}
 function list(){
   sendAll({k:'list',names:[...members.values()].map(m=>m.name),weather,track});
 }
 function add(id,send,owner=false){
   if(go||members.size>=16||members.has(id)){send({k:'error',reason:'Room full or already racing'});return false}
   const m={send,owner,name:'Driver',last:0,d:0,time:0};members.set(id,m);
   send({k:'id',id});return true;
 }
 function drop(id){members.delete(id);if(!go)list()}
 function input(id,p){
   const m=members.get(id);if(!m||!p)return;
   if(p.k==='ping'&&Number.isFinite(p.t)){m.send({k:'pong',t:p.t});return}
   if(p.k==='chat'&&typeof p.text==='string'&&clock()-(m.chat||-Infinity)>1000){
     m.chat=clock();sendAll({k:'chat',name:m.name,text:p.text.slice(0,48)});return
   }
   if(!go){
     if(p.k==='name'){m.flag=country(p.flag);if(m.owner&&Number.isInteger(p.weather)&&p.weather>=0&&p.weather<5)weather=p.weather;m.name=String(p.name).replace(/[^a-z0-9 _-]/gi,'').slice(0,16)||'Driver';list()}
     if(p.k==='start'&&m.owner&&members.size>=2){go=clock()+5000;let index=0;
       for(const driver of members.values()){
         driver.grid41=index++;
         driver.send({k:'start',weather,track,index:driver.grid41,count:members.size});
       }}
     return;
   }
   const t=clock();
   if(p.k!=='drive'||t-m.last<40||m.time)return;
   if(![p.x,p.z,p.y,p.a,p.v,p.d,p.finish].every(Number.isFinite)||Math.abs(p.x)>25000||Math.abs(p.z)>25000||Math.abs(p.y)>4000||Math.abs(p.a)>1e4||Math.abs(p.v)>160||p.d<0||p.d>200000||p.finish<100||p.finish>200000)return;
   const offset=track===6?0:Math.floor(m.grid41/2)*6.2;
   if(p.d>offset+15+Math.max(0,t-go)*.16||p.d>(m.last?m.d:offset)+18+Math.max(0,t-(m.last||go))*.16)return;
   if(m.owner&&!roomFinish)roomFinish=p.finish;
   if(!roomFinish||Math.abs(roomFinish-p.finish)>2)return;
   m.finish=roomFinish;
   m.last=t;m.d=p.d;
   if(p.done&&p.d>=m.finish-4&&t>go)m.time=(t-go)/1000;
   if(!m.spec&&p.spec){
     const a=p.spec,num=(x,n)=>Number.isInteger(x)&&x>=0&&x<n?x:0;
     m.spec={id:num(a.id,12),style:num(a.style,57),rgb42:Number.isInteger(a.rgb42)&&a.rgb42>=0&&a.rgb42<=16777215?a.rgb42:null,kit:a.kit===true,pipe39:num(a.pipe39,3),wing39:num(a.wing39,3),ride40:num(a.ride40,3),glass:num(a.glass,3),finish:num(a.finish,5),rims:num(a.rims,4),paint:Number.isInteger(a.paint)&&a.paint>=0&&a.paint<64?a.paint:-1,plate:'RUSH 46'};
   }
   m.car={id,signal:[-1,1,2].includes(p.signal)?p.signal:0,light:[1,2].includes(p.light)?p.light:0,rev:p.rev===true,flag:m.flag,spec:m.spec,steer:Number.isFinite(p.steer)?Math.max(-1,Math.min(1,p.steer)):0,brake:!!p.brake,name:m.name,x:p.x,y:p.y,z:p.z,a:p.a,v:p.v,d:p.d,time:m.time};
 }
 function frame(){
   if(go)sendAll({k:'cars',elapsed:clock()-go,cars:[...members.values()].filter(m=>m.car&&(m.time||clock()-m.last<4500)).map(m=>m.car)});
 }
 return {input,add,drop,frame,started:()=>!!go,size:()=>members.size};
}
if(typeof module!=='undefined'&&module.exports)module.exports=room;else root.room38=room;
})(globalThis);
