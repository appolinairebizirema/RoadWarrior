// Rush Link. PeerJS handles signalling and WebRTC. State packets are display-only.
(function(R){
'use strict';
const modes=['Race 1v1','Drag 400 m','Free Drive','Convoy','Drift Battle','Police vs Thief','Taxi Sprint','Bus Sprint','Car Meet','Championship • 3 races','Hide and Seek'];
const tracks=['Nyabugogo','Airport Express','Arena Night','Mountain Challenge','Kigali Grand Prix','City Tower'];
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
const clean=s=>String(s||'').replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,16)||'Driver';
const L=()=>R.life16,now=()=>performance.now();
let S=null,box,hud;
const api=R.rush36={};
const show=t=>{if(box?.open)box.querySelector('#msg36').textContent=t};
function stopVoice(s,notify=true){
 if(!s)return;
 s.voiceSession=(s.voiceSession||0)+1;
 const media=s.call39;s.call39=null;media?.close();
 s.mic?.getTracks().forEach(track=>track.stop());s.mic=null;
 if(s.audio39){s.audio39.srcObject=null;s.audio39.remove();s.audio39=null}
 if(s.voiceButton)s.voiceButton.textContent='Mic off';
 if(notify&&s.world)send(s,{k:'mic',on:false,round:s.round});
}
function bindVoice(s,call){
 if(!call)return;
 s.call39=call;
 call.on('stream',stream=>{
   if(S!==s||s.call39!==call||!s.mic)return;
   const audio=s.audio39??=document.createElement('audio');
   audio.autoplay=true;audio.srcObject=stream;document.body.append(audio);
   audio.play().catch(()=>note(s,'Tap mic off and on to allow playback'));
   s.voiceButton.textContent='Mic live';
 });
 const finish=()=>{if(s.call39===call)stopVoice(s)};
 call.on('close',finish);call.on('error',finish);
}
function dial(s){
 if(s.host&&s.mic&&s.remoteMic&&!s.call39&&!s.quick&&s.conn?.open)bindVoice(s,s.peer.call(s.conn.peer,s.mic));
}
async function mic(s){
 if(s.mic)return stopVoice(s);
 const id=s.voiceSession=(s.voiceSession||0)+1;
 try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
   if(S!==s||id!==s.voiceSession||document.hidden){stream.getTracks().forEach(t=>t.stop());return}
   s.mic=stream;s.voiceButton.textContent='Mic on';
   send(s,{k:'mic',on:true,round:s.round});dial(s);
   if(!s.remoteMic)note(s,'Waiting for the other driver to enable voice');
 }catch{if(S===s)note(s,'Microphone unavailable or permission denied')}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S?.mic)stopVoice(S)});
function end(home=false){
 stopVoice(S,false);
 R.grid38?.close();
 const s=S;S=null;
 if(s){clearInterval(s.timer);s.conn?.close();s.peer?.destroy()}
 hud?.remove();hud=null;
 if(box?.open)L().close();box=null;
 if(home)L().state().action('home');
}
function error(s,t){
 if(S!==s)return;
 if(s.world){recover(s);return}
 end();menu(t);
}
function menu(message=''){
 end();box=L().modal();box.id='rush36';
 box.innerHTML=`<style>
 #rush36{background:linear-gradient(145deg,#0b2331,#08101c);border:1px solid #328775;color:white}
 #rush36 .row36{display:flex;gap:7px;margin:8px 0}
 #rush36 .row36>*{min-width:0;flex:1;padding:10px 6px;border:1px solid #325263;background:#112f41;color:white;border-radius:8px;font:bold 14px system-ui}
 #rush36 #quick36{background:#5ef5c6;color:#051c22}
 #msg36{color:#71ffdc;font:700 17px system-ui;min-height:24px;user-select:text}
 </style><header>RUSH LINK　/　2–16 PLAYERS<button id="exit36">×</button></header>
 <div class="row36"><input id="name36" maxlength="16" aria-label="Driver"><button id="quick36">Quick Match</button></div>
 <div class="row36"><select id="mode36">${modes.map(m=>'<option>'+m+'</option>').join('')}</select>
 <select id="track36">${tracks.map(m=>'<option>'+m+'</option>').join('')}</select>
 <button id="create36">Create Room</button></div>
 <div class="row36"><input id="code36" maxlength="8" placeholder="ROOM CODE" autocapitalize="characters"><button id="join36">Join Room</button></div>
 <label><input type="checkbox" id="contact37"> Contact · private races</label>
 <details><summary style="padding:9px;color:#8dffe2;cursor:pointer">Group sprint / Free drive · 2–16 drivers</summary>
 <small>Choose a track above. Share the group code. Guests enter it above. The host starts the race. Group cars are non-contact. Leave the relay blank to host via PeerJS.</small>
 <div class="row36"><label>Country <input id="flag42" maxlength="2" placeholder="RW" style="width:44px;color:white;background:#122f43;text-transform:uppercase"></label><select id="weather42" aria-label="Group weather"><option>Sunny</option><option>Sunset</option><option>Rain</option><option>Night</option><option>Storm</option></select></div>
 <small>Host chooses weather for everyone. Enter a two-letter country code for your flag.</small>
 <div class="row36"><button id="host38">Host group</button><button id="join38">Join group</button><button hidden id="start38">Start race</button></div>
 <div class="row36"><button id="public39">Quick Group</button><button id="free39">Host Free Drive</button></div>
 <div class="row36"><button id="convoy41">Public Free Drive</button></div>
 <small>Quick Group · public sprint. Public Free Drive · city cruise. The first driver starts the session. Host Free Drive creates a private room.</small>
 <input style="width:96%;padding:6px" id="relay38" placeholder="Optional trusted wss:// relay">
 <div class="row36"><label><input id="list45" type="checkbox"> List my relay group publicly</label><button id="browse45">Browse relay rooms</button></div>
 <div id="rooms45" style="display:grid;gap:5px;max-height:160px;overflow:auto"></div>
 <details><summary>Optional TURN for restricted networks</summary>
 <input id="turn39" placeholder="turns:your-host:5349"><input id="user39" placeholder="Username"><input id="pass39" type="password" placeholder="Temporary credential"></details>
 </details>
 <div id="msg36"></div><small>Quick Match · Nyabugogo 1v1. Create Room · choose mode and track. PeerJS / WebRTC shares your nickname, vehicle plate, messages, game state and potentially your IP with your opponent. Use a nickname.</small>`;
 const options=()=>{
   const url=box.querySelector('#turn39').value.trim();
   return /^turns?:[^ ]+$/i.test(url)?{debug:1,config:{iceServers:[{urls:url,username:box.querySelector('#user39').value,credential:box.querySelector('#pass39').value}]}}:{debug:1};
 };
 const q=id=>box.querySelector('#'+id+'36');
 const browse45=box.querySelector('#browse45'),rooms45=box.querySelector('#rooms45');
 browse45.onclick=()=>{
   const url=box.querySelector('#relay38').value.trim();
   if(!/^wss:\/\//i.test(url)){rooms45.textContent='Enter a trusted V45 relay address or use Quick Group.';return}
   let socket;
   try{socket=new WebSocket(url)}catch{rooms45.textContent='Invalid relay address';return}
   browse45.disabled=true;rooms45.textContent='Finding open groups…';
   const timeout=setTimeout(()=>socket.close(),8000);
   let answered=false;
   socket.onclose=()=>{clearTimeout(timeout);browse45.disabled=false;if(!answered)rooms45.textContent='Relay unavailable'};
   socket.onopen=()=>socket.send(JSON.stringify({k:'browse'}));
   socket.onmessage=e=>{
     if(typeof e.data!=='string'||e.data.length>16000)return;
     let msg;try{msg=JSON.parse(e.data)}catch{return}
     if(msg?.k!=='directory'||!Array.isArray(msg.rows))return;
     answered=true;socket.close();rooms45.replaceChildren();
     for(const row of msg.rows.slice(0,200)){
       if(!Array.isArray(row))continue;
       const [code,track,count]=row;
       if(!/^[A-Z2-9]{8}$/.test(code)||!Number.isInteger(track)||track<0||track>6||!Number.isInteger(count)||count<1||count>=16)continue;
       const b=document.createElement('button');
       b.textContent=(tracks[track]||'Free Drive')+' · '+count+'/16 · Join';
       b.onclick=()=>{q('code').value=code;R.grid38.open(box,false,code,clean(q('name').value),track,url,options())};
       rooms45.append(b);
     }
     if(!rooms45.childElementCount)rooms45.textContent='No public groups on this relay';
   };
 };
 box.querySelector('#flag42').value=L().wallet.flag42||'RW';
 box.querySelector('#convoy41').onclick=()=>R.grid38.open(box,true,'CONVOY4E',clean(q('name').value),6,'',options(),true);
 box.querySelector('#public39').onclick=()=>R.grid38.open(box,true,'PUBLIC45',clean(q('name').value),0,'',options(),true);
 box.querySelector('#free39').onclick=()=>R.grid38.open(box,true,token(),clean(q('name').value),6,box.querySelector('#relay38').value.trim(),options());
 for(const host of [true,false])box.querySelector(host?'#host38':'#join38').onclick=()=>{
   const code=host?token():q('code').value.trim().toUpperCase();
   if(!/^[A-Z2-9]{8}$/.test(code))return show('Enter the 8-character group code');
   R.grid38.open(box,host,code,clean(q('name').value),q('track').selectedIndex,box.querySelector('#relay38').value.trim(),options());
 };
 q('name').value=L().wallet.player36||'Driver '+token().slice(0,3);
 q('mode').onchange=()=>{q('track').disabled=q('mode').selectedIndex===1;if(q('track').disabled)q('track').selectedIndex=0};
 const stats=L().wallet.results39||[];
 if(stats.length){
   const scores=document.createElement('details');scores.innerHTML='<summary>Group · personal bests</summary>';
   tracks.forEach((name,i)=>{const times=stats.filter(x=>x.track===i).map(x=>x.time);
     if(times.length){const line=document.createElement('div');line.textContent=name+' · '+Math.min(...times).toFixed(2)+'s';scores.append(line)}});
   box.append(scores);
 }
 const recent=L().wallet.recent38||[];
 if(recent.length){
   const saved=L().wallet.friends38??=[];
   const list=document.createElement('details');list.innerHTML='<summary>Recent drivers · ★ Friends</summary>';
   for(const n of new Set([...saved,...recent])){
     const b=document.createElement('button'),paint=()=>b.textContent=(saved.includes(n)?'★ ':'☆ ')+n;
     paint();b.onclick=()=>{if(saved.includes(n))saved.splice(saved.indexOf(n),1);else saved.unshift(n);L().save();paint()};list.append(b);
   }
   box.append(list);
 }
 q('exit').onclick=()=>end();box.oncancel=e=>{e.preventDefault();end()};
 show(message||'Losses '+(L().wallet.losses37||0)+' · Wins '+(L().wallet.wins36||0)+' · Races '+(L().wallet.games36||0));
 for(const type of ['quick','create','join'])q(type).onclick=()=>{
   const code=type==='create'?token():q('code').value.trim().toUpperCase();
   if(type==='join'&&!/^[A-Z2-9]{8}$/.test(code))return show('Andika code y’inyuguti 8');
   if(!window.Peer||!window.RTCPeerConnection)return show('WebRTC unavailable');
   const name=L().wallet.player36=clean(q('name').value);L().save();
   const quick=type==='quick';
   const s=S={ice:options(),name,quick,code,contact:!quick&&box.querySelector('#contact37').checked,points:[0,0],room:'appokr45-'+(quick?'match':code),mode:quick?0:q('mode').selectedIndex,track:quick?0:q('track').selectedIndex,round:0,ping:0};
   for(const el of box.querySelectorAll('.row36>*'))el.disabled=true;
   s.timer=setInterval(()=>tick(s),60);connect(s,type!=='join');
 };
}
function connect(s,host){
 if(S!==s)return;
 const old=s.peer;s.peer=null;old?.destroy();
 s.host=host;s.since=now();s.waiting=false;
 show(s.quick?'Quick Match…':'Connecting…');
 const peer=s.peer=new Peer(host?s.room:undefined,s.ice);
 peer.on('call',call=>{
   if(S!==s||s.quick||host||s.peer!==peer||!s.mic||s.call39||call.peer!==s.conn?.peer){call.close();return}
   bindVoice(s,call);call.answer(s.mic);
 });
 peer.on('error',e=>{
   if(S!==s||s.peer!==peer||s.conn?.open)return;
   if(s.recover){s.peer=null;peer.destroy();s.retryAt=now()+2200;return}
   if(e.type==='webrtc'&&!s.world&&s.host){
     const stale=s.conn;s.conn=null;s.waiting=true;stale?.close();
     show(s.quick?'Waiting for a second player…':'ROOM CODE · '+s.code);return
   }
   if(!host&&!s.world&&e.type==='webrtc'&&redial43(s))return;
   if(s.quick&&e.type==='unavailable-id'&&host)return connect(s,false);
   if(s.quick&&['peer-unavailable','webrtc'].includes(e.type)&&!host&&!s.world)return retry(s);
   error(s,'Rush Link · '+e.type+' · Try again');
 });
 peer.on('open',()=>{
   if(S!==s||s.peer!==peer)return;
   if(host){
     s.waiting=true;
     if(!s.world){
       show(s.quick?'Waiting for a second player…':'ROOM CODE · '+s.code);
       if(!s.quick&&!box.querySelector('#invite38')){
         const invite=document.createElement('button');invite.id='invite38';invite.textContent='Share code';box.querySelector('#msg36').after(invite);
         invite.onclick=async()=>{try{
           if(navigator.share)await navigator.share({text:'Appo Kigali Rush V45 · Join Room '+s.code});
           else {await navigator.clipboard.writeText(s.code);invite.textContent='Copied ✓'}
         }catch{invite.textContent=s.code}};
       }
     }
   }else attach(s,peer.connect(s.room,{reliable:true,serialization:'json'}));
 });
 peer.on('connection',c=>{
   if(S!==s||!host||s.peer!==peer||s.conn){c.on('open',()=>c.close());return}
   attach(s,c);
 });
}
function retry(s){
 const old=s.conn;s.conn=null;old?.close();
 s.waiting=true;setTimeout(()=>{if(S===s&&!s.conn)connect(s,true)},400+Math.random()*900)
}
function redial43(s){
 if(S!==s||s.host||s.world||(s.attempt43||0)>=2)return false;
 s.attempt43=(s.attempt43||0)+1;
 const old=s.conn;s.conn=null;s.waiting=true;old?.close();
 show('Retrying… '+s.attempt43+'/2');
 const peer=s.peer;
 setTimeout(()=>{if(S===s&&!s.conn&&!s.world&&s.peer===peer)connect(s,false)},900);
 return true;
}
function attach(s,c){
 s.conn=c;s.waiting=false;s.since=now();
 if(!s.host&&!s.world)setTimeout(()=>{if(S===s&&s.conn===c&&!c.open)redial43(s)},12000);
 c.on('open',()=>{
   if(S!==s||s.conn!==c)return c.close();
   s.last=now();s.lost='';s.recover=0;
   if(s.host&&s.quick&&!s.world)setTimeout(()=>{if(S===s&&s.conn===c&&c.open)s.peer.disconnect()},1000);
   if(s.host)s.resume??='appokr45-rejoin-'+token()+token();
   s.helloAt=0;
   if(!s.world)show('Connected · syncing…');
   if(s.host)greet(s);
 });
 c.on('data',p=>{if(S===s&&s.conn===c&&p&&typeof p==='object')receive(s,p)});
 const drop=()=>{
   if(S!==s||s.conn!==c)return;
   s.conn=null;
   if(s.left)return;
   if(!s.world){if(!s.last&&redial43(s))return;if(s.quick)return retry(s);return error(s,'Room closed') }
   recover(s);
 };
 c.on('close',drop);c.on('error',drop);
}
function recover(s){
 stopVoice(s,false);s.remoteMic=false;
 if(!s.resume||!s.world)return;
 s.lost='Reconnecting…';s.recover=now();
 const old=s.conn;s.conn=null;old?.close();s.room=s.resume;
 const oldPeer=s.peer;s.peer=null;oldPeer?.destroy();
}
function send(s,p){
 if(s.conn?.open&&s.conn.bufferSize<12)try{s.conn.send(p)}catch{}
}

function greet(s){
 s.helloAt=now();
 send(s,{k:'hello',contact:s.contact,name:s.name,mode:s.mode,track:s.track,resume:s.resume});
}
function receive(s,p){
 s.last=now();
 if(p.k==='hello'){
   if(!s.host){
     if(!Number.isInteger(p.mode)||!modes[p.mode]||!Number.isInteger(p.track)||!tracks[p.track]||!/^appokr45-rejoin-[A-Z2-9]{16}$/.test(p.resume))return;
     s.contact=!s.quick&&p.contact===true;s.mode=p.mode;s.track=p.track;s.resume=p.resume;
   }
   s.other=clean(p.name);
   if(!s.remembered38){
     s.remembered38=true;const w=L().wallet;
     w.recent38=[s.other,...(w.recent38||[]).filter(n=>n!==s.other)].slice(0,10);L().save();
   }
   if(!s.host){greet(s);return}
   if(p.resume!==s.resume)return;
   if(!s.world)start(s);
   else if(s.again)send(s,{k:'again',round:s.round});
   return;
 }
 if(p.k==='ping')return send(s,{k:'pong',t:p.t});
 if(p.k==='pong'&&Number.isFinite(p.t)){s.ping=Math.round(now()-p.t);return}
 if(p.k==='leave'){stopVoice(s,false);s.left=true;s.lost='Player left';return}
 if(p.k==='start'&&!s.host&&s.other&&p.round===s.round+1&&(!s.world||s.again)){
   launch(s);send(s,{k:'ready',round:s.round});return
 }
 if(!s.world||p.round!==s.round)return;
 if(p.k==='ready'&&s.host&&!s.go){
   send(s,{k:'go',round:s.round});s.go=now()+3500;return
 }
 if(p.k==='go'&&!s.host&&!s.go){s.go=now()+3500;return}
 if(p.k==='caught'&&s.mode===5&&!s.host){s.caught=true;return}
 if(p.k==='mic'&&!s.quick){
   s.remoteMic=p.on===true;
   if(s.remoteMic)dial(s);else if(s.call39)stopVoice(s,false);
   return;
 }
 if(p.k==='chat'&&typeof p.msg==='string'&&(!s.chatAt||now()-s.chatAt>700)){
   s.chatAt=now();note(s,s.other+' · '+p.msg.slice(0,64));return
 }
 if(p.k==='again'){s.request=true;if(s.again&&s.host)start(s);return}
 if(p.k!=='state'||![p.x,p.z,p.y,p.a,p.v,p.d,p.score,p.time].every(v=>Number.isFinite(v)&&Math.abs(v)<1e6)||Math.abs(p.x)>25000||Math.abs(p.z)>25000||Math.abs(p.y)>4000||Math.abs(p.v)>200)return;
 const o=s.world.rival36;
 if(!o.spec37&&p.spec){
   const a=p.spec;
   const num=(x,n,other=0)=>Number.isInteger(x)&&x>=0&&x<n?x:other;
   o.spec37={rgb42:Number.isInteger(a.rgb42)&&a.rgb42>=0&&a.rgb42<=16777215?a.rgb42:null,ride40:num(a.ride40,3),pipe39:num(a.pipe39,3),wing39:num(a.wing39,3),kit:!!a.kit,id:num(a.id,12),style:num(a.style,R.styles32.length),paint:num(a.paint,(R.palette||[]).length,-1),rims:num(a.rims,4),finish:num(a.finish,5),glass:num(a.glass,3),plate:clean(a.plate).toUpperCase().slice(0,10)};
 }
 o.at37=now();o.signal37=[-1,0,1,2].includes(p.signal)?p.signal:0;o.light37=[1,2].includes(p.light)?p.light:0;
 o.reverse37=!!p.rev;o.steer37=Number.isFinite(p.steer)?R.clamp(p.steer,-1,1):0;
 if(p.horn&&!o.horn37)o.sound37=true;o.horn37=!!p.horn;
 Object.assign(o,{x:p.x,z:p.z,y:p.y,yaw:p.a,d:p.d,v:p.v,braking:!!p.b});
 s.seen=true;s.otherScore=p.score;
 if(p.time>0&&!s.otherTime){s.otherTime=p.time;o.finished37=true}
}
function start(s){
 send(s,{k:'start',round:s.round+1});launch(s)
}
function launch(s){
 stopVoice(s,false);s.remoteMic=false;
 const free=[2,3,8,10].includes(s.mode);
 if(s.mode===9&&s.round){s.track=(s.track+1)%tracks.length;if(s.round%3===0)s.points=[0,0]}
 if(s.mode===10)s.hideUntil=now()+30000;
 s.round++;Object.assign(s,{caught:false,capture:undefined,request:false,again:false,otherScore:0,otherTime:0,go:0,seen:false,scored:false});
 if(box?.open)L().close();box=null;
 if(free)L().state().action('open15');else R.cup25.online36(s);
 const g=L().state().g,m=s.world=g.world15;
 s.startAt=s.last=now();m.round36=s.round;
 if(free){
   m.target=14;R.network15.reset(m,5);
   const pos=R.network15.points[m.path.find(i=>i!==R.network15.stops[5])];
   if(pos&&!s.host){m.x+=Math.sin(m.a)*8;m.z-=Math.cos(m.a)*8;m.road=R.network15.nearest(m.x,m.z);m.h=m.road.h;R.network15.gps(m)}
 }
 if(s.mode===6||s.mode===7)L().free(g,L().state().view,s.mode===7?2:0);
 const o=m.rival36=m.cup?.cars[6]||{kind:'sedan',variant:1,v:0,x:m.x,z:m.z,y:m.h,yaw:m.a};
 o.name=s.other;m.touch37=s.contact;m.host37=s.host;m.mode37=s.mode;
 if(s.mode===6)o.kind='taxi';
 if(s.mode===7)o.kind='bus';
 if(s.mode===5&&!s.host)o.rescue=true;
 hud?.remove();hud=document.createElement('div');hud.id='live36';
 hud.style.cssText='position:fixed;bottom:6%;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:7px;z-index:90;font:700 12px system-ui;background:#031824e8;color:#69ffd7;padding:6px;border-radius:9px;max-width:60vw';
 hud.innerHTML='<span></span><button id="chat37">Chat</button><button id="mic39" hidden>Mic off</button><button id="horn37">Horn</button><button id="watch37" hidden>Cam</button><button id="replay37" hidden>Replay</button><button id="again36">↻</button><button id="leave36">×</button>';
 document.body.append(hud);
 hud.style.flexWrap='wrap';hud.style.justifyContent='center';
 const msg=document.createElement('small');msg.style.cssText='position:absolute;bottom:102%;background:#082435;padding:5px;color:white;overflow-wrap:anywhere';msg.hidden=true;hud.append(msg);s.note=msg;
 s.voiceButton=hud.querySelector('#mic39');s.voiceButton.hidden=s.quick;
 s.voiceButton.onclick=()=>mic(s);
 hud.querySelector('#horn37').onclick=()=>s.hornUntil=now()+380;
 hud.querySelector('#watch37').onclick=()=>m.watch37=!m.watch37;
 hud.querySelector('#replay37').onclick=()=>{m.watch37=false;m.cup.playback=m.cup.playback?null:{start:now(),i:0}};
 hud.querySelector('#chat37').onclick=()=>{
   const d=L().modal();d.innerHTML='<header>Rush Link<button>×</button></header><form><input maxlength="64" placeholder="Message" style="font:16px system-ui;width:72%;padding:10px"><button>Send</button></form>';
   const input=d.querySelector('input');d.querySelector('button').onclick=L().close;
   d.querySelector('form').onsubmit=e=>{e.preventDefault();const msg=input.value.trim();if(msg){send(s,{k:'chat',msg,round:s.round});note(s,'You · '+msg)}L().close()};input.focus();
 };
 hud.querySelector('#leave36').onclick=()=>{send(s,{k:'leave'});end(true)};
 hud.querySelector('#again36').onclick=()=>{s.again=true;send(s,{k:'again',round:s.round});if(s.host&&s.request)start(s)};
}
function note(s,text){
 const el=s.note;if(!el)return;el.textContent=text;el.hidden=false;
 clearTimeout(s.noteTimer);s.noteTimer=setTimeout(()=>el.hidden=true,4500);
}
function tick(s){
 if(S!==s)return;
 const t=now();
 if(s.world&&L().state().page==='home'){send(s,{k:'leave'});end();return}
 if(s.left){if(hud)hud.firstChild.textContent='Player left';return}
 if(s.recover){
   if(hud)hud.firstChild.textContent='Reconnecting…';
   if(t-s.recover>30000){s.left=true;return}
   if(!s.peer&&t>(s.retryAt||0)&&t-s.recover>(s.host?300:1800))connect(s,s.host);
   return
 }
 if(!s.conn?.open){
   if(!s.waiting&&t-s.since>25000)error(s,'Connection timed out');
   return;
 }
 // A slow WebGL frame can stall both event loops while packets queue.
 if(t-s.last>90000){if(s.world)recover(s);else error(s,'Connection lost');return}
 if(!s.lastPing||t-s.lastPing>1600){s.lastPing=t;send(s,{k:'ping',t})}
 if(!s.world){
   if(s.host&&t-s.helloAt>1200)greet(s);
   return
 }
 if(!s.go&&t-(s.startAt||0)>1400){
   s.startAt=t;
   if(s.host)send(s,{k:'start',round:s.round});
   else send(s,{k:'ready',round:s.round});
 }
 const {page,g}=L().state(),m=s.world,c=m.cup;
 if(page==='home'||g?.world15!==m){send(s,{k:'leave'});end();return}
 const r=c?.cars[7],o=m.rival36,distance=Math.hypot(o.x-m.x,o.z-m.z);
 const score=Math.round((c?.score||0)+(c?.chain||0));
 const id=g.s?.car??0,parts=L().wallet.parts29?.[id]||{};
 const spec={rgb42:parts.rgb42,ride40:parts.ride40,pipe39:parts.pipe39,wing39:parts.wing39,kit:!!parts.aero38,id,style:parts.style32||0,paint:g.s?.paint,rims:g.s?.rims,finish:parts.finish31,glass:parts.glass37,plate:parts.plate33||g.s?.plate||'RAG 012 A'};
 if(!c?.playback)send(s,{k:'state',spec,signal:m.signal30,light:m.light30,horn:g.horn||t<s.hornUntil,rev:g.reverse,steer:g.steering,round:s.round,x:r?.x??m.x,z:r?.z??m.z,y:r?.y??m.h,a:r?.yaw??m.a,d:r?.d||0,v:g.v||0,b:!!g.braking,score,time:r?.time||0});
 const both=!!(r?.time&&s.otherTime);
 hud.querySelector('#watch37').hidden=!(r?.time&&!both);
 hud.querySelector('#replay37').hidden=!both;
 if(both)m.watch37=false;
 let label=distance.toFixed(0)+' m';
 if(s.mode===10){
   m.hide37=s.host&&t<s.hideUntil;
   label=t<s.hideUntil?(s.host?'Wait ':'Hide ')+Math.ceil((s.hideUntil-t)/1000):distance<8?'FOUND':s.host?'Find · '+label:'Run · '+label;
 }
 if(s.mode===3)label=distance<35?'Together · '+label:'Regroup · '+label;
 if(s.mode===4)label='Drift '+score+' / '+s.otherScore;
 if(s.mode===5){
   label=(s.host?'Police':'Escape')+' · '+label;
   if(s.host&&c.time>3&&distance<5&&o.at37>t-350&&!r.time&&!s.otherTime){
     s.capture??=t;
     if(t-s.capture>1500&&!s.caught){
       s.caught=true;send(s,{k:'caught',round:s.round});
     }
   }else s.capture=0;
   if(!s.capture)s.capture=undefined;
   if(s.caught){label='CAUGHT · Police win';c.result='CAUGHT';g.v=0}
 }
 if(r?.time&&!both)label='Finish · waiting…';
 if(both){
   const delta=s.mode===4?s.otherScore-score:r.time-s.otherTime;
   label=(delta<0?'WIN':delta>0?'P2':'TIE')+' · '+r.time.toFixed(2)+' / '+s.otherTime.toFixed(2)+' s';
   if(!s.scored){
     s.scored=true;const w=L().wallet;
     if(delta!==0)s.points[delta<0?0:1]++;
     w.last37={player:s.other,mode:modes[s.mode],gap:Math.abs(delta),win:delta<0};
     if(delta>0)w.losses37=(w.losses37||0)+1;
     w.games36=(w.games36||0)+1;if(delta<0)w.wins36=(w.wins36||0)+1;
     L().save();
   }
 }
 if(both)label+=(s.mode===4?' · '+score+' vs '+s.otherScore:' · Δ '+Math.abs(r.time-s.otherTime).toFixed(2)+'s');
 if(s.mode===9)label+=' · '+(1+(s.round-1)%3)+'/3 · '+s.points.join('–');
 hud.firstChild.textContent=s.lost||s.other+' · '+s.ping+' ms · '+(!s.go?'Sync…':s.again?'Rematch requested':s.request?'Rematch?':label);
}
api.menu=menu;
api.ready=m=>{
 const group=R.grid38?.ready(m);if(group!=null)return group;
 if(S?.world!==m||!S.go||S.lost)return false;
 if(now()<S.go){m.cup.time=(now()-S.go)/1000;return false}
 m.cup.go36=S.go;if(m.cup.time<0)m.cup.time=0;
 return true
};
document.addEventListener('click',e=>{
 if(e.target.closest?.('[data-act="club"],#online36')){
   e.preventDefault();e.stopImmediatePropagation();menu();
 }
},true);
window.addEventListener('pagehide',()=>end());
})(RW);
