(function(R){
'use strict';
class Sound{
 constructor(s){this.s=s;this.beat=0;this.seq=0}
 init(){
   try{
     if(!this.ctx){
       const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
       this.motor=c.createOscillator();this.motor.type='sawtooth';this.gain=c.createGain();this.gain.gain.value=0;
       const filter=c.createBiquadFilter();filter.frequency.value=480;this.motor.connect(filter);filter.connect(this.gain);this.gain.connect(c.destination);this.motor.start();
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
 step(g){
   const c=this.ctx;if(!c||!this.gain)return;
   this.gain.gain.value=g&&this.s.sound?.032:0;
   if(g){
     this.motor.frequency.value=49+this.s.car*4+g.v*.91+(g.v%13)*3;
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
