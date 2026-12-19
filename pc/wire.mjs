// Desktop binding for the tagged V10 game. build.mjs refuses unrecognised source.
export default function wire(patch){
 patch('js/race.js',
   ['lang:0,quality:2','density:1,mirrors:true,lang:0,quality:2'],
   ["s.fps=data.fps===30?30:60;","s.fps=[30,60,120].includes(data.fps)?data.fps:60;s.density=clamp(s.density|0,0,2);s.control=2;s.custom=false;"],
   ["localStorage.getItem(key)||localStorage.getItem('roadwarrior_v1')","localStorage.getItem(key)"],
   ['this.next+=Math.max(44,55-this.level*2)+r()*14;', 'this.next+=(Math.max(44,55-this.level*2)+r()*14)*(["online","career"].includes(this.mode)?1:[1,.78,.61][this.s.density]);'],
   ['this.oppositeNext+=54+r()*18;', 'this.oppositeNext+=(54+r()*18)*(["online","career"].includes(this.mode)?1:[1,.78,.61][this.s.density]);'],
   ['power*(this.ratio||1)','power*(i.throttle??1)*(this.ratio||1)'],
   ['(this.skid?15:36)*(this.grip||1)','(this.skid?15:36)*(i.hand?1:i.pressure??1)*(this.grip||1)']);
 patch('js/city.js',
   ['Math.ceil(p.length/180)','Math.ceil(p.length/([180,122,95][mode==="roam"||mode==="taxi"?s.density:0]))'],
   ['this.braking?-18*(this.grip||1)','this.braking?-18*(i.pressure??1)*(this.grip||1)'],
   ['this.gas?power:-2.7','this.gas?power*(i.throttle??1):-2.7']);
 patch('js/view.js',
   ['new T.WebGLRenderTarget(284,80)','new T.WebGLRenderTarget(568,160)'],
   ['Math.min(.46,.245/view.camera.aspect)','Math.min(.37,.45/view.camera.aspect)'],
   ['this.quad.position.y=.623','this.quad.position.y=.805'],
   ['Math.min(devicePixelRatio,[.92,1.46,1.9,2.34][this.s.quality])*this.res',
    'Math.min([.80,1,1.48,2][this.s.quality],Math.max(devicePixelRatio,[.8,1,1,1.25][this.s.quality]),Math.sqrt(7500000/(w*h)))*this.res'],
   ['if(cockpit&&g&&quality>0&&this.res>.72)','if(cockpit&&g&&this.s.mirrors&&quality>0)'],
   ['if(time-this.last>.095||g.z<this.lastZ)','if(time-this.last>(view.res<=.72?.24:.061)||g.z<this.lastZ)'],
   ['wide?(garage?6.1:6.8)','wide?(garage?6.1:Math.max(5.72,8.9/cam.aspect))'],
   ['garage?d*cam.aspect*.19:-d*cam.aspect*.14','garage?d*cam.aspect*.19:d*cam.aspect*(cam.aspect<1.4?.18:.146)']);
 patch('js/cityview.js',['cockpit&&q&&v.res>.72','cockpit&&q&&v.s.mirrors'],
   ['[105,148,181,212][q]','[105,148,204,268][q]']);
 patch('js/ridge.js',['cab&&v.s.quality&&v.res>.72','cab&&v.s.quality&&v.s.mirrors']);
 patch('js/glass.js',['new T.WebGLRenderTarget(146,70)','new T.WebGLRenderTarget(328,158)'],
   ['wide?.119:.181','wide?.157:.181'],['v.s.quality===1?.105:.067','v.res<=.72?.16:v.s.quality===1?.105:.054']);
 patch('js/optics.js',['[0,180,260,386][q]','[0,180,455,680][q]']);
 patch('js/real.js',[/const \$=id=>document\.getElementById\(id\),local=[\s\S]*?(?= function works\(\))/,
   `const $=id=>document.getElementById(id);
 let angle=0,knob,spin=0;
 const {audio,song,radio,station,audition,bulb}=R.deck({s,tr,btn,title,panel,persist,say});
`],
   ['if(g.job)jobHud(g);','if(g.job)jobHud(g);R.pcHud(g);']);
 patch('js/app.js',
   [/window\.rushSong=ok=>\{[\s\S]*?\n\};/,`const pc=R.desktop({s,real,btn,icon,tr,say,persist,balance,rank,action,pause,
   screen:()=>page,game:()=>g,reset:()=>clear(),readKeys:()=>keys});
 s.control=2;s.tilt=false;s.custom=false;`],
   [/   let track=R.tracks\[mapId\(\)\];[\s\S]*?(?=\n \}else if\(p==='events'\))/, `   panel(pc.home(cityOn,cityMode,cityName(cityMode),mName(mode),R.tracks[mapId()][0]),'pcHome');`],
   ["btnRow('control',tr('Kuyobora','Steering','Direction'),[wheel?'Tilt':'Auto · ◀ ▶','Volant','◀　▶'][s.control])+",
    `btnRow('bindings',tr('Uko utwara','Controls','Commandes'),'Keyboard / Gamepad')+
    btnRow('density',tr('Ubwinshi bw’imodoka','Traffic density','Densité'),[tr('Bisanzwe','Normal','Normale'),tr('Nyinshi','Busy','Élevée'),tr('Nyinshi cyane','Rush hour','Heure de pointe')][s.density])+
    btnRow('mirrors',tr('Indorerwamo','Mirrors','Rétroviseurs'),s.mirrors?'ON':'OFF')+`],
   ["<a href=\"classic.html\">Appo Classic · 2D</a>",""],
   ["if(k==='jobs'){",`if(pc.command(k,v,offset))return;
 if(k==='jobs'){`],
   ["if(k==='fps')s.fps=s.fps===60?30:60;","if(k==='fps')s.fps=({30:60,60:120,120:30})[s.fps];"],
   ["real.hudAction(k,g,keys.q||","real.hudAction(k,g,pc.pad.clutch||keys.q||"],
   ["real.controls(urban,g)+","pc.strip(urban)+real.controls(urban,g)+"],
   ["Musimburane kuri telefone imwe","Musimburane kuri PC imwe"],
   ["Take turns on this phone","Take turns on this PC"],["Kuri iyi telefone","Kuri iyi PC"],
   [/ \['10 · Real Drive',[^\n]+/, " ['10 · PC Edition',tr('Kanda F1 urebe uko ukoresha keyboard na gamepad. F yagura ecran.','F1 shows keyboard and gamepad controls. F toggles fullscreen.','F1 affiche les commandes. F active le plein écran.')],"],
   [/ \['01 · '\+tr\('Gutwara',[^\n]+/," ['01 · '+tr('Gutwara','Drive','Conduire'),tr('W ni gazi, S ni feri, A na D ni ukuyobora. Hagarara, ukande R hanyuma ufate W usubire inyuma.','W for gas, S for brake, A and D to steer. Stop, press R and hold W to reverse.','Accélère avec W, freine avec S. A et D pour tourner. Arrête-toi, appuie sur R puis maintiens W pour reculer.')],"],
   ["if(page!=='play'&&!$('wind').hidden)","pc.drawn(now);\n if(page!=='play'&&!$('wind').hidden)"],
   [/Kanda D uhitemo vitesi\.[^\n]+?(?='\)\+'<\/p>)/,
     "G ihitamo vitesi, Space ni feri y’intoki, U ikwereka Lake Fuel kuri GPS.','G selects gears, Space is the handbrake and U routes to Lake Fuel.','G pour les rapports, Espace pour le frein à main, U pour trouver Lake Fuel."],
   [/ \['02 · R \/ D',[^\n]+/, " ['02 · R / D',tr('R ihindura icyerekezo wahagaze. Mu mujyi kanda G, ukoreshe ← na →, wemeze na Enter.','At rest press R to change direction. In the city press G, choose with ← or →, then press Enter.','À l’arrêt, R inverse le sens. En ville utilise G, puis ← ou → et Entrée.')],"],
   [/ \}else if\(p==='help'\)\{\n[^\n]+/, ""],
   [/ modal\('<h2>Appo Kigali Rush<\/h2><p>WebGL 3D [^\n]+/,
     " modal('<h2>Appo Kigali Rush · PC</h2><p>'+tr('WebGL ntiyafungutse. Reba ko graphics acceleration ikora, wongere ufungure Play.html muri Chrome cyangwa Edge.','WebGL is unavailable. Check graphics acceleration and reopen Play.html in Chrome or Edge.','WebGL indisponible. Vérifie l’accélération graphique et ouvre Play.html dans Chrome ou Edge.')+'</p>');"],
   ["Kanda START ucane moteri','Tap START to run the engine','Appuie sur START pour démarrer","Kanda E ucane moteri','Press E to start the engine','Appuie sur E pour démarrer"],
   ["Kanda R hejuru ya FERI. Fata GAZI.','Switch D → R, hold GAS','Choisis R, maintiens GAZ","Kanda R ufate W.','Press R and hold W','Appuie sur R et maintiens W"],
   [/function controls\(\)\{[\s\S]*?\n\}/,`function controls(){
 const h=Object.values(pressed),p=pc.pad;
 const steer=(keys.arrowright||keys.d||h.includes('right')?1:0)-(keys.arrowleft||keys.a||h.includes('left')?1:0);
 const throttle=keys.w||keys.arrowup||h.includes('gas')?1:p.gas;
 const pressure=keys.s||keys.arrowdown||h.includes('brake')?1:p.brake;
 return {steer:steer||p.steer,clutch:!!(keys.q||p.clutch),hand:!!(keys[' ']||p.hand),
   horn:!!(keys.h||p.horn),gas:throttle>0,brake:pressure>0,throttle,pressure,
   boost:!!(keys.shift||p.boost),fire:!!(keys.x||p.fire||h.includes('fire'))};
}`],
   ["function frame(now){","function frame(now){\n pc.tick(now);"],
   ["g.horn=!!(keys.h||","g.horn=!!(keys.h||pc.pad.horn||"],
   [/window\.addEventListener\('keydown',e=>\{[\s\S]*?(?=window\.addEventListener\('blur')/,"pc.listen();\n"],
   ["window.addEventListener('blur',()=>{clear();pause()});","window.addEventListener('blur',()=>{pc.resetPad();clear();pause()});"],
   [/'Fata GAZI • Koresha imyambi','Hold GAS • Use arrows','Maintiens GAZ • Utilise les flèches'/g,"'W cyangwa ↑   •   A / D','W or ↑   •   A / D','W ou ↑   •   A / D'"]);
}

