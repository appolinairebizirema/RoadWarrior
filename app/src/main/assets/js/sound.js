(function(R){
'use strict';
// Clips use one byte per sample with logarithmic companding. Decoding to
// native Web Audio buffers keeps pitch changes and mixing off the UI thread.
function unpack(key){
 const bytes=atob(R.clips[key]),out=new Float32Array(bytes.length);
 for(let i=0;i<out.length;i++){
   let n=(bytes.charCodeAt(i)-128)/127;
   out[i]=Math.sign(n)*(Math.pow(256,Math.abs(n))-1)/255;
 }
 return out;
}
// Constant power transitions between neighbouring recordings. Coasting
// blends to a separate set of off-throttle recordings above idle.
function engineMix(g){
 const rpm=g.rpm,load=g.gas&&g.shift<.06;
 const over=load?0:Math.max(0,Math.min(1,(rpm-1550)/1150));
 const voices={};
 for(const layer of ['on','off']){
   const low=layer==='on'?1:3;
   const f=Math.max(low,Math.min(7,rpm/1000)),a=Math.floor(f),b=Math.min(7,a+1);
   const power=layer==='on'?1-over:over;
   voices[layer+'_'+a*1000]=Math.sqrt(power*(1-(f-a)));
   if(a!==b)voices[layer+'_'+b*1000]=Math.sqrt(power*(f-a));
 }
 const gain=g.shift>.055?.48:load?(g.boost?1.55:1.29):.49+.19*over;
 return {voices,gain,rpm};
}
R.unpackEngine=unpack;R.engineMix=engineMix;
class Sound{
 constructor(s){this.s=s;this.beat=0;this.seq=0}
 init(context){
   try{
     if(!this.ctx){
       const c=this.ctx=context||new (window.AudioContext||window.webkitAudioContext)();
       this.gain=c.createGain();this.gain.gain.value=0;
       this.filter=c.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=4200;
       const limiter=c.createDynamicsCompressor();limiter.threshold.value=-8;limiter.ratio.value=5;
       this.filter.connect(this.gain);this.gain.connect(limiter);limiter.connect(c.destination);
       this.loops=Object.keys(R.clips).map(key=>{
         const samples=unpack(key),buf=c.createBuffer(1,samples.length,24000);
         buf.getChannelData(0).set(samples);
         const src=c.createBufferSource(),level=c.createGain();
         level.gain.value=0;src.buffer=buf;src.loop=true;
         src.connect(level);level.connect(this.filter);src.start();
         return {key,src,level,rpm:Number(key.split('_')[1])};
       });
       // Air and tyre hiss change with road speed, separately from RPM.
       const air=c.createBuffer(1,c.sampleRate*2,c.sampleRate),a=air.getChannelData(0);
       for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
       const noise=c.createBufferSource(),road=c.createBiquadFilter();
       road.type='bandpass';road.frequency.value=1400;road.Q.value=.61;
       this.hiss=c.createGain();this.hiss.gain.value=0;
       noise.buffer=air;noise.loop=true;noise.connect(road);road.connect(this.hiss);this.hiss.connect(limiter);noise.start();
     }else if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
   }catch(_){}
 }
 note(f,end,len,gain,type='sine',delay=0){
   const c=this.ctx;if(!c)return;
   const o=c.createOscillator(),v=c.createGain(),t=c.currentTime+delay;
   o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
   v.gain.setValueAtTime(gain,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);
   o.connect(v);v.connect(c.destination);o.start(t);o.stop(t+len);
 }
 event(k){
   if(!this.s.sound)return;
   if(k==='hit'||k==='break'||k==='over'){this.note(113,22,.46,.13,'sawtooth');if(navigator.vibrate)navigator.vibrate(45)}
   else if(k==='nitro')this.note(120,780,.57,.056,'triangle');
   else if(k==='pulse')this.note(760,155,.099,.036,'triangle');
   else if(k==='coin')this.note(1230,1680,.1,.075);
   else{this.note(550,720,.13,.081);if(k!=='tap')this.note(880,1080,.22,.095,'sine',.08)}
   if(this.s.voice&&window.speechSynthesis&&['win','perfect','boss','gate'].includes(k)){
     const phrase={win:'Victory',perfect:'Perfect nitro',boss:'Boss ahead',gate:'Checkpoint'};
     try{let m=new SpeechSynthesisUtterance(phrase[k]);m.lang='en-US';speechSynthesis.speak(m)}catch(_){}
   }
 }
 step(g,now){
   const c=this.ctx;if(!c||!this.gain)return;
   if(!this.loops||!this.hiss)return;
   const t=now??c.currentTime;
   if(!g||!this.s.sound){
     this.gain.gain.setTargetAtTime(0,t,.012);this.hiss.gain.setTargetAtTime(0,t,.012);
   }else{
     const m=engineMix(g);
     this.gain.gain.setTargetAtTime(m.gain,t,.028);
     this.filter.frequency.setTargetAtTime(g.gas?7900:2750,t,.07);
     for(const l of this.loops){
       const weight=m.voices[l.key]||0;
       const rate=Math.max(.48,Math.min(2.15,m.rpm/l.rpm))*[1,1.03,.9,.96,1.06,1.09][this.s.car];
       l.src.playbackRate.setTargetAtTime(rate,t,.021);
       l.level.gain.setTargetAtTime(weight,t,.028);
     }
     const wet=g.track[2]==='rain';
     this.hiss.gain.setTargetAtTime(Math.min(1,g.v/65)*(g.skid?.18:g.braking?.11:wet?.055:.034),t,.067);
   }
   if(g){
     if(this.s.music&&this.beat<c.currentTime){
       let k=this.seq++%16;this.beat=c.currentTime+.151;
       if([0,3,6,8,12,14].includes(k))this.note(150,34,.18,.15);
       if(k%2)this.note(5300,400,.045,.014,'square');
       let a=[220,0,330,294,0,440,392,0,196,0,294,330,0,392,294,0][k];if(a)this.note(a,a,.37,.068,'triangle');
     }
   }
 }
}
R.Sound=Sound;
})(RW);
