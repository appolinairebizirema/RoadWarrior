(async function(R){
'use strict';
const $=id=>document.getElementById(id), app=$('app'),s=R.load(),snd=new R.Sound(s);
const tour=R.tour;
let tape,replayPanel,link,network,gridMode;
let page='home',mode='race',map=0,g=null,view,selected=s.car,camera=false,last=0,delay=0,timer,first=null;
let pointer=null,keys={},pressed={},angleStart=null,drawAt=0,club,slow=0,lastMenu=0;
// In portrait the Android bridge gives the gravity component along the
// screen's horizontal axis. Capture a new neutral position on each start.
const wheel=window.RushWheel;
let center=null,raw=2,axis=0;
function motion(on){
 center=null;raw=2;axis=0;
 if(wheel)wheel.enable(!!(s.tilt&&on));
}
function sampleMotion(){
 if(!s.tilt||!wheel){axis=0;return}
 raw=wheel.axis();
 if(Math.abs(raw)>1){axis=0;return}
 if(center===null)center=raw;
 axis=R.steerAxis(raw,center);
}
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
const real=R.real({s,tr,btn,btnRow,title,panel,persist,say});
window.rushSong=ok=>{
 s.custom=!!ok;s.music=true;persist();real.audio();
 if(page==='radio')real.radio();
 if(!ok)say(tr('Indirimbo ntiyakunze','Audio unavailable','Audio indisponible'));
};
const startBtn=()=>btn('play',tr('Tangira','Race now','Départ')+icon('go'),'play');
const story=['Kigali Streets','Mountain Run','African Cup','World Tour','Road Legend'];
const mName=k=>({
 career:tr('Inkuru','Career','Carrière'),race:tr('Irushanwa','Race','Course'),time:tr('Igihe','Time trial','Chrono'),chase:tr('Guhunga','Chase','Poursuite'),drift:'Drift',endless:'Survival',boss:'Boss',free:tr('Gutembera','Free drive','Balade'),duo:tr('Babiri','Pass & play','Duel local'),online:'Online'
})[k];
const hint=k=>({
 career:story[Math.min(4,s.chapter)]+' • '+Math.min(5,s.chapter+1)+'/5',
 race:tr('Siga izindi modoka 7','Beat all 7 rivals','Bats tes 7 rivaux'),
 time:tr('Gera ku marembo igihe kitarashira','Beat the checkpoint clock','Passe les portes à temps'),
 chase:tr('Siga imodoka za polisi','Outrun the patrol','Sème la patrouille'),
 drift:tr('Kata ufashe feri','Brake while turning','Freine en tournant'),
 endless:tr('Ramba mu muhanda','Survive each boss','Survis aux boss'),
 boss:tr('Tsinda Boss ukoresheje Pulse','Use pulses to beat the boss','Utilise les impulsions'),
 free:tr('Tembera nta manota','No damage or rewards','Balade sans dégâts'),
 duo:tr('Musimburane kuri telefone imwe','Take turns on this phone','À tour de rôle'),
 online:tr('Tumira inshuti · Rush Link','Invite a friend · Rush Link','Inviter un ami · Rush Link')
})[k];
const goBack=()=>tr('Subira inyuma','Back','Retour'),settings=()=>tr('Igenamiterere','Settings','Réglages');
function distanceLabel(i){
 if(['free','boss','endless'].includes(mode))return '∞';
 if(['race','duo','online'].includes(mode)){
   if(mode==='online')return '5 × 3.75 KM';
   return s.laps+' × '+((3750+i*120)/1000).toFixed(2)+' KM';
 }
 return R.tracks[i][6]+' M';
}
const mapId=()=>mode==='career'?R.chapters[Math.min(4,s.chapter)]:map;
function say(msg,d=1450){clearTimeout(timer);$('notice').textContent=msg;if(msg)timer=setTimeout(()=>$('notice').textContent='',d)}
function persist(){if(!R.save(s))say(tr('Kubika byanze','Save failed','Sauvegarde impossible'))}
function clear(){real.reset();pointer=angleStart=null;keys={};pressed={};document.querySelectorAll('.held').forEach(x=>x.classList.remove('held'))}
function panel(html,kind='blackout'){
 app.innerHTML='<div class="'+kind+'"></div><main class="panel '+(page==='garage'?'garage':'')+'">'+html+'</main>';
}
function modal(html){app.innerHTML='<div class="blackout" style="opacity:.62"></div><main class="modal center">'+html+'</main>'}
function change(p){
 snd.stopPreview();
 if(page==='play')motion(false);
 clear();say('');page=p;lastMenu=0;
 if(p==='home'){
   g=null;first=null;camera=false;$('fx').style.opacity=0;view.map(mapId());view.setCar(s.car);view.angle=.66;
   let track=R.tracks[mapId()];
   panel('<header><div class="balance">'+icon('trophy')+' '+rank()+'</div><div class="row">'+balance()+btn('settings',icon('tuning'),'square','aria-label="'+settings()+'"')+'</div></header>'+
    '<div class="brand titlemark" role="heading" aria-level="1" aria-label="Appo Kigali Rush"><img src="appo.svg" alt="Appo"><div class="location">KIGALI RUSH</div></div><div class="bottom">'+
    '<div class="quick10">'+btn('jobs',icon('flag')+tr('Akazi','Jobs','Missions')+' · 5')+btn('radio','♫　Radio')+'</div>'+
    (cityOn?btn('district','<div><small class="cyan">REAL DRIVE　/　V10</small><div class="face">Open World</div></div><div class="row">'+cityName(cityMode)+icon('next')+'</div>','route cityBanner'):
    btn('events','<div><small class="cyan">'+R.cars[s.car][0]+' &nbsp; / &nbsp; '+mName(mode)+'</small><div class="face">'+track[0]+' &nbsp; <small>'+distanceLabel(mapId())+'</small></div></div><div class="row">'+(mode==='career'?hint('career'):tr('Hindura','Change','Changer'))+icon('next')+'</div>','route'))+
    startBtn()+'<nav>'+btn('garage',icon('garage')+'Garage')+btn('events',icon('flag')+tr('Amarushanwa','Events','Épreuves'))+btn('stats',icon('gift')+tr('Ibihembo','Rewards','Défis'))+btn('scores',icon('trophy')+tr('Amanota','Records','Records'))+'</nav></div>','shade');
 }else if(p==='events'){
   let html=title(tr('Hitamo','Events','Épreuves'))+'<div class="sheet"><div class="grid">';
   html+=btn('district',icon('map')+'<div><h3>Kigali · Open World</h3><p>GPS · '+cityName('parking')+'</p></div>','card urbanEntry');
   html+=btn('jobs',icon('flag')+'Taxi · Bus · Police · Off-road','card urbanEntry');
   html+=btn('club','Rush Link · Online','card urbanEntry');
   for(let m of R.modes)html+=btn('mode-'+m,'<div><h3>'+mName(m)+'</h3><p>'+hint(m)+'</p></div>','card '+(m===mode?'chosen':''));
   html+='</div><h3 class="title">'+icon('map')+' '+tr('Umuhanda','Track','Circuit')+'</h3><div class="grid">';
   for(let [i,t] of R.tracks.entries())html+=btn('map-'+i,'<div><h3>'+t[0]+'</h3><small>'+distanceLabel(i)+'</small></div>','card '+(i===mapId()?'chosen':''),mode==='career'?'disabled':'');
   panel(html+'</div></div>'+btn('home',mName(mode)+' · '+R.tracks[mapId()][0]+icon('go'),'play'));
 }else if(p==='garage'){
   selected=s.car;view.angle=.75;garage();
 }else if(p==='settings'){
   const on=k=>s[k]?'ON':'OFF';
   panel(title(settings())+'<div class="sheet">'+
    btnRow('developer',tr('Uwayikoze','Developer','Créateur'),document.querySelector('#intro .signature b').textContent)+
    btnRow('lang','Ururimi / Language',['Kinyarwanda','English','Français'][s.lang])+
    btnRow('detail',tr('Imodoka','Car detail','Modèle'),s.detail?'GT 3D':tr('Yoroheje','Compact','Léger'))+
    btnRow('twoWay',tr('Ibyerekezo','Traffic','Circulation'),s.twoWay?tr('Byombi','Two-way','Deux sens'):tr('Kimwe','One-way','Sens unique'))+
    btnRow('quality','Graphics',['Low','Medium','High','Ultra'][s.quality])+
    btnRow('control',tr('Kuyobora','Steering','Direction'),[wheel?'Tilt':'Auto · ◀ ▶','Volant','◀　▶'][s.control])+
    btnRow('manualBox','Gearbox',s.manualBox?'Manual':'Automatic')+
    btnRow('weather',tr('Ikirere','Weather','Météo'),['Auto',tr('Izuba','Clear','Soleil'),tr('Imvura','Rain','Pluie'),tr('Inkuba','Storm','Orage'),tr('Igihu','Fog','Brouillard')][s.weather])+
    btnRow('period',tr('Igihe','Time of day','Heure'),['Auto',tr('Ku manywa','Day','Jour'),tr('Nimugoroba','Dusk','Soir'),tr('Nijoro','Night','Nuit')][s.period])+
    btnRow('fps','FPS',s.fps)+btn('radio','♫　Radio')+
    btnRow('steer',tr('Uko ikata','Sensitivity','Sensibilité'),Math.round(s.steer*100)+'%')+
    btnRow('sound',tr('Amajwi','Sound','Son'),on('sound'))+btnRow('music',tr('Umuziki','Music','Musique'),on('music'))+
    btnRow('voice',tr('Ijwi (EN)','Voice (EN)','Voix (EN)'),on('voice'))+btnRow('auto','Auto Pulse',on('auto'))+
    btn('modelinfo','Appo 10.0 · Car Concept')+
    btn('guide9',tr('Uko V10 ikora','V10 tutorial','Guide V10'))+btn('help',tr('Uko ukina','How to drive','Commandes'))+btn('club','Rush Club • Online')+btn('credits',tr('Amajwi ya moteri','Engine credits','Crédits audio'))+
    '<a href="classic.html">Appo Classic · 2D</a></div>');
 }else if(p==='modelinfo'){
   modal('<h2>Appo Kigali Rush 10.0</h2><p>Appolinaire Bizi-P</p><h3>Car Concept</h3><p>Eric Chadwick · © 2024 Darmstadt Graphics Group GmbH</p><p>CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/</p><p style="overflow-wrap:anywhere">https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept</p><p>Six unofficial interpretations of a shared mesh. Reshaped panels, new lights, exhausts, driver, wear, livery, doors and wheel pivots. The recordings include related variants.</p>'+btn('settings',goBack()));
 }else if(p==='credits'){
   modal('<h2>Engine recordings</h2><div class="sheet"><p style="white-space:pre-line;overflow-wrap:anywhere;text-align:left"></p></div>'+btn('settings',goBack()));
   app.querySelector('.sheet p').textContent=R.engineCredits;

 }else if(p==='help'){
   modal('<h2>'+tr('Uko ukina','Controls','Commandes')+'</h2><p>'+tr('Fata GAZI kugira ngo ugende. Yirekure ugabanye umuvuduko. Kanda FERI uhagarare, cyangwa uyikande gato ukata ikoni kugira ngo ukore drift. Banza ufate telefone igororotse, uyibogamishe ibumoso cyangwa iburyo uyobore. Kanda ku kamenyetso ko hagati kugira ngo uyigorore. NITRO ikorana na GAZI.','Hold GAS to accelerate. Release to coast. Use BRAKE to stop or tap it while turning to drift. Hold the phone level at the start, then tilt to steer. Tap the balance bar to re-centre. Hold GAS with NITRO for boost.','Maintiens GAZ pour accélérer. Relâche pour ralentir. Appuie sur FREIN pour arrêter ou brièvement dans un virage pour déraper. Incline le téléphone pour tourner. Touche la barre pour recentrer. Utilise NITRO avec GAZ.')+'</p><p>'+tr('Nyura hafi y’imodoka udakozeho ubone combo. Pulse ikora muri Boss, Survival no Guhunga. Utumenyetso tw’icyatsi hagati mu muhanda dutuma usimbuka.','Close passes build combos. Pulse works in Boss, Survival and Chase. Green chevrons launch the car.','Frôle les voitures pour les combos. Impulsion en Boss, Survival et Poursuite. Les flèches vertes font sauter.')+'</p><small>H KLAXON · ← → / A D · W GAS · S BRAKE · SHIFT NITRO · SPACE PULSE · C CAM · P PAUSE</small>'+btn('settings',goBack()));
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
 snd.stopPreview();
 const c=R.cars[selected],owned=s.owned[selected];
 view.doors=false;view.orbit=true;view.setCar(selected);
 let html=title('Garage')+'<header>'+btn('prev',icon('left'),'square','aria-label="Previous"')+
 '<div class="center"><small>'+String(selected+1).padStart(2,'0')+' / '+R.cars.length+'</small><h2>'+c[0]+'</h2></div>'+btn('next',icon('right'),'square','aria-label="Next"')+'</header>'+
 '<div id="turn"></div><div class="garageTools">'+btn('listen','▶ '+tr('Moteri','Rev','Moteur'),'doorSwitch')+(s.detail?btn('doors',tr('Fungura inzugi','Open doors','Ouvrir les portes'),'doorSwitch','aria-pressed="false"'):'')+'</div><div class="sheet"><small>'+['McLaren · V8','Lamborghini · V10','Porsche · Flat 6','Porsche · Flat 6','Lamborghini · V8','Lamborghini · V12','BMW · I6','Ferrari · V8','Bugatti · W16','Range Rover · V8','Rolls-Royce · V12','Mercedes-AMG · V8'][selected]+'</small><div class="row">'+[[tr('Umuvuduko','Speed','Vitesse'),c[2]/63],['HP',c[3]/180],['Control',c[4]/13]].map(([n,v])=>'<div style="flex:1"><small>'+n+'</small>'+meter(v,'#52e7fc')+'</div>').join('')+'</div>'+
 (s.wear[selected]?btnRow('fixcar',tr('Sana imodoka','Repair','Réparer')+' · '+(100-s.wear[selected])+'%',coin(Math.min(s.coins,Math.ceil(s.wear[selected]/2)))):'')+
 btn('buy',owned?(selected===s.car?'✓ '+tr('Yatoranyijwe','Selected','Sélectionné'):tr('Hitamo','Select','Choisir')):coin(c[1]),'play',selected===s.car?'disabled':'')+
 '<small>'+tr('Ibara','Paint','Peinture')+'</small><div class="swatches">'+R.palette.map((v,i)=>btn('color-'+i,'',s.paint===i?'chosen':'','style="background:#'+v.toString(16).padStart(6,'0')+'" aria-label="Paint '+i+'"')).join('')+'</div>'+
 '<div class="grid">'+[['rims','Rims'],['pattern','Stripes'],['spoiler','Spoiler'],['tint','Tint'],['neon','Neon']].map(([k,n])=>btnRow('style-'+k,n,s[k]+1)).join('')+
 btn('plate',s.plate)+'</div><small>'+tr('Kongera ubushobozi','Upgrades','Améliorations')+'</small>';
 for(let [k,n] of [['armor','Armor'],['nitro','Nitro'],['gun','Pulse'],['engine','Engine'],['turbo','Turbo']]){
   const l=s.up[k];html+=btnRow('up-'+k,n+' · '+l+'/5',l===5?'MAX':coin(R.cost(l)));
 }
 panel(html+'</div>','shade');app.querySelector('.sheet').scrollTop=restore;
}
let cityMode='roam',cityOn=true,cityCam=0;
const cityName=m=>R.work.catalog[m]?.[0]||({
 roam:tr('Gutembera','Free roam','Exploration'),circuit:tr('Irushanwa mu mujyi','City race','Course en ville'),
 clock:tr('Isiganwa ku gihe','Time trial','Contre-la-montre'),parking:tr('Gupaka','Parking challenge','Stationnement')
})[m];
function cityPicker(){
 page='district';clear();say('');
 const data=R.city.readCity();
 const notes=[tr('Hitamo aho ujya kuri GPS','Choose a destination on the map','Choisis une destination'),
 tr('Siga abandi 7 · Inzenguruko','7 rivals · Laps','7 rivaux · Tours'),
 tr('Nyura ku birango 5 mu masegonda 82','5 gates in 82 seconds','5 étapes en 82 secondes'),
 tr('Hagarara hagati mu mwanya','Stop squarely inside the marked bay','Gare-toi dans la place indiquée')];
 let html=title('Open World')+'<div class="sheet"><h3 class="cyan">Kigali · 10.0</h3>';
 R.city.modes.forEach((id,i)=>{
   const best=id==='parking'?s.times[s.school-1]/100:data.best[id==='circuit'?id+s.laps:id];
   html+=btn('urban-'+id,'<div><h3>'+cityName(id)+'</h3><p>'+notes[i]+(id==='parking'?' · 50 levels':id==='circuit'?' · '+s.laps:'')+'</p></div>'+(best?'<strong>'+best.toFixed(1)+' s</strong>':icon('next')),'card value '+(id===cityMode?'chosen':''));
 });
 panel(html+btn('jobs',tr('Akazi','Jobs','Missions')+' · 5')+btn('guide9',tr('Uko V10 ikora','V10 tutorial','Guide V10'))+'<p>'+tr('Kanda D uhitemo vitesi. Fata Ⓟ ukoreshe feri y’intoki. Kanda ku gipimo cya lisansi ujye kuri Lake Fuel.','Tap D to shift. Hold Ⓟ for the handbrake. Tap the fuel gauge to find Lake Fuel.','Touche D pour changer de rapport, Ⓟ pour freiner et la jauge pour trouver Lake Fuel.')+'</p></div>'+btn('highways',tr('Indi mihanda','Highway events','Autres circuits'),'row'));
}
function atlas(){
 if(!g?.city||page!=='play')return;
 R.work.wear(g);pausedDrive=$('drive');motion(false);clear();snd.step(null);g.save();page='atlas';
 let html='<header>'+btn('resume',icon('back'),'square','aria-label="Back"')+'<h2>Kigali GPS</h2>'+btn('district',icon('flag'),'square','aria-label="Modes"')+'</header>'+
 '<div class="sheet"><canvas id="atlas" width="600" height="520"></canvas>';
 if(g.mode==='roam'){
   html+='<small>'+tr('Hitamo aho ujya','Select destination','Sélectionne une destination')+'</small><div class="grid poi">';
   for(const p of R.city.places)html+=btn('poi-'+p.id,'<b>'+(p.id+1)+'</b>'+p.name+((g.file.visited>>p.id)&1?' ✓':''),p.id===g.dest?'chosen':'');
   html+='</div>';
 }else html+='<h3>'+cityName(g.mode)+'</h3><p>'+tr('Gutembera bituma uhitamo aho ujya.','Select Free roam to change destinations.','Choisis Exploration pour changer de destination.')+'</p>';
 panel(html+'</div>'+btn('resume',tr('Komeza','Resume','Reprendre'),'play','id="atlasResume"'));
 const atlasCanvas=$('atlas');
 R.drawCityMap(atlasCanvas,g,true);
 if(g.mode==='roam')atlasCanvas.addEventListener('click',event=>{
   const box=atlasCanvas.getBoundingClientRect();
   const scale=Math.min(box.width/600,box.height/520)*520/512;
   const tap={x:(event.clientX-box.left-box.width/2)/scale,z:-(event.clientY-box.top-box.height/2)/scale};
   const byTap=R.city.places.slice().sort((a,b)=>R.city.dist(a,tap)-R.city.dist(b,tap));
   if(R.city.dist(byTap[0],tap)*scale<20)action('poi-'+byTap[0].id);
 });
}
function briefing(kind){
 gridMode=kind;page='grid';clear();say('');
 const heading=kind==='circuit'?cityName(kind):R.tracks[mapId()][0];
 panel(title(heading)+'<div class="sheet">'+tour.grid(s,tr,btn)+'</div>'+btn('green',tr('Tangira','Start','Départ')+' · '+s.laps+' LAPS','play'));
}
function school(){
 page='school';clear();say('');
 const total=s.stars.reduce((a,b)=>a+b,0);
 panel(title('Parking')+'<div class="row"><h3 class="amber">★ '+total+' / 150</h3><small>50 LEVELS</small></div><div class="sheet">'+tour.school(s,tr,btn)+'</div>'+btn('lesson-'+s.school,tr('Komeza','Continue','Continuer')+' · '+s.school,'play'));
 const current=app.querySelector('.unit .chosen');if(current)current.scrollIntoView({block:'nearest'});
}
function guide9(){
 page='tutorial';
 const tips=[
 ['10 · Real Drive',tr('Muri Igenamiterere hitamo Volant cyangwa Tilt. Kanda R hejuru ya FERI usubire inyuma. Muri Manual fata CLUTCH ukande + cyangwa −.','In Settings choose Tilt, wheel or arrows. Tap R above BRAKE to reverse. In Manual hold CLUTCH and tap + or −.','Choisis le volant dans Réglages. R au-dessus du frein. En boîte manuelle, maintiens CLUTCH et touche + ou −.')],
 ['♫ · Radio',tr('Kanda Radio kuri Menu uhitemo indirimbo. HI, LO na OFF bihindura amatara. △ icana amatara yombi.','Choose a song in Radio. Tap LO for high beams and △ for hazard lights.','Choisis ta musique dans Radio. LO pour les phares, △ pour les feux de détresse.')],
 ['01 · '+tr('Gutwara','Drive','Conduire'),tr('Fata GAZI, bogamisha telefone. Ushobora kuyitambika. Gorora iyo ikata yonyine.','Hold GAS and tilt. Rotate the phone at any time. Centre resets steering.','Maintiens GAZ et incline le téléphone. Centrer règle le volant.')],
 ['02 · R / D',tr('Hagarara. Kanda D uhitemo R, ufate GAZI. Cyangwa fata FERI amasegonda 2 uhagaze. Subira muri D ujye imbere.','Stop and select R, or hold BRAKE at rest for 2 seconds. Press GAS. Stop and select D for forward.','À l’arrêt, choisis R ou maintiens FREIN 2 s. Accélère. Arrête-toi pour revenir à D.')],
 ['03 · Racing',tr('Hitamo inzenguruko n’ubukana. Kurikira imyambi n’amarembo. Kanda ▶ urangije wongere urebe.','Choose laps and difficulty. Pass the gates in order. Replay the finish on the results screen.','Choisis les tours et la difficulté. Franchis les portes et regarde la fin en replay.')],
 ['04 · Parking',tr('Kurikira umwambi w’umuhondo. Hagarara amasegonda 1.2. Irinde kugonga kandi wihute ubone ★★★.','Match the yellow arrow and hold still 1.2 s. Finish on time without contact for three stars.','Suis la flèche, reste immobile 1,2 s et finis à temps sans choc.')],
 ['05 · Garage',tr('Kanda ▶ wumve moteri. Mu mujyi kanda ku gipimo cya lisansi ujye kuri Lake Fuel.','Tap ▶ to hear an engine. In Free Roam tap fuel for Lake Fuel.','Touche ▶ pour écouter le moteur. Touche la jauge pour Lake Fuel.')]
 ];
 panel(title('Appo · V10')+'<div class="sheet">'+tips.map(([h,t])=>'<div class="card"><div><h3>'+h+'</h3><p>'+t+'</p></div></div>').join('')+'</div>'+btn('home',goBack()));
}
function tags(){
 const host=$('pilotNames');
 if(host)tour.tags(g,view.camera,host);
}
function newTape(){
 tape=new tour.Replay();replayPanel=null;
 if(g.rivals.length||g.mode==='online')$('drive').insertAdjacentHTML('beforeend','<div id="pilotNames"></div>');
}
function watch(){
 if(page!=='result'||!tape?.start())return;
 replayPanel=app.firstElementChild.nextElementSibling;
 page='replay';app.innerHTML='<div class="replayBar"><h3>▶ Replay</h3>'+btn('closewatch','✕')+'</div>';
}
function closeWatch(){
 if(!replayPanel)return;
 page='result';app.innerHTML='<div class="blackout" style="opacity:.62"></div>';app.append(replayPanel);replayPanel=null;
}
function cityStart(fresh){
 clear();say('');first=null;pausedDrive=null;cityCam=cityMode==='parking'?2:0;camera=false;cityOn=true;
 g=new R.City(s,cityMode,k=>{
   snd.event(k);
   if(k==='arrive')say('✓ '+g.goal.name,2300);
 },fresh);
 
 page='play';motion(true);view.map(0);view.setCar(g.model??s.car,g.job?g:null);view.weather.flip=0;
 delay=g.limit?2.4:0;last=performance.now();if(g.engine)snd.event('ignition');
 const light='<svg viewBox="0 0 24 24"><path d="M11 5q13 0 10 10-1 4-10 4Q8 12 11 5ZM2 7h5M2 12h5M2 17h5"/></svg>';
 app.innerHTML='<div id="drive" class="urban"><header>'+btn('atlas','<canvas id="mini" width="240" height="240"></canvas><b>GPS</b>','mini','aria-label="GPS"')+
 '<div class="urbanInfo"><div class="row">'+btn('lights',light,'square','aria-label="Lights" id="lights"')+btn('camera',icon('cam'),'square','aria-label="Camera"')+btn('pause',icon('pause'),'square','aria-label="Pause"')+'</div>'+
 '<div id="directions"><b id="bearing"></b><div><strong id="street"></strong><div id="goal"></div></div></div></div></header>'+
 '<div id="mission"></div><div id="count" class="face"></div><div id="guide"></div>'+
 '<div id="sonar" hidden></div><div class="signals">'+btn('blink-l','<svg viewBox="0 0 24 24"><path d="M3 12L12 4V10H21V15H12V20Z"/></svg>','','id="signalL" aria-label="Left signal"')+btn('blink-r','<svg viewBox="0 0 24 24"><path d="M21 12L12 4V10H3V15H12V20Z"/></svg>','','id="signalR" aria-label="Right signal"')+'</div>'+
 driverControls(true)+'</div>';
 newTape();cityHud();
}
function dashboard(){
 tags();
 $('speed').textContent=Math.round(g.v*3.6);
 $('velocity').setAttribute('stroke-dasharray',Math.min(350,Math.round(g.v*3.6))+' 350');
 $('rev').setAttribute('stroke-dasharray',Math.round(g.rpm/75)+' 100');
 $('temp').textContent=Math.round(g.ride.temperature)+'°C';
}
function cityHud(){
 const n=g.nav,park=g.mode==='parking',free=g.mode==='roam';
 dashboard();
 $('gear').textContent=g.range+(['D','S'].includes(g.range)?g.gear:'');
 $('gearSwitch').textContent=g.range;
 $('gearSwitch').classList.toggle('reversing',g.reverse);
 $('engine').setAttribute('aria-pressed',g.engine);
 const fuel=$('fuel');
 fuel.lastChild.textContent=Math.ceil(g.fuel)+'%';
 fuel.classList.toggle('low',g.fuel<=20);
 fuel.classList.toggle('empty',!g.fuel);
 fuel.disabled=!free;
 const sensor=$('sonar');
 sensor.hidden=!Number.isFinite(g.proximity);
 if(!sensor.hidden){
   sensor.className=g.proximity<.8?'close':g.proximity<2?'near':'';
   sensor.textContent=(g.reverse?'▼ ':'▲ ')+g.proximity.toFixed(1)+' m';
 }
 const tilt=!!(s.tilt&&wheel&&center!==null&&Math.abs(raw)<=1);
 $('balance').hidden=!tilt;$('arrows').hidden=tilt;
 $('tiltline').firstChild.style.left=(50+axis*46)+'%';
 $('count').textContent=delay>0?Math.ceil(delay):'';
 $('lights').classList.toggle('lit',g.lights);
 $('signalL').classList.toggle('lit',g.indicate<0&&g.t%.64<.32);
 $('signalR').classList.toggle('lit',g.indicate>0&&g.t%.64<.32);
 $('street').textContent=free?g.goal.name:cityName(g.mode);
 $('bearing').textContent=g.arrived?'✓':park?'P':n.turn===3?'↶':n.turn<0?'↰':n.turn>0?'↱':'↑';
 $('goal').textContent=g.arrived?tr('Wahageze','Arrived','Arrivée'):park?Math.round(R.city.dist(g,g.goal))+' m':
   (n.turn&&free?Math.round(n.next)+' m  ·  ':'')+Math.round(n.total)+' m';
 const signal=g.signal;
 $('mission').textContent=free?(signal?(['🔴','🟠','🟢'][signal.light]+'  '+Math.ceil(signal.dist)+' m'+(signal.walk?' · '+tr('Abanyamaguru','Pedestrians','Piétons'):'')):''):park?(g.aligned?tr('Hagarara','Hold still','Arrête-toi')+'  '+Math.round(g.hold*100/1.2)+'%':tr('Paka ah’umuhondo','Park in yellow','Gare-toi en jaune')):
   (g.stage+1)+' / '+g.targets.length+'   ·   '+Math.max(0,g.limit-g.t).toFixed(1)+' s';
 $('guide').textContent=!g.started?(tilt?tr('Fata GAZI • Bogamisha telefone','Hold GAS • Tilt to steer','Maintiens GAZ • Incline le téléphone'):tr('Fata GAZI • Koresha imyambi','Hold GAS • Use arrows','Maintiens GAZ • Utilise les flèches')):'';
 if(free&&g.atPump&&g.v<.15&&g.fuel<99.99)$('guide').textContent=tr('Kanda ku gipimo cya lisansi wuzuze','Tap the fuel gauge to refuel','Touche la jauge pour faire le plein');
 else if(!g.fuel)$('guide').textContent=tr('Hagarara ukande ku gipimo cya lisansi','Stop and tap fuel for reserve','Arrête-toi et touche la jauge pour la réserve');
 else if(!g.engine)$('guide').textContent=tr('Kanda START ucane moteri','Tap START to run the engine','Appuie sur START pour démarrer');
 else if(g.range==='P'||g.range==='N')$('guide').textContent=tr('Hitamo D cyangwa R','Select D or R','Choisis D ou R');
 else if(free&&g.fuel<=20&&g.dest!==6)$('guide').textContent=tr('Lisansi irenda gushira • Kanda ku gipimo','Low fuel • Tap the gauge','Carburant bas • Touche la jauge');
 if(g.mode==='circuit'){
   $('mission').textContent=tour.markerText(g);
   if(g.lastLap>0&&g.t-g.splitAt<4)$('guide').textContent='LAP '+g.completed+' · '+tour.shortTime(g.lastLap)+' · BEST '+tour.shortTime(g.bestLap);
   $('street').textContent='GPS · '+(g.stage+1)+' / 7 · '+Math.max(0,Math.ceil(g.limit-g.t))+' s';
 }
 if(park){
   const l=g.lesson;
   $('street').textContent=l.level+' · '+tour.lesson(l.group,tr);
   $('goal').textContent=g.t.toFixed(1)+' / '+l.target+' s · '+g.bumps+' ×';
   if(!g.aligned)$('mission').textContent=(l.backwards?'R':'D')+' · '+tr('Paka mu cyerekezo cy’umwambi','Park along the arrow','Gare-toi dans le sens de la flèche');
   if(!g.started&&l.backwards)$('guide').textContent=tr('Kanda R hejuru ya FERI. Fata GAZI.','Switch D → R, hold GAS','Choisis R, maintiens GAZ');
 }
 real.update(g,tilt);
 if(g.health<100)$('street').textContent+=' · '+g.health+'%';
 R.drawCityMap($('mini'),g);
}
function cityPause(){
 g.save();pausedDrive=$('drive');
 modal('<small class="cyan">Kigali · Open World</small><h2>'+cityName(cityMode)+'</h2>'+
 btn('resume',tr('Komeza','Resume','Reprendre'),'play')+btn('unstuck',tr('Subira mu muhanda','Reset to road','Revenir sur la route'))+
 btn('retry',tr('Ongera utangire','Restart','Recommencer'))+(g.job?btn('jobs',tr('Akazi','Jobs','Missions')):'')+btn('district','Open World')+btn('quit','Menu'));
}
function cityFinish(){
 modal('<small class="cyan">'+cityName(cityMode)+'</small><h2>'+ (g.win?tr('Watsinze','Victory','Victoire'):tr('Watsinzwe','Try again','Réessaie'))+
 '</h2>'+tour.award(g,tr,btn)+'<div class="face">'+tour.shortTime(g.t)+'</div>'+
 (g.mode==='circuit'?card(tr('Umwanya','Position','Place'),g.position+'/8'):'')+
 (g.lesson&&g.win&&g.lesson.level<50?btn('lesson-'+(g.lesson.level+1),tr('Komeza','Next','Suivant')+' · '+(g.lesson.level+1),'play'):'')+
 (g.job?btn('jobs',tr('Akazi','Jobs','Missions')):'')+(g.lesson?btn('school','Parking · 50'):'')+card('Coins','+ '+(g.prize||0))+btn('retry',tr('Ongera','Retry','Rejouer'),'play')+btn('district','Open World')+btn('home','Menu'));
}
function cityActions(k,v){
 if(k==='district'){pausedDrive=null;cityPicker();return true}
 if(k==='highways'){cityOn=false;change('events');return true}
 if(k==='urban'){
   cityMode=v;cityOn=true;
   if(v==='circuit')briefing(v);else if(v==='parking')school();else cityStart(false);return true;
 }
 if(k==='atlas'){atlas();return true}
 if(!g?.city)return false;
 if(k==='poi'&&page==='atlas'){g.choose(+v);action('resume');return true}
 if(k==='unstuck'){g.reset();action('resume');return true}
 if(k==='quit'){g.save();pausedDrive=null;change('home');return true}
 if(page!=='play')return false;
 const stop=tr('Banza uhagarare','Stop the car first','Arrête-toi d’abord');
 const ranges=$('ranges');
 if(k==='gear'){
   ranges.hidden=!ranges.hidden;
   $('gearSwitch').setAttribute('aria-expanded',!ranges.hidden);
   for(const b of ranges.children)b.setAttribute('aria-pressed',b.textContent===g.range);
   return true;
 }
 ranges.hidden=true;$('gearSwitch').setAttribute('aria-expanded',false);
 if(k==='range'){
   if(!g.select(v))say(stop);
   else view.weather.flip=0;
 }else if(k==='engine'){
   if(!g.ignition())say(g.fuel?stop:tr('Kanda ku gipimo cya lisansi','Tap the fuel gauge','Touche la jauge'));
 }else if(k==='fuel'&&g.mode==='roam'){
   if(g.atPump||!g.fuel){
     if(g.refuel())say(g.fuel+'%  ·  '+(g.engine?'Lake Fuel':'START'));
     else say(stop);
   }else{
     g.choose(6);say('GPS  ·  Lake Fuel');
   }
 }else if(k==='lights'){g.high=false;g.lights=!g.lights}
 else if(k==='camera'){cityCam=(cityCam+1)%3;view.weather.flip=0;$('drive').classList.toggle('inside',cityCam===1)}
 else if(k==='blink'){const side=v==='l'?-1:1;g.manual=g.manual===side?0:side;g.indicate=g.manual;g.autoBlink=0}
 else return false;
 return true;
}

function driverControls(urban){
 return '<button class="horn" data-hold="horn" aria-label="Klaxon"><svg viewBox="0 0 24 24"><path d="M3 10h4l8-5v14l-8-5H3zM18 9q3 3 0 6M21 6q5 6 0 12"/></svg></button>'+
 real.controls(urban,g)+'<div id="steering"><div class="aux"><button data-act="reverse" id="reverse" aria-label="R / D">R</button>'+(urban?
 '<button data-act="engine" id="engine" aria-label="Engine Start Stop"><i></i><span>START</span><span>STOP</span></button><button data-act="gear" id="gearSwitch" aria-expanded="false" aria-label="P R N D S">D</button><button data-hold="hand" id="hand" aria-label="Handbrake"><svg viewBox="0 0 32 28"><path d="M7 4Q-2 14 7 24M25 4Q34 14 25 24M13 20V8H17a3.5 3.5 0 0 1 0 7H13"/><circle cx="16" cy="14" r="10"/></svg></button>':
 '<button data-hold="hand" id="hand" aria-label="Handbrake">Ⓟ</button><button data-hold="boost"   class="nitro">'+icon('bolt')+'NITRO</button>')+
 '<button data-act="zero" id="balance" hidden><span id="tiltline"><i></i></span>'+tr('Gorora','Centre','Centrer')+'</button>'+
 '<div id="arrows"><button aria-label="Left" data-hold="left">'+icon('left')+'</button><button aria-label="Right" data-hold="right">'+icon('right')+'</button></div></div>'+
 R.pedals(tr,urban)+'</div>';
}
function begin(second=false){
 if(mode==='online'&&!network?.racing)return change('club');
 if(!second)first=null;
 clear();say('');g=new R.Race(s,mode,mapId(),event);view.map(g.map);view.setCar(s.car);
 motion(true);camera=false;snd.event('ignition');delay=2.7;page='play';last=performance.now();slow=0;
 app.innerHTML='<div id="drive"><header><div id="gauges"><small>HP</small><div class="meter"><i id="hp"></i></div><small class="cyan">Nitro</small><div class="meter"><i id="tank" style="background:var(--c)"></i></div></div>'+
 btn('pause',icon('pause'),'square','aria-label="Pause"')+btn('camera',icon('cam'),'square','aria-label="Camera"')+
 '<div><div id="score" class="face">0</div><div class="row" style="justify-content:end;margin-top:6px"><i class="coin"></i><b id="money">0</b></div></div></header>'+
 '<div id="progress"><div></div></div><div id="hud"><span id="distance"></span><span class="amber" id="combo"></span><span id="extra"></span></div><div id="mission"></div><div id="count" class="face"></div><div id="guide"></div>'+
 (['endless','chase','boss'].includes(g.goal)?'<button class="pulse" data-hold="fire">PULSE</button>':'')+
 driverControls(false)+'</div>';
 newTape();hud();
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
 dashboard();
 $('distance').textContent=Math.floor(g.z)+' m';$('extra').textContent=g.shield?'Shield '+Math.ceil(g.shield)+'s':g.spread?'×3 '+Math.ceil(g.spread)+'s':g.track[0];
 $('combo').textContent=g.skid?'DRIFT':g.combo>1?'×'+g.combo:'';
 $('count').textContent=delay>0?Math.ceil(delay):g.started&&g.t<.5?'GO!':'';
 const active=!!(s.tilt&&wheel&&center!==null&&Math.abs(raw)<=1);
 $('arrows').hidden=active;$('balance').hidden=!active;
 $('tiltline').firstChild.style.left=(50+axis*46)+'%';
 $('gear').textContent=g.reverse?'R':g.v<.1?'N':'D'+g.gear;
 $('reverse').textContent=g.reverse?'D':'R';$('reverse').classList.toggle('lit',g.reverse);
 $('guide').textContent=delay>0?hint(g.goal)+' • '+(mode==='duo'?'P'+(first?2:1):g.track[0]):
 !g.started?(active?tr('Fata GAZI • Bogamisha telefone','Hold GAS • Tilt to steer','Maintiens GAZ • Incline le téléphone'):tr('Fata GAZI • Koresha imyambi','Hold GAS • Use arrows','Maintiens GAZ • Utilise les flèches')):'';

 if(g.multi&&g.lastLap>0&&g.t-g.splitAt<4)$('guide').textContent='LAP '+g.completed+' · '+tour.shortTime(g.lastLap)+' · BEST '+tour.shortTime(g.bestLap);
 $('mission').textContent=g.boss?'BOSS  '+Math.ceil(100*g.boss.hp/g.boss.init)+'%':({
   race:tour.markerText(g),duo:'P'+(first?2:1)+'  •  '+g.t.toFixed(1)+' s',
   chase:'🚨  '+Math.round(g.police)+' m',time:g.timeLeft.toFixed(1)+'s   •   '+Math.ceil(Math.min(g.cp,g.finish)-g.z)+' m',
   drift:Math.floor(g.drift)+' / '+g.driftTarget+' m   •   DRIFT',boss:'BOSS  '+Math.max(0,Math.ceil(g.bossAt-g.z))+' m',
   endless:'LV '+g.level+'   •   '+num(g.score),free:g.signal&&g.signal.at-g.z<82&&g.signal.at>=g.z?(g.signal.color==='red'?'🔴 '+tr('Hagarara','Stop','Arrêt'):g.signal.color==='green'?'🟢 '+tr('Genda','Go','Passe'):'🟠 '+tr('Witonde','Caution','Attention')):mName('free'),online:network?.status(g)+' · '+(Math.min(5,g.completed+1))+'/5'
 })[g.goal];
 real.update(g,active);
 $('progress').firstChild.style.transform='scaleX('+R.clamp(Number.isFinite(g.finish)?g.z/g.finish:g.z/g.bossAt,0,1)+')';
 $('fx').style.opacity=g.hurt>.79?.68:g.boost?.45:0;$('fx').style.boxShadow='inset 0 0 70px '+(g.hurt>.79?'#f41':'#22afff');
}
function pause(){
 if(page!=='play')return;
 R.work.wear(g);
 if(g.city){motion(false);clear();page='pause';snd.step(null);return cityPause()}
 if(g.mode==='online'){g.end(false,'offline');return result()}
 motion(false);clear();page='pause';snd.step(null);
 pausedDrive=$('drive');
 modal('<h2>'+tr('Wahagaze','Paused','Pause')+'</h2><p>'+g.track[0]+'  •  '+Math.floor(g.z)+' m</p>'+btn('resume',tr('Komeza','Resume','Reprendre'),'play')+
 btn('retry',tr('Ongera utangire','Restart','Recommencer'))+btn('quit',tr('Gusohoka','Exit race','Quitter')));
}
function result(){
 R.work.wear(g);motion(false);page='result';clear();say('');snd.step(null);$('fx').style.opacity=0;
 if(g.city){cityFinish();if(g.win)tour.confetti(app);return}
 const earned=R.settle(s,g);persist();
 let headline=g.win?tr('Watsinze!','Victory!','Victoire !'):tr('Byarangiye','Race over','Fin de course');
 let info=({wreck:tr('Imodoka yangiritse','Wrecked','Accident'),late:tr('Igihe cyashize','Time up','Temps écoulé'),place:g.position+'/8',short:'Drift '+Math.floor(g.drift)+' / '+g.driftTarget+'m',caught:tr('Baragufashe','Caught','Arrêté'),offline:'Offline',clear:tr('Wageze ku musozo','Finish','Arrivée')})[g.reason];
 let again=btn('retry',g.mode==='career'&&g.win&&s.chapter<5?tr('Komeza','Continue','Continuer'):tr('Ongera','Retry','Rejouer'),'play');
 if(g.mode==='duo'){
   let r={time:g.t,score:g.score,ok:g.win,z:g.z};
   if(!first){first=r;headline='P1 • '+g.t.toFixed(2)+' s';again=btn('second','P2 '+icon('go'),'play')}
   else{
     const one=first.ok&&r.ok?first.time<r.time:first.z>r.z;
     headline=tr('Uwatsinze','Winner','Vainqueur')+' · '+(one?'P1':'P2');info='P1 '+first.time.toFixed(2)+'s • P2 '+r.time.toFixed(2)+'s';first=null;
   }
 }
 if(g.mode==='online'){info=network.status(g);network.finish(g);headline=g.win?'P1 · FINISH':g.reason==='place'?'P2 · FINISH':'Offline';again=btn('club','Rush Club','play')}
 modal('<small class="cyan">'+g.track[0]+' • '+mName(g.mode)+'</small><h2>'+headline+'</h2>'+tour.award(g,tr,btn)+(g.multi?'<p>'+tour.shortTime(g.t)+(g.mode==='race'?' · P'+g.position+'/8':'')+'</p>':'')+'<p>'+info+'</p><div class="face amber">'+num(g.score)+'</div>'+
 card('Distance',Math.floor(g.z)+' m')+card('Drift',Math.floor(g.drift)+' m')+card('Coins','+ '+num(earned))+again+
 '<div class="row">'+btn('home','Menu')+btn('garage','Garage')+btn('share',tr('Sangiza','Share','Partager'))+'</div>');
 if(g.win)tour.confetti(app);
}

let pausedDrive;
function action(id){
 snd.init();
 try{real.audio()}catch(err){console.error('Music error',err.message)}
 const [k,v]=id.split('-'), sheet=app.querySelector('.sheet'),offset=sheet?sheet.scrollTop:0;
 if(k==='jobs'){page='jobs';clear();return real.works()}
 if(k==='truck'){s.trailCar=(s.trailCar+1)%3;persist();return real.works()}
 if(k==='shift'&&R.work.ids.includes(v)){cityMode=v;return cityStart(true)}
 if(k==='radio'||k==='volume'){page='radio';return real.station(k,v)}
 if(k==='fixcar'){
   s.coins-=Math.min(s.coins,Math.ceil(s.wear[selected]/2));s.wear[selected]=0;
   persist();garage();say('✓ '+R.cars[selected][0]);return;
 }
 if(page==='play'&&real.hudAction(k,g,keys.q||Object.values(pressed).includes('clutch'))){
   if(k==='reverse'){view.weather.flip=0;if(g.reverse)snd.event('reverse')}
   return;
 }
 if(k==='watch')return watch();
 if(k==='closewatch')return closeWatch();
 if(k==='guide9')return guide9();
 if(k==='listen'){
   if(!s.sound)return say(tr('Fungura amajwi','Turn on sound','Active le son'));
   real.audition();return snd.preview(selected);
 }
 if(k==='guest'){
   if(v==='menu'){page='guest';return link.show()}
   if(v==='back'){link.leave();return change('club')}
   return link.action(v);
 }
 if(k==='school')return school();
 if(k==='lesson'){
   if(+v>1&&!s.stars[+v-2])return;
   cityMode='parking';s.school=+v;persist();return cityStart(false);
 }
 if(k==='skill'||k==='laps'){
   if(k==='skill')s.difficulty=+v;else s.laps=[3,5,10][+v];
   persist();return briefing(gridMode);
 }
 if(k==='green')return gridMode==='circuit'?cityStart(false):begin();
 if(['home','garage','settings','scores','events','stats','help','credits','modelinfo','club'].includes(id)){
   if(page==='club')club.leave();if(page==='guest')link.leave();
   if(id==='home')pausedDrive=null;
   if(id==='events')cityOn=false;
   return change(id);
 }
 if(cityActions(k,v))return;
 if(k==='developer')return AppoIntro.show(goBack());
 if(k==='mode'&&v==='online')return change('club');
 if(k==='mode'||k==='map'){
   cityOn=false;if(k==='mode')mode=v;else map=+v;
   change('events');app.querySelector('.sheet').scrollTop=offset;return;
 }
 if(k==='zero'&&page==='play'){
   if(Math.abs(raw)<=1){center=raw;axis=0;say(tr('Byakunze','Centred','Recentré'),650)}
   return;
 }
 if(['fps','control','manualBox','weather','period'].includes(k)){
   if(k==='fps')s.fps=s.fps===60?30:60;
   if(k==='control'){s.control=(s.control+1)%3;s.tilt=s.control===0}
   if(k==='manualBox')s.manualBox=!s.manualBox;
   if(k==='weather')s.weather=(s.weather+1)%5;
   if(k==='period')s.period=(s.period+1)%4;
   persist();change('settings');app.querySelector('.sheet').scrollTop=offset;return;
 }
 if(['detail','twoWay','tilt','quality','lang','steer','music','voice','sound','auto'].includes(k)){
   if(k==='quality'){s.quality=(s.quality+1)%4;view.res=1;view.resize()}
   else if(k==='lang')s.lang=(s.lang+1)%3;
   else if(k==='steer')s.steer=s.steer>=1.5?.5:s.steer+.25;
   else s[k]=!s[k];
   if(k==='music')real.audio();
   persist();change('settings');app.querySelector('.sheet').scrollTop=offset;return;
 }
 if(k==='doors'){
   if(!view.hero.userData.realistic)return say(tr('GT 3D iracyafunguka','GT 3D is loading','Chargement GT 3D'));
   view.doors=!view.doors;
   const button=app.querySelector('[data-act=doors]');
   button.textContent=view.doors?tr('Funga inzugi','Close doors','Fermer les portes'):tr('Fungura inzugi','Open doors','Ouvrir les portes');
   button.setAttribute('aria-pressed',String(view.doors));return;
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
 if(k==='play'||k==='retry'||k==='second'){
   if(k==='play'&&cityOn&&cityMode==='parking')return school();
   if(k==='play'&&(cityOn?cityMode==='circuit':mode==='race'))return briefing(cityOn?'circuit':'race');
   if(cityOn)return cityStart(k==='retry');pausedDrive=null;return begin(k==='second')}
 if(k==='pause')return pause();
 if(k==='resume'&&pausedDrive){
   app.replaceChildren(pausedDrive);pausedDrive=null;motion(true);page='play';delay=g.city?0:1;last=performance.now();return;
 }
 if(k==='quit'){
   R.settle(s,g,true);persist();pausedDrive=null;return change('home');
 }
 if(k==='camera'&&page==='play'){view.weather.flip=0;camera=!camera;$('drive').classList.toggle('inside',camera);return}
 if(k==='share'){
   let text='Appo Kigali Rush — '+g.track[0]+' / '+mName(g.mode)+' • '+num(g.score)+' pts • '+Math.floor(g.z)+' m';
   if(navigator.share)navigator.share({text}).catch(()=>{});
   else if(window.RushShare)window.RushShare.score(text);
   else say(text,5000);return;
 }
 if(k==='net')club.action(v);
}
function press(e){
 snd.init();
 if(e.target.id==='turn'){view.orbit=false;angleStart={id:e.pointerId,x:e.clientX,a:view.angle};e.target.setPointerCapture(e.pointerId);return}
 if(page!=='play')return;
 let el=e.target.closest('button');
 if(el&&!el.dataset.hold)return;
 e.preventDefault();(el||e.target).setPointerCapture(e.pointerId);
 if(el){
   if(el.dataset.hold==='rim')real.start(e);
   if(el.dataset.hold==='brake'&&!el.classList.contains('held'))navigator.vibrate?.(18);
   pressed[e.pointerId]=el.dataset.hold;el.classList.add('held');
   if(g.city&&!$('ranges').hidden){$('ranges').hidden=true;$('gearSwitch').setAttribute('aria-expanded',false)}
 }
 else if(!pointer)pointer={id:e.pointerId,x:e.clientX,tx:g.x};
}
function move(e){
 real.roll(e);
 if(angleStart&&angleStart.id===e.pointerId)view.angle=angleStart.a+(e.clientX-angleStart.x)*.012;
 if(pointer&&pointer.id===e.pointerId)pointer.target=pointer.tx+(e.clientX-pointer.x)*17/innerWidth;
}
function release(e){
 real.end(e);
 if(pointer&&pointer.id===e.pointerId)pointer=null;
 if(angleStart&&angleStart.id===e.pointerId)angleStart=null;
 if(pressed[e.pointerId]){
   const b=app.querySelector('[data-hold="'+pressed[e.pointerId]+'"]');delete pressed[e.pointerId];if(b&&!Object.values(pressed).includes(b.dataset.hold))b.classList.remove('held');
 }
}
function controls(){
 const h=Object.values(pressed);
 let steer=(keys.arrowright||keys.d||h.includes('right')?1:0)-(keys.arrowleft||keys.a||h.includes('left')?1:0);
 if(steer===0)steer=s.control===1?real.turn():axis;
 if(pointer&&pointer.target!=null)steer=R.clamp((pointer.target-(g.city?pointer.tx:g.x))*.72,-1,1);
 return {steer,clutch:!!(keys.q||h.includes('clutch')),autoReverse:h.includes('brake'),hand:keys[' ']||h.includes('hand'),horn:keys.h||h.includes('horn'),gas:keys.w||keys.arrowup||h.includes('gas'),brake:keys.s||keys.arrowdown||h.includes('brake'),boost:keys.shift||h.includes('boost'),fire:keys[' ']||h.includes('fire')};
}
let samples=0,totalDt=0;
function frame(now){
 if(!document.hidden&&page==='play'&&now-last<1000/s.fps-1){requestAnimationFrame(frame);return}
 if(page!=='play'&&!$('wind').hidden)$('wind').hidden=true;
 const dt=R.clamp((now-last)/1000,0,.13);last=now;
 if(!document.hidden&&page==='play'){
   sampleMotion();g.horn=!!(keys.h||Object.values(pressed).includes('horn'));
   if(delay>0)delay-=dt;
   else{
     if(g.mode==='online')network.update(g);
     slow=Math.max(0,slow-dt);
     let left=dt*(slow>0?.42:1),i=controls();
     while(left>1e-6&&!g.done){const h=Math.min(left,1/60);g.step(h,i);left-=h}
   }
   g.inside=!g.reverse&&(g.city?cityCam===1:!!camera);g.intro=delay;
   tape.add(g,g.city?cityCam:camera);
   if(g.done)result();
   else{
     view.render(g,now/1000,false,g.city?cityCam:camera);snd.step(g);R.glass($('wind'),view,g,now/1000);
     if(now-drawAt>45){if(g.city)cityHud();else hud();drawAt=now}
     // Under 10 fps, shed the secondary camera passes promptly. At
     // normal frame rates retain the longer averaging window for dips.
     if(++samples>=12&&totalDt>samples*.10&&view.res>.72){
       view.res=.71;view.resize();samples=0;totalDt=0;
     }else if(samples>70){
       if(totalDt>3.3&&view.res>.71){view.res*=.85;view.resize()}
       samples=0;totalDt=0;
     }else totalDt+=dt;
   }
 }else if(!document.hidden&&page==='replay'){
   const p=tape.sample(dt);
   if(p)view.render(p,now/1000,false,p.camera);else closeWatch();
 }else if(!document.hidden&&['home','garage'].includes(page)&&(now-lastMenu>50||angleStart)){
   view.render(null,now/1000,page==='garage');lastMenu=now;
 }
 requestAnimationFrame(frame);
}
function fallback(){
 modal('<h2>Appo Kigali Rush</h2><p>WebGL 3D '+tr('ntiyafungutse. Gerageza kongera gufungura umukino cyangwa ukine muri 2D.','unavailable. Restart or play the 2D version.','indisponible. Redémarre ou joue en 2D.')+'</p><a class="play" href="classic.html">Classic 2D</a>');
}
await AppoIntro.painted;
try{view=new R.View($('world'),s)}catch(err){console.error(err);fallback();AppoIntro.finish();return}
club=R.club({s,tr,btn,modal,say,persist,go:()=>change('home'),onStart:id=>{network=club;cityOn=false;mode='online';map=id;begin()}});
link=R.direct({s,tr,btn,modal,say,onStart:id=>{network=link;cityOn=false;mode='online';map=id;begin()}});
// Touch and pen can lose a synthesized click under a heavy WebGL load.
 // Dispatch once on release inside the original button. Keyboard and mouse
 // retain normal click behaviour. Scrolling a menu cancels the gesture.
const taps=new Map();
let handledTouch=false;
window.addEventListener('pointerdown',()=>{handledTouch=false},true);
// Some WebViews retarget the click to a cover that opened on pointerup.
// Cancel only the extra click, never a keyboard event or the next tap.
window.addEventListener('click',e=>{
 if(handledTouch&&e.detail>0){
   handledTouch=false;e.preventDefault();e.stopImmediatePropagation();
 }
},true);
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');
 if(b&&!b.disabled)action(b.dataset.act);
});
app.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse')return;
 const b=e.target.closest('[data-act]');
 if(b&&!b.disabled)taps.set(e.pointerId,{b,x:e.clientX,y:e.clientY});
});
window.addEventListener('pointercancel',e=>taps.delete(e.pointerId));
window.addEventListener('pointerup',e=>{
 const tap=taps.get(e.pointerId);if(!tap)return;
 taps.delete(e.pointerId);handledTouch=true;
 if(!tap.b.isConnected||tap.b.disabled)return;
 const box=tap.b.getBoundingClientRect();
 if(Math.hypot(tap.x-e.clientX,tap.y-e.clientY)>23||
    e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return;
 e.preventDefault();action(tap.b.dataset.act);
});
app.addEventListener('pointerdown',press);app.addEventListener('pointermove',move);
for(const k of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(k,release);
window.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT')return;let k=e.key.toLowerCase();keys[k]=1;
 if(e.repeat)return;
 if(k==='p'||k==='escape')window.onBack();
 if(g?.city&&page==='play'&&['r','l','m','e'].includes(k))action(({r:g.reverse?'range-D':'range-R',l:'lights',m:'atlas',e:'engine'})[k]);
 if(k==='r'&&page==='play'&&!g.city)action('reverse');
 if(s.manualBox&&page==='play'&&['-','=','+'].includes(k))action(k==='-'?'downshift':'upshift');
 if(k==='c'&&page==='play')action('camera');
 if(k==='enter'&&page==='home')action('play');
});
window.addEventListener('keyup',e=>{delete keys[e.key.toLowerCase()]});
window.addEventListener('blur',()=>{clear();pause()});
document.addEventListener('visibilitychange',()=>{real.audio(false);if(document.hidden){pause();clear()}});
let landscape=innerWidth>innerHeight;
window.addEventListener('resize',()=>{
 view.resize();
 if(landscape!==(innerWidth>innerHeight)){
   landscape=!landscape;
   if(page==='play'){clear();axis=0;motion(true)}
 }
});
$('world').addEventListener('webglcontextlost',e=>{e.preventDefault();pause();fallback()});
window.onBack=()=>{
 if(AppoIntro.hide())return true;
 if(page==='replay'){closeWatch();return true}
 if(page==='home')return false;
 if(page==='play')pause();else if(page==='pause'||page==='atlas')action('resume');else action('home');
 return true;
};
window.pauseRace=pause;
change('home');requestAnimationFrame(frame);AppoIntro.finish();
})(RW);
