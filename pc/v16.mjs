import fs from 'node:fs';
import path from 'node:path';
export default function build(game,pc){
 function patch(file,...pairs){
  const p=path.join(game,file);let s=fs.readFileSync(p,'utf8');
  for(const [a,b] of pairs){
   if(!s.includes(a))throw Error(file+' missing '+a);s=s.replaceAll(a,b);
  }
  fs.writeFileSync(p,s);
 }
 const code=['rides16','life16','streets16'];
 for(const f of code)fs.copyFileSync(path.join(pc,f+'.js'),path.join(game,'js',f+'.js'));
 fs.copyFileSync(path.join(pc,'life16.css'),path.join(game,'life16.css'));
 patch('index.html',['15.1 • Kigali Streets','16 • Real Life'],['</head>','<link rel="stylesheet" href="life16.css"></head>'],['<script defer src="js/app.js">',code.map(n=>'<script defer src="js/'+n+'.js"></script>').join('')+'<script defer src="js/app.js">']);
 patch('js/desktop.js',['V15.1','V16'],['F3 · Rwanda　 F4 · City　 Garage → M','AKAZI　 /　 TAXI · MOTO · BUS · DELIVERY']);
 patch('js/app.js',["if(k==='jobs'){page=", "if(k==='jobs')return R.life16.offers();if(k==='classicjobs'){page="],
 ["if(k==='open15'||", "if(k==='retry'&&g?.world15?.shift)R.life16.restart(g.world15.shift);if(k==='open15'||"],
 ["R.network15.start(g);return","R.network15.start(g);R.life16.take(g,view);return"],
 ["if(k==='quit'){\n   R.settle", "if(k==='quit'){\n   if(g.world15)R.life16.checkpoint(g.world15);R.settle"],
 ['R.live15.bind(', 'R.life16.bind(()=>({s,g,page,view,say,action,motion,snd}));R.live15.bind('],
 ['R.live15.hud(page,g);','R.live15.hud(page,g);R.life16.hud(page,g);'],
 ['const h=Object.values(pressed),p=pc.pad;', 'const h=Object.values(pressed),p=pc.pad,touch=R.life16.input();'],
 ["const throttle=keys.w","const throttle=touch.gas||keys.w"],["const pressure=keys.s","const pressure=touch.brake||keys.s"],
 ['steer:steer||p.steer','steer:steer||touch.steer||(s.tilt&&Math.abs(axis)>.08?axis:p.steer)'],
 ['(g.world15.cam+1)%6','(g.world15.cam+1)%(g.world15.shift?7:6)'],
 ['window.onBack=()=>{',`window.onBack=()=>{
   const dlg=document.querySelector('dialog[open]');if(dlg){if(dlg.id==='kigaliAtlas')dlg.querySelector('.closeMap').click();else if(dlg.oncancel)dlg.oncancel();else dlg.close();return true}`],
 ['V15 ','V16 '],['Guide V15','Guide V16'],['Appo · V15','Appo · V16'],['Rush 14.0','Rush 16.0']);
 patch('js/view.js',
 ['const visible=view.cabin.root.visible;',`if(g.world15){
       const {x,h,z,a}=g.world15,s=Math.sin(a),c=Math.cos(a);
       cam.position.set(x-s*2,h+1.46,z+c*2);
       cam.lookAt(x-s*16,h+1.05,z+c*16);
     }
     const visible=view.cabin.root.visible;`],['this.hero=R.contractCar?.','this.hero=mission?.life16?R.life16.ride(mission.life16):R.contractCar?.'],
 ['Math.min(height/h,(height*16/9)/w)','Math.min(height/h,(height*16/9)/w,window.mobile16?1.2:4)']);
 patch('js/live15.js',
 ['v.effects.lens.draw(v,g,t,false);',`v.effects.lens.draw(v,g,t,false);
 if(cab&&!hero.visible&&v.s.mirrors&&v.s.quality>0){
   if(!v.rear)v.rear=new R.RearMirror();
   v.rear.draw(v,g,t);
 }`],["'WHEEL','DRONE'","'WHEEL','DRONE','PASSENGER'"],
 ['[11,0,33,2,55]','[11,0,33,2,55],[7,0,2,4,60]'],
 ['list();drawMap(true);input.focus();', "if(m.shift){$('.goRoute').hidden=true;$('.spawnHere').hidden=true}list();drawMap(true);if(!window.mobile16)input.focus();"],
 ["if(k==='m')openMap(g);", "if(m.shift&&['tab','7'].includes(k))return;if(k==='m')openMap(g);"],
 ['(m.cam+1)%6','(m.cam+1)%(m.shift?7:6)'],
 ['R.district15(v,g);guide(v,m);','R.district15(v,g);guide(v,m);R.life16.street?.(v,g,t);'],
 ['v.effects.before(v,g,t,hero,cab);','if(m.shift)R.life16.animate(v,g,t);v.effects.before(v,g,t,hero,cab);'],
 ['R.live15={bind','R.live15={openMap,bind']);
 patch('js/network15.js',['if(m.replay||m.atlas)return;', 'if(m.replay||m.atlas)return;if(m.shift&&R.life16.step(g,dt))return;'],
 ['m.remaining<12','m.remaining<(m.shift?3:12)'],
 ['m.remaining>22','m.remaining>(m.shift?3.6:22)'],
 ['const yaw=g.steering','const yaw=(m.shift?.kind==="moto"?1.3:m.shift?.kind==="bus"?.72:1)*g.steering'],
 ['traffic(g,dt);','traffic(g,dt);R.life16?.drive?.(g,dt);'],
 ['e.braking=wait||','e.braking=wait||!!R.life16?.red?.(e,g,l)||']);
 patch('js/drive14.js',['if(mode8||','if(window.mobile16||mode8||']);
 patch('js/district15.js',
 ['tri(A,B,C);tri(A,C,D);',`tri(A,B,C);tri(A,C,D);
   if(e.kind===1&&len>16&&e.id%7===0){
     for(let k=0;k<8;k++)strip(len*.48-.45,len*.48+.45,-W+k*W/4,W/4,.089,k%2?0xffcd4d:0x2b2a2a);
   }
   if(e.dirt)strip(0,len,-W,W*2,.017,0x996a4d);`],
 ['for(let f=0;f<floors;f++){',`if(floors>=3){
         for(let f=1;f<floors;f+=2){
           b.box(0xc6b8a5,a+side*z*5.52,h+f*3.28+1,c-side*x*5.52,w*.82,.14,1.28,0,-angle+pi/2);
           b.box(0x334755,a+side*z*6.07,h+f*3.28+1.63,c-side*x*6.07,w*.82,.08,.1,0,-angle+pi/2);
         }
       }
       for(let f=0;f<floors;f++){`],['span=v.s.quality<2?2:3','span=window.mobile16&&v.s.quality===0?1:v.s.quality<2||window.mobile16?2:3'],
 ['b.add(u,R.solid);l.add(u,R.light);','R.life16?.landmark?.(u,i,b,l);b.add(u,R.solid);l.add(u,R.light);']);
}
