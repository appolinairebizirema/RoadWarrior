// Pure input adapter shared by the V11 city and road simulations. Called at
// physics frequency, even when a frame spans several simulation substeps.
export function heldBrake(g,dt,i){
 const enabled=i.holdReverse && g.s.holdReverse && !i.hand && !i.clutch &&
   g.engine!==false && (!g.city||['S','D','R'].includes(g.range));
 const held=enabled && i.brake && !i.gas && (i.pressure??1)>.12;
 if(g.backAssist&&(!g.reverse||g.city&&g.range!=='R'))g.backAssist=false;
 if(!g.backAssist){
   if(!held||g.reverse||g.v>.001){g.holdTime=0;return i}
   g.holdTime=(g.holdTime||0)+dt;
   // Give timed service and parking stops a chance to complete.
   const threshold=g.lesson||g.job?1.4:.8;
   if(g.holdTime+1e-7<threshold)return i;
   g.holdTime=0;
   if(!g.select('R'))return i;
   g.backAssist=true;g.emit('reverse');
 }
 if(held){
   return {...i,gas:true,brake:false,boost:false,pressure:0,throttle:i.pressure??1};
 }
 // Never apply forward drive while the car is rolling backwards.
 if(g.v>.001)return {...i,brake:true,pressure:1,gas:false,boost:false};
 if(g.select('D'))g.backAssist=false;
 return i;
}
