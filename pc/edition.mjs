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
   [/V10/g,'V11'],[/10\.0 · Car Concept/g,'11.0 · Car Concept'],['Appo Kigali Rush 10.0','Appo Kigali Rush 11.0'],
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
