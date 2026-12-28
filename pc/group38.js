(function(R){
'use strict';
const L=()=>R.life16;
let active;
function close(){
 const s=active;active=null;if(!s)return;
 clearTimeout(s.deadline);clearInterval(s.timer);s.peer?.destroy();s.ws?.close();s.bar?.remove();
 if(s.m&&L().state().g?.world15===s.m)L().state().action('home');
}
function open(dialog,host,code,name,track,server){
 close();
 const s=active={host,code,name,track},label=dialog.querySelector('#msg36');
 const start=dialog.querySelector('#start38');
 for(const el of dialog.querySelectorAll('.row36>*'))el.disabled=true;
 label.textContent='Connecting…';
 const fail=msg=>{
   if(active!==s)return;
   close();R.rush36.menu(msg);
 };
 s.deadline=setTimeout(()=>fail('Group timed out · Try another network or a trusted relay'),45000);
 const rx=p=>{
   if(active!==s||!p)return;
   if(p.k==='error')return fail(String(p.reason||'Room unavailable').slice(0,90));
   if(p.k==='id'){clearTimeout(s.deadline);s.id=p.id}
   if(p.k==='list'&&Array.isArray(p.names)&&!s.m){
     label.textContent='GROUP '+code+' · '+p.names.length+'/8 · '+p.names.join(' / ').slice(0,150);
     start.hidden=!host;start.disabled=p.names.length<2;
   }
   if(p.k==='start'&&!s.m&&Number.isInteger(p.track)&&p.track>=0&&p.track<6){
     L().close();R.cup25.online36({name,track:p.track,mode:0,host});
     const m=s.m=L().state().g.world15;
     s.go=performance.now()+5000;
     m.cup.cars[6].out=true;m.traffic=[];m.group38=[];
     const bar=s.bar=document.createElement('div');
     bar.style.cssText='position:fixed;bottom:5%;left:50%;transform:translateX(-50%);color:white;background:#071d2dea;padding:8px 14px;border-radius:10px;z-index:95;font:bold 14px system-ui;max-width:70vw';
     bar.innerHTML='<span>Group grid</span> <button>Exit</button>';
     document.body.append(bar);bar.lastChild.onclick=close;
   }
   if(p.k==='cars'&&s.m&&Array.isArray(p.cars)){
     const cars=p.cars.slice(0,8).filter(o=>o&&[o.x,o.y,o.z,o.v,o.a,o.d,o.time].every(Number.isFinite)&&Math.abs(o.x)<25000&&Math.abs(o.z)<25000);
     cars.sort((a,b)=>a.time&&b.time?a.time-b.time:a.time?-1:b.time?1:b.d-a.d);
     s.m.group38=cars.filter(o=>o.id!==s.id).map(o=>({...o,yaw:o.a,kind:'sedan',variant:0,remote36:true}));
     const remaining=Math.ceil((s.go-performance.now())/1000);
     s.bar.firstChild.textContent=remaining>0?'START · '+remaining:cars.map((o,i)=>(i+1)+' '+(o.id===s.id?'YOU':String(o.name).slice(0,16))+' '+(o.time?o.time.toFixed(2)+'s':Math.floor(o.d)+'m')).join('  /  ');
   }
 };
 start.onclick=()=>s.send?.({k:'start'});
 s.timer=setInterval(()=>{
   if(!s.m)return;
   const {g,page}=L().state();
   if(page==='home'||g?.world15!==s.m)return close();
   const c=s.m.cup,r=c.cars[7];
   s.send({k:'drive',x:r.x,z:r.z,y:r.y,a:r.yaw,v:r.v,d:r.d,finish:c.finish,done:!!r.time});
   s.room?.frame();
 },100);
 if(server){
   if(!/^wss:\/\//i.test(server))return fail('Use a secure wss address');
   try{s.ws=new WebSocket(server)}catch{return fail('Invalid relay address')}
   s.send=p=>{if(s.ws.readyState===1)s.ws.send(JSON.stringify(p))};
   s.ws.onopen=()=>s.send({k:'join',host,code,track,name});
   s.ws.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>16000)return;let p;try{p=JSON.parse(e.data)}catch{return}rx(p)};
   s.ws.onclose=()=>fail('Relay disconnected');return;
 }
 const roomId='appokr38-grid-'+code;
 const peer=s.peer=new Peer(host?roomId:undefined,{debug:1});
 peer.on('error',e=>{if(!host||!s.room)fail('Group · '+e.type)});
 peer.on('open',()=>{
   if(active!==s)return;
   if(host){
     const room=s.room=room38(track);room.add('host',rx,true);
     s.send=p=>room.input('host',p);s.send({k:'name',name});
     peer.on('connection',c=>{
       c.on('open',()=>{
         if(!room.add(c.peer,p=>{if(c.open&&c.bufferSize<8)c.send(p)}))return;
         c.on('data',p=>room.input(c.peer,p));c.on('close',()=>room.drop(c.peer));
       });
     });
   }else{
     const c=peer.connect(roomId,{reliable:true,serialization:'json'});
     s.send=p=>{if(c.open&&c.bufferSize<8)c.send(p)};
     c.on('open',()=>s.send({k:'name',name}));c.on('data',p=>{rx(p);if(p?.k==='id')s.send({k:'name',name})});c.on('close',()=>fail('Host disconnected'));
   }
 });
}
R.grid38={open,close,ready(m){
 if(!active||active.m!==m)return null;
 m.cup.go36=active.go;
 if(performance.now()<active.go){m.cup.time=(performance.now()-active.go)/1000;return false}
 if(m.cup.time<0)m.cup.time=0;
 return true;
}};
})(RW);
