// Keyboard and controller input, media and presentation belong to this PC build.
(function(R){
'use strict';
const $=id=>document.getElementById(id);
const app=$('app');
const vector=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
const images={
 screen:'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5',
 radio:'M3 9v6M7.5 6v12M12 2v20M16.5 6v12M21 9v6',
 keys:'M2 5h20v14H2zM5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M8 15h8',
 pad:'M8 6h8q4 0 5 5l1 6q-1 5-7-1H9q-6 6-7 1l1-6q1-5 5-5ZM6 11h4M8 9v4M15 12h.1M18 10h.1',
 bag:'M3 7h18v13H3zM9 7V4h6v3M3 12h18M10 12v2h4v-2',
 arrow:'M2 12h19M14 5l7 7-7 7',
 point:'M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12Zm0-9a3 3 0 1 0 0-6 3 3 0 1 0 0 6Z',
 close:'M5 5l14 14M5 19L19 5',
 chevron:'M8 4l8 8-8 8',
};
const art=k=>vector(images[k]);
const enc=value=>{const el=document.createElement('span');el.textContent=value;return el.innerHTML};
R.fullscreen=async function(){
 if(document.fullscreenElement)await document.exitFullscreen();
 else await document.documentElement.requestFullscreen();
};

// Only browser-owned File objects live in the playlist. No filesystem paths
// or song data are written to the saved game or sent to any service.
R.deck=({s,tr,btn,title,panel,persist,say})=>{
 const player=new Audio(), picker=document.createElement('input');
 player.preload='none';picker.type='file';picker.multiple=true;
 picker.accept='audio/*,.mp3,.m4a,.ogg,.wav,.flac,.aac,.opus';
 picker.hidden=true;picker.id='localMusic';document.body.append(picker);
 const built={name:'Outfoxing the Fox',src:'audio/outfoxing.mp3'};
 let list=[built],now=0,source=null,started=false,blocked=false,muted=0,objectURL='';
 const song=()=>list[now].name;
 const bulb=()=>s.music?'♫':'×';
 function audio(on=true){
   if(on)started=true;
   if(source!==list[now]){
     player.pause();
     if(objectURL)URL.revokeObjectURL(objectURL);
     source=list[now];objectURL=source.file?URL.createObjectURL(source.file):'';
     player.src=objectURL||built.src;blocked=false;
   }
   player.loop=list.length===1;
   player.volume=[.07,.14,.23,.40,.65][s.volume];
   if(!s.music||document.hidden||performance.now()<muted||!started||blocked){player.pause();return}
   if(player.paused)player.play().catch(e=>{
     if(e.name==='NotAllowedError')say(tr('Kanda kuri Radio','Click Radio to start audio','Ouvre Radio pour démarrer'));
   });
 }
 function radio(){
   const load=tr('Hitamo indirimbo kuri PC','Choose songs on this PC','Choisir sur ce PC');
   const row=(item,i)=>btn('radio-'+i,`<span>${String(i+1).padStart(2,'0')}</span><b>${enc(item.name)}</b><small>${i?'PC':'APPO'}</small>`,'card songRow '+(i===now?'chosen':''));
   panel(title('Appo FM')+`<div id="station" class="sheet"><div class="record"><i>♫</i><small>APPO FM　/　OFFLINE</small><h2>${enc(song())}</h2><p>${now?'PC · '+now+' / '+(list.length-1):'Kevin MacLeod'}</p></div>
     <div class="row mix">${btn('volume-down','−')}${btn('radio-prev','❮')}${btn('radio-play',(s.music?'Ⅱ':'▶')+'　'+(s.volume+1)*20+'%','play')}${btn('radio-next','❯')}${btn('volume-up','+')}</div>
     ${btn('radio-pick','＋　'+load,'chosen')}${list.map(row).join('')}
     <p>${tr('Indirimbo zawe ziguma kuri PC. Wongere uzihitemo igihe wongeye gufungura umukino.','Your selection stays on your PC for this session. Choose the files again after restarting.','Tes fichiers restent sur ton PC le temps de cette session.')}</p>
     <small>Kevin MacLeod · incompetech.com · CC BY 4.0</small></div>`+btn('home','Menu','play'));
 }
 function choose(i,show=true){
   now=(i+list.length)%list.length;
   s.music=true;blocked=false;muted=0;persist();audio();
   if(show&&$('station'))radio();
   else if($('pcTrack'))$('pcTrack').textContent=song();
   else if($('drive'))say('♫  '+song(),1850);
 }
 picker.onchange=()=>{
   const files=Array.from(picker.files).filter(f=>/^audio\//i.test(f.type)||/\.(mp3|m4a|flac|wav|ogg|opus|aac)$/i.test(f.name));
   picker.value='';
   if(!files.length)return;
   list=[built,...files.map(file=>({file,name:file.name.replace(/\.[^/.]+$/,'')}))];
   choose(1);
 };
 player.onended=()=>{if(list.length>1)choose(now+1)};
 player.onerror=()=>{
   if(blocked)return;
   blocked=true;s.music=false;
   if($('station'))radio();
   say(tr('Indirimbo ntiyafungutse. Hitamo indi.','Cannot play this file. Choose another.','Choisis un autre fichier.'),2900);
 };
 function station(k,v){
   if(k==='volume')s.volume=R.clamp(s.volume+(v==='up'?1:-1),0,4);
   else if(v==='play'){s.music=!s.music;blocked=false}
   else if(v==='pick'){picker.click();return}
   else if(v==='prev'||v==='next')return choose(now+(v==='next'?1:-1));
   else if(v!==undefined&&list[Number(v)])return choose(Number(v));
   muted=0;persist();audio();radio();
 }
 function audition(){muted=performance.now()+3350;audio();setTimeout(()=>audio(false),3400)}
 R.pcAudioState=()=>({local:!!objectURL,playing:!player.paused&&!blocked});
 R.nextSong=()=>choose(now+1,false);
 R.song=song;
 return {audio,song,radio,station,audition,bulb};
};
R.desktop=({s,real,btn,icon,tr,say,persist,balance,rank,action,pause,screen,game,reset,readKeys})=>{
 const pad={},neutral={gas:0,brake:0,steer:0,clutch:false,hand:false,horn:false,boost:false,fire:false};
 let padIndex=-1,prior=[],lastTime=0,elapsed=0,frames=0,fps=0,showFPS=false;
 const resetPad=()=>{Object.assign(pad,neutral);prior=[]};
 resetPad();
 const overlay=document.createElement('dialog');
 overlay.id='bindings';document.body.append(overlay);
 const help=()=>tr('Uko utwara','Controls','Commandes');
 const display=()=>tr('Ecran yose','Fullscreen','Plein écran');
 const hint=(text,code)=>`<kbd>${code}</kbd> ${text}`;
 const shortcut=(key,svg,label,attr='')=>btn(key,svg,'pcIcon',`title="${label}" aria-label="${label}" ${attr}`);
 function home(inCity,cityMode,cityName,mode,track){
   const place=inCity?'Kigali':track;
   const type=inCity?(cityMode==='roam'?'Open World':cityName):mode;
   const info=inCity?(cityMode==='roam'?cityName:'Open World'):tr('Umuhanda','Highway','Route');
   const car=R.cars[s.car];
   const link=(k,i,t)=>btn(k,i+'<span>'+t+'</span>','pcTile');
   const padIcon=art('pad');
   return `<div class="pcTop"><div class="pcBrand"><img src="appo.svg" alt="Appo"><span>KIGALI RUSH</span><em>V11　/　PC</em></div>
     <div class="pcBar"><span class="rankPC">${icon('trophy')} ${rank()}</span>${balance()}
       ${shortcut('bindings',padIndex>=0?padIcon:art('keys'),help()+' · F1','id="device"')}
       ${shortcut('fullscreen',art('screen'),display()+' · F')}
       ${shortcut('settings',icon('tuning'),tr('Igenamiterere','Settings','Réglages'))}
     </div></div>
     <div class="pcCaption"><span>${art('point')} ${place}</span><h2>${car[0]}</h2><div class="pcAccent"></div></div>
     <section class="launchPC">
       <div class="pcEyebrow"><i></i> ${place}　 /　 ${info}</div>
       ${btn(inCity?'district':'events','<b>'+type+'</b>'+art('chevron'),'modePC')}
       ${btn('play','<span>'+tr('Tangira','Drive','Départ')+'</span><kbd>ENTER</kbd>'+art('arrow'),'play goPC')}
       <div class="pcTiles">${link('garage',icon('garage'),'Garage')}${link('jobs',art('bag'),tr('Akazi','Jobs','Missions'))}${link('events',icon('flag'),tr('Amarushanwa','Events','Épreuves'))}</div>
       ${btn('radio',art('radio')+'<span><small>Radio　/　Appo FM</small><b id="pcTrack">'+enc(R.song())+'</b></span>'+art('chevron'),'pcSong')}
       <div class="pcMisc">${btn('stats',icon('gift')+tr('Ibihembo','Rewards','Défis'))}${btn('scores',icon('trophy')+tr('Amanota','Records','Records'))}</div>
     </section>
     <footer class="pcFoot">${btn('bindings',hint(help(),'F1'))}${btn('fullscreen',hint(display(),'F'))}
       <small>APPOLINAIRE BIZI-P</small></footer>`;
 }
 function strip(urban){
   return `<div class="deskHUD"><div class="gearHints">${btn('bindings',hint(help(),'F1'))}${btn('camera',hint('Camera','C'))}${btn('reverse',hint('<span id="directionPC">Reverse</span>','R'))}${urban?btn('gear',hint('P R N D S','G')):''}</div>
     <div class="pcMeters"><div class="barPC brakeBar"><i id="slowPC"></i></div><div class="barPC"><i id="gasPC"></i></div></div></div>
     <div class="statePC"><b id="padPC"></b><span id="fpsPC"></span></div>`;
 }
 R.pcHud=g=>{
   if(!$('drive'))return;
   $('directionPC').textContent=g.backAssist?'AUTO R':g.reverse?'Drive':g.holdTime>0?'R · '+Math.ceil(10*Math.max(0,(g.job||g.lesson?1.4:.8)-g.holdTime))/10+'s':'Reverse';
   const meter=(node,n)=>{node.style.transform='scaleX('+n+')'};
   meter($('gasPC'),g.gas?(pad.gas||1):0);meter($('slowPC'),g.braking?(pad.brake||1):0);
   $('padPC').textContent=padIndex>=0?'GAMEPAD':'';
   $('fpsPC').textContent=showFPS?fps+' FPS':'';
   if(!g.started&&!g.job&&!g.lesson&&!g.atPump&&!(g.fuel<=20)&&g.engine!==false&&(!g.city||['D','S','R'].includes(g.range))&&g.intro<=0)
     $('guide').textContent=padIndex>=0?'RT　/　LT　·　LS':'W　/　S　·　A　/　D';
   if(g.lesson&&!g.started)$('guide').textContent=g.lesson.backwards?'R　→　W　·　A / D':'W / S　·　A / D';
   if($('console10')&&!$('console10').hidden)$('console10').title=R.song();
 };

 function bindings(){
   if(screen()==='play')pause();
   if(overlay.open){overlay.close();return}
   const rows=[
     [tr('Gazi / Feri','Gas / Brake','Gaz / Frein'),'W / S  ·  ↑ ↓','RT / LT'],
     [tr('Kuyobora','Steer','Direction'),'A / D  ·  ← →','LS'],
     ['Reverse / Drive','R  ·  S / ↓','Y  ·  LT'],
     [tr('Feri y’intoki','Handbrake','Frein à main'),'Space','B'],
     ['Camera','C','X'],[tr('Reba impande','Look around','Regarder'),'Mouse · RMB ↔','—'],['Nitro / Pulse','Shift / X','A / D-pad ↓'],
     ['Clutch & gear','Q + − / +','LS click + LB / RB'],
     [tr('Guhagarika / Gukomeza','Pause / Resume','Pause / Reprendre'),'P / Esc','Start'],
     [tr('Vitesi / Moteri','Gearbox / Engine','Boîte / Moteur'),'G / E','—'],
     ['GPS / Fuel','M / U','Back / —'],
     [tr('Amatara / Klaxon','Lights / Horn','Feux / Klaxon'),'L / H','D-pad ↑ / RS'],
     [tr('Clignotants / Warning','Indicators / Hazards','Clignotants / Détresse'),'Z B / V','—'],
     ['Radio / Next','T / N','D-pad ← / →'],
     ['Sirène','J','—'],[display()+' / FPS','F / F2','—']
   ];
   overlay.innerHTML=`<header><h2>${help()}</h2><button aria-label="Close">${art('close')}</button></header>
     <div class="keyRow"><b>PC EDITION</b><b>KEYBOARD</b><b>GAMEPAD</b></div>
     ${rows.map(([a,b,c])=>'<div class="keyRow"><span>'+a+'</span><strong>'+b+'</strong><span>'+c+'</span></div>').join('')}
     <p>${tr('Muri menu ukoresha imyambi na Enter cyangwa D-pad na A. Fata S cyangwa ↓ ukomeze usubire inyuma. R ihindura icyerekezo uhagaze.','Menus use arrows and Enter or D-pad and A. Keep holding the brake to reverse, or press R at rest.','Menus avec flèches et Entrée ou D-pad et A. Maintiens le frein pour reculer ou touche R à l’arrêt.')}</p>`;
   overlay.querySelector('button').onclick=()=>overlay.close();
   overlay.showModal();
 }
 function command(k,v,offset){
   if(k==='fullscreen'){R.fullscreen().catch(()=>say('Fullscreen · F11'));return true}
   if(k==='bindings'||k==='help'){bindings();return true}
   if(k==='density'||k==='mirrors'){
     if(k==='density')s.density=(s.density+1)%3;else s.mirrors=!s.mirrors;
     persist();action('settings');app.querySelector('.sheet').scrollTop=offset;return true;
   }
   return false;
 }
 function chooseMenu(dir){
   const options=[...app.querySelectorAll('button:not([disabled])')].filter(b=>b.getClientRects().length);
   if(!options.length)return;
   const active=options.indexOf(document.activeElement);
   let index=active<0?options.findIndex(o=>o.matches('.play')):(active+dir+options.length)%options.length;
   const b=options[Math.max(0,index)];app.querySelector('.padFocus')?.classList.remove('padFocus');
   b.classList.add('padFocus');b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'});
 }
 function accept(){
   if(overlay.open){overlay.close();return}
   const focus=document.activeElement;
   if(focus?.matches('button:enabled')&&app.contains(focus)){
     if(screen()!=='home'||focus.matches(':focus-visible')||focus.matches('.padFocus'))return focus.click();
   }
   if(screen()==='home')action('play');
   else if(screen()==='pause'||screen()==='atlas')action('resume');
   else (app.querySelector('.play:enabled')||app.querySelector('button:enabled'))?.click();
 }
 function back(){if(overlay.open)overlay.close();else window.onBack?.()}
 const driveKeys={r:'reverse',c:'camera',g:'gear',l:'highbeam',m:'atlas',e:'engine',u:'fuel',j:'siren',t:'tune',b:'blink-r',z:'blink-l',v:'warning',
  '-':'downshift','=':'upshift','+':'upshift',n:'next'};
 function doDrive(k){
   if(screen()!=='play')return;
   const g=game();
   if(k==='next')return R.nextSong();
   if(!g.city&&['gear','engine','atlas','fuel','blink-l','blink-r'].includes(k))return;
   if(k==='siren'&&g.job!=='police')return;
   if(k==='fuel'&&g.mode!=='roam')return;
   if(['downshift','upshift'].includes(k)&&!s.manualBox)return;
   action(k);
 }
 function listen(){
   app.addEventListener('pointerdown',()=>app.querySelector('.padFocus')?.classList.remove('padFocus'));
   window.addEventListener('keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable]'))return;
     const k=e.key.toLowerCase();
     if(overlay.open){if(k==='f1'){e.preventDefault();overlay.close()}return}
     if(!$('intro').hidden)return;
     if(k==='f'||k==='f1'||k==='f2'){
       e.preventDefault();if(e.repeat)return;
       if(k==='f2'){showFPS=!showFPS;say('FPS '+(showFPS?'ON':'OFF'));return}
       return command(k==='f'?'fullscreen':'bindings');
     }
     if(k==='escape'||(k==='p'&&['play','pause'].includes(screen()))){
       e.preventDefault();if(!e.repeat)back();return
     }
     if(screen()!=='play'){
       if(k==='enter'){e.preventDefault();if(!e.repeat)accept();return}
       if(k.startsWith('arrow')){
         e.preventDefault();
         if(screen()==='garage'&&['arrowleft','arrowright'].includes(k))action(k==='arrowleft'?'prev':'next');
         else chooseMenu(k==='arrowleft'||k==='arrowup'?-1:1);
       }
       return;
     }
     if(k==='enter'&&$('ranges')&&!$('ranges').hidden){e.preventDefault();accept();return}
     if((k==='arrowleft'||k==='arrowright')&&$('ranges')&&!$('ranges').hidden){e.preventDefault();stepRange(k==='arrowleft'?-1:1);return}
     if([' ','shift','arrowup','arrowdown','arrowright','arrowleft','w','a','s','d','q','h','x'].includes(k)){
       e.preventDefault();readKeys()[k]=true;
     }
     if(!e.repeat&&driveKeys[k]){e.preventDefault();doDrive(driveKeys[k]);}
   });
   window.addEventListener('keyup',e=>{delete readKeys()[e.key.toLowerCase()]});
   window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===padIndex)disconnected()});
   document.addEventListener('visibilitychange',()=>{if(document.hidden)resetPad()});
 }
 function stepRange(d){
   const list=Array.from($('ranges').children),i=list.indexOf(document.activeElement);
   list[((i<0?list.findIndex(e=>e.getAttribute('aria-pressed')==='true'):i)+d+list.length)%list.length].focus();
 }
 function disconnected(){
   padIndex=-1;resetPad();
   if($('device'))$('device').innerHTML=art('keys');
   if(screen()==='play')pause();
   say(tr('Gamepad yavuyeho','Gamepad disconnected','Manette déconnectée'));
 }
 function poll(){
   let devices=[];
   try{devices=navigator.getGamepads?.()||[]}catch(_){return}
   const device=devices[padIndex]||Array.from(devices).find(d=>d?.connected&&d.mapping==='standard');
   if(!device){if(padIndex!==-1)disconnected();return}
   if(padIndex!==device.index){
     padIndex=device.index;
     say('Gamepad · '+tr('Yahujwe','Connected','Connectée'));
     if($('device'))$('device').innerHTML=art('pad');
   }
   const pressed=device.buttons.map(b=>b.pressed),edge=i=>pressed[i]&&!prior[i];
   const trigger=i=>{let n=device.buttons[i]?.value||0;return n<.055?0:n};
   const axis=device.axes[0]||0;
   Object.assign(pad,{steer:Math.sign(axis)*Math.max(0,(Math.abs(axis)-.13)/.87)**1.35,gas:trigger(7),brake:trigger(6),
      hand:pressed[1],clutch:pressed[10],horn:pressed[11],boost:pressed[0],fire:pressed[13]});
   if(!$('intro').hidden){if(edge(0)||edge(1))AppoIntro.hide()}
   else if(overlay.open){if(edge(0)||edge(1)||edge(9))overlay.close()}
   else if(screen()==='play'){
     if(edge(9))pause();
     else{
       for(const [id,k] of [[2,'camera'],[3,'reverse'],[4,'downshift'],[5,'upshift'],[8,'atlas'],[12,'highbeam'],[14,'tune'],[15,'next']])
         if(edge(id))doDrive(k);
     }
   }else if(edge(1))back();
   else if(edge(9)&&screen()==='pause')action('resume');
   else if(edge(0)||edge(9))accept();
   else if(screen()==='garage'&&(edge(14)||edge(15)))action(edge(14)?'prev':'next');
   else if(edge(12)||edge(14))chooseMenu(-1);
   else if(edge(13)||edge(15))chooseMenu(1);
   prior=pressed;
 }
 function tick(){if(!document.hidden)poll()}
 function drawn(now){
   if(screen()==='play'){
     if(lastTime){elapsed+=now-lastTime;frames++}
     if(elapsed>650){fps=Math.round(frames*1000/elapsed);elapsed=frames=0}
     lastTime=now;
   }else lastTime=0;
 }
 return {home,strip,pad,resetPad,command,listen,tick,drawn};
};
})(RW);

