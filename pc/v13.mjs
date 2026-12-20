// Only operate on the desktop staging tree. Download once and verify the CC0 files.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
export default function build(game,pc){
 const base='https://dl.polyhaven.org/file/ph-assets/';
 const hashes={diff:'d1601354507b6c4a46aa741b9134f9f23f738596a2bdcd20792e50ca554018e0',rough:'62e0461c25fe1cb411abf8ef3afaf080e16bf96ef7fd2acd180e9867ce95aabd',nor_gl:'7b62b8f4eb9b365e403a06152e4fadaabf51b584b0a3bf9dbae28632edee5791',light:'5477b7dbb2aea4a6947cb36b96339c119f90bf36a03b039af3254b5e6a22896d'};
 const assets={};
 for(const [k,hash] of Object.entries(hashes)){
   const hdr=k==='light',name=k+(hdr?'.hdr':'.jpg');
   const url=base+(hdr?'HDRIs/hdr/1k/kloofendal_48d_partly_cloudy_1k.hdr':'Textures/jpg/4k/asphalt_02/asphalt_02_'+k+'_4k.jpg');
   const file=path.join(process.env.APPO_CACHE||path.join(game,'..','..','cache13'),name);
   fs.mkdirSync(path.dirname(file),{recursive:true});
   if(!fs.existsSync(file))execFileSync(process.platform==='win32'?'curl.exe':'curl',['-fsSL','--retry','2',url,'-o',file]);
   const bytes=fs.readFileSync(file);
   if(createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Check Poly Haven asset '+name);
   assets[k]=bytes.toString('base64');
 }
 fs.writeFileSync(path.join(game,'js/maps13.js'),'window.Maps13='+JSON.stringify(assets)+';');
 for(const f of ['routes13.js','drive13.js'])fs.copyFileSync(path.join(pc,f),path.join(game,'js',f));
 function edit(f,...pairs){
   const filename=path.join(game,f==='index'?f+'.html':'js/'+f+'.js');
   let s=fs.readFileSync(filename,'utf8').replaceAll('\r\n','\n');
   for(const [a,b] of pairs){let t=s.replace(a,b);if(t===s)throw Error(f+' missing '+a);s=t}
   fs.writeFileSync(filename,s);
 }
 edit('index',['Rush 12','Rush 13'],['<script defer src="js/race.js">',['maps13','routes13','drive13'].map(k=>'<script defer src="js/'+k+'.js"></script>').join('')+'$&']);
 edit('race',['appo_pc_12','appo_pc_13'],['const drivers=',"window.V13.install(tracks);\n$&"],['function roadX(z,t){','$&if(t.route13)return window.V13.bend(t.route13,z);']);
 edit('city',['appo_city_pc_12','appo_city_pc_13']);
 edit('desktop',['V12','V13'],['F4 · Routes　 F6 · Photo　 F7 · Weather','F3 · OSM　 F4 · City　 I · Photo']);
 edit('app',[/V12/g,'V13'],[/12\.0/g,'13.0'],['R.tour12.bind','V13.bind(()=>({s,page,g,view,action,say,persist}));$&'],
 ['pc.tick(now);','V13.hud(page,g);$&'],
 ['s.preset=(s.preset+1)%6;', '$&s.displaySize=[0,1,2,3,4,4][s.preset];'],
 ["'<button data-act=\"lid\">","'<button data-act=\"boot\">K · Boot</button><button data-act=\"lid\">"],
 ["if(k==='lid'||","if(k==='boot'){V13.boot();return} $&"]);
 edit('view',['this.wheel.rotation.z=-R.clamp','V13.driver(this,g);$&'],['R.coachwork(id,this.s);','(this.s.hd13&&R.concept(id,this.s))||R.coachwork(id,this.s);']);
 edit('coachwork',['if((start===k)!==rear){patch(skin,col,28,26,(x,t)=>hood(mix(start,end,x),2*t-1));continue}',`if((start===k)!==rear){
     const hinge=rear?n:k,cover=new R.Batch();
     u.boot=new T.Group();body.add(u.boot);u.boot.position.set(0,b,hinge);
     patch(cover,col,38,32,(x,t)=>{let [X,Y,Z]=hood(mix(start,end,x),2*t-1);return [X,Y-b,Z-hinge]});
     cover.add(u.boot,u.coat);
     dark.box(black,0,b-.22,(start+end)/2,1.68,.12,end-start);
     continue
   }`],['patch(lid,col,28,26','patch(lid,col,48,38'],['patch(move?ds:skin,col,Math.ceil((hi-lo)*32)+1,7','patch(move?ds:skin,col,Math.ceil((hi-lo)*52)+1,16']);
 edit('lighting',['R.tour12.update(v,g,t,hero);','$&V13.update(v,g,t,hero);']);
 edit('sound',['const m=engineMix(g,id);',`$&
     if(g.gear!==this.last13&&this.last13>0&&g.gas&&g.rpm>2400){
       this.note(107,38,.085,.065,'triangle');this.rush(0,.065,t);
     }
     this.last13=g.gear;`],['m.rpm/l.rpm','m.rpm*[.94,.81,.89,1.07,.68,1.13,.96,1.08,.85,.84,.79,.88][id]/l.rpm']);
 edit('optics',['const env={','const env={...V13.maps,'],['uniform sampler2D grain,ridge;','$& uniform sampler2D pano13;'],
 ['sky=mix(sky,moon',`vec3 hdr13=texture2D(pano13,vec2(.5+x*.159155,.5-asin(clamp(d.y,-1.,1.))*.31831)).rgb;
     sky=mix(sky,hdr13/(hdr13+.53),.62*smoothstep(.0,.18,h));
     $&`]);
 for(const f of ['cityview','optics'])edit(f,
 ['vec3 enrich(', 'uniform sampler2D rock13,normal13,rough13; uniform float ready13;\n$&'],
 ['return road*shadeAt(w)',`if(ready13>.5){
   vec2 st13=vec2(across,along)*.18;
   vec3 rgb=texture2D(rock13,st13).rgb;
   vec3 bump13=texture2D(normal13,st13).xyz*2.-1.;
   vec3 N13=normalize(vec3(bump13.x,bump13.z,-bump13.y));
   float gloss=1.-texture2D(rough13,st13).r;
   float spec13=pow(max(dot(N13,normalize(normalize(cameraPosition-w)+sunAxis)),0.),mix(12.,86.,water));
   road*=clamp(.48+rgb*1.28+.26*dot(N13,sunAxis),.52,1.54);
   road+=vec3(.96,.88,.71)*spec13*(gloss*.27+water*.82)*max(.0,sunAxis.y);
 }
 $&`]);
 edit('lens',['c=shoulder(c*(1.08+.14*night));',`
 if(level>=3.&&night<.95){
   vec4 sun13=proj*vec4(transpose(mat3(eye))*vec3(-.5,.77,-.37),1.);
   if(sun13.w>.12){
     vec2 src13=.5+.5*sun13.xy/sun13.w;
     float shafts=0.;
     for(int j=1;j<=10;j++){
       vec2 q=mix(p,src13,float(j)*.06);
       if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.))))shafts+=smoothstep(.997,1.,texture2D(depthMap,q).x);
     }
     c+=vec3(1.,.78,.45)*.018*shafts*exp(-2.7*length(src13-p))*(1.-night);
   }
 }
 c=max(vec3(0.),c*(.93+.17*night));
 c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);`]);
 edit('concept',['float fog=\x60',`float fog=\x60`.replace('float fog=',`vec2 cell13=local.xz*95.+local.y*37.;
     vec2 offset13=fract(cell13)-.5;
     float bead13=step(.78,fract(sin(dot(floor(cell13),vec2(4.16,71.23)))*1763.2))*(1.-smoothstep(.055,.19,length(offset13)));
     finish+=bead13*.24*rain13;
     float fog=`)],['uniform float rough12;','uniform float rough12,rain13;'],['rough12:{value:.175}','rain13:R.rig.surfaceWater,rough12:{value:.175}']);
 edit('citylife',["if(style==='arena'){",`if(style==='stadium'){
    a.put(new T.CylinderGeometry(24,19,11,72),blue,0,4,0,1,1,.78);
    for(let i=0;i<80;i++){
      const angle=i*pi/40,s=Math.sin(angle),c=Math.cos(angle);
      a.box(i%3?ivory:steel,22.4*s,5,17.6*c,.48,11,.56,.32,angle);
      a.box(ivory,21*s,10.6,16*c,2.1,.39,10,-.14,angle);
      l.box(i%8<4?0x2499ff:gold,24*s,9.45,18.86*c,1.82,.19,.16,0,angle);
    }
    for(const q of [-1,1])for(const k of [-1,1]){
      a.cyl(steel,q*18,10,k*13,.22,24);
      l.box(0xffffdc,q*18,21,k*13,4,1.4,.39);
    }
    label(root,title,0,6,18.8,18);
 }else if(style==='tower'){
    facade(18,17,13,0x315d73);
    for(const q of [-1,1]){
      a.box(steel,q*8.3,31,7,.87,63,1.2);
      l.box(mint,q*8.3,31,7.7,.15,60,.16);
    }
    a.cyl(steel,0,62,0,.19,14);l.cyl(0xff2424,0,69,0,.3,.8);
    label(root,title,0,54,7.4,16);
 }else $&`],
 ['const buildings=[',"$&landmark(parent,'AMAHORO STADIUM',78,-252,0,'stadium'),landmark(parent,'KIGALI CITY TOWER',-54,54,0,'tower'),"]);
 edit('cityview',['if(!(x===56&&z===56)','if(!(x===-56&&z===56)&&!(x===56&&z===56)']);
 edit('street',['d.box(ink,0,.713,.35,.44,.155,.79);',`$&
 d.leaf(0x135997,0,1.185,.393,.28,.448,.21,-.06);
 d.leaf(0xf3481f,0,1.668,.359,.205,.223,.203);
 d.box(ink,0,1.69,.196,.314,.113,.09);
 for(const q of [-1,1]){
   d.box(0x233042,q*.245,.653,.414,.117,.52,.16,.14);
   d.box(0x135997,q*.25,1.14,.168,.118,.13,.394,-.43);
   l.box(0xffd53a,q*.222,1.213,.47,.068,.06,.16);
 }`]);
 edit('city',['[180,122,95]','[180,108,68]']);
 edit('tour12',["orbit={a:","document.getElementById('osm13')?.setAttribute('hidden','');$&"],
 ["if(saveNext){","if(saveNext){"+"\n   // Export the WebGL canvas before its drawing buffer is discarded."],
 ["link.href=v.renderer.domElement.toDataURL();link.click();","link.href=v.renderer.domElement.toDataURL();document.body.append(link);link.click();link.remove();"]);
 edit('app',["let html=title('Garage')","let html=title('Garage · J = GLB')"]);
 edit('view',['this.assignment=mission;', 'if(this.carId!==id)this.s.hd13=false;$&']);
 edit('models',['float highlight=pow',`#ifndef GLAZING
   vec2 fiber13=vec2(P.x+P.z,P.y)*155.;
   float weave13=mod(floor(fiber13.x)+floor(fiber13.y),2.);
   finish+=vec3(.026*weave13*(1.-smoothstep(.015,.065,length(base)))*(1.-smoothstep(3.,6.,distance(P,cameraPosition))));
   #endif
   $&`]);
 fs.appendFileSync(path.join(game,'pc.css'),`
.desktop .garageTools{flex-wrap:wrap;bottom:3vh;gap:5px;right:48%;left:1%}
.desktop .garageTools button{font:600 clamp(11px,1vw,15px) system-ui;padding:6px 9px;min-height:32px;white-space:nowrap}
.desktop .garage header h2{font-size:clamp(18px,2.5vw,39px)}
.hd13 .garageTools :is([data-act=lid],[data-act=pane],[data-act=boot]){display:none}
`);
}
