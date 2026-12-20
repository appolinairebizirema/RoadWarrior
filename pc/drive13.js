// Appo desktop edition. The OSM line stays in map coordinates for navigation.
// Unroll tight turns to suit the forward-only road mesh and collision system.
(function(T){
'use strict';
const names=['Airport → Remera','Remera → Kimironko','Kimihurura → Kacyiru','Nyabugogo → Downtown','Nyamirambo → Rebero','Kigali → Musanze','Kigali → Muhanga','Kigali → Rwamagana'];
let state,panel,nav,bootOpen=false;
function panorama(raw){
 const data=atob(raw),rgb=new Uint16Array(1024*512*4),line=new Uint8Array(4096);
 let n=data.indexOf('+X 1024\n')+8;
 for(let y=0;y<512;y++){
   n+=4;
   for(let ch=0;ch<4;ch++){
     let x=0;
     while(x<1024){
       let count=data.charCodeAt(n++);
       if(!count)throw Error('Invalid RGBE scanline');
       if(count>128){count-=128;line.fill(data.charCodeAt(n++),ch*1024+x,ch*1024+x+count);x+=count}
       else for(let j=0;j<count;j++)line[ch*1024+x++]=data.charCodeAt(n++);
     }
   }
   for(let x=0;x<1024;x++){
     const i=4*(y*1024+x),factor=2**(line[3072+x]-136);
     for(let j=0;j<3;j++)rgb[i+j]=T.DataUtils.toHalfFloat(Math.min(60000,line[x+j*1024]*factor));
     rgb[i+3]=15360;
   }
 }
 const tex=new T.DataTexture(rgb,1024,512,T.RGBAFormat,T.HalfFloatType);
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.wrapS=T.RepeatWrapping;tex.needsUpdate=true;
 return tex;
}
const maps={ready13:{value:0}};
if(window.Maps13){
 maps.pano13={value:panorama(Maps13.light)};
 let loaded=0;
 for(const [name,k] of [['rock13','diff'],['rough13','rough'],['normal13','nor_gl']]){
   const image=new Image(),tex=new T.Texture(image);
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
   maps[name]={value:tex};
   image.onload=()=>{
     if(window.RW&&RW.load().quality<2){
       const c=document.createElement('canvas');c.width=c.height=1024;
       c.getContext('2d').drawImage(image,0,0,1024,1024);tex.image=c;
     }
     tex.needsUpdate=true;if(++loaded===3)maps.ready13.value=1;
   };
   image.src='data:image/jpeg;base64,'+Maps13[k];
 }
 delete window.Maps13;
}
function install(tracks){
 RoadLines.forEach((line,i)=>{
   const t=[names[i],i<5?'city':'forest',i===5?'mist':'clear',0x3b87c8,0xffc583,0x236539,(line.length-1)*35,9+i];
   let heading=0,x=0;
   t.route13=line.map(([a,b],j)=>{
     if(!j)return 0;
     const [c,d]=line[j-1],h=Math.atan2(a-c,b-d);
     if(j===1)heading=h;
     const turn=Math.atan2(Math.sin(h-heading),Math.cos(h-heading));
     heading+=turn*.31;x=x*.93+12*Math.sin(turn);return x;
   });
   tracks.push(t);
 });
}
function bend(curve,z){
 const s=Math.max(0,z/35)%(curve.length-1),i=Math.floor(s),u=s-i;
 const at=k=>curve[Math.max(0,Math.min(curve.length-1,k))];
 const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
 const x=b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
 return x*Math.min(1,(curve.length-1-s)/4);
}
function menu(){
 if(panel){panel.remove();panel=null;return}
 if(state().page!=='home')return state().say('Home • F3');
 const dialog=panel=document.createElement('dialog');
 dialog.style.cssText='width:min(610px,86vw);padding:26px;background:#061625f7;border:1px solid #56819a;color:white;border-radius:16px;font:15px system-ui';
 dialog.innerHTML='<small style="letter-spacing:4px;color:#77ead4">RWANDA　 /　 08 DRIVES</small><h2>Choose your route</h2>';
 names.forEach((title,i)=>{
   const b=document.createElement('button');
   b.style.cssText='display:flex;align-items:center;justify-content:space-between;width:100%;margin:5px 0;color:white;background:#13314b;padding:11px 16px;border:0;border-radius:7px;font:600 16px system-ui';
   b.innerHTML='<span>'+title+'</span><span style="color:#86ebd1">'+((RoadLines[i].length-1)*.035).toFixed(1)+' km　 ↗</span>';
   b.onmouseenter=()=>b.style.background='#225777';b.onmouseleave=()=>b.style.background='#13314b';
   b.onclick=()=>{menu();const {action}=state();action('mode-free');action('map-'+(8+i));action('play')};
   dialog.append(b);
 });
 dialog.insertAdjacentHTML('beforeend','<small>Esc · Back　　 © OpenStreetMap contributors · ODbL　 /　 Adapted bends</small>');
 dialog.oncancel=e=>{e.preventDefault();menu()};document.body.append(dialog);dialog.showModal();
}
function bind(fn){
 state=fn;
 nav=document.createElement('canvas');nav.id='osm13';nav.width=480;nav.height=248;nav.hidden=true;
 nav.style.cssText='position:fixed;pointer-events:none;top:16%;left:2%;width:min(240px,21vw);border-radius:12px;z-index:15';
 document.body.append(nav);
 window.addEventListener('keydown',async e=>{
   if(e.altKey||e.ctrlKey||e.target.matches('input,textarea'))return;
   const {page,view,s,say}=fn(),key=e.key.toLowerCase();
   if(panel&&key!=='f3'){e.stopImmediatePropagation();return}
   if(key==='f3'||page==='garage'&&['k','j'].includes(key)){
     e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;
     if(key==='f3')return menu();
     if(key==='k')return boot();
     if(!s.hd13){
       try{await RW.loadConcept()}catch{say('GLB unavailable');return}
     }
     s.hd13=!s.hd13;view.setCar(view.carId);
     say(s.hd13?'Car Concept • GLB':'Original body');
   }
 },true);
}
function hud(page,g){
 if(!nav)return;
 if(page==='garage'){const {s,view}=state();document.body.classList.toggle('hd13',!!s.hd13);const title=document.querySelector('.garage header h2');if(title){const name=s.hd13?'Car Concept GLB':RW.cars[view.carId][0];if(title.textContent!==name)title.textContent=name}}
 nav.hidden=page!=='play'||!g?.track?.route13||document.body.classList.contains('still');
 if(nav.hidden||nav.last===Math.floor(g.t*6))return;
 nav.last=Math.floor(g.t*6);
 const c=nav.getContext('2d'),line=RoadLines[g.map-8],index=Math.max(0,Math.min(line.length-1,Math.round(g.z/35))),[x,y]=line[index];
 c.fillStyle='#061928';c.fillRect(0,0,480,248);
 c.beginPath();
 for(let j=Math.max(0,index-60);j<Math.min(index+61,line.length);j++){
   const [X,Y]=line[j];c.lineTo(240+(X-x)*.29,128-(Y-y)*.29);
 }
 c.strokeStyle='#4be2cc';c.lineWidth=7;c.stroke();
 c.beginPath();c.arc(240,128,11,0,Math.PI*2);c.fillStyle='#ffb232';c.fill();
 c.fillStyle='#061928e8';c.fillRect(0,0,480,50);c.fillRect(0,200,480,48);
 c.fillStyle='white';c.font='bold 22px sans-serif';c.fillText(g.track[0],14,33);
 c.fillText(g.z>=g.track[6]?'✓ ARRIVED':((g.track[6]-g.z)/1000).toFixed(1)+' km',360,33,110);
 c.font='18px sans-serif';c.fillText('N ↑     © OpenStreetMap contributors',15,231);
}
function boot(){bootOpen=!bootOpen}
function update(v,g,t,hero){
 const u=hero.userData.body.userData;
 if(u.boot)u.boot.rotation.x+=((!g&&bootOpen&&state?.().page==='garage'?(u.rear?1.12:-1.12):0)-u.boot.rotation.x)*.22;
 if(g&&u.coat){
   const loss=g.city?1-g.health/100:1-g.hp/g.maxHp;
   if(loss>(g.prevDamage13||0)+.01){
     const q=Math.sign(g.vx||g.steering||1);
     const door=u.doors?.find(o=>Math.sign(o.position.x)===q);
     if(door){door.userData.offset13??=door.position.x;door.position.x=door.userData.offset13-q*Math.min(.14,.17*loss)}
   }
   g.prevDamage13=loss;
 }
}
function driver(cab,g){
 if(!cab.pedals13){
   cab.pedals13=[0,1].map(i=>{
     const b=new RW.Batch(),hinge=new T.Group();cab.root.add(hinge);hinge.position.set(.64+i*.18,-.42,.13);
     b.box(0x82909f,0,-.09,0,.027,.18,.022);
     b.box(0x171e23,0,-.16,.026,i?.086:.14,i?.19:.12,.03);
     for(let j=-2;j<=2;j++)b.box(0xb1bdc4,0,-.16+j*.022,.046,i?.073:.122,.009,.006);
     b.add(hinge,RW.solid).layers.set(1);return hinge;
   });
 }
 cab.pedals13[0].rotation.x=g.braking?.56:.12;
 cab.pedals13[1].rotation.x=g.gas?.52:.08;
}
window.V13={maps,install,bend,driver,update,boot,bind,hud};
})(THREE);
