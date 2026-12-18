// Opt-in only. No service is contacted at startup. Keep the session in memory.
(function(R){
'use strict';
R.club=({s,tr,btn,modal,say,persist,onStart})=>{
 let token='',base='',room='',poll=0,generation=0,sending=false,last=0,peer=null,name='';
 const $=id=>document.getElementById(id), clean=x=>String(x).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,14);
 async function call(path,data={}){
   const a=new AbortController(),timer=setTimeout(()=>a.abort(),8000);
   try{
     const response=await fetch(base+'/'+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data),signal:a.signal,redirect:'error',credentials:'omit'});
     if(!response.ok)throw Error('Rush Club · '+response.status);
     return await response.json();
   }finally{clearTimeout(timer)}
 }
 const api={
   racing:false,
   show(){
     const back=btn('home','Menu');
     const head='<h2>Rush Club</h2>';
     if(!token){
       modal(head+btn('guest-menu','Rush Link · '+tr('Telefone ebyiri','Two phones','Deux téléphones'),'play')+'<p>'+tr('Saba nyiri seriveri ya Rush Club aderesi ya HTTPS. Koresha izina n’ijambo ry’ibanga bishya kuri seriveri wizeye gusa.','Requires your own trusted HTTPS server. Use a new game-only name and password.','Serveur HTTPS de confiance requis. Utilise un compte réservé au jeu.')+'</p>'+
       '<input id="base" type="url" placeholder="https://…" autocomplete="off"><input id="alias" placeholder="Player ID" maxlength="14" autocomplete="off"><input id="pass" type="password" placeholder="Password • 10+" maxlength="96" autocomplete="new-password">'+
       btn('net-signin',tr('Injira','Log in','Connexion'))+btn('net-register',tr('Fungura konti','Create account','Inscription'))+back);
     }else modal(head+'<small>'+name+'</small><input id="code" maxlength="8" placeholder="Room code">'+
       '<div class="row">'+btn('net-create','+ Room')+btn('net-join','Join')+'</div>'+btn('net-top','Top 10')+
       '<div class="row">'+btn('net-backup','Cloud ↑')+btn('net-restore','Cloud ↓')+'</div>'+btn('net-logout','Log out')+back);
   },
   async action(k){
     const n=++generation;
     try{
       if(k==='register'||k==='signin'){
         const u=new URL($('base').value.trim());
         if(u.protocol!=='https:'||u.username||u.password)throw Error('HTTPS');
         base=u.origin;name=clean($('alias').value);let pass=$('pass').value;
         if(name.length<3||pass.length<10)throw Error('ID 3–14 · Password 10+');
         const d=await call(k,{name,pass});if(n!==generation)return;token=d.token;return api.show();
       }
       if(k==='logout'){call('logout').catch(()=>{});token='';return api.show()}
       if(k==='top'){
         let d=await call('top');if(n!==generation)return;
         return modal('<h2>Top 10</h2>'+d.rows.map((x,i)=>'<b>'+(i+1)+' · '+clean(x.name)+' · '+Number(x.score)+'</b>').join('')+btn('club','Rush Club'));
       }
       if(k==='backup'||k==='restore'){
         return modal('<p>'+(k==='backup'?tr('Gusimbuza amakuru ari kuri seriveri?','Replace your cloud save?','Remplacer la sauvegarde en ligne ?'):tr('Gusimbuza amakuru ari kuri iyi telefone?','Replace your local progress?','Remplacer les données locales ?'))+'</p>'+btn('net-ok'+k,'OK')+btn('club','Rush Club'));
       }
       if(k==='okbackup'||k==='okrestore'){
         const d=await call(k==='okbackup'?'backup':'restore',k==='okbackup'?{data:s}:{});
         if(n!==generation)return;
         if(d.data){Object.assign(s,R.upgrade(d.data));persist()}
         api.show();return say('✓');
       }
       if(k==='create'||k==='join'){
         const res=await call(k,{room:clean($('code').value),version:9});if(n!==generation)return;
         room=clean(res.room);modal('<h2>'+room+'</h2><p>'+tr('Tegereza mugenzi wawe','Waiting for rival','En attente')+'</p>'+btn('home','Menu'));
         async function wait(){
           if(generation!==n)return;
           try{
             const d=await call('sync',{room,z:0,x:0,paint:s.car});
             if(d.distance!==18750)throw Error('Update Rush Club');
             if(n!==generation)return;
             if(d.ready){
               api.racing=true;peer=null;last=0;sending=false;
               poll=setTimeout(()=>{if(n===generation)onStart(0)},Math.max(0,d.delay));
             }else poll=setTimeout(wait,480);
           }catch(_){if(n===generation){api.leave();api.show();say('Offline')}}
         }
         wait();
       }
     }catch(err){if(generation===n)say(err.message||'Offline')}
   },
   update(g){
     if(!api.racing)return;
     if(peer){
       g.peer={type:'rival',x:peer.x,z:peer.z,paint:R.clamp(peer.paint|0,0,5),driver:{id:1,name:clean(peer.name||'P2'),country:'P2'}};
       if(peer.finished){g.end(false,'place');return}
     }
     if(sending||performance.now()-last<165)return;
     sending=true;last=performance.now();
     const n=generation;
     call('sync',{room,x:g.x,z:g.z,paint:s.car}).then(d=>{if(n===generation)peer=d.peer}).catch(()=>{if(n===generation)g.end(false,'offline')}).finally(()=>{sending=false});
   },
   status(g){return peer?(peer.finished?'P2 · FINISH':(g.z>=peer.z?'P1':'P2')+' · '+Math.round(Math.abs(g.z-peer.z))+' m'):'KIGALI · DUEL'},
   finish(g){
     if(api.racing)call('sync',{room,x:g.x,z:g.z,paint:s.car,score:g.score,finished:g.win}).catch(()=>{});
     api.leave();
   },
   leave(){api.racing=false;generation++;clearTimeout(poll);room=''}
 };
 return api;
};
})(RW);
