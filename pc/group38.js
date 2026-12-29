(function(R){
'use strict';
const L=()=>R.life16;
let active;
function close(){
 const s=active;active=null;if(!s)return;
 for(const tag of s.m?.labels42||[])tag.remove();
 clearTimeout(s.retry43);clearTimeout(s.deadline);clearInterval(s.timer);s.peer?.destroy();s.ws?.close();s.bar?.remove();
 if(s.m&&L().state().g?.world15===s.m)L().state().action('home');
}
function open(dialog,host,code,name,track,server,ice={debug:1},auto=false,attempt=0){
 close();
 const s=active={host,code,name,track,roster:new Map()},label=dialog.querySelector('#msg36');
 const start=dialog.querySelector('#start38');
 const flag=(dialog.querySelector('#flag42').value||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,2);
 const weather=dialog.querySelector('#weather42').selectedIndex;
 const hello={k:'name',name,flag,weather};
 L().wallet.flag42=flag;L().wallet.player36=name;L().save();
 const icon=v=>typeof v==='string'&&/^[A-Z]{2}$/.test(v)?String.fromCodePoint(...[...v].map(ch=>127397+ch.charCodeAt(0)))+' ':'';
 const sky=['Sunny','Sunset','Rain','Night','Storm'];
 for(const el of dialog.querySelectorAll('.row36>*'))el.disabled=true;
 label.textContent='Connecting…';
 const fail=msg=>{
   if(active!==s)return;
   close();R.rush36.menu(msg);
 };
 s.deadline=setTimeout(()=>fail('Group timed out · Try another network or a trusted relay'),45000);
 const retry43=()=>{
   if(active!==s||host||server||s.id!=null||s.m||attempt>=2)return false;
   clearTimeout(s.retry43);
   label.textContent='Retrying group… '+(attempt+1)+'/2';
   s.retry43=setTimeout(()=>{
     if(active===s&&s.id==null&&!s.m)open(dialog,false,code,name,track,'',ice,auto,attempt+1);
   },600+Math.random()*500);
   return true;
 };
 const rx=p=>{
   if(active!==s||!p)return;
   if(p.k==='pong'&&Number.isFinite(p.t))s.ping=Math.round(s.ping==null?Math.max(0,performance.now()-p.t):.75*s.ping+.25*Math.max(0,performance.now()-p.t));
   if(p.k==='chat'&&s.bar){s.note=String(p.name).slice(0,16)+' · '+String(p.text).slice(0,48);s.until=performance.now()+3500}
   if(p.k==='error')return fail(String(p.reason||'Room unavailable').slice(0,90));
   if(p.k==='id'){clearTimeout(s.retry43);clearTimeout(s.deadline);s.id=p.id}
   if(p.k==='list'&&Array.isArray(p.names)&&!s.m){
     if(!auto&&host&&!s.invite44){
       const share=s.invite44=document.createElement('button');share.textContent='Copy group code';
       share.onclick=async()=>{try{await navigator.clipboard.writeText(code);share.textContent='Copied ✓'}catch{share.textContent=code}};
       label.after(share);
     }
     s.last=performance.now();
     label.textContent='GROUP '+code+' · '+p.names.length+'/16 · '+p.names.join(' / ').slice(0,120)+' · '+(sky[p.weather]||sky[0]);
     start.textContent=p.track===6?'Start free drive':'Start race';
     start.hidden=!host;start.disabled=p.names.length<2;
   }
   if(p.k==='start'&&!s.m&&Number.isInteger(p.track)&&p.track>=0&&p.track<=6){
     L().close();s.track=p.track;s.free=p.track===6;
     if(auto&&host)s.peer.disconnect();
     if(s.free)L().state().action('open15');else R.cup25.online36({name,track:p.track,mode:0,host,grid41:{index:Number.isInteger(p.index)?R.clamp(p.index,0,15):0}});
     const m=s.m=L().state().g.world15;
     s.last=performance.now();s.go=s.last+5000-Math.min(300,(s.ping||0)*.5);
     if(s.free){
       m.target=14;R.network15.reset(m,5);
       // Offset convoy cars along a connected street instead of stacking them.
       const net=R.network15;
       let node=net.stops[5],prev=-1,remain=Number.isInteger(p.index)?R.clamp(p.index,0,15)*6:0;
       for(let hop=0;remain>0&&hop<60;hop++){
         const next=net.adj[node]?.filter(e=>e.to!==prev&&e.len>0).sort((a,b)=>b.width-a.width||b.len-a.len)[0];
         if(!next)break;
         const a=net.points[node],b=net.points[next.to],k=Math.min(1,remain/next.len);
         m.x=a[0]+(b[0]-a[0])*k;m.z=a[1]+(b[1]-a[1])*k;m.h=a[2]+(b[2]-a[2])*k;
         m.a=Math.atan2(b[0]-a[0],a[1]-b[1]);m.road=net.nearest(m.x,m.z);
         prev=node;node=next.to;remain-=next.len;
       }
       net.gps(m);
     }
     else {m.cup.cars[6].out=true;m.traffic=[]}
     m.group38=[];m.weather42=Number.isInteger(p.weather)?R.clamp(p.weather,0,4):0;
     m.labels42=[];m.watch42=null;
     const bar=s.bar=document.createElement('div');bar.id='group40';
     bar.style.cssText='position:fixed;bottom:5%;left:50%;transform:translateX(-50%);color:white;background:#071d2dea;padding:8px 14px;border-radius:10px;z-index:95;font:bold 14px system-ui;max-width:76vw;max-height:24vh;overflow:auto';
     bar.innerHTML='<span>Group grid</span><button>Standings</button><button>Chat</button> <button>Exit</button>';
     document.body.append(bar);bar.lastChild.onclick=close;
     bar.querySelector('button').onclick=()=>{
       const panel=L().modal();panel.innerHTML='<header>Rush Link · Live <button>×</button></header><pre style="color:#84ffdb;font:14px/1.65 monospace"></pre>';
       panel.querySelector('button').onclick=L().close;
       const watch=document.createElement('button');watch.textContent='Follow nearby driver';
       const reset=document.createElement('button');reset.textContent='My camera';
       watch.onclick=()=>{
         const near=m.group38.filter(o=>Math.hypot(o.x-m.x,o.z-m.z)<90);
         if(!near.length){watch.textContent='No driver within 90 m';return}
         const i=near.findIndex(o=>o.id===m.watch42);m.watch42=near[(i+1)%near.length].id;L().close()
       };
       reset.onclick=()=>{m.watch42=null;L().close()};panel.append(watch,reset);
       s.table=panel.querySelector('pre');s.table.textContent=s.standings||'Starting…';
     };
     bar.querySelectorAll('button')[1].onclick=()=>{
       const d=L().modal();d.innerHTML='<header>Group chat<button>×</button></header><form><input maxlength="48" placeholder="Message"><button>Send</button></form>';
       d.querySelector('button').onclick=L().close;
       d.querySelector('form').onsubmit=e=>{e.preventDefault();const text=d.querySelector('input').value.trim();if(text)s.send({k:'chat',text});L().close()};
     };
   }
   if(p.k==='cars'&&s.m&&Array.isArray(p.cars)){
     if(Number.isFinite(p.elapsed)&&p.elapsed<(s.received45??-Infinity))return;
     if(Number.isFinite(p.elapsed))s.received45=p.elapsed;
     s.last=performance.now();
     if(Number.isFinite(p.elapsed))s.m.elapsed42=R.clamp(p.elapsed*.001,-5,86400);
     const cars=p.cars.slice(0,16).filter(o=>o&&[o.x,o.y,o.z,o.v,o.a,o.d,o.time].every(Number.isFinite)&&Math.abs(o.x)<25000&&Math.abs(o.z)<25000);
     cars.sort((a,b)=>a.time&&b.time?a.time-b.time:a.time?-1:b.time?1:b.d-a.d);
     if(cars.some(o=>o.id===s.id&&o.spec))s.spec45=true;
     const present44=new Set(cars.map(car=>car.id));
     for(const id of s.roster.keys())if(!present44.has(id))s.roster.delete(id);
     s.m.group38=cars.filter(o=>o.id!==s.id).map(o=>{
       let driver=s.roster.get(o.id);
       if(!driver){
         const a=o.spec||{},n=(v,max)=>Number.isInteger(v)&&v>=0&&v<max?v:0;
         const spec37={rgb42:Number.isInteger(a.rgb42)&&a.rgb42>=0&&a.rgb42<=16777215?a.rgb42:null,id:n(a.id,12),style:n(a.style,R.styles32.length),paint:a.paint>=0&&a.paint<R.palette.length?n(a.paint,R.palette.length):-1,kit:a.kit===true,pipe39:n(a.pipe39,3),wing39:n(a.wing39,3),ride40:n(a.ride40,3),rims:n(a.rims,4),finish:n(a.finish,5),glass:n(a.glass,3),plate:'RUSH 46'};
         driver={id:o.id,spec37,name:icon(o.flag)+String(o.name).slice(0,16),kind:'sedan',variant:0,remote36:true};
         if(s.roster.size<16)s.roster.set(o.id,driver);
       }
       Object.assign(driver,{signal37:[-1,1,2].includes(o.signal)?o.signal:0,light37:[1,2].includes(o.light)?o.light:0,reverse37:o.rev===true,x:o.x,y:o.y,z:o.z,v:o.v,d:o.d,yaw:o.a,braking:!!o.brake,steer37:Number.isFinite(o.steer)?R.clamp(o.steer,-1,1):0});
       return driver;
     });
     const remaining=Math.ceil((s.go-performance.now())/1000);
     const me=cars.find(o=>o.id===s.id);
     if(me?.time&&!s.saved){
       s.saved=true;const w=L().wallet;
       w.results39=[{track:s.track,time:me.time},...(w.results39||[])].slice(0,20);L().save();
     }
     s.standings=cars.map((o,i)=>String(i+1).padStart(2)+'  '+icon(o.flag)+String(o.name).slice(0,16).padEnd(16)+(o.id===s.id?' ★ ':'   ')+(s.free?Math.round(o.v*3.6)+' km/h':o.time?o.time.toFixed(2)+' s':Math.round(o.d)+' m')).join('\n');
     if(s.table?.isConnected)s.table.textContent=s.standings;
     const rank40=cars.findIndex(o=>o.id===s.id)+1;
     s.bar.firstChild.textContent=performance.now()<s.until?s.note:(s.ping||0)+' ms · '+(s.free?'Convoy · '+cars.length+' drivers':remaining>0?'START · '+remaining:'P'+rank40+'/'+cars.length+' · '+cars.slice(0,3).map((o,i)=>(i+1)+' '+(o.id===s.id?'YOU':String(o.name).slice(0,16))+' '+(o.time?o.time.toFixed(2)+'s':Math.floor(o.d)+'m')).join('  /  '));
   }
 };
 start.onclick=()=>s.send?.({k:'start'});
 s.timer=setInterval(()=>{
   if(!s.m){
     if(s.id!=null&&s.send&&performance.now()>(s.nextPing||0)){s.nextPing=performance.now()+1800;s.send({k:'ping',t:performance.now()})}
     return;
   }
   const {g,page}=L().state();
   if(page==='home'||g?.world15!==s.m)return close();
   if(performance.now()-s.last>35000)return fail('Group connection lost · Rejoin a new lobby');
   if(!s.nextPing||performance.now()>s.nextPing){s.nextPing=performance.now()+2500;s.send({k:'ping',t:performance.now()})}
   const c=s.m.cup,r=s.free?{x:s.m.x,y:s.m.h,z:s.m.z,yaw:s.m.a,d:0,v:g.v}:c.cars[7];
   const id=g.s?.car||0,parts=L().wallet.parts29?.[id]||{};
   const spec={id,rgb42:parts.rgb42,style:parts.style32||0,paint:g.s?.paint,kit:!!parts.aero38,pipe39:parts.pipe39,wing39:parts.wing39,ride40:parts.ride40,rims:g.s?.rims,finish:parts.finish31,glass:parts.glass37};
   // Repeat the static spec periodically for anyone returning from a stall.
   const withSpec45=!s.spec45||!s.sent45||performance.now()-s.sent45>=2000;
   if(withSpec45)s.sent45=performance.now();
   s.send({k:'drive',spec:withSpec45?spec:undefined,signal:s.m.signal30,light:s.m.light30,rev:!!g.reverse,steer:g.steering,x:r.x,z:r.z,y:r.y,a:r.yaw,v:r.v,d:r.d,brake:g.braking,finish:c?.finish||1000,done:!!r.time});
   s.room?.frame();
 },100);
 if(server){
   if(!/^wss:\/\//i.test(server))return fail('Use a secure wss address');
   try{s.ws=new WebSocket(server)}catch{return fail('Invalid relay address')}
   s.send=p=>{if(s.ws.readyState===1)s.ws.send(JSON.stringify(p))};
   s.ws.onopen=()=>s.send({k:'join',host,code,track,name,flag,weather,public:host&&dialog.querySelector('#list45')?.checked===true});
   s.ws.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>16000)return;let p;try{p=JSON.parse(e.data)}catch{return}rx(p)};
   s.ws.onclose=()=>fail('Relay disconnected');return;
 }
 const roomId='appokr46-grid-'+code;
 const peer=s.peer=new Peer(host?roomId:undefined,ice);
 peer.on('error',e=>{if(active!==s)return;
   if(auto&&host&&!s.room&&e.type==='unavailable-id')return open(dialog,false,code,name,track,'',ice,true);
   if(['webrtc','peer-unavailable','network'].includes(e.type)&&retry43())return;
   if(!host||!s.room)fail('Group · '+e.type)});
 peer.on('disconnected',()=>{
   if(active===s&&!s.m&&!peer.destroyed)setTimeout(()=>{if(active===s&&!s.m&&peer.disconnected&&!peer.destroyed)peer.reconnect()},1300)
 });
 peer.on('open',()=>{
   if(s.room||s.id!=null)return;
   if(active!==s)return;
   if(host){
     const room=s.room=room38(track);room.add('host',rx,true);
     s.send=p=>room.input('host',p);s.send(hello);
     peer.on('connection',c=>{
       c.on('open',()=>{
         if(!room.add(c.peer,p=>{if(c.open&&c.bufferSize<8)c.send(p)}))return;
         c.on('data',p=>room.input(c.peer,p));c.on('close',()=>room.drop(c.peer));
       });
     });
   }else{
     if(attempt<2)s.retry43=setTimeout(retry43,12000);
     const c=peer.connect(roomId,{reliable:true,serialization:'json'});
     s.send=p=>{if(c.open&&c.bufferSize<8)c.send(p)};
     c.on('open',()=>s.send(hello));c.on('data',p=>{rx(p);if(p?.k==='id')s.send(hello)});c.on('close',()=>{if(!retry43())fail('Host disconnected')});
   }
 });
}
R.grid38={open,close,ready(m){
 if(!active||active.free||active.m!==m)return null;
 m.cup.go36=active.go;
 if(performance.now()<active.go){m.cup.time=(performance.now()-active.go)/1000;return false}
 if(m.cup.time<0)m.cup.time=0;
 return true;
}};
})(RW);
