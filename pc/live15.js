(function(R,T){
const N=R.network15,P=N.points,cams=['CHASE','COCKPIT','BONNET','BUMPER','WHEEL','DRONE'];
let state,board,mix;
function bind(get){
 state=get;board=document.createElement('canvas');board.width=480;board.height=358;
 board.style.cssText='position:fixed;left:2%;top:30%;width:min(238px,26vw,36vh);z-index:18;pointer-events:none;border-radius:12px';
 board.hidden=true;document.body.append(board);
 window.addEventListener('keydown',e=>{
   const {action,page,g}=get(),k=e.key.toLowerCase();
   if(document.querySelector('dialog[open],input:focus')||document.body.classList.contains('still'))return;
   if(page==='home'&&k==='o'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)action('open15');return}
   const m=g?.world15;
   if(page!=='play'||!m||!['tab','c','1','2','3','4','5','6','7','y'].includes(k))return;
   e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
   if(k==='tab'){m.target=(m.target+(e.shiftKey?13:1))%14;N.gps(m);m.arrived=false;m.assist=false}
   else if(k==='y'){m.assist=!m.assist&&!m.arrived}
   else if(k==='7'){m.replay=m.replay||m.history.length<2?null:{start:performance.now()}}
   else m.cam=k==='c'?(m.cam+1)%6:Number(k)-1;
 },true);
}
function cue(m){
 const d=N.steerTo(m);
 return m.arrived?'You have arrived at '+N.names[m.target]:(Math.abs(d)>2?'Turn around':Math.abs(d)<.32?'Continue':d<0?'Turn left':'Turn right')+' towards '+N.names[m.target];
}
function sound(m){
 const {snd,s}=state(),c=snd.ctx;
 if(!m||!s.sound||!c||!c.createStereoPanner){if(mix)mix.g.gain.value=0;return}
 if(!mix){
  const o=c.createOscillator(),p=c.createStereoPanner(),g=c.createGain();
  o.type='triangle';g.gain.value=0;o.connect(p).connect(g).connect(snd.gain);o.start();mix={o,p,g};
 }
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
 board.hidden=!m||document.body.classList.contains('still');
 sound(board.hidden?null:m);
 if(board.hidden)return;
 const c=board.getContext('2d');c.clearRect(0,0,480,358);c.fillStyle='#041321ed';c.fillRect(0,0,480,358);
 c.save();c.beginPath();c.rect(0,57,480,203);c.clip();c.translate(240,186);c.rotate(-m.a);c.scale(.81,.81);
 const pt=p=>[p[0]-m.x,p[1]-m.z];
 c.lineCap=c.lineJoin='round';c.strokeStyle='#596477';c.lineWidth=14;c.beginPath();
 for(const e of N.near(m.x,m.z,4)){c.moveTo(...pt(e.p));c.lineTo(...pt(e.q))}
 c.stroke();c.strokeStyle='#34f6ce';c.lineWidth=7;c.beginPath();c.moveTo(0,0);
 for(const n of m.path.slice(0,70))c.lineTo(...pt(P[n]));c.stroke();
 c.fillStyle='#ffa849';for(const e of m.traffic)if(e)c.fillRect(e.x-m.x-3,e.z-m.z-3,6,6);
 c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(240,164);c.lineTo(254,198);c.lineTo(240,191);c.lineTo(226,198);c.fill();
 c.font='bold 27px sans-serif';c.fillText(N.names[m.target],18,37,296);c.fillStyle='#43f4c9';c.textAlign='right';
 c.fillText(m.arrived?'ARRIVED':Math.round(m.remaining)+' m',460,37);c.textAlign='left';
 c.font='bold 21px sans-serif';c.fillText((m.replay?'REPLAY':m.assist?'AUTO':'MANUAL')+'   /   '+cams[m.cam]+'   /   '+Math.round(m.fuel)+'% FUEL',16,288,450);
 c.fillStyle='#fff';c.fillText('Tab GPS    Y Auto    C Cam    7 Replay',16,321,450);
 c.font='16px sans-serif';c.fillStyle='#acc4d7';c.fillText('© OpenStreetMap contributors  •  ODbL',16,346);
}
function draw(v,g,t){
 const m=g.world15,hero=v.hero,body=hero.userData.body,u=body.userData,cam=v.camera;
 if(v.chunks.size)v.clearChunks();v.chunkId=null;
 v.gate.visible=v.ramp.visible=v.dome.visible=v.crossing.root.visible=false;
 if(v.urban)v.urban.root.visible=false;if(v.ridge)v.ridge.root.visible=false;
 for(const items of Object.values(v.cache))for(const o of items)o.visible=false;
 v.scene.fog.near=68;v.scene.fog.far=202;v.weather.light(v,g.z,0,t,false,g);
 R.district15(v,g);
 let {x,h,z,a,dist}=m;
 if(m.replay){
   const j=Math.floor((performance.now()-m.replay.start)/65);
   if(m.history[j])[x,h,z,a,dist]=m.history[j];else m.replay=null;
 }
 const e=N.nearest(x,z).e,s=Math.sin(a),c=Math.cos(a);
 const slope=Math.atan2(e.q[2]-e.p[2],e.len)*(e.x*s-e.z*c);
 const id=g.reverse?0:m.cam,cab=id===1;
 hero.visible=!cab;hero.position.set(x,h+.064,z);hero.rotation.set(slope,-a,m.roll,'YXZ');
 body.position.y=g.ride.heave;body.rotation.set(g.ride.pitch,0,g.ride.roll);
 for(const leaf of u.doors||[])leaf.rotation.set(0,0,0);
 for(const w of u.wheels){R.travel(body,w,g.ride);w.rotation.set(-dist/.37,w.position.z<0?-g.steering*.48:0,0,'YXZ')}
 for(const lamp of u.brakes)lamp.material.opacity=g.braking?1.2:.5;
 for(const jet of u.jets)jet.visible=g.boost;
 R.damage(body,g);
 const [back,right,height,aim,fov]=[[7.9,0,3.19,8,60],[.05,-.36,1.32,20,72],[-1.23,0,1.21,17,69],[-2.55,0,.48,20,80],[.93,1.29,.46,9,81],[11,0,33,2,55]][id];
 const dir=g.reverse?-1:1;
 cam.position.set(x-s*back*dir+c*right,h+height-back*dir*slope,z+c*back*dir+s*right);
 cam.lookAt(x+s*aim*dir,h+(id===0?1.02:1.16)+aim*dir*slope,z-c*aim*dir);
 cam.fov=fov+Math.min(7,g.v*.12);cam.updateProjectionMatrix();
 v.rain.visible=!!g.wet;v.rain.position.set(x,h-(t*14%7),z);
 v.cabin.update(cam,cab,g);v.spray.update(g,hero,!!g.wet&&!cab);
 v.effects.before(v,g,t,hero,cab);v.effects.lens.draw(v,g,t,false);
}
R.live15={bind,hud,draw,cue};
})(RW,THREE);
