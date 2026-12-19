// Render a deterministic driving sequence through the APK's actual Web Audio graph.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async browser=>{
 const page=await browser.newPage();
 for(const f of ['js/race',...fs.readdirSync('app/src/main/assets/audio').filter(f=>f.endsWith('.js')).map(f=>'audio/'+f.slice(0,-3)),'js/sound']){
   await page.addScriptTag({path:path.resolve('app/src/main/assets/'+f+'.js')});
 }
 const {pcm,rms,peak,gears}=await page.evaluate(async()=>{
   const rate=24000,secs=13,ctx=new OfflineAudioContext(1,rate*secs,rate);
   const s=RW.upgrade(),m=new RW.Sound(s),g=new RW.Race(s,'free',0);
   m.init(ctx);if(m.loops.length!==12)throw Error('incomplete recording bank');
   m.event('ignition');m.rush(-1,.19,3.2);m.rush(1,.18,9.1);
   const gears=[];
   for(let i=0;i<secs*60;i++){
     const t=i/60;
     g.step(1/60,{gas:t>=1&&t<6||t>=8&&t<10,brake:t>=10});
     g.horn=t>=7.21&&t<7.57;
     if(!gears.includes(g.gear))gears.push(g.gear);
     m.step(t>=12.8?null:g,t);
   }
   const audio=(await ctx.startRendering()).getChannelData(0),rms=[];
   let pcm='',peak=0;
   for(let i=0;i<audio.length;i++){
     const x=audio[i];if(!Number.isFinite(x))throw Error('bad audio');
     peak=Math.max(peak,Math.abs(x));const j=Math.floor(i/rate);
     rms[j]=(rms[j]||0)+x*x/rate;
     const sample=Math.round(Math.max(-1,Math.min(1,x))*32767);
     pcm+=String.fromCharCode(sample&255,(sample>>8)&255);
   }
   return {pcm:btoa(pcm),rms:rms.map(v=>Math.sqrt(v)),peak,gears};
 });
 console.log('Sound RMS by second',rms.map(x=>x.toFixed(3)),'peak',peak,'gears',gears);
 assert.ok(rms[0]>.002&&rms[4]>rms[0]&&rms[12]<rms[4]&&gears.length>=4);
 assert.ok(peak>0&&peak<1);
 const body=Buffer.from(pcm,'base64'),h=Buffer.alloc(44);
 h.write('RIFF');h.writeUInt32LE(body.length+36,4);h.write('WAVEfmt ',8);
 h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);
 h.writeUInt32LE(24000,24);h.writeUInt32LE(48000,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);
 h.write('data',36);h.writeUInt32LE(body.length,40);
 fs.writeFileSync('checks/engine.wav',Buffer.concat([h,body]));
 fs.copyFileSync('app/src/main/assets/audio/credits.txt','checks/credits.txt');
 // Exercise the Garage audition through each car's own Web Audio graph.
 const revs=await page.evaluate(async()=>{
   const chunks=[];
   for(let id=0;id<RW.cars.length;id++){
     const ctx=new OfflineAudioContext(1,96000,24000),s=RW.load();
     s.car=id;
     const m=new RW.Sound(s);m.init(ctx);
     for(let frame=0;frame<240;frame++){
       const t=frame/60,phase=Math.max(0,Math.min(1,(t-.36)/1.7));
       const rpm=t<2.06?980+5990*phase:980+5990*Math.exp(-(t-2.06)*2.4);
       m.step(t>3.4?null:{demo:id,v:0,rpm,shift:0,gas:t>.36&&t<2.06,track:[]},t);
     }
     const data=(await ctx.startRendering()).getChannelData(0);
     let raw='',power=0;
     for(const x of data){
       power+=x*x;
       const n=Math.round(Math.min(1,Math.max(-1,x))*32767);
       raw+=String.fromCharCode(n&255,(n>>8)&255);
     }
     if(!(power/data.length>.0001))throw Error('Empty engine '+id);
     chunks.push(btoa(raw));
   }
   return chunks;
 });
 const all=Buffer.concat(revs.map(x=>Buffer.from(x,'base64')));
 h.writeUInt32LE(all.length+36,4);h.writeUInt32LE(all.length,40);
 fs.writeFileSync('checks/garage.wav',Buffer.concat([h,all]));
 await page.close();
};
