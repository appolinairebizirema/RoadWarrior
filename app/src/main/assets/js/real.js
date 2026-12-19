// Player-facing controls and local radio. File selection stays inside Android.
(function(R){
'use strict';
R.real=({s,tr,btn,btnRow,title,panel,persist,say})=>{
 const $=id=>document.getElementById(id),local=window.RushRadio;
 let music,enabled=false,cache='',mutedUntil=0,angle=0,knob,spin=0;
 const song=()=>s.custom&&local?.available()?tr('Indirimbo yanjye','My song','Ma chanson'):'Outfoxing the Fox';
 const bulb=()=>s.music?'♫':'×';
 function audio(on=true){
   if(on)enabled=true;
   const playing=!!(enabled&&s.music&&!document.hidden&&performance.now()>mutedUntil);
   const level=[.07,.14,.23,.4,.65][s.volume];
   const key=[playing,s.custom,level].join('-');
   if(cache===key)return;
   cache=key;
   if(local){
     try{local.playTrack(playing,!!s.custom,Math.round(100*level));return}
     catch(err){console.error('Radio unavailable',err.message)}
   }
   if(!music){music=new Audio('audio/outfoxing.mp3');music.loop=true}
   music.volume=level;
   if(playing)music.play().catch(()=>{cache=''});else music.pause();
 }
 function radio(){
   panel(title('Radio')+'<div class="sheet"><div class="record"><i>♫</i><small>APPO FM　•　OFFLINE</small><h2>'+song()+'</h2>'+
    (s.custom?'':'<p>Kevin MacLeod</p>')+'</div><div class="row">'+btn('volume-down','−')+
    btn('radio-play',(s.music?'Ⅱ':'▶')+'　'+((s.volume+1)*20)+'%','play')+btn('volume-up','+')+'</div>'+
    btn('radio-built','01　Outfoxing the Fox',s.custom?'':'chosen')+
    (local?btn('radio-pick','＋　'+tr('Hitamo indirimbo muri telefone','Choose audio on this phone','Choisir un morceau sur le téléphone'))+
     (local.available()?btn('radio-local','02　'+tr('Indirimbo yanjye','My song','Ma chanson'),s.custom?'chosen':''):''):'')+
    '<p>'+tr('Indirimbo wahisemo iguma muri telefone yawe.','Your selection stays on your device.','Ton morceau reste sur ton appareil.')+'</p>'+
    '<small>Kevin MacLeod · incompetech.com · CC BY 4.0</small></div>'+btn('home','Menu','play'));
 }
 function station(k,v){
   if(k==='volume')s.volume=R.clamp(s.volume+(v==='up'?1:-1),0,4);
   else if(v==='play')s.music=!s.music;
   else if(v==='pick')return local?.pick();
   else if(v==='local'||v==='built'){s.custom=v==='local';s.music=true}
   mutedUntil=0;persist();audio();radio();
 }
 function audition(){mutedUntil=performance.now()+3270;audio();setTimeout(()=>audio(false),3340)}
 function works(){
   const desc=[
    tr('Fata umugenzi, umugeze aho ajya.','Pick up a passenger and drive to the destination.','Prends un client puis dépose-le.'),
    tr('Fata imizigo, uyijyane ahantu habiri.','Collect two parcels and make both deliveries.','Enlève les colis et effectue deux livraisons.'),
    tr('Hagarara kuri buri arrêt uko ari eshanu.','Serve all five bus stops in order.','Dessers les cinq arrêts.'),
    tr('Kurikira imodoka itukura. Yegere wacanye sirène.','Follow the red car closely with the siren on.','Suis la voiture rouge avec la sirène.'),
    tr('Nyura mu marembo 17 mu misozi.','Cross 17 mountain gates.','Franchis les 17 portes dans les collines.')];
   const content=R.work.ids.map((k,i)=>{
     const [name,pay,,,badge]=R.work.catalog[k];
     return btn('shift-'+k,'<span class="index10">'+(i+1)+'</span><div><small>'+badge+' · '+(s.workWins[i]||0)+' ✓</small><h3>'+name+'</h3><p>'+desc[i]+'</p></div><strong>+'+pay+'</strong>','card contract');
   }).join('');
   panel(title(tr('Akazi','Jobs','Missions'))+'<div class="sheet">'+
     btn('truck','<span>4×4　/　Off-road</span><strong>'+R.work.trucks[s.trailCar]+'　›</strong>','card truckChoice')+content+
     '<p>'+tr('Hagarara mu ruziga. Nirwuzura, ukomeze. Nurangiza utagonze, wongererwa ibiceri 25.','Stop in the ring and wait. Earn 25 extra coins for a clean run.','Attends dans le cercle. Un trajet propre rapporte 25 pièces de bonus.')+'</p></div>'+btn('home','Menu','play'));
 }
 function jobHud(g){
   const stop=g.hold>0;
   const left=g.limit?' · '+Math.max(0,Math.ceil(g.limit-g.t))+' s':'';
   const label=g.trail?'GATE':g.job==='police'?'GT 01':g.job==='taxi'?
    (g.stage?tr('Mugeze aho ajya','Drop off','Arrivée'):tr('Fata umugenzi','Pick up','Départ')):
    g.job==='bus'?'BUS · '+g.passengers:!g.stage?tr('Fata imizigo','Load','Charger'):tr('Tanga umuzigo','Deliver','Livrer');
   $('mission').textContent=label+'　'+(g.stage+1)+' / '+g.targets.length+left;
   $('street').textContent=g.goal.name;
   const met=Math.round(R.city.dist(g,g.goal));
   $('goal').textContent=met+' m · +'+g.estimate;
   if(g.job==='police'){
     $('guide').textContent=!g.siren?tr('Cana sirène','Turn siren on','Active la sirène'):stop?'▰ '+Math.floor(100*g.hold/1.6)+'%':tr('Kurikira GT 01 muri m 15','Stay within 15 m','Reste à moins de 15 m');
   }else if(g.trail){
     const turn=R.city.angle(R.city.heading(g,g.goal)-g.a);
     $('bearing').textContent=Math.abs(turn)<.19?'↑':turn>0?'→':'←';
     $('guide').textContent=g.rough>7?tr('Subira mu nzira','Return to trail','Rejoins la piste'):'';
   }else if(met<14)$('guide').textContent=stop?'▰ '+Math.floor(100*g.hold/1.1)+'%':tr('Kanda FERI uhagarare','Brake to stop','Freine');
 }
 function controls(urban,g){
   const foot=s.manualBox?'<div id="manual"><button data-act="downshift" aria-label="Shift down">−</button><button data-hold="clutch">CLUTCH</button><button data-act="upshift" aria-label="Shift up">+</button></div>':'';
   const rim=s.control===1?'<button id="rim" data-hold="rim" aria-label="Steering wheel"><svg viewBox="-50 -50 100 100"><circle r="44"/><path d="M-43 -6Q0 -17 43 -6L38 5 12 9 7 42H-7L-12 9 -38 5Z"/><circle r="14"/><path d="M-5 -44h10"/><text y="6" text-anchor="middle">A</text></svg></button>':'';
   return foot+rim+'<div id="tools10">'+btn('tune',bulb(),'','id="music10" aria-label="Music"')+
    btn('warning','△','','id="hazard" aria-label="Hazard lights"')+btn('highbeam','HI','','id="beam" aria-label="Headlights"')+
    (g.job==='police'?btn('siren','SOS','','id="siren" aria-label="Siren"'):'')+'</div>'+
    '<div id="console10" hidden></div>';
 }
 function update(g,tilt){
   $('reverse').textContent=g.reverse?'D':'R';
   $('reverse').classList.toggle('lit',g.reverse);
   if(s.manualBox&&!g.reverse&&(!g.city||['D','S'].includes(g.range)))$('gear').textContent=g.gear?'M'+g.gear:'N';
   $('hazard').classList.toggle('lit',!!g.hazard&&g.t%.66<.33);
   $('beam').classList.toggle('lit',!!g.high);
   $('beam').textContent=g.high?'HI':g.lights?'LO':'OFF';
   $('music10').textContent=bulb();if($('siren'))$('siren').classList.toggle('lit',g.siren);
   $('arrows').hidden=tilt||s.control===1;
   const console10=$('console10');
   console10.hidden=!g.inside;
   if(g.inside){
     const model=R.cars[g.model??s.car];
     console10.style.borderColor='#'+model[5].toString(16).padStart(6,'0');
     console10.textContent=(g.job?g.vehicleName:model[0])+'　·　'+(g.city?Math.round(g.nav.total)+' m':g.track[0])+(s.music?'　♫':'');
   }
   if(g.job)jobHud(g);
 }
 function finger(e){
   const el=$('rim');if(!el)return 0;
   const b=el.getBoundingClientRect();return Math.atan2(e.clientY-b.y-b.height/2,e.clientX-b.x-b.width/2);
 }
 function reset(){angle=spin=0;knob=null;if($('rim'))$('rim').style.transform=''}
 function roll(e){
   if(!knob||knob.id!==e.pointerId)return;
   let next=finger(e);
   spin=R.clamp(spin+R.city.angle(next-angle),-2.26,2.26);angle=next;
   if($('rim'))$('rim').style.transform='rotate('+spin+'rad)';
 }
 function start(e){angle=finger(e);knob={id:e.pointerId}}
 function end(e){if(knob?.id===e.pointerId)reset()}
 function hudAction(k,g,held){
   const stop=tr('Banza uhagarare','Stop first','Arrête-toi');
   if(k==='warning')g.hazard=!g.hazard;
   else if(k==='siren')g.siren=!g.siren;
   else if(k==='tune'){s.music=!s.music;persist();audio();say(s.music?'♫  '+song():'♫  OFF')}
   else if(k==='highbeam'){
     if(!g.lights){g.lights=true;g.high=false}
     else if(!g.high)g.high=true;
     else{g.high=false;g.lights=false}
   }else if(k==='upshift'||k==='downshift'){
     const r=R.work.gear(g,k==='upshift'?1:-1,held);
     if(r!=='ok')say(r==='fast'?tr('Gabanya umuvuduko','Slow down','Ralentis'):r==='drive'?'D':'CLUTCH +  /  −');
   }else if(k==='reverse'){
     if(!g.select(g.reverse?'D':'R'))say(stop);
     if($('ranges')){$('ranges').hidden=true;$('gearSwitch').setAttribute('aria-expanded','false')}
   }else return false;
   return true;
 }
 return {audio,radio,station,works,audition,controls,update,start,roll,end,reset,hudAction,turn:()=>spin/2.26};
};
})(RW);
