(function(R){
'use strict';
const $=id=>document.getElementById(id), app=$('app'),s=R.load(),snd=new R.Sound(s);
let page='home',mode='race',map=0,g=null,view,selected=s.car,camera=false,last=0,delay=0,timer,first=null;
let pointer=null,keys={},pressed={},angleStart=null,drawAt=0,club,slow=0,lastMenu=0;
const tr=(a,b,c)=>[a,b,c][s.lang]||b, num=n=>Math.round(n).toLocaleString('en-US');
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+({
 back:'M20 12H4m7-7-7 7 7 7',next:'M9 5l7 7-7 7',go:'M4 6l6 6-6 6m9-12 6 6-6 6',
 garage:'M2 10l10-7 10 7v11H2z M6 20v-6h12v6 M8 14l1-3h6l1 3M8 17h1m6 0h1',
 trophy:'M7 3h10v7a5 5 0 01-10 0zM7 5H2q0 7 6 7m9-7h5q0 7-6 7M12 15v5M7 21h10',
 flag:'M5 22V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
 tuning:'M3 6h5m4 0h9M3 12h12m4 0h2M3 18h3m4 0h11 M8 4h4v4H8zM15 10h4v4h-4zM6 16h4v4H6z',
 left:'M16 4l-8 8 8 8',right:'M8 4l8 8-8 8',bolt:'M14 2L4 13h7l-1 9 10-12h-7Z',
 pause:'M8 5v14M16 5v14',cam:'M2 6h13v12H2zM15 10l7-3v10l-7-3',brake:'M3 17l6-10m0 10 6-10m0 10 6-10',
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17m6-14v17',gift:'M2 9h20v4H2zM4 13v8h16v-8M12 9v12M12 9C-1 9 6-4 12 9c13 0 6-13 0 0'
})[k]+'"/></svg>';
const btn=(id,label,cls='',attributes='')=>'<button class="'+cls+'" data-act="'+id+'" '+attributes+'>'+label+'</button>';
const homeBtn=()=>btn('home',icon('back'),'square','aria-label="Menu"');
const coin=n=>'<i class="coin"></i>'+num(n);
const balance=()=>'<div class="balance">'+coin(s.coins)+'</div>';
const rank=()=>R.ranks[Math.min(5,Math.floor(s.xp/1500))];
const title=txt=>'<header>'+homeBtn()+'<h2>'+txt+'</h2>'+balance()+'</header>';
const meter=(fraction,color)=>'<div class="meter"><i style="width:'+Math.min(100,100*fraction)+'%;background:'+color+'"></i></div>';
const card=(name,stat)=>'<div class="card"><b>'+name+'</b><strong>'+stat+'</strong></div>';
const btnRow=(id,name,stat)=>btn(id,'<b>'+name+'</b><strong>'+stat+'</strong>','card');
const startBtn=()=>btn('play',tr('Tangira','Race now','Départ')+icon('go'),'play');
const story=['Kigali Streets','Mountain Run','African Cup','World Tour','Road Legend'];
const mName=k=>({
 career:tr('Inkuru','Career','Carrière'),race:tr('Irushanwa','Race','Course'),time:tr('Igihe','Time trial','Chrono'),chase:tr('Guhunga','Chase','Poursuite'),drift:'Drift',endless:'Survival',boss:'Boss',free:tr('Gutembera','Free drive','Balade'),duo:tr('Babiri','Pass & play','Duel local'),online:'Online'
})[k];
const hint=k=>({
 career:story[Math.min(4,s.chapter)]+' • '+Math.min(5,s.chapter+1)+'/5',
 race:tr('Siga izindi modoka 3','Beat all 3 rivals','Bats tes 3 rivaux'),
 time:tr('Gera ku marembo igihe kitarashira','Beat the checkpoint clock','Passe les portes à temps'),
 chase:tr('Siga imodoka za polisi','Outrun the patrol','Sème la patrouille'),
 drift:tr('Kata ufashe feri','Brake while turning','Freine en tournant'),
 endless:tr('Ramba mu muhanda','Survive each boss','Survis aux boss'),
 boss:tr('Tsinda Boss ukoresheje Pulse','Use pulses to beat the boss','Utilise les impulsions'),
 free:tr('Tembera nta manota','No damage or rewards','Balade sans dégâts'),
 duo:tr('Musimburane kuri telefone imwe','Take turns on this phone','À tour de rôle'),
 online:tr('Hakenewe seriveri ya Rush Club','Rush Club server required','Serveur Rush Club requis')
})[k];
const goBack=()=>tr('Subira inyuma','Back','Retour'),settings=()=>tr('Igenamiterere','Settings','Réglages');
const mapId=()=>mode==='career'?R.chapters[Math.min(4,s.chapter)]:map;
function say(msg,d=1450){clearTimeout(timer);$('notice').textContent=msg;if(msg)timer=setTimeout(()=>$('notice').textContent='',d)}
function persist(){if(!R.save(s))say(tr('Kubika byanze','Save failed','Sauvegarde impossible'))}
function clear(){pointer=angleStart=null;keys={};pressed={};document.querySelectorAll('.held').forEach(x=>x.classList.remove('held'))}
function panel(html,kind='blackout'){
 app.innerHTML='<div class="'+kind+'"></div><main class="panel '+(page==='garage'?'garage':'')+'">'+html+'</main>';
}
function modal(html){app.innerHTML='<div class="blackout" style="opacity:.62"></div><main class="modal center">'+html+'</main>'}
function change(p){
 clear();say('');page=p;lastMenu=0;
 if(p==='home'){
   g=null;first=null;camera=false;$('fx').style.opacity=0;view.map(mapId());view.setCar(s.car);view.angle=.66;
   let track=R.tracks[mapId()];
   panel('<header><div class="balance">'+icon('trophy')+' '+rank()+'</div><div class="row">'+balance()+btn('settings',icon('tuning'),'square','aria-label="'+settings()+'"')+'</div></header>'+
    '<div class="brand"><h1>Road<span>Warrior</span></h1><div class="sub">KIGALI RUSH GT</div></div><div class="bottom">'+
    btn('events','<div><small class="cyan">'+R.cars[s.car][0]+' &nbsp; / &nbsp; '+mName(mode)+'</small><div class="face">'+track[0]+' &nbsp; <small>'+(['endless','free','boss'].includes(mode)?'∞':track[6]+' M')+'</small></div></div><div class="row">'+(mode==='career'?hint('career'):tr('Hindura','Change','Changer'))+icon('next')+'</div>','route')+
    startBtn()+'<nav>'+btn('garage',icon('garage')+'Garage')+btn('events',icon('flag')+tr('Amarushanwa','Events','Épreuves'))+btn('stats',icon('gift')+tr('Ibihembo','Rewards','Défis'))+btn('scores',icon('trophy')+tr('Amanota','Records','Records'))+'</nav></div>','shade');
 }else if(p==='events'){
   let html=title(tr('Hitamo','Events','Épreuves'))+'<div class="sheet"><div class="grid">';
   for(let m of R.modes)html+=btn('mode-'+m,'<div><h3>'+mName(m)+'</h3><p>'+hint(m)+'</p></div>','card '+(m===mode?'chosen':''));
   html+='</div><h3 class="title">'+icon('map')+' '+tr('Umuhanda','Track','Circuit')+'</h3><div class="grid">';
   for(let [i,t] of R.tracks.entries())html+=btn('map-'+i,'<div><h3>'+t[0]+'</h3><small>'+t[6]+' M</small></div>','card '+(i===mapId()?'chosen':''),mode==='career'?'disabled':'');
   panel(html+'</div></div>'+btn('home',mName(mode)+' · '+R.tracks[mapId()][0]+icon('go'),'play'));
 }else if(p==='garage'){
   selected=s.car;view.angle=.75;garage();
 }else if(p==='settings'){
   const on=k=>s[k]?'ON':'OFF';
   panel(title(settings())+'<div class="sheet">'+
    btnRow('lang','Ururimi / Language',['Kinyarwanda','English','Français'][s.lang])+
    btnRow('quality','Graphics',['Low','Medium','High','Ultra'][s.quality])+
    btnRow('steer',tr('Kuyobora','Steering','Direction'),Math.round(s.steer*100)+'%')+
    btnRow('sound',tr('Amajwi','Sound','Son'),on('sound'))+btnRow('music',tr('Umuziki','Music','Musique'),on('music'))+
    btnRow('voice',tr('Ijwi (EN)','Voice (EN)','Voix (EN)'),on('voice'))+btnRow('auto','Auto Pulse',on('auto'))+
    btn('help',tr('Uko ukina','How to drive','Commandes'))+btn('club','Rush Club • Online')+
    '<a href="classic.html">RoadWarrior Classic · 2D</a></div>');
 }else if(p==='help'){
   modal('<h2>'+tr('Uko ukina','Controls','Commandes')+'</h2><p>'+tr('Imodoka yihuta ubwayo. Koresha imyambi cyangwa unyereze urutoki iburyo n’ibumoso. Fata NITRO wongere umuvuduko. Kanda DRIFT ukata ikoni, cyangwa uyikoreshe nka feri.','The car accelerates automatically. Use arrows or drag. Hold Nitro to boost. Hold Drift to brake, then steer to slide.','Accélération automatique. Utilise les flèches ou glisse. Maintiens Nitro pour accélérer. Freine avec Drift en tournant pour déraper.')+'</p><p>'+tr('Nyura hafi y’imodoka udakozeho ubone combo. Pulse ikora muri Boss, Survival no Guhunga. Utumenyetso tw’icyatsi hagati mu muhanda dutuma usimbuka.','Close passes build combos. Pulse works in Boss, Survival and Chase. Green chevrons launch the car.','Frôle les voitures pour les combos. Impulsion en Boss, Survival et Poursuite. Les flèches vertes font sauter.')+'</p><small>← → / A D · W GAS · S DRIFT · SHIFT NITRO · SPACE PULSE · C CAM · P PAUSE</small>'+btn('settings',goBack()));
 }else if(p==='stats'){
   const {day,week}=R.calendar();
   panel(title(tr('Ibihembo','Rewards','Défis'))+'<div class="sheet">'+
     btnRow('claim',tr('Impano y’uyu munsi','Daily gift','Cadeau du jour'),s.daily===day?'✓':'+ 75')+
     card(tr('Uyu munsi','Today',"Aujourd’hui")+' · 1 km',s.dayRace===day?'✓':'+ 100')+
     card(tr('Icyumweru','Weekly','Semaine')+' · 4,000 pts',s.reward===week?'✓':'+ 200')+
     card('Best · '+(s.week===week?num(s.weekly):0)+' pts',rank())+
     card('XP',num(s.xp))+card(tr('Intsinzi','Wins','Victoires'),s.wins)+card('Drift',s.drifts+' m')+
     '<h3>'+tr('Ibyagezweho','Achievements','Succès')+'</h3>'+
     [['Podium',s.wins>=1],['Drift King · 500 m',s.drifts>=500],['Tour · 10 km',s.meters>=10000],['Road Legend',s.chapter>4]].map(([n,y])=>card(n,y?'✓':'—')).join('')+'</div>');
 }else if(p==='scores'){
   panel(title(tr('Amanota','Records','Records'))+'<div class="sheet">'+card('Best',num(s.best))+
     '<small>'+tr('Kuri iyi telefone','On this device','Sur cet appareil')+'</small>'+
     s.records.map((r,i)=>card((i+1)+' · '+R.tracks[r.map][0]+' / '+mName(r.mode),num(r.score))).join('')+
     btn('club','Rush Club • Online')+'</div>');
 }else if(p==='club')club.show();
}
function garage(restore=0){
 const c=R.cars[selected],owned=s.owned[selected];
 view.setCar(selected);
 let html=title('Garage')+'<header>'+btn('prev',icon('left'),'square','aria-label="Previous"')+
 '<div class="center"><small>0'+(selected+1)+' / 0'+R.cars.length+'</small><h2>'+c[0]+'</h2></div>'+btn('next',icon('right'),'square','aria-label="Next"')+'</header>'+
 '<div id="turn"></div><div class="sheet"><div class="row">'+[[tr('Umuvuduko','Speed','Vitesse'),c[2]/63],['HP',c[3]/180],['Control',c[4]/13]].map(([n,v])=>'<div style="flex:1"><small>'+n+'</small>'+meter(v,'#52e7fc')+'</div>').join('')+'</div>'+
 btn('buy',owned?(selected===s.car?'✓ '+tr('Yatoranyijwe','Selected','Sélectionné'):tr('Hitamo','Select','Choisir')):coin(c[1]),'play',selected===s.car?'disabled':'')+
 '<small>'+tr('Ibara','Paint','Peinture')+'</small><div class="swatches">'+R.palette.map((v,i)=>btn('color-'+i,'',s.paint===i?'chosen':'','style="background:#'+v.toString(16).padStart(6,'0')+'" aria-label="Paint '+i+'"')).join('')+'</div>'+
 '<div class="grid">'+[['rims','Rims'],['pattern','Stripes'],['spoiler','Spoiler'],['tint','Tint'],['neon','Neon']].map(([k,n])=>btnRow('style-'+k,n,s[k]+1)).join('')+
 btn('plate',s.plate)+'</div><small>'+tr('Kongera ubushobozi','Upgrades','Améliorations')+'</small>';
 for(let [k,n] of [['armor','Armor'],['nitro','Nitro'],['gun','Pulse'],['engine','Engine'],['turbo','Turbo']]){
   const l=s.up[k];html+=btnRow('up-'+k,n+' · '+l+'/5',l===5?'MAX':coin(R.cost(l)));
 }
 panel(html+'</div>','shade');app.querySelector('.sheet').scrollTop=restore;
}
function begin(second=false){
 if(mode==='online'&&!club.racing)return change('club');
 if(!second)first=null;
 clear();say('');g=new R.Race(s,mode,mapId(),event);view.map(g.map);view.setCar(s.car);
 camera=false;delay=2.7;page='play';last=performance.now();slow=0;
 app.innerHTML='<div id="drive"><header><div id="gauges"><small>HP</small><div class="meter"><i id="hp"></i></div><small class="cyan">Nitro</small><div class="meter"><i id="tank" style="background:var(--c)"></i></div></div>'+
 btn('pause',icon('pause'),'square','aria-label="Pause"')+btn('camera',icon('cam'),'square','aria-label="Camera"')+
 '<div><div id="score" class="face">0</div><div class="row" style="justify-content:end;margin-top:6px"><i class="coin"></i><b id="money">0</b></div></div></header>'+
 '<div id="progress"><div></div></div><div id="hud"><span id="distance"></span><span class="amber" id="combo"></span><span id="extra"></span></div><div id="mission"></div><div id="count" class="face"></div><div id="guide"></div>'+
 (['endless','chase','boss'].includes(g.goal)?'<button class="pulse" data-hold="fire">PULSE</button>':'')+
 '<div id="steering"><button aria-label="Left" data-hold="left">'+icon('left')+'</button><button aria-label="Right" data-hold="right">'+icon('right')+'</button><div class="center"><div class="face" id="speed">0</div><small>KM/H</small></div><button data-hold="brake" class="brake">'+icon('brake')+'DRIFT</button><button data-hold="boost" class="nitro">'+icon('bolt')+'NITRO</button></div></div>';
 $('guide').textContent=hint(g.goal)+' • '+(mode==='duo'?'P'+(first?2:1):g.track[0]);
 hud();
}
function event(k){
 snd.event(k);
 const text={perfect:'Perfect Nitro!',near:'×'+g.combo+'  ·  Near miss',jump:'Air! +35',gate:'Checkpoint +100',level:'Level '+g.level,shield:'Shield 7s',fuel:'Nitro 100%',repair:'HP +35',triple:'Triple Pulse',boss:'BOSS'};
 if(text[k])say(text[k],850);
 if(k==='hit')slow=.24;
}
function hud(){
 $('hp').style.transform='scaleX('+g.hp/g.maxHp+')';$('tank').style.transform='scaleX('+g.nitro/g.cap+')';
 $('tank').style.background=g.lock?'#8496a9':'#52dffe';
 $('score').textContent=num(g.score);$('money').textContent=g.coins;
 $('speed').textContent=Math.round(g.v*3.6);
 $('distance').textContent=Math.floor(g.z)+' m';$('extra').textContent=g.shield?'Shield '+Math.ceil(g.shield)+'s':g.spread?'×3 '+Math.ceil(g.spread)+'s':g.track[0];
 $('combo').textContent=g.skid?'DRIFT':g.combo>1?'×'+g.combo:'';
 $('count').textContent=delay>0?Math.ceil(delay):g.t<.5?'GO!':'';
 if(g.t>2.6)$('guide').textContent='';
 const left=Math.ceil(g.finish-g.z);
 $('mission').textContent=g.boss?'BOSS  '+Math.ceil(100*g.boss.hp/g.boss.init)+'%':({
   race:g.position+'/4   •   '+left+' m',duo:'P'+(first?2:1)+'  •  '+g.t.toFixed(1)+' s',
   chase:'🚨  '+Math.round(g.police)+' m',time:g.timeLeft.toFixed(1)+'s   •   '+Math.ceil(Math.min(g.cp,g.finish)-g.z)+' m',
   drift:Math.floor(g.drift)+' / '+g.driftTarget+' m   •   DRIFT',boss:'BOSS  '+Math.max(0,Math.ceil(g.bossAt-g.z))+' m',
   endless:'LV '+g.level+'   •   '+num(g.score),free:mName('free'),online:club.status(g)
 })[g.goal];
 $('progress').firstChild.style.transform='scaleX('+R.clamp(Number.isFinite(g.finish)?g.z/g.finish:g.z/g.bossAt,0,1)+')';
 $('fx').style.opacity=g.hurt>.79?.68:g.boost?.45:0;$('fx').style.boxShadow='inset 0 0 70px '+(g.hurt>.79?'#f41':'#22afff');
}
function pause(){
 if(page!=='play')return;
 if(g.mode==='online'){club.leave();g.end(false,'offline');return result()}
 clear();page='pause';snd.step(null);
 pausedDrive=$('drive');
 modal('<h2>'+tr('Wahagaze','Paused','Pause')+'</h2><p>'+g.track[0]+'  •  '+Math.floor(g.z)+' m</p>'+btn('resume',tr('Komeza','Resume','Reprendre'),'play')+
 btn('retry',tr('Ongera utangire','Restart','Recommencer'))+btn('quit',tr('Gusohoka','Exit race','Quitter')));
}
function result(){
 page='result';clear();say('');snd.step(null);$('fx').style.opacity=0;
 const earned=R.settle(s,g);persist();
 let headline=g.win?tr('Watsinze!','Victory!','Victoire !'):tr('Byarangiye','Race over','Fin de course');
 let info=({wreck:tr('Imodoka yangiritse','Wrecked','Accident'),late:tr('Igihe cyashize','Time up','Temps écoulé'),place:g.position+'/4',short:'Drift '+Math.floor(g.drift)+' / '+g.driftTarget+'m',caught:tr('Baragufashe','Caught','Arrêté'),offline:'Offline',clear:tr('Wageze ku musozo','Finish','Arrivée')})[g.reason];
 let again=btn('retry',g.mode==='career'&&g.win&&s.chapter<5?tr('Komeza','Continue','Continuer'):tr('Ongera','Retry','Rejouer'),'play');
 if(g.mode==='duo'){
   let r={time:g.t,score:g.score,ok:g.win,z:g.z};
   if(!first){first=r;headline='P1 • '+g.t.toFixed(2)+' s';again=btn('second','P2 '+icon('go'),'play')}
   else{
     const one=first.ok&&r.ok?first.time<r.time:first.z>r.z;
     headline=tr('Uwatsinze','Winner','Vainqueur')+' · '+(one?'P1':'P2');info='P1 '+first.time.toFixed(2)+'s • P2 '+r.time.toFixed(2)+'s';first=null;
   }
 }
 if(g.mode==='online'){club.finish(g);headline=g.win?'FINISH':info;info=club.status(g);again=btn('club','Rush Club','play')}
 modal('<small class="cyan">'+g.track[0]+' • '+mName(g.mode)+'</small><h2>'+headline+'</h2><p>'+info+'</p><div class="face amber">'+num(g.score)+'</div>'+
 card('Distance',Math.floor(g.z)+' m')+card('Drift',Math.floor(g.drift)+' m')+card('Coins','+ '+num(earned))+again+
 '<div class="row">'+btn('home','Menu')+btn('garage','Garage')+btn('share',tr('Sangiza','Share','Partager'))+'</div>');
}

let pausedDrive;
function action(id){
 snd.init();snd.event('tap');
 const [k,v]=id.split('-'), sheet=app.querySelector('.sheet'),offset=sheet?sheet.scrollTop:0;
 if(['home','garage','settings','scores','events','stats','help','club'].includes(id)){
   if(page==='club')club.leave();
   return change(id);
 }
 if(k==='mode'||k==='map'){
   if(k==='mode')mode=v;else map=+v;
   change('events');app.querySelector('.sheet').scrollTop=offset;return;
 }
 if(['quality','lang','steer','music','voice','sound','auto'].includes(k)){
   if(k==='quality'){s.quality=(s.quality+1)%4;view.res=1;view.resize()}
   else if(k==='lang')s.lang=(s.lang+1)%3;
   else if(k==='steer')s.steer=s.steer>=1.5?.5:s.steer+.25;
   else s[k]=!s[k];
   persist();change('settings');app.querySelector('.sheet').scrollTop=offset;return;
 }
 if(k==='claim'){
   let d=R.calendar().day;if(s.daily!==d){s.daily=d;s.coins+=75;persist();change('stats');say('+75 coins')}return;
 }
 if(['prev','next','buy','color','style','up','plate','apply'].includes(k)){
   if(k==='prev'||k==='next')selected=(selected+R.cars.length+(k==='next'?1:-1))%R.cars.length;
   if(k==='buy'||k==='up'){
     if(!R.buy(s,k==='buy'?'car':v,selected)){say(tr('Coins ntizihagije','Not enough coins','Pièces insuffisantes'));return}
   }
   if(k==='color')s.paint=+v;
   if(k==='style')s[v]=(s[v]+1)%(['rims','neon'].includes(v)?4:3);
   if(k==='plate'){
     page='plate';modal('<h2>Plate</h2><input id="plate" maxlength="8" autocomplete="off" value="'+s.plate+'">'+btn('apply','OK','play')+btn('garage',goBack()));return;
   }
   if(k==='apply'){s.plate=$('plate').value.toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim()||'BOLT';page='garage'}
   persist();garage(offset);return;
 }
 if(k==='play'||k==='retry'||k==='second'){pausedDrive=null;return begin(k==='second')}
 if(k==='pause')return pause();
 if(k==='resume'&&pausedDrive){
   app.replaceChildren(pausedDrive);pausedDrive=null;page='play';delay=1;last=performance.now();return;
 }
 if(k==='quit'){
   R.settle(s,g,true);persist();pausedDrive=null;return change('home');
 }
 if(k==='camera'&&page==='play'){view.weather.flip=0;camera=!camera;$('drive').classList.toggle('inside',camera);return}
 if(k==='share'){
   let text='RoadWarrior • Kigali Rush — '+g.track[0]+' / '+mName(g.mode)+' • '+num(g.score)+' pts • '+Math.floor(g.z)+' m';
   if(navigator.share)navigator.share({text}).catch(()=>{});
   else if(window.RushShare)window.RushShare.score(text);
   else say(text,5000);return;
 }
 if(k==='net')club.action(v);
}
function press(e){
 snd.init();
 if(e.target.id==='turn'){angleStart={id:e.pointerId,x:e.clientX,a:view.angle};e.target.setPointerCapture(e.pointerId);return}
 if(page!=='play')return;
 let el=e.target.closest('button');
 if(el&&!el.dataset.hold)return;
 e.preventDefault();e.target.setPointerCapture(e.pointerId);
 if(el){pressed[e.pointerId]=el.dataset.hold;el.classList.add('held')}
 else if(!pointer)pointer={id:e.pointerId,x:e.clientX,tx:g.x};
}
function move(e){
 if(angleStart&&angleStart.id===e.pointerId)view.angle=angleStart.a+(e.clientX-angleStart.x)*.012;
 if(pointer&&pointer.id===e.pointerId)pointer.target=pointer.tx+(e.clientX-pointer.x)*17/innerWidth;
}
function release(e){
 if(pointer&&pointer.id===e.pointerId)pointer=null;
 if(angleStart&&angleStart.id===e.pointerId)angleStart=null;
 if(pressed[e.pointerId]){
   const b=app.querySelector('[data-hold="'+pressed[e.pointerId]+'"]');if(b)b.classList.remove('held');delete pressed[e.pointerId];
 }
}
function controls(){
 const h=Object.values(pressed);
 let steer=(keys.arrowright||keys.d||h.includes('right')?1:0)-(keys.arrowleft||keys.a||h.includes('left')?1:0);
 if(pointer&&pointer.target!=null)steer=R.clamp((pointer.target-g.x)*.72,-1,1);
 return {steer,gas:keys.w||keys.arrowup,brake:keys.s||keys.arrowdown||h.includes('brake'),boost:keys.shift||h.includes('boost'),fire:keys[' ']||h.includes('fire')};
}
let samples=0,totalDt=0;
function frame(now){
 const dt=R.clamp((now-last)/1000,0,view.softwareRenderer?1:.13);last=now;
 if(!document.hidden&&page==='play'){
   if(delay>0)delay-=dt;
   else{
     if(g.mode==='online')club.update(g);
     slow=Math.max(0,slow-dt);
     let left=dt*(slow>0?.42:1),i=controls();
     while(left>1e-6&&!g.done){const h=Math.min(left,1/60);g.step(h,i);left-=h}
   }
   if(g.done)result();
   else{
     view.render(g,now/1000,false,camera);snd.step(g);
     if(now-drawAt>45){hud();drawAt=now}
     if(++samples>70){
       if(totalDt>3.3&&view.res>.71){view.res*=.85;view.resize()}
       samples=0;totalDt=0;
     }else totalDt+=dt;
   }
 }else if(!document.hidden&&['home','garage'].includes(page)&&(now-lastMenu>50||angleStart)){
   view.render(null,now/1000,page==='garage');lastMenu=now;
 }
 requestAnimationFrame(frame);
}
function fallback(){
 modal('<h2>RoadWarrior</h2><p>WebGL 3D '+tr('ntiyafungutse. Gerageza kongera gufungura umukino cyangwa ukine muri 2D.','unavailable. Restart or play the 2D version.','indisponible. Redémarre ou joue en 2D.')+'</p><a class="play" href="classic.html">Classic 2D</a>');
}
try{view=new R.View($('world'),s)}catch(err){console.error(err);fallback();return}
club=R.club({s,tr,btn,modal,say,persist,go:()=>change('home'),onStart:id=>{mode='online';map=id;begin()}});
app.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)action(b.dataset.act)});
app.addEventListener('pointerdown',press);app.addEventListener('pointermove',move);
for(const k of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(k,release);
window.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT')return;let k=e.key.toLowerCase();keys[k]=1;
 if(e.repeat)return;
 if(k==='p'||k==='escape')window.onBack();
 if(k==='c'&&page==='play')action('camera');
 if(k==='enter'&&page==='home')action('play');
});
window.addEventListener('keyup',e=>{delete keys[e.key.toLowerCase()]});
window.addEventListener('blur',()=>{clear();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();clear()}});
window.addEventListener('resize',()=>view.resize());
$('world').addEventListener('webglcontextlost',e=>{e.preventDefault();pause();fallback()});
window.onBack=()=>{
 if(page==='home')return false;
 if(page==='play')pause();else if(page==='pause')action('resume');else action('home');
 return true;
};
window.pauseRace=pause;
change('home');requestAnimationFrame(frame);
})(RW);
