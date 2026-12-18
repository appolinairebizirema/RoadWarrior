// Guest duel: the two players exchange an offer and an answer themselves.
// No media devices. No relay or account. Only connect to someone you trust.
(function(R){
'use strict';
R.direct=({s,tr,btn,modal,say,onStart})=>{
 const $=id=>document.getElementById(id);
 let pc,line,remote,alias,seq=0,race=null,last=0,timeout;
 const clean=x=>String(x||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,14);
 const back=()=>btn('guest-back',tr('Subira inyuma','Back','Retour'));
 const title='<h2>Rush Link</h2>';
 const pack=d=>btoa(JSON.stringify({type:d.type,sdp:d.sdp}));
 function unpack(value,type){
   if(value.length>48000)throw Error('Code');
   const o=JSON.parse(atob(value.trim()));
   if(o.type!==type||typeof o.sdp!=='string'||!o.sdp.includes('m=application')||/m=(audio|video)/.test(o.sdp))throw Error('Code');
   return {type,sdp:o.sdp};
 }
 function send(o){if(line?.readyState==='open')line.send(JSON.stringify(o))}
 function connect(ch){
   const generation=seq;
   line=ch;
   ch.onopen=()=>send({hello:alias,paint:s.car});
   ch.onmessage=ev=>{
     if(seq!==generation||typeof ev.data!=='string'||ev.data.length>512)return;
     let msg;try{msg=JSON.parse(ev.data)}catch(_){return}
     if(!msg||typeof msg!=='object')return;
     if(msg.hello&&!remote){
       remote={driver:{id:1,name:clean(msg.hello)||'P2',country:'P2'},type:'rival',v:0,x:0,z:0,paint:R.clamp(msg.paint|0,0,5)};
       clearTimeout(timeout);api.racing=true;onStart(0);return;
     }
     if(!remote||!Number.isFinite(msg.x)||!Number.isFinite(msg.z))return;
     remote.x=R.clamp(msg.x,-6.52,6.52);remote.z=R.clamp(msg.z,0,18750);
     if(msg.finished&&remote.z>=18749)remote.finished=true;
   };
   ch.onclose=()=>{
     if(generation!==seq)return;
     if(race&&!race.done)race.end(false,remote?.finished?'place':'offline');
     else if(!api.racing){api.leave();api.show();say('Offline')}
   };
 }
 async function gather(desc){
   const p=pc;
   await p.setLocalDescription(desc);
   if(p.iceGatheringState!=='complete')await new Promise(resolve=>{
     const timer=setTimeout(resolve,5500);
     p.onicegatheringstatechange=()=>{if(p.iceGatheringState==='complete'){clearTimeout(timer);resolve()}};
   });
   return pack(p.localDescription);
 }
 const input='<textarea id="reply" maxlength="48000" rows="2" autocomplete="off" placeholder="Paste code"></textarea>';
 const api={
   racing:false,
   show(){
     modal(title+'<p>'+tr('Huza telefone ebyiri. Ha kode umuntu wizeye gusa. Google STUN na mugenzi wawe bashobora kubona IP yawe.','Two phones. Only exchange codes with a trusted player. Google STUN and your peer may see your IP address.','Deux téléphones. Partage le code en privé. Google STUN et ton ami peuvent voir ton adresse IP.')+'</p>'+
       '<input id="guestName" maxlength="14" value="Appo" aria-label="Pilot"><small>Kigali · 5 laps</small>'+
       btn('guest-host','1 · '+tr('Kora kode','Make invite','Créer un code'),'play')+input+
       btn('guest-join','2 · '+tr('Subiza kode','Answer invite','Répondre'))+back());
   },
   async action(k){
     try{
       if(k==='copy'){
         const el=$('offer');el.focus();el.select();el.setSelectionRange(0,el.value.length);
         if(!document.execCommand('copy')){await navigator.clipboard.writeText(el.value)}
         say('✓');return;
       }
       if(k==='answer'){
         await pc.setRemoteDescription(unpack($('reply').value,'answer'));say('Connecting…');return;
       }
       if(k!=='host'&&k!=='join')return;
       const host=k==='host',offer=host?null:unpack($('reply').value,'offer');
       alias=clean($('guestName').value)||'Appo';
       api.leave();const generation=seq;
       pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
       const p=pc;
       modal(title+'<p>Connecting…</p>'+back());
       timeout=setTimeout(()=>{if(generation===seq&&!remote){api.leave();api.show();say('Offline · Rush Club')}},180000);
       if(host)connect(p.createDataChannel('race'));
       else{p.ondatachannel=e=>connect(e.channel);await p.setRemoteDescription(offer)}
       const output=await gather(host?await p.createOffer():await p.createAnswer());
       if(generation!==seq||api.racing)return;
       modal(title+'<p>'+(host?tr('Ohereza kode. Shyiramo igisubizo.','Share the invite, then paste the answer.','Envoie le code puis colle la réponse.'):tr('Ohereza igisubizo kuri mugenzi wawe.','Send this answer to the host.','Envoie la réponse à ton ami.'))+'</p>'+
         '<textarea id="offer" readonly rows="2"></textarea>'+btn('guest-copy',tr('Koporora','Copy','Copier'))+
         (host?input+btn('guest-answer','3 · Connect','play'):'')+back());
       $('offer').value=output;
     }catch(e){if(k!=='copy'){api.leave();api.show()}say(k==='copy'?'Select & copy':'Rush Link · '+tr('Reba kode','Check code or network','Vérifie le code'))}
   },
   update(g){
     race=g;g.peer=remote;
     if(remote?.finished){g.end(false,'place');return}
     if(performance.now()-last<65||line?.bufferedAmount>8192)return;
     last=performance.now();send({x:g.x,z:g.z});
   },
   status(g){return remote?remote.driver.name+' · '+(g.z>=remote.z?'P1':'P2')+' · '+Math.abs(g.z-remote.z).toFixed(0)+' m':''},
   finish(g){if(api.racing)send({x:g.x,z:g.z,finished:g.win});const n=seq;setTimeout(()=>{if(seq===n)api.leave()},1200)},
   leave(){seq++;clearTimeout(timeout);api.racing=false;pc?.close();pc=line=remote=race=null;last=0}
 };
 return api;
};
})(RW);
