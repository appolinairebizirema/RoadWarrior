import {heldBrake} from './reverse.mjs';
export default function assemble(patch){
 patch('js/race.js',
   ["'appo_pc_10'","'appo_pc_11'"],
   ['density:1,mirrors:true','holdReverse:true,displaySize:1,preset:2,adaptive:true,density:1,mirrors:true'],
   ['s.density=clamp', 's.displaySize=clamp(s.displaySize|0,0,4);s.preset=clamp(s.preset|0,0,5);s.quality=Math.min(3,s.preset);s.density=clamp'],
   ['function gears(g,dt,i){',heldBrake.toString()+'\nfunction gears(g,dt,i){\n if(i.holdReverse||g.backAssist)return heldBrake(g,dt,i);'],
   ['   gears(this,dt,i);','   i=gears(this,dt,i);']);
 patch('js/city.js',["'appo_city_pc_10'","'appo_city_pc_11'"],['   R.gears(this,dt,i);','   i=R.gears(this,dt,i);']);
 patch('js/app.js',
   ['return {steer:steer||p.steer','return {holdReverse:true,steer:steer||p.steer'],
   ["function clear(){","function clear(){if(g)g.holdTime=0;"],
   [/V10 tutorial/g,'V11 tutorial'],[/Guide V10/g,'Guide V11'],[/Uko V10/g,'Uko V11'],['Appo · V10','Appo · V11'],['Kigali · 10.0','Kigali · 11.0'],[/10\.0 · Car Concept/g,'11.0 · Car Concept'],['Appo Kigali Rush 10.0','Appo Kigali Rush 11.0'],
   ["'10 · PC Edition'","'11 · PC Edition'"],
   ['Hagarara, ukande R hanyuma ufate W usubire inyuma.','Komeza gufata feri usubire inyuma. Nuyirekura, imodoka irahagarara.'],
   ['Stop, press R and hold W to reverse.','Keep braking after stopping to reverse. Release to stop.'],
   ['Arrête-toi, appuie sur R puis maintiens W pour reculer.','Maintiens le frein après l’arrêt pour reculer. Relâche pour arrêter.'],
   ["btnRow('quality','Graphics',['Low','Medium','High','Ultra'][s.quality])+",
   `btnRow('quality','Graphics',['Low','Medium','High','Ultra','Cinematic','Extreme'][s.preset])+
    btnRow('resolution','Resolution',['720p','900p','1080p','1440p','4K'][s.displaySize])+
    btnRow('adaptive',tr('Guhuza graphics na FPS','Adaptive resolution','Résolution adaptative'),on('adaptive'))+
    btnRow('holdReverse',tr('Fata feri usubire inyuma','Hold brake to reverse','Reculer en freinant'),on('holdReverse'))+`],
   ["if(k==='quality'){s.quality=(s.quality+1)%4;view.res=1;view.resize()}",`if(k==='quality'){
      s.preset=(s.preset+1)%6;s.quality=Math.min(s.preset,3);view.res=1;view.resize()
   }else if(k==='resolution'||k==='adaptive'||k==='holdReverse'){
      if(k==='resolution')s.displaySize=(s.displaySize+1)%5;else s[k]=!s[k];
      view.res=1;view.resize();
   }`],
   ["'twoWay','tilt','quality'","'twoWay','tilt','quality','resolution','adaptive','holdReverse'"],
   ["if(++samples>=12","if(!s.adaptive){totalDt=samples=0}else if(++samples>=12"],
   ["if(totalDt>3.3&&view.res>.71){view.res*=.85;view.resize()}",
    "if(totalDt>3.3&&view.res>.65){view.res=Math.max(.64,view.res*.85);view.resize()}else if(totalDt<1.45&&view.res<1){view.res=Math.min(1,view.res+.04);view.resize()}"]);
 patch('js/view.js', [/this\.renderer\.setPixelRatio\([^\n]+;/,
   'const height=[720,900,1080,1440,2160][this.s.displaySize];this.renderer.setPixelRatio(Math.min(height/h,(height*16/9)/w)*this.res);']);
}

import surfaces from './surfaces.mjs';
export function camera(patch){
 surfaces(patch);
 patch('js/view.js',
   ['this.resize();this.map(0);this.setCar(s.car);','this.effects=new R.LightRig(this);this.resize();this.map(0);this.setCar(s.car);'],
   ['this.weather.draw(this,z,y,menu);', 'this.effects.before(this,g,time,this.hero,cockpit);this.weather.draw(this,z,y,menu);'],
   ['this.renderer.render(this.scene,cam);','this.effects.lens.draw(this,g,time,garage);']);
 patch('js/cityview.js',
   ['v.weather.draw(v,g.z,y,false,g);','v.effects.before(v,g,t,hero,cockpit);v.weather.draw(v,g.z,y,false,g);'],
   ['v.renderer.render(v.scene,cam);','v.effects.lens.draw(v,g,t,false);']);
 patch('js/ridge.js',
   ['v.renderer.render(v.scene,cam);','v.effects.before(v,g,t,hero,cab);v.effects.lens.draw(v,g,t,false);']);
}

export function city(patch){
 patch('js/city.js',
   ["['Remera Dome',4,-68]","['Kigali Convention Centre',4,-68]"],
   ["['Central Parking',19,-153]",`['Central Parking',19,-153],
    ['BK Arena',4,-192],['Nyabugogo',-171,-4],['Kacyiru',108,52],
    ['Kigali International Airport',151,-228],['Rebero',-57,228]`]);
 patch('js/cityview.js',
   ['if(x===56&&z===-56&&i<0)continue;',`if(x===56&&z===-56&&i<0)continue;
   if((u===29&&v===-195)||(u===-139&&v>115)||(z===-56&&x===-168&&j>0)||(u===83&&z===56))continue;`],
   ['if(Math.abs(x)<=224&&Math.abs(z)<=224)buildingAt','if(!(x===56&&z===56)&&Math.abs(x)<=224&&Math.abs(z)<=224)buildingAt'],
   ['for(const p of places.slice(0,8)){','for(const p of places.filter(p=>p.id!==8)){'],
   ['const vertical=Math.abs(p.x%112)<10','const vertical=Math.abs(p.x-R.city.snap(p.x))<10'],
   ['place(p,x,z,i===0?half:(u>1)===(i===1)?0:P);',`place(p,x,z,i===0?half:(u>1)===(i===1)?0:P);
     if(i===0&&!f.walk)p.rotation.y+=Math.sin(g.t*3.7)*.75;`],
   ['place(o,p.x+(vert?1.9-q:1.2*i),p.z+(vert?1.13*i:1.9-q),P);',
    `const u=R.clamp((q-i*.15)*1.55,0,1);
       const door=g.job==='bus'?2.42:-.84;
       const x=p.x+(vert?3.9:1.17*i),z=p.z+(vert?1.17*i:3.9);
       const dx=g.x+Math.cos(g.a)*1.14+Math.sin(g.a)*door;
       const dz=g.z-Math.sin(g.a)*1.14+Math.cos(g.a)*door;
       place(o,x+(dx-x)*u,z+(dz-z)*u,Math.atan2(dx-x,dz-z),.38*u*u);
       o.visible=u<.99;
       o.userData.joints.forEach((b,n)=>b.rotation.x=q>0?Math.sin(t*16)*[.44,-.44,-.44,.44][n]:0);`]);
 patch('js/street.js',
   ["const large=kind==='bus'||kind==='truck',x=",`if(kind!=='bike'){
   const b=new R.Batch(),coach=kind==='bus'||kind==='truck';
   const headY=coach?2.04:1.04,headX=coach?-.54:-.4;
   // Head, torso and visor behind the windscreen.
   const z=kind==='bus'?-3.24:kind==='truck'?-2.49:-.06;
   b.leaf(0x314962,headX,headY-.27,z,.21,.27,.17);
   b.leaf(0x83523c,headX,headY,z,.118,.151,.122);
   b.leaf(0x201617,headX,headY+.105,z,.122,.073,.123);
   b.add(o,R.solid);
 }
 const large=kind==='bus'||kind==='truck',x=`],
   ["d.box(glass,side*1.155,2.07,-3.4+n*1.117,.018,.918,1.018);",`{
       const at=-3.4+n*1.117;
       d.box(glass,side*1.155,2.07,at,.018,.918,1.018);
       if(n%3!==2){
         d.leaf(0x122c39,side*1.164,1.829,at,.014,.21,.23);
         d.leaf(0x152936,side*1.167,2.103,at,.016,.164,.14);
       }
     }`],
   ["d.box(glass,0,1.99,-z-.069,2.085,bus?1.22:.73,.035);",`d.box(glass,0,1.99,-z-.069,2.085,bus?1.22:.73,.035);
 d.leaf(0x0c1c29,-.55,1.84,-z-.09,.29,.23,.025);
 d.leaf(0x121e28,-.55,2.109,-z-.09,.14,.15,.025);`]);
 patch('js/view.js',
   ['g.y<.02&&g.v>22','(g.y||0)<.03&&g.v>7'],
   ['const v=Math.min(1,g.v/64);','const v=Math.min(1,g.v/43);'],
   ['o.material.opacity=.105*v;', 'o.material.opacity=.17*v;']);
 patch('js/coachwork.js',[ "KIGALI  •  10","KIGALI  •  11"]);
 patch('js/optics.js',
   ['env.sunY.value=menu?.116:g?.s?.period===1?.42:.056+.31*(1-d);',`const phi=((g?.t||0)/178+.31)*Math.PI*2;
   env.sunX.value=menu?Math.atan(R.slope(0,t))-.114:g?.s?.period===0?Math.atan2(-Math.cos(phi)*.78-.32,.54):-.77;
   env.sunY.value=menu?.116:g?.s?.period===0?Math.max(-.21,.64*Math.sin(phi)):g?.s?.period===1?.68:g?.s?.period===3?-.18:.128;`],
   ['env.wet.value=g?.sky?', 'env.wet.value=g?.sky===5?.49:g?.sky?'],
   ['p+clouds(p*.65)*2.', 'p+clouds(p*.65+vec2(hours*.092,0.))*2.']);
 patch('js/work.js',
   ['g.wet=w===2||w===3','g.wet=w===2||w===3||w===5'],
   ['g.grip=g.wet?(w===3?.77:.88):1;','g.grip=w===5?.95:g.wet?(w===3?.77:.88):1;']);
 patch('js/race.js',['control:2,weather:4','control:2,weather:5']);
 patch('js/app.js',
   ["tr('Igihu','Fog','Brouillard')][s.weather]","tr('Igihu','Fog','Brouillard'),tr('Akavura','Drizzle','Bruine')][s.weather]"],
   ["(s.weather+1)%5","(s.weather+1)%6"]);
 patch('js/glass.js',
  ['const y=h*.662,arm=', 'const rate=g.sky===5?1.8:g.sky===3?6.33:4.35;const y=h*.662,arm='],
  ['Math.cos(t*4.35)','Math.cos(t*rate)'],
  ['if(p<y&&p>y-arm&&t*3%1<.7&&Math.abs(Math.atan2(p-y,x-w*.25)-a)<.38)continue;',`if(g.sky===5&&r>1.62)continue;
     const clean=[.17,.57].some(base=>{
       const x0=x-w*base,y0=p-y;
       const angle=Math.atan2(y0,x0);
       if(Math.hypot(x0,y0)>.88*arm||angle>-.102||angle< -2.362)return false;
       const phase=Math.acos(R.clamp(1+(angle+.102)/1.13,-1,1));
       const since=Math.min((t*rate+6.284-phase)%6.2832,(t*rate+phase)%6.2832);
       return since/rate<(g.sky===3?.28:.55)*(.82+u);
     });
     if(clean)continue;`]);
}
