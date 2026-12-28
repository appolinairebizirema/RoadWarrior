import lighting from './light14.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assets from './assets14.mjs';
export default function build(game,pc,prepared=false){
 if(!prepared)assets(game,pc);
 const names=['Nissan GT-R','Toyota Land Cruiser','BMW M5','Porsche 911','Mercedes-Benz G 63','Audi R8','BMW M4','Ferrari 458','Tesla Model S','BMW X6','Range Rover Sport','Jeep Wrangler'];
 for(const f of ['drive14.js','heights14.js'])fs.copyFileSync(path.join(pc,f),path.join(game,'js',f));
 fs.appendFileSync(path.join(game,'js/drive14.js'),'\nV14.names='+JSON.stringify(names)+';\n');
 function edit(file,...rules){
   const f=path.join(game,file==='index'?'index.html':'js/'+file+'.js');
   let s=fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
   for(const [a,b] of rules){const next=s.replace(a,b);if(next===s)throw Error(file+' missing '+a);s=next}
   fs.writeFileSync(f,s);
 }
 edit('index',['Rush 13','Rush 14 • Reality Edition'],['<script defer src="js/race.js">','<script defer src="js/heights14.js"></script><script defer src="js/drive14.js"></script>$&']);
 edit('desktop',['V13','V14'],['F3 · OSM　 F4 · City　 I · Photo','F3 · Rwanda　 F4 · City　 Garage → M']);
 edit('race',['appo_pc_13','appo_pc_14'],['function roadY(z,t){','$&if(t.route13)return V14.altitude(z,t)-Heights14[t[7]-9][0];'],
 ['const top=this.reverse?', 'V14.drive(this,dt,i);if(this.abs14)this.skid=false; $&']);
 edit('city',['appo_city_pc_13','appo_city_pc_14'],['let max=this.reverse?', 'V14.drive(this,dt,i); $&'],
 ['e.cool-=dt;',`if(g.mode==='roam'){
     const busy=(g.t%178<28||Math.abs(g.t%178-105)<19);
     if(busy&&Math.abs(e.x)<175)target*=.72;
     if(g.hurt>.12&&dist(e,g)<14)target=0;
   }
   $&`]);
 edit('view',['const offset=ride?',`const travel=ride?.travel14?.[(w.x>0?2:0)+(w.z>0?1:0)]||0;
 const offset=ride?travel+`],['if(this.carId!==id)this.s.hd13=false;', 'if(this.carId!==id)this.s.hd13=this.s.mint14=false;if(R.life16?.wallet?.parts29?.[id]?.style32){this.s.mint14=true;this.s.hd13=false;}'],['(this.s.hd13&&R.concept','(this.s.mint14&&V14.car(id,this.s))||$&']);
 edit('app',[/V13 tutorial/g,'V14 tutorial'],[/Uko V13/g,'Uko V14'],[/Guide V13/g,'Guide V14'],[/Appo · V13/g,'Appo · V14'],[/13\.0/g,'14.0'],
 ['V13.bind(', 'V14.bind(()=>({s,page,g,view,say}));$&'],['V13.hud(page,g);','$&V14.hud(page,g);'],
 ["Garage · J = GLB","Garage · Reality"],['<button data-act="boot">','<button data-act="mint">M · GLB</button>$&'],
 ["if(k==='boot')","if(k==='mint')return V14.toggle();$&"]);
 edit('drive13',['.garage header h2','.garage header .center h2'],['if(!s.hd13){','s.mint14=false;$&'],["const name=s.hd13?",'const name=s.mint14?(view.hero?.userData?.body?.userData?.style32?RW.styles32[view.hero.userData.body.userData.style32]:V14.names[view.carId]):s.hd13?'],
 ["'N ↑     © OpenStreetMap contributors'","'↑ N  •  '+Math.round(V14.altitude(g.z,g.track))+' m   © OpenStreetMap contributors'"]);
 edit('landscape',['bulbs.finish(group,bulbMat);return group;', 'bulbs.finish(group,bulbMat);if(t.route13)V14.verge(group,t,start);return group;']);
 edit('lighting',['V13.update(v,g,t,hero);','$&V14.setup(v,g,t,hero,cockpit);'],['U.surfaceWater.value=g?.wet?(g.sky===3?1:.72):0;', 'U.surfaceWater.value=g?.water14??(g?.wet?.8:0);']);
 edit('optics',['if(g?.sky===4){fog.far','if(g?.water14!=null)env.wet.value=Math.max(.03,g.water14);$&'],
 ['sky+=vec3(.45,.6,.78)*flash;',`float arc14=length(vec2(d.x,d.y+.22));
     sky+=vec3(.88,.67,.92)*(.06+.06*cos(arc14*340.))*smoothstep(.71,.74,arc14)*(1.-smoothstep(.74,.77,arc14))*smoothstep(.0,.2,h)*(1.-dusk)*max(0.,sin(hours*.035-1.));
     $&`]);
 for(const f of ['cityview','optics'])edit(f,['vec3 rgb=texture2D(rock13,st13).rgb;',`vec3 ray14=normalize(cameraPosition-w);
   float relief14=texture2D(rough13,st13).r-.5;
   st13+=.006*relief14*ray14.xz/max(.34,abs(ray14.y));
   $&`]);
 edit('lens',['vec3 glow=vec3(0.),','vec3 bounce14=vec3(0.);vec3 glow=vec3(0.),'],
 ['glow+=max(vec3(0.),light-.68);',`if(level>=3.)bounce14+=light*max(0.,dot(n,diff)/max(l,.001))*(1.-smoothstep(.01,1.7,l));$&`],
 ['c*=1.-min(.41,.95*ao/samples);','$&c+=bounce14*.22/samples;'],
 ['c=max(vec3(0.),c*(.93+.17*night));',`float center14=dot(scene(vec2(.5,.49))+scene(vec2(.34,.58))+scene(vec2(.66,.58)),vec3(.2126,.7152,.0722))*.333;
 c*=clamp(1.07-.26*center14,.78,1.08);
 $&`]);
 edit('view',['o.traverse(x=>{if(x.geometry)',"o.traverse(x=>{if(x.name==='route14'){x.material.map.dispose();x.material.dispose()}if(x.geometry)"],['o.traverse(v=>{if(v.geometry)',"o.traverse(v=>{if(v.name==='route14'){v.material.map.dispose();v.material.dispose()}if(v.geometry)"]);
 edit('city',["['Downtown',-31,-4]","$&,['Gisozi',-112,211],['Amahoro Stadium',78,-224]"]);
 edit('citylife',["const buildings=[","$&landmark(parent,'GISOZI',-134,245,Math.PI,'lookout'),"]);
 edit('optics',['uniform float dusk,hours,sunX','uniform float surfaceWater;uniform float dusk,hours,sunX'],['max(0.,sin(hours*.035-1.))','smoothstep(.08,.38,surfaceWater)*(1.-smoothstep(.46,.7,surfaceWater))']);
 edit('landscape',["const style=t[1],urban=", "const town14=t.route13&&t[7]>=14&&(start<2750||start>t[6]-1500);const style=town14?'city':t[1],urban="]);
 edit('work',['automatic[Math.floor(t/37)%6]','automatic[(Math.floor(t/37)+(g.track?.route13?Math.floor(g.z/3250):0))%6]']);
 edit('glass',['g.sky===3?6.33:4.35','g.sky===3?6.33:3.5+Math.min(1.8,g.v*.042)']);
 lighting(edit);
 fs.appendFileSync(path.join(game,'pc.css'),`
.mint14 .garageTools :is([data-act=boot],[data-act=lid],[data-act=pane],[data-act=doors]){display:none}
.mint14 [data-act=mint]{color:#051824;background:#69f7d3}
.desktop .garage header h2{font-size:clamp(16px,2vw,33px)}
.still #telemetry14{display:none}
@media(max-height:460px) and (min-aspect-ratio:6/5){
 .desktop .launchPC{transform:translateY(-50%) scale(.73);transform-origin:center right;top:54%}
 .desktop .pcCaption{bottom:15%}.desktop .pcCaption small{font-size:9px}
 .desktop .pcTop{transform:scale(.82);transform-origin:top left;width:112%}
 .pcFoot small,.pcEyebrow{display:none}
}
`);
}
