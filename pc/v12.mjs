// Upgrade only staged desktop assets. Keep Android and older saves independent.
import fs from 'node:fs';
import path from 'node:path';
export default function upgrade(game,pc){
 function edit(file,...rules){
   const dest=path.join(game,file);
   let s=fs.readFileSync(dest,'utf8').replaceAll('\r\n','\n');
   for(const [a,b] of rules){
     const next=s.replace(a,b);
     if(s===next)throw Error(file+' missing '+a);
     s=next;
   }
   fs.writeFileSync(dest,s);
 }
 fs.copyFileSync(path.join(pc,'tour12.js'),path.join(game,'js/tour12.js'));
 edit('index.html',['Rush 11','Rush 12'],['<script defer src="js/app.js">','<script defer src="js/tour12.js"></script>$&']);
 edit('js/desktop.js',['V11','V12'],['<div class="pcAccent">','<small>F4 · Routes　 F6 · Photo　 F7 · Weather</small>$&']);
 edit('js/race.js',['appo_pc_11','appo_pc_12'],
 ['let i=t[7];return','let i=t[7];if(i>=2&&i<=4)return [0,0,32,22,12][i]*Math.sin(phaseAt(z,t,.009+i*.0008))+[0,0,10,7,5][i]*Math.sin(phaseAt(z,t,.024)+i);return'],
 ['function roadY(z,t){return','function roadY(z,t){if(t[7]>=2&&t[7]<=4)return [0,0,8.4,5.6,2.1][t[7]]*Math.sin(phaseAt(z,t,.013))+1.35*Math.sin(phaseAt(z,t,.033)+t[7]);return'],
 ['plate:\'APPO\'',"plate:'RAG 012 A'"],
 [/const cars=\[[\s\S]*?\];/,`const cars=[
 ['Nissan GT-R NISMO',0,56,136,11,0x3995eb],['Land Cruiser GR Sport',0,44,205,8,0xd9caba],
 ['Mercedes-Maybach S 680',0,50,167,10,0x284366],['Porsche 911 GT3 RS',0,60,125,13,0x98e038],
 ['Hiace Dakar Edition',0,36,154,7,0xf2f1e7],['Lamborghini Revuelto',0,66,128,12,0xff790d],
 ['BMW M5 CS',0,57,144,11,0x169679],['Ferrari SF90 XX',0,63,122,13,0xe61932],
 ['Bugatti Chiron Super Sport',0,69,160,11,0x216af6],['Range Rover Sport SV',0,47,184,9,0x617461],
 ['Cullinan Black Badge',0,48,192,9,0x442153],['AMG G 63 4x4²',0,48,196,10,0x344553]
];`],["'Nyungwe'","'Kigali – Musanze'"],["'Kivu','lake'","'Kigali – Muhanga','forest'"],["'Nairobi','city'","'Kigali – Rwamagana','forest'"],
 ['const roll=clamp(g.vx','const roll=clamp((g.car?.[4] ? 11/g.car[4] : 1)*g.vx']);
 edit('js/city.js',['appo_city_pc_11','appo_city_pc_12'],["['Rebero',-57,228]","$&,['Remera',112,-112],['Kimihurura',0,-112],['Downtown',-31,-4]"],
 ['sport?11.5:9','(sport?11.5:9)*this.car[4]/11'],
 ['this.t+=dt;this.saveIn','R.tour12.road(this,dt);this.t+=dt;this.saveIn']);
 edit('js/view.js',[/   if\(this.s.detail&&!this.carReady\)[\s\S]*?return false\}\);/,''],
 [/\(id>=6&&R.coachwork[\s\S]*?R.car\(id%6,this.s\)\);/,'R.coachwork(id,this.s);'],
 [/\[0,5,8\]/g,'[5]']);
 edit('js/concept.js',['const uniforms={...R.rig','const uniforms={rough12:{value:.175},...R.rig'],
 ['const m=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,defines:',"const m=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:'uniform float rough12;\\n'+fragmentShader.replace('float a=.175;','float a=clamp(rough12+.14*mud+.1*wear,.09,.55);'),defines:"]);
 edit('js/coachwork.js',
 ['function make(id,s,jeep=false){',`function make(model,s,jeep=false){
 const id=[6,9,10,7,9,8,6,7,8,9,10,11][model];
 const shapes=[
 [2.355,.95,.98,1.37,-1.24,-.42,.49,1.56,1.39,1.01],
 [2.49,.995,1.24,1.94,-1.23,-.72,1.94,2.31,1.43,1.21],
 [2.64,.975,1.06,1.51,-1.31,-.51,.99,1.77,1.61,1.045],
 [2.286,.955,.86,1.296,-1.31,-.45,.41,1.85,1.25,.98],
 [2.66,.965,1.21,2.18,-2.26,-1.68,2.39,2.58,1.61,1.04],
 [2.47,1.03,.88,1.18,-1.56,-.45,.56,1.72,1.39,1.035],
 [2.51,.981,1.01,1.47,-1.24,-.47,.81,1.65,1.5,1.02],
 null,null,null,[2.67,1.028,1.25,1.84,-1.34,-.7,1.84,2.4,1.65,1.16]
 ];`],[':profiles[id-6],suv=id===9',':(shapes[model]||profiles[id-6]),suv=model===10||id===9'],
 ['R.cars[id][5]','R.cars[model][5]'],
 ['for(const [start,end] of [[-l,n],[k,l]])patch(skin,col,28,26,(x,t)=>hood(mix(start,end,x),2*t-1));',`
 const rear=[3,5,7,8].includes(model);
 for(const [start,end] of [[-l,n],[k,l]]){
   if((start===k)!==rear){patch(skin,col,28,26,(x,t)=>hood(mix(start,end,x),2*t-1));continue}
   const hinge=rear?k:n;
   u.lid=new T.Group();body.add(u.lid);u.lid.position.set(0,b,hinge);u.rear=rear;
   const lid=new R.Batch();
   patch(lid,col,28,26,(x,t)=>{const [X,Y,Z]=hood(mix(start,end,x),2*t-1);return [X,Y-b,Z-hinge]});
   lid.add(u.lid,u.coat);
   R.tour12.engine(body,model,b,start,end);
 }
 u.windows=[];R.tour12.trim(body,model,w,b,h,l,col);`],
 ['dg.add(door,u.glass);','u.windows.push(dg.add(door,u.glass));']);
 edit('js/optics.js',[/const rng=R.random\(9701\)[\s\S]*?new T.DataTexture\(pixels,256,256\);/,`
 const size=R.load().quality>=2?4096:512;
 const pixels=new Uint8Array(size*size*4);
 let state=9701;
 for(let i=0;i<pixels.length;i+=4){
   state=(Math.imul(1664525,state)+1013904223)>>>0;
   pixels[i]=state;pixels[i+1]=state>>>8;pixels[i+2]=state>>>16;pixels[i+3]=state>>>24;
 }
 const grain=new T.DataTexture(pixels,size,size);`],['lane*.24','lane*.024'],['grain.needsUpdate=true','grain.anisotropy=4;grain.needsUpdate=true']);
 edit('js/cityview.js',['grain,p*.173','grain,p*.018']);
 edit('js/app.js',[/V11/g,'V12'],[/11\.0/g,'12.0'],
 [/\['McLaren · V8'.*?\]\[selected\]/,"['GT-R · V6','Land Cruiser · V6','Maybach · V12','GT3 RS · Flat 6','Hiace · I4','Revuelto · V12','M5 · V8','SF90 · V8','Chiron · W16','Sport · V8','Cullinan · V12','G 63 · V8'][selected]"],
 ["btn('listen',","'<button data-act=\"lid\">B · Engine</button><button data-act=\"pane\">N · Glass</button>'+btn('listen',"],
 ["if(k==='doors'){","if(k==='lid'||k==='pane'){R.tour12.toggle(k);return}\n $&"],
 ['function frame(now){',`R.tour12.bind(()=>({view,g,s,page,say,snd,persist,action}));
 $&
 if(R.tour12.photo(now)){last=now;requestAnimationFrame(frame);return}`]);
 edit('js/lighting.js',['R.detailPC?.','R.tour12.update(v,g,t,hero);R.detailPC?.']);
}
