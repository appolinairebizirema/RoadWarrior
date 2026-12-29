(function(R,T){
const N=R.network15,P=N.points,cams=['CHASE','COCKPIT','BONNET','BUMPER','WHEEL','DRONE'];
let state,board,mix;
function choose(m,id){
 if(m.lesson29?.pass===null||m.shift&&m.shift.stage!=='done')return;
 m.tour30=null;m.target=id;m.assist=false;m.arrived=false;m.autoPath=null;N.gps(m);
}
function openMap(g){
 const m=g.world15;if(m.atlas||m.replay)return;
 const dialog=document.createElement('dialog');
 dialog.id='kigaliAtlas';
 dialog.style.cssText='box-sizing:border-box;width:min(96vw,1100px);max-width:none;height:90vh;max-height:none;margin:auto;padding:16px;border:1px solid #407174;border-radius:16px;background:#081924;color:#edf9ff;overflow:hidden';
 dialog.innerHTML=`<div style="display:grid;grid-template-columns:1fr minmax(195px,29%);height:100%;gap:14px">
   <div style="min-width:0;position:relative;background:#0e2931;border-radius:10px;overflow:hidden"><canvas style="width:100%;height:100%;cursor:crosshair;touch-action:none"></canvas>
   <div style="position:absolute;top:6px;left:6px;display:flex;gap:5px"><button id="minus29">−</button><button id="plus29">+</button><button id="here29">Aho ndi</button><button id="all29">Kigali</button><button id="star33">☆</button></div>
   <div style="position:absolute;bottom:5px;left:6px;background:#081924dd;padding:6px;font:12px system-ui;pointer-events:none">© OpenStreetMap contributors · ODbL　 /　 Scroll · zoom　/　Right click · GPS</div></div>
   <div style="display:flex;flex-direction:column;gap:8px;min-height:0">
   <select id="near35" style="min-height:30px;background:#143441;color:white;border-radius:6px"><option value="">KIGALI / GPS</option><option value="traffic_signals|crossing|mini_roundabout|hump">Signals & crossings</option><option value="office|craft">Offices & workshops</option><option value="historic|public_transport|aeroway|landmark">Landmarks & transport</option><option value="suburb|quarter|neighbourhood|village|locality">Neighbourhoods</option><option value="post_office|townhall|embassy|fire_station|police">Public services</option><option value="car|car_repair|tyres|motorcycle">Car & moto shops</option><option value="swimming_pool|fitness_centre|pitch">Fitness</option><option value="fuel|charging_station">Fuel & charging</option><option value="hospital|clinic|pharmacy|doctors">Health</option><option value="parking|taxi|bus_station">Parking & stations</option><option value="restaurant|hotel|cafe|fast_food">Food & hotels</option><option value="school|university|college">Education</option><option value="car_wash|car_rental|bicycle_parking">Vehicle services</option><option value="cinema|theatre|arts_centre|community_centre">Culture</option><option value="bank|atm">Bank & ATM</option><option value="marketplace|supermarket|mall|convenience|bakery|clothes|electronics">Shops</option><option value="stadium|park|sports_centre|viewpoint|museum|attraction">Sport & tourism</option><option value="bus_stop|bus_station">Bus stops</option></select>
   <input placeholder="Shaka aho ujya…" style="padding:10px;background:#143441;color:white;border:0;border-radius:6px;font:15px system-ui">
   <div id="legs30" style="display:flex;gap:4px;flex-wrap:wrap"><select style="width:100%;min-height:30px;background:#153744;color:white"><option value="">Kigali tours</option><option>City landmarks</option><option>South hills</option><option>East Kigali</option><option>North loop</option><option>Kigali Grand Tour</option><option>Gahanga – Masaka</option><option>Airport – Downtown</option><option>Nyabugogo – Arena – Airport</option><option>Rebero – Gahanga – Masaka</option><option>Convention – Downtown – Nyabugogo</option></select><button id="voice38">Voice</button><button id="add30">+ Via</button><button id="undo30">↶</button><button id="main31">Main</button></div>
   <div class="places" style="flex:1;overflow:auto"></div>
   <div class="routeInfo" style="font:600 14px system-ui;color:#60f9d3"></div>
   <button class="goRoute" style="background:#55ebca;color:#092533">Kurikira GPS</button>
   <button class="closeMap">Subira mu modoka　Esc</button></div></div>`;
 document.body.append(dialog);m.atlas=true;dialog.showModal();
 const $=q=>dialog.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d'),input=$('input');
 let selected=m.target,zoom=1,cx=860,cz=350,transform,base;
 const roads=N.roads29();
 let via=[],main31=m.main31||0;
 const mode31=()=>$('#main31').textContent=['Shortest','Main','Less climb'][+main31];
 mode31();$('#main31').onclick=()=>{main31=(+main31+1)%3;mode31();drawMap()};
 const voice=$('#voice38');
 voice.textContent=window.speechSynthesis?(R.life16.wallet.voice38?'EN ✓':'Voice EN'):'No voice';
 voice.disabled=!window.speechSynthesis;
 const rw45=document.createElement('button');rw45.textContent=R.life16.wallet.rw45?'GPS · RW':'GPS · EN';voice.after(rw45);
 rw45.onclick=()=>{const w=R.life16.wallet;w.rw45=!w.rw45;rw45.textContent=w.rw45?'GPS · RW':'GPS · EN';m.spoken38=null;R.life16.save()};
 voice.onclick=()=>{
   const w=R.life16.wallet;w.voice38=!w.voice38;if(w.voice38){w.voice=false;m.hide27=false}R.life16.save();
   voice.textContent=w.voice38?'EN ✓':'Voice EN';
   speechSynthesis.cancel();if(w.voice38)speechSynthesis.speak(new SpeechSynthesisUtterance('Navigation on'));
 };
 const presets=[[5,14,6,3,11,10],[7,8,38,43,45,47],[0,34,49,2,1],[9,4,30,29,12],[5,6,7,8,43,1,2,4,9,5],[47,45,43,49],[0,1,11,3,12,6],[5,14,10,11,0],[8,43,47,49],[3,6,5]];
 for(const [label,ids] of [['City lights · Airport to Downtown',[0,1,11,10,3,12,6]],['Nyamirambo · Sports tour',[18,7,17,6,3,11,10]],['Kigali hills · Rebero to Gisozi',[8,7,6,14,5,9]]]){
   presets.push(ids);$('#legs30 select').add(new Option(label));
 }
 if(m.shift||m.lesson29?.pass===null)$('#legs30').style.display='none';
 $('#legs30 select').onchange=e=>{
   const stops=presets[e.target.selectedIndex-1];
   if(!stops)return;
   via=stops.slice(0,-1);selected=stops.at(-1);center29(860,350,1);
 };
 $('#add30').onclick=()=>{if(via.length<9&&via.at(-1)!==selected)via.push(selected);drawMap()};
 $('#undo30').onclick=()=>{via.pop();drawMap()};
 function itinerary(){return via.at(-1)===selected?[...via]:[...via,selected]}
 input.placeholder='Shaka ahantu · '+roads.size+' streets';
 const norm=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
 const index=[...roads].map(([name,e])=>[name,e.pin29,norm(name)]);
 for(const [title,node] of window.City19[7]||[])index.push([title,-1-node,norm(title)]);
 const junctions=N.crossings33().map(([title,id])=>[title,id,norm(title)]);
 const wallet=R.life16.wallet,stars=wallet.stars33??=[];
 input.placeholder='KN 1 + KN 3 · GPS -1.95, 30.06';
 $('#star33').onclick=()=>{
   const k=stars.indexOf(selected);
   if(k>=0)stars.splice(k,1);else{stars.unshift(selected);stars.splice(20)}
   R.life16.save();list();drawMap();
 };
 $('#near35').onchange=()=>{input.value='';list();drawMap()};
 function center29(x,z,k){cx=x;cz=z;zoom=R.clamp(k,1,72);drawMap(true)}
 $('#here29').onclick=()=>center29(m.x,m.z,24);
 $('#all29').onclick=()=>center29(860,350,1);
 $('#plus29').onclick=()=>center29(cx,cz,zoom*1.8);
 $('#minus29').onclick=()=>center29(cx,cz,zoom/1.8);
 const location=i=>P[N.stopNode(i)];
 function drawMap(rebuild=false){
   const w=canvas.clientWidth*2,h=canvas.clientHeight*2;
   if(!w||!h)return;
   canvas.width=w;canvas.height=h;
   const scale=Math.min(w/30000,h/25200)*zoom;
   const xy=([x,z])=>[(x-cx)*scale+w/2,(z-cz)*scale+h/2];transform={scale,w,h,xy};
   if(!base||rebuild){
     base=document.createElement('canvas');base.width=w;base.height=h;
     const b=base.getContext('2d');
     const visible45=zoom>7?N.near(cx,cz,Math.ceil(Math.max(w,h)/scale/160)+3):N.edges;
     for(let k=0;k<4;k++){
       b.beginPath();b.strokeStyle=['#1e3944','#284957','#497284','#80a1a9'][k];b.lineWidth=[1,1.4,2.6,4][k];
       for(const e of visible45)if(e.kind===k){
         const [x,y]=xy(e.p);
         if(x< -100||x>w+100||y< -100||y>h+100)continue;
         const [ex,ey]=xy(e.q);b.moveTo(x,y);b.lineTo(ex,ey);
         if(zoom>10&&e.one&&Math.hypot(ex-x,ey-y)>35){
           const a=Math.atan2(ey-y,ex-x)+(e.one<0?Math.PI:0),X=(x+ex)/2,Y=(y+ey)/2;
           for(const side of [-1,1]){b.moveTo(X,Y);b.lineTo(X-10*Math.cos(a+side*.53),Y-10*Math.sin(a+side*.53))}
         }
       }
       b.stroke();
     }
   }
   ctx.drawImage(base,0,0);
   const ids=itinerary(),path={target:ids[0],road:m.road,main31};N.gps(path);
   ctx.strokeStyle=main31?'#f9ae50':'#45ffca';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(...xy([m.x,m.z]));
   let climb32=0,h32=m.h,last35=null,seconds35=0;
   const line32=n=>{const pt=P[n];
     const edge=last35===null?m.road.e:N.adj[last35].find(a=>a.to===n);
     const width=edge?.width||3.5;
     const speed=(width>=6?48:width>=5?40:width>=3.8?29:20)*(g.wet?.78:1);
     seconds35+=N.dist(last35===null?[m.x,m.z]:P[last35],pt)*3.6/speed+(N.adj[n].length>2?3:0);
     last35=n;climb32+=Math.max(0,pt[2]-h32);h32=pt[2];ctx.lineTo(...xy(pt))};
   for(const n of path.path)line32(n);
   for(let i=1;i<ids.length;i++){
     const {cost,next}=N.route(ids[i],main31);
     let n=N.stopNode(ids[i-1]);path.remaining+=cost[n];
     for(let j=0;j<P.length&&n!==-1;j++,n=next[n])line32(n);
   }
   ctx.stroke();
   $('.goRoute').disabled=!Number.isFinite(path.remaining);
   const dot=(pt,color,r)=>{ctx.beginPath();ctx.arc(...xy(pt),r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#07202a';ctx.lineWidth=3;ctx.stroke()};
   const used=[ [0,Math.min(560,w),40] ];
   if(zoom>4){
     const colors={hump:'#fed13a',bus_stop:'#599aff',traffic_signals:'#ff8262',crossing:'#fff5c4',mini_roundabout:'#b18ef3',fuel:'#69f2be',hospital:'#fd719c',bus_station:'#6dc8ff'};
     const filter=$('#near35').value.split('|');
     for(const [name,node,kind] of window.City19[7]||[]){
       if(!P[node])continue;
       const color=filter[0]?(filter.includes(kind)?'#72ffbb':null):Object.hasOwn(colors,kind)?colors[kind]:null;
       if(!color)continue;
       const [x,y]=xy(P[node]);if(x<0||x>w||y<0||y>h)continue;
       dot(P[node],color,zoom>14?8:5);
       if(zoom>24&&filter[0]){ctx.font='bold 17px system-ui';ctx.fillStyle='white';ctx.fillText(name,x+10,y-8,215)}
     }
   }
   for(const i of N.stops.keys())dot(location(i),'#55d4ff',7);
   for(const id of stars)if(location(id))dot(location(id),'#ff8348',10);
   dot(location(selected),'#ffe270',13);
   for(const i of [selected,...N.stops.keys()]){
     const p=location(i),[x,y]=xy(p);if(x<0||x>w||y<0||y>h)continue;

     const label=N.label(i);ctx.font='600 24px system-ui';
     const len=ctx.measureText(label).width,px=Math.min(w-len-8,x+11),py=Math.max(29,y-6);
     if(used.some(([l,r,t])=>px<r&&px+len>l&&Math.abs(py-t)<31))continue;
     used.push([px-5,px+len+6,py]);ctx.fillStyle='#081924df';ctx.fillRect(px-4,py-24,len+8,30);
     ctx.fillStyle=i===selected?'#ffe270':'white';ctx.fillText(label,px,py);
   }
   dot([m.x,m.z],'white',11);
   via.forEach((id,i)=>{const pt=location(id),[x,y]=xy(pt);dot(pt,'#ffe270',15);ctx.fillStyle='#102533';ctx.font='bold 20px system-ui';ctx.fillText(String(i+1),x-6,y+7)});
   $('.routeInfo').textContent=(via.length?via.length+' via · ':'')+N.label(selected)+' · '+(path.remaining/1000).toFixed(2)+' km · ~'+Math.ceil(seconds35/60)+' min · ↑ '+Math.round(climb32)+' m';
 }
 function list(){
   const el=$('.places');el.replaceChildren();
   $('#star33').textContent=stars.includes(selected)?'★':'☆';
   const coord44=input.value.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)$/);
   if(coord44){
     const x=+coord44[2]*111130.08649519-3343902.60659141,z=-coord44[1]*111195.31386675-217390.61428671;
     const snapped=N.nearest(x,z,N.near(x,z,6));
     if(!snapped||snapped.gap>350){el.textContent='Nta muhanda uri muri metero 350';return}
     const {e,d,gap:dist}=snapped;
     const best=d<e.len/2?e.a:e.b;
     const pin=document.createElement('button');pin.textContent='GPS · '+Math.round(dist)+' m to road · '+Math.round(N.dist([x,z],P[best]))+' m to stop';
     pin.onclick=()=>{selected=-1-best;center29(P[best][0],P[best][1],34)};el.append(pin);return;
   }
   const terms=input.value.split(/[+×]/).map(norm).filter(Boolean);
   if(input.value.includes('+')||input.value.includes('×')){
     const hits=junctions.filter(([title])=>{const names=title.split(' × ').map(norm);return terms.length<2?terms.every(t=>names.some(n=>n.includes(t))):terms.length===2&&names.some((a,i)=>a.includes(terms[0])&&names.some((b,j)=>j!==i&&b.includes(terms[1])))});
     hits.sort((a,b)=>N.dist(location(a[1]),[m.x,m.z])-N.dist(location(b[1]),[m.x,m.z]));
     for(const [title,id] of hits.slice(0,80)){
       const btn=document.createElement('button');btn.textContent=title;btn.style.width='100%';
       btn.onclick=()=>{selected=id;list();center29(...location(id).slice(0,2),35)};el.append(btn);
     }
     if(!hits.length)el.textContent='Nta sangano ryabonetse';
     return;
   }
   const query=norm(input.value);
   const category=$('#near35').value;
   if(category){
     const kinds=new Set(category.split('|'));
     const near=(window.City19[7]||[]).filter(([name,n,k])=>kinds.has(k)&&norm(name).includes(query)).map(([name,n])=>[name,-1-n,N.dist(P[n],[m.x,m.z])]).sort((a,b)=>a[2]-b[2]);
     for(const [name,id,d] of near.slice(0,60)){
       const b=document.createElement('button');b.style.cssText='width:100%;padding:8px;margin-bottom:3px;text-align:left';
       b.textContent=name+' · ↗ '+(d/1000).toFixed(1)+' km';
       b.onclick=()=>{selected=id;center29(...location(id).slice(0,2),22)};el.append(b)
     }
     if(!near.length)el.textContent='Nta hantu habonetse';
     return;
   }
   let rows=N.names.map((n,i)=>[n,i,norm(n)]).filter(r=>r[2].includes(query));
   if(!query)rows.unshift(...stars.filter(i=>location(i)).map(i=>['★ '+N.label(i),i]));
   if(query)rows=rows.concat(index.filter(r=>r[2].includes(query))).sort((a,b)=>a[2].indexOf(query)-b[2].indexOf(query)||a[2].length-b[2].length).slice(0,160);
   for(const [name,i] of rows){
     const b=document.createElement('button');b.textContent=name;b.style.cssText='width:100%;justify-content:flex-start;min-height:34px;font:14px system-ui;padding:7px;margin:1px 0;border-radius:4px;background:'+(selected===i?'#167465':'#132f3d');
     b.onclick=()=>{selected=i;list();center29(...location(i).slice(0,2),Math.max(zoom,12))};el.append(b);
   }
 }
 let drag29=null,moved29=false;
 canvas.onpointerdown=e=>{if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);drag29=[e.clientX,e.clientY,cx,cz];moved29=false};
 canvas.onpointermove=e=>{
   if(!drag29||!transform)return;
   const dx=e.clientX-drag29[0],dz=e.clientY-drag29[1];
   if(Math.hypot(dx,dz)<5&&!moved29)return;
   moved29=true;cx=drag29[2]-2*dx/transform.scale;cz=drag29[3]-2*dz/transform.scale;
   if(!canvas.redraw29)canvas.redraw29=requestAnimationFrame(()=>{canvas.redraw29=0;if(dialog.open)drawMap(true)});
 };
 canvas.onpointerup=canvas.onpointercancel=()=>{drag29=null};
 canvas.onclick=e=>{
   if(moved29)return;
   let best=Infinity;
   for(const i of N.stops.keys()){
     const [x,y]=transform.xy(location(i)),d=Math.hypot(e.offsetX*2-x,e.offsetY*2-y);
     if(d<best){best=d;selected=i}
   }
   if(best>30){
     const p=N.nearest(cx+(2*e.offsetX-transform.w/2)/transform.scale,cz+(2*e.offsetY-transform.h/2)/transform.scale, N.near(cx+(2*e.offsetX-transform.w/2)/transform.scale,cz+(2*e.offsetY-transform.h/2)/transform.scale,4));
     if(p)selected=-1-(p.d<p.e.len/2?p.e.a:p.e.b);
   }
   input.value='';list();drawMap();
 };
 canvas.oncontextmenu=e=>{
   e.preventDefault();
   const {scale,w,h}=transform;
   const x=cx+(2*e.offsetX-w/2)/scale,z=cz+(2*e.offsetY-h/2)/scale;
   const pin=N.nearest(x,z,N.near(x,z,4));if(!pin)return;
   selected=-1-(pin.d<pin.e.len/2?pin.e.a:pin.e.b);
   list();drawMap();
 };
 canvas.onwheel=e=>{
   e.preventDefault();
   const {scale,w,h}=transform,next=R.clamp(zoom*(e.deltaY>0?.7:1.45),1,72);
   cx+=(e.offsetX*2-w/2)/scale*(1-zoom/next);cz+=(e.offsetY*2-h/2)/scale*(1-zoom/next);
   zoom=next;if(zoom===1){cx=860;cz=350}drawMap(true);
 };
 function close(){m.atlas=false;dialog.close();dialog.remove()}
 dialog.oncancel=e=>{e.preventDefault();close()};
 dialog.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close()}};
 input.oninput=list;
 $('.closeMap').onclick=close;
 if(m.lesson29?.pass===null||m.shift&&m.shift.stage!=='done')$('.goRoute').hidden=true;
 $('.goRoute').onclick=()=>{const ids=itinerary();m.main31=main31;choose(m,ids.shift());m.tour30=ids;close()};
 list();drawMap(true);input.focus();
}
// Place directional chevrons on the road itself, not on a straight line across corners.
function guide(v,m,g){
 if(!v.arrows16){
   const shape=new T.Shape();shape.moveTo(0,.87);shape.lineTo(.84,-.46);shape.lineTo(0,-.04);shape.lineTo(-.84,-.46);shape.closePath();
   const geometry=new T.ShapeGeometry(shape),mat=new T.MeshBasicMaterial({color:0x19ffcc,side:T.DoubleSide,transparent:true,opacity:.79,depthWrite:false});
   v.arrows16=Array.from({length:10},()=>{const o=new T.Mesh(geometry,mat);v.district15.group.add(o);return o});
 }
 for(const a of v.arrows16)a.visible=false;
 // Painted boarding area remains visible with navigation switched off.
 if(v.bay27)v.bay27.visible=false;
 if(m.shift?.line27&&m.shift.stage!=='done'&&!m.replay&&m.remaining<125){
   if(!v.bay27){
     const bay=v.bay27=new T.Group(),paint=new T.MeshBasicMaterial({color:0xffcc33});
     for(const side of [-1,1]){
       const stripe=new T.Mesh(new T.BoxGeometry(.14,.015,19.6),paint);
       stripe.position.set(side*2.5,0,1.8);bay.add(stripe);
       for(const end of [-1,1]){
         const corner=new T.Mesh(new T.BoxGeometry(.82,.015,.14),paint);
         corner.position.set(side*2.16,0,1.8+end*9.8);bay.add(corner);
       }
     }
     const pad=new T.Mesh(new T.BoxGeometry(3.12,.01,6.8),new T.MeshBasicMaterial({color:0x10cab0,transparent:true,opacity:.36,depthWrite:false}));
     bay.add(pad);v.district15.group.add(bay);
   }
   const bay=v.bay27,p=P[N.stops[m.target]];
   if(bay.stop!==m.target){
     const dock=R.life16.bay28(m.target,m.shift);
     bay.stop=m.target;bay.position.set(p[0],p[2]+.13,p[1]);
     bay.rotation.set(dock.slope,-dock.a,0,'YXZ');
   }
   bay.visible=true;bay.children[0].material.color.setHex(R.life16.parking28(g)?0xffcc33:0x22ffad);
 }
 if(m.hide27||m.arrived||m.replay)return;
 let p=[m.x,m.z,m.h],gap=8,j=0;
 for(const n of m.path){
   const q=P[n],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);
   while(gap<l){
     const o=v.arrows16[j++],f=gap/l;o.visible=true;
     o.position.set(p[0]+dx*f,p[2]+(q[2]-p[2])*f+.165,p[1]+dz*f);
     o.rotation.set(-Math.PI/2+Math.atan2(q[2]-p[2],l),-Math.atan2(dx,-dz),0,'YXZ');
     if(j===v.arrows16.length)return;gap+=9;
   }
   gap-=l;p=q;
 }
}
R.repair46=repair46;
let help46;
function repair46(){
 const {g,page,say,s}=state();
 if(!g||page!=='play'||g.world15?.foot||g.world15?.atlas||g.world15?.replay||g.world15?.cup?.playback||document.querySelector('dialog[open]'))return;
 if(Math.abs(g.v)>.35){say('Banza uhagarare · Stop to repair');return}
 const m=g.world15,L=R.life16;
 if(g.city)g.health=100;
 if(Number.isFinite(g.maxHp))g.hp=g.maxHp;
 g.hurt=0;g.flat14=false;g.lastLoss14=0;g.heat14=35;
 if(m){
   m.temp=26;m.heat29=0;m.hp17=g.hp;
   if(m.cup)m.cup.wear31=0;
   if(m.shift)m.shift.hp=g.hp;
   L.wallet.wear=0;L.checkpoint(m);L.save();
 }
 if(s?.wear){s.wear[s.car]=0;R.save(s)}
 help46.hidden=true;say('YASANWE  ·  100%');
}
function bind(get){
 help46=document.createElement('button');help46.id='sana46';help46.hidden=true;
 help46.setAttribute('aria-label','Sana imodoka yose');help46.title='Sana imodoka yose';
 if(window.mobile16)help46.classList.add('reset46');
 help46.onclick=repair46;document.body.append(help46);
 state=get;board=document.createElement('canvas');board.className='map16';board.width=480;board.height=358;
 board.style.cssText='position:fixed;left:2%;top:30%;width:min(238px,26vw,36vh);z-index:18;pointer-events:none;border-radius:12px';
 board.hidden=true;document.body.append(board);
 window.addEventListener('keydown',e=>{
   const {action,page,g}=get(),k=e.key.toLowerCase();
   if(g?.world15?.atlas){if(k==='escape'){e.preventDefault();e.stopImmediatePropagation();document.querySelector('#kigaliAtlas .closeMap')?.click()}return}
   if(document.querySelector('dialog[open],input:focus')||document.body.classList.contains('still'))return;
   if(page==='home'&&k==='o'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)action('open15');return}
   const m=g?.world15;
   if(page!=='play'||!m||!['m','tab','c','1','2','3','4','5','6','7'].includes(k))return;
   e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
   if(m.cup&&['m','tab','7'].includes(k))return;if(k==='m')openMap(g);else if(k==='tab')choose(m,(Math.max(0,m.target)+(e.shiftKey?N.names.length-1:1))%N.names.length);

   else if(k==='7'){m.replay=m.replay||m.history.length<2?null:{start:performance.now()}}
   else m.cam=k==='c'?(m.cam+1)%6:Number(k)-1;
 },true);
}
function cue(m){
 const d=N.steerTo(m);
 return m.arrived?'You have arrived at '+N.label(m.target):(Math.abs(d)>2?'Turn around':Math.abs(d)<.32?'Continue':d<0?'Turn left':'Turn right')+' towards '+N.label(m.target);
}
// Share a single filtered noise source between ambient layers and air valves.
function ambience27(c,output){
 const buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate),data=buffer.getChannelData(0);
 for(let k=0;k<data.length;k++)data[k]=Math.random()*2-1;
 const noise=c.createBufferSource();noise.buffer=buffer;noise.loop=true;noise.start();
 function layer(source,hz,Q){
   const filter=c.createBiquadFilter(),amp=c.createGain();
   filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=Q;amp.gain.value=0;
   source.connect(filter).connect(amp).connect(output);return amp.gain;
 }
 const rain31=layer(noise,3200,.65),road31=layer(noise,190,.8),people=layer(noise,610,1.85),air=layer(noise,2050,1.28);
 const wind45=layer(noise,760,.62),stones45=layer(noise,1130,1.5),shift45=layer(noise,340,2.5);
 let gear45;
 const terminal=c.createGain();terminal.gain.value=0;terminal.connect(output);
 let decoded=false;
 if(window.Station27){
   const bytes=Uint8Array.from(atob(window.Station27),v=>v.charCodeAt(0));
   c.decodeAudioData(bytes.buffer,buffer=>{
     const src=c.createBufferSource();src.buffer=buffer;src.loop=true;
     src.connect(terminal);src.start();decoded=true;
   },()=>{console.warn('Station sample unavailable')});
 }
 let last,door='';
 return m=>{
   const j=m?.shift;
   const t=c.currentTime,distance=m?N.dist([m.x,m.z],P[N.stops[5]]):Infinity;
   const nearby=Math.max(0,1-distance/108)**2;
   const game=m&&state().g;
   const v45=game&&!m.foot?Math.min(1,Math.abs(game.v||0)/53):0;
   const coarse45=window.City19?.[9]?.[1]?.[m?.road?.e?.id];
   wind45.setTargetAtTime(v45*v45*(m?.cam===1?.035:.083),t,.12);
   stones45.setTargetAtTime(v45*(coarse45===2?.097:coarse45===1?.052:0),t,.08);
   if(game&&last===m&&gear45!==game.gear&&v45>.11){
     shift45.cancelScheduledValues(t);shift45.setTargetAtTime(.14,t,.009);shift45.setTargetAtTime(0,t+.038,.034);
   }
   gear45=game?.gear;
   rain31.setTargetAtTime(game?.wet?(m.cam===1?.066:.04):0,t,.25);
   road31.setTargetAtTime(game&&!m.foot?Math.min(.085,game.v*.0016)*(m.road?.e?.dirt?1.55:1):0,t,.12);
   terminal.gain.setTargetAtTime(nearby*(m?.cam===1?.26:.54),t,.18);
   people.setTargetAtTime((decoded?0:nearby)*(.13+.025*Math.sin(t*2.2)+.017*Math.cos(t*3.73)),t,.09);
   if(!m){last=null;air.cancelScheduledValues(t);air.setTargetAtTime(0,t,.05);return}
   const event=j?.line27&&['enter','exit'].includes(j.stage)?(j.close27?'close':j.stage):'';
   if(m===last&&event&&event!==door){
     air.cancelScheduledValues(t);air.setTargetAtTime(.28,t,.022);
     air.setTargetAtTime(0,t+.21,.112);
     if(event==='close'){
       const osc=c.createOscillator(),amp=c.createGain();
       osc.frequency.value=815;amp.gain.value=.046;
       amp.gain.exponentialRampToValueAtTime(.0001,t+.17);
       osc.connect(amp).connect(output);osc.start();osc.stop(t+.18);
     }
   }
   last=m;door=event;
 };
}
function sound(m){
 const {snd,s}=state(),c=snd.ctx;
 if(!m||!s.sound||!c||!c.createStereoPanner){if(mix){mix.motor40.gain.value=0;mix.g.gain.value=0;mix.siren.gain.value=0;mix.ambient(null)}return}
 if(!mix){
  const o=c.createOscillator(),p=c.createStereoPanner(),g=c.createGain();
  o.type='triangle';g.gain.value=0;o.connect(p).connect(g).connect(snd.gain);o.start();const siren=c.createGain(),tone=c.createOscillator(),side=c.createStereoPanner();
  siren.gain.value=0;tone.connect(side).connect(siren).connect(snd.gain);tone.start();
  const motor40=c.createGain(),pulse40=c.createOscillator(),filter40=c.createBiquadFilter();
  motor40.gain.value=0;pulse40.type='sawtooth';filter40.type='lowpass';filter40.Q.value=.65;
  pulse40.connect(filter40).connect(motor40).connect(snd.gain);pulse40.start();
  mix={motor40,pulse40,filter40,o,p,g,tone,side,siren,ambient:ambience27(c,snd.gain)};
 }
 mix.ambient(m);
 const drive=state().g,setup=R.life16.wallet.parts29?.[drive?.s?.car]||{};
 const rpm=R.clamp(drive?.rpm||850,650,8500),cylinders=[4,6,8,12,10,1][setup.engine38||0]||4;
 const ev42=setup.engine38===5;
 if(mix.ev42!==ev42){mix.pulse40.type=ev42?'sine':'sawtooth';mix.ev42=ev42}
 mix.pulse40.frequency.setTargetAtTime(ev42?150+Math.abs(drive.v||0)*11:rpm*cylinders/120,c.currentTime,.047);
 mix.filter40.frequency.setTargetAtTime(ev42?1500:140+rpm*(drive.gas?.21:.079)+100*(setup.pipe39||0),c.currentTime,.09);
 mix.motor40.gain.setTargetAtTime(m.foot||drive.engine===false?0:(drive.gas?.021:.009)*(1+.14*(setup.pipe39||0))*(m.cam===1?.7:1),c.currentTime,.045);
 if(m.rival36?.sound37){
   m.rival36.sound37=false;
   const o=m.rival36,level=.082/(1+Math.hypot(o.x-m.x,o.z-m.z)/12);
   for(const hz of [370,465]){
     const horn=c.createOscillator(),amp=c.createGain();horn.type='triangle';horn.frequency.value=hz;horn.connect(amp).connect(snd.gain);
     amp.gain.setValueAtTime(level,c.currentTime);amp.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.45);horn.start();horn.stop(c.currentTime+.46)
   }
 }
 const vehicle=m.traffic.find(e=>e?.rescue);
 const range=vehicle?Math.hypot(vehicle.x-m.x,vehicle.z-m.z):Infinity;
 mix.siren.gain.setTargetAtTime(.057*Math.max(0,1-range/65)**2,c.currentTime,.12);
 if(range<65){
   mix.tone.frequency.setTargetAtTime(770+240*Math.sin(c.currentTime*5),c.currentTime,.045);
   mix.side.pan.setTargetAtTime(((vehicle.x-m.x)*Math.cos(m.a)+(vehicle.z-m.z)*Math.sin(m.a))/Math.max(1,range),c.currentTime,.06);
 }
 const stop29=m.shift?.kind==='bus'&&m.shift.stage==='ride'&&m.remaining<115;
 if(stop29&&mix.call29!==m.target){
   mix.call29=m.target;
   const bell=c.createOscillator(),amp=c.createGain();bell.frequency.value=920;
   bell.connect(amp).connect(snd.gain);amp.gain.setValueAtTime(.085,c.currentTime);
   amp.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.48);bell.start();bell.stop(c.currentTime+.49);
 }
 if(!stop29)mix.call29=null;
 let best=36,pan=0,hz=50;
 for(const e of m.traffic)if(e){
   const x=e.x-m.x,z=e.z-m.z,d=Math.hypot(x,z);
   if(d<best){best=d;pan=(x*Math.cos(m.a)+z*Math.sin(m.a))/Math.max(1,d);hz=(e.kind==='bike'?110:44)+e.v*3}
 }
 mix.g.gain.setTargetAtTime((1-best/36)**2*.18,c.currentTime,.07);
 mix.p.pan.setTargetAtTime(pan,c.currentTime,.04);mix.o.frequency.setTargetAtTime(hz,c.currentTime,.06);
}
function hud(page,g){
 const m=page==='play'&&g?.world15;
 const loss46=page==='play'&&g&&(g.flat14||g.heat14>112||(g.city?g.health<100:g.hp<g.maxHp)||m&&R.life16.wallet.wear>0);
 help46.hidden=!loss46||!!(m?.atlas||m?.foot||m?.replay||m?.cup?.playback||m?.hide27)||document.body.classList.contains('still');
 if(!help46.hidden){
   const stop=Math.abs(g.v)>.35;
   const text=window.mobile16?'↻':stop?'HAGARARA · F10':'SANA IMODOKA  [F10]';
   if(help46.textContent!==text)help46.textContent=text;
   help46.classList.toggle('stop46',stop);
 }
 board.hidden=!m||m.hide27||document.body.classList.contains('still');
 sound(m);
 if(board.hidden)return;
 const c=board.getContext('2d');c.clearRect(0,0,480,358);c.fillStyle='#041321ed';c.fillRect(0,0,480,358);
 c.save();c.beginPath();c.rect(0,57,480,203);c.clip();c.translate(240,186);c.rotate(-m.a);c.scale(.81,.81);
 const pt=p=>[p[0]-m.x,p[1]-m.z];
 // Use the local OSM street graph at low speed and show one-way arrows.
 const local=N.near(m.x,m.z,4),close=!m.cup&&g.v<8;
 if(close)c.scale(1.8,1.8);
 c.lineCap=c.lineJoin='round';
 for(let k=0;k<4;k++){
   c.lineWidth=[5,7,10,13][k];c.strokeStyle=['#34475b','#475c70','#637990','#83929d'][k];
   c.beginPath();for(const e of local)if(e.kind===k){c.moveTo(...pt(e.p));c.lineTo(...pt(e.q))}c.stroke();
 }
 c.strokeStyle='#34f6ce';c.lineWidth=close?3:5;c.beginPath();c.moveTo(0,0);
 for(const n of m.path.slice(0,70))c.lineTo(...pt(P[n]));c.stroke();
 if(close){
   c.fillStyle='#ffffff';
   for(const e of local)if(e.one&&e.len>14){
     const x=(e.p[0]+e.q[0])/2-m.x,z=(e.p[1]+e.q[1])/2-m.z;
     if(x*x+z*z>32000)continue;
     c.save();c.translate(x,z);c.rotate(e.angle+(e.one<0?Math.PI:0));
     c.beginPath();c.moveTo(0,-4);c.lineTo(2.6,2);c.lineTo(-2.6,2);c.fill();c.restore();
   }
 }
 const dest=P[N.stopNode(m.target)];
 if(dest){
   c.strokeStyle='#ffcf51';c.lineWidth=2;c.beginPath();c.arc(...pt(dest),7,0,Math.PI*2);c.stroke();
 }
 c.fillStyle='#ffa849';for(const e of m.traffic)if(e&&!e.remote36)c.fillRect(e.x-m.x-3,e.z-m.z-3,6,6);
 if(m.group38)for(const o of m.group38){c.fillStyle='#49f5be';c.beginPath();c.arc(o.x-m.x,o.z-m.z,6,0,Math.PI*2);c.fill()}
 if(m.rival36&&!m.hide37){c.fillStyle='#35ffff';c.beginPath();c.arc(m.rival36.x-m.x,m.rival36.z-m.z,6,0,Math.PI*2);c.fill()}
 c.restore();c.textAlign='left';c.font='bold 21px system-ui';c.fillStyle='#091721cc';c.fillRect(0,227,480,33);c.fillStyle='white';const limit45=window.City19?.[9]?.[0]?.[m.road.e.id],road45=window.City19?.[9]?.[1]?.[m.road.e.id];
 c.fillText((m.road.e.name||'Kigali')+(road45===1?' · PAVERS':road45===2?' · GRAVEL':''),15,251,limit45?380:450);
 if(limit45){
   c.beginPath();c.arc(444,223,28,0,2*Math.PI);c.fillStyle='#fff';c.fill();c.lineWidth=5;c.strokeStyle='#de3540';c.stroke();
   c.fillStyle=g.v*3.6>limit45?'#c32528':'#0f2933';c.textAlign='center';c.font='900 28px system-ui';c.fillText(String(limit45),444,233);c.textAlign='left';
 }c.fillStyle='#fff';c.beginPath();c.moveTo(240,164);c.lineTo(254,198);c.lineTo(240,191);c.lineTo(226,198);c.fill();
 c.font='bold 27px sans-serif';c.fillText(N.label(m.target),18,37,296);c.fillStyle='#43f4c9';c.textAlign='right';
 c.fillText(m.arrived?'ARRIVED':Math.round(m.remaining)+' m',460,37);c.textAlign='left';
 c.font='bold 21px sans-serif';c.fillText((m.replay?'REPLAY':'MANUAL')+'   /   '+cams[m.cam]+'   /   '+Math.round(m.fuel)+'% FUEL',16,288,450);
 c.fillStyle='#fff';c.fillText(m.cue38|| (m.heat29>.7?'FERI ZIRASHYUSHYE':m.cup?'← → STEER    ↓ BRAKE    C CAM':'M Map   Tab GPS   C Cam   7 Replay'),16,321,450);
 if(g.reverse&&!m.foot){
   let space=Infinity;
   for(const o of m.traffic)if(o&&!o.out&&Number.isFinite(o.yaw))space=Math.min(space,R.cup25.rear36(m,o));
   if(space<12){
     c.fillStyle=space<2?'#a51420':'#17273a';c.fillRect(0,169,480,49);
     c.fillStyle='#fff';c.font='bold 28px sans-serif';c.fillText('REVERSE   '+(space<.5?'STOP':space.toFixed(1)+' m'),24,204);
   }
 }
 c.font='16px sans-serif';c.fillStyle='#acc4d7';c.fillText('© OpenStreetMap contributors  •  ODbL',16,346);
}
function guidance38(m,t){
 if(m.cup||!m.path||t<(m.next38||0))return;
 m.next38=t+.4;m.cue38='';
 const say=(key,msg)=>{
   const text45=msg.replace('Turn right','Katira iburyo').replace('Turn left','Katira ibumoso').replace('Make a U turn','Hindukira').replace('Destination reached','Wageze aho ujya').replace(' now',' ubu').replace(/ in ([0-9]+) metres/,' nyuma ya metero $1');
   const rw=R.life16?.wallet?.rw45;
   m.cue38=rw?text45:msg;
   if(m.hide27||m.foot||!window.SpeechSynthesisUtterance||!R.life16?.wallet?.voice38||!window.speechSynthesis||m.spoken38===key||speechSynthesis.speaking)return;
   m.spoken38=key;
   const localVoice=rw&&speechSynthesis.getVoices().find(v=>/^rw(-|$)/i.test(v.lang));
   const u=new SpeechSynthesisUtterance(localVoice?text45:msg);u.lang=localVoice?localVoice.lang:'en-US';if(localVoice)u.voice=localVoice;speechSynthesis.speak(u);
 };
 if(m.arrived)return say('end'+m.target,'Destination reached');
 let dist=0,last=[m.x,m.z],bearing=m.a;
 for(let i=0;i<Math.min(30,m.path.length-1);i++){
   const n=m.path[i],p=P[n],q=P[m.path[i+1]];
   const step=N.dist(last,p);dist+=step;if(dist>105)break;
   if(step>3)bearing=Math.atan2(p[0]-last[0],last[1]-p[1]);
   const yaw=Math.atan2(q[0]-p[0],p[1]-q[1])-bearing;
   const angle=Math.atan2(Math.sin(yaw),Math.cos(yaw));
   if(N.adj[n].length>=3&&Math.abs(angle)>.58){
     const dir=Math.abs(angle)>2.65?'Make a U turn':angle>0?'Turn right':'Turn left';
     return say(m.target+':'+n+':'+(dist<24),dir+(dist<24?' now':' in '+Math.round(dist/10)*10+' metres'));
   }
   last=p;
 }
}
function draw(v,g,t){
 if(g.world15.atlas)return;
 R.cup25.film(g.world15);
 const m=g.world15,hero=v.hero,body=hero.userData.body,u=body.userData,cam=v.camera;
 if(v.chunks.size)v.clearChunks();v.chunkId=null;
 v.gate.visible=v.ramp.visible=v.dome.visible=v.crossing.root.visible=false;
 if(v.urban)v.urban.root.visible=false;if(v.ridge)v.ridge.root.visible=false;
 for(const items of Object.values(v.cache))for(const o of items)o.visible=false;
 v.scene.fog.near=68;v.scene.fog.far=202;v.weather.light(v,g.z,0,t,false,g);
 R.district15(v,g);guide(v,m,g);R.cup25.line(v,m);
 let {x,h,z,a,dist}=m;
 if(m.replay){
   const j=Math.floor((performance.now()-m.replay.start)/65);
   if(m.history[j])[x,h,z,a,dist]=m.history[j];else m.replay=null;
 }
 const e=N.nearest(x,z).e,s=Math.sin(a),c=Math.cos(a);
 const [slope,deck25]=R.cup25.surface(x,z,m.road.h,a,m.shift?.kind||m.fleet?.kind,true);
 const id=g.reverse?0:m.cam,cab=id===1;
 h=deck25;
 hero.visible=!cab;hero.position.set(x,h+.106,z);hero.rotation.set(slope,-a,m.roll,'YXZ');
 const lift=(m.lift27||0)*.6,tilt=(m.tilt27||0)*.5,bank=(m.bank27||0)*.45;
 body.position.y=g.ride.heave+lift;body.rotation.set(g.ride.pitch+tilt,0,g.ride.roll+bank);
 for(const leaf of [...(u.doors||[]),...(u.rearDoors30||[])])leaf.rotation.set(0,0,0);
 for(const w of u.wheels){R.travel(body,w,g.ride);
   if(!w.userData.faceOnly)w.position.y+=(tilt*w.position.z*body.scale.z-bank*w.position.x*body.scale.x-lift)/body.scale.y;
   w.rotation.set(-dist/(w.userData.radius43||.37),w.position.z<0&&(u.style32||!w.userData.faceOnly)?-g.steering*(g.lock27??.48):0,0,'YXZ')}
 if(u.wipers45)for(const blade of u.wipers45)blade.rotation.z=g.wet?.09+1.27*(.5-.5*Math.cos(t*(g.sky===3?7:4.4))):.045;
 if(u.soil45){
   const dt45=Math.max(0,Math.min(.15,g.t-(m.lastSoil45??g.t)));m.lastSoil45=g.t;
   const gravel45=e.dirt||window.City19?.[9]?.[1]?.[e.id]===2;
   m.soil45=R.clamp((m.soil45||0)+dt45*(gravel45?Math.abs(g.v)*.0018:g.wet?-.023:0),0,1);
   u.soil45.value=m.soil45;
 }
 u.hubs43?.();
 if(u.rotor43)u.rotor43.emissiveIntensity=Math.max(0,(m.heat29||0)-.60)*3;
 for(const lamp of u.brakes)lamp.material.opacity=g.braking?1.2:.5;
 for(const jet of u.jets)jet.visible=g.boost;
 R.damage(body,g);
 if(u.paint31)u.paint31.value=R.life16.wallet.parts29?.[u.slot32??u.mint??g.s.car]?.finish31||0;
 if(u.wet31)u.wet31.value=g.wet?1:0;
 const smoke31=g.hp<g.maxHp*.36&&!cab&&!m.foot&&!m.off30;
 if(smoke31&&!u.smoke31){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(96),3));
   u.smoke31=new T.Points(geo,new T.PointsMaterial({color:0x555966,size:.23,transparent:true,opacity:.22,depthWrite:false}));
   u.smoke31.frustumCulled=false;body.add(u.smoke31);
 }
 if(u.smoke31){
   const pos=u.smoke31.geometry.attributes.position;
   u.smoke31.visible=smoke31;
   if(smoke31)for(let n=0;n<pos.count;n++){
     const f=(g.t*.73+n*.618)%1;
     pos.setXYZ(n,.33*Math.sin(n*27+f*3),.83+1.74*f,(u.rear?1.44:-1.5)+f*(.4+Math.min(3,g.v*.15))+.19*Math.cos(n));
   }
   pos.needsUpdate=true;
 }
 const [back,right,height,aim,fov]=[[7.9,0,3.19,8,60],[.05,-.36,1.32,20,72],[-1.23,0,1.21,17,69],[-2.55,0,.48,20,80],[.93,1.29,.46,9,81],[11,0,33,2,55]][id];
 const dir=g.reverse?-1:1;
 cam.position.set(x-s*back*dir+c*right,h+height-back*dir*slope,z+c*back*dir+s*right);
 if(!g.reverse&&id===0){
   const behind=N.nearest(cam.position.x,cam.position.z);
   if(behind&&behind.gap<=behind.e.width+1&&behind.h<h+5)cam.position.y=Math.max(cam.position.y,behind.h+.95);
 }
 cam.lookAt(x+s*aim*dir,h+(id===0?1.02:1.16)+aim*dir*slope,z-c*aim*dir);
 if(g.reverse&&!m.foot){
   const reach=(m.shift||m.fleet)?.kind==='bus'?(window.mobile16?4.8:8.9):2.48;
   cam.position.set(x-s*reach,h+1.26+reach*slope,z+c*reach);
   cam.lookAt(x-s*(reach+8),h+.48+(reach+8)*slope,z+c*(reach+8));
   hero.visible=false;
 }
 cam.fov=fov+Math.min(7,g.v*.12);cam.updateProjectionMatrix();
 v.rain.visible=!!g.wet;v.rain.position.set(x,h-(t*14%7),z);
 v.cabin.update(cam,cab,g);v.spray.update(g,hero,!!g.wet&&!cab);
 if(m.cup?.playback){
   const sec=m.cup.frames[m.cup.playback.i][0],side=Math.sin(sec*.45)*6;
   cam.position.set(x-9*s+c*side,h+3+2*(1+Math.sin(sec*.7)),z+9*c+s*side);
   if(m.cup.angle31===1)cam.position.set(x-3*s,h+1.19,z+3*c);
   if(m.cup.angle31===2)cam.position.set(x+8*c,h+1.4,z+8*s);
   if(m.cup.angle31===3)cam.position.set(x-4*s,h+24,z+4*c);
   cam.lookAt(x,h+1,z);hero.visible=true;v.cabin.root.visible=false;
 }
 if(m.watch37&&m.rival36){
   const o=m.rival36;cam.position.set(o.x-7*Math.sin(o.yaw),o.y+3.1,o.z+7*Math.cos(o.yaw));cam.lookAt(o.x,o.y+.8,o.z);v.cabin.root.visible=false;
 }
 if(m.group38&&m.labels42){
   const target=m.group38.find(o=>o.id===m.watch42);
   if(target&&Math.hypot(target.x-m.x,target.z-m.z)<90){
     cam.position.set(target.x-7*Math.sin(target.yaw),target.y+3.35,target.z+7*Math.cos(target.yaw));
     cam.lookAt(target.x,target.y+.85,target.z);v.cabin.root.visible=false;hero.visible=true;
   }else m.watch42=null;
   cam.updateMatrixWorld();
   let n=0;const used=[];
   for(const o of [...m.group38].sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))){
     if(n>=(window.mobile16?4:8)||Math.hypot(o.x-m.x,o.z-m.z)>125)continue;
     const pos=new T.Vector3(o.x,o.y+2.43,o.z).project(cam);
     const X=innerWidth*(1+pos.x)*.5,Y=innerHeight*(1-pos.y)*.5;
     if(Math.abs(pos.z)>=1||X<50||X>innerWidth-50||Y<35||Y>innerHeight-60||used.some(([x,y])=>Math.abs(x-X)<110&&Math.abs(y-Y)<23))continue;
     if(!m.labels42[n]){
       const tag=document.createElement('div');tag.style.cssText='position:fixed;z-index:17;pointer-events:none;background:#031822d9;border-bottom:2px solid #57e9c1;color:white;font:700 11px system-ui;border-radius:5px;padding:3px 6px;transform:translate(-50%,-100%);white-space:nowrap';
       document.body.append(tag);m.labels42.push(tag)
     }
     const tag=m.labels42[n++];used.push([X,Y]);tag.hidden=false;tag.textContent=o.name+' · '+Math.round(o.v*3.6);tag.style.left=X+'px';tag.style.top=Y+'px';
   }
   for(;n<m.labels42.length;n++)m.labels42[n].hidden=true;
 }
 if(!m.cup)guidance38(m,g.t);
 if(!v.tag37){
   v.tag37=document.createElement('div');v.tag37.style.cssText='position:fixed;z-index:19;pointer-events:none;color:#b6fff3;background:#03212de3;padding:4px 8px;border-radius:6px;font:bold 12px system-ui;transform:translate(-50%,-100%)';document.body.append(v.tag37);
 }
 v.tag37.hidden=true;
 if(m.rival36&&!m.hide37&&!m.cup?.playback){
   const o=m.rival36;
   cam.updateMatrixWorld();
   const pos=new T.Vector3(o.x,o.y+(o.kind==='bus'?3.65:2.35),o.z).project(cam);
   if(Math.abs(pos.x)<.94&&Math.abs(pos.y)<.92&&Math.abs(pos.z)<1&&Math.hypot(o.x-m.x,o.z-m.z)<165){
     v.tag37.textContent=o.name+' · '+Math.round(o.v*3.6)+' km/h';
     v.tag37.style.left=(50+50*pos.x)+'%';v.tag37.style.top=(50-50*pos.y)+'%';v.tag37.hidden=false;
   }
 }
 v.effects.before(v,g,t,hero,cab);v.effects.lens.draw(v,g,t,false);
 if(m.photo24){
   const canvas=m.photo24;m.photo24=null;
   canvas.toBlob(blob=>{
     if(!blob)return;
     const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Kigali-46-'+Date.now()+'.jpg';
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
   },'image/jpeg',.95);
 }
}
R.live15={bind,hud,draw,cue};
})(RW,THREE);
