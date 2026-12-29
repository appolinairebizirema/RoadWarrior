const {spawn}=require('node:child_process'),assert=require('node:assert/strict');
const relay=spawn(process.execPath,['pc/relay38.cjs'],{stdio:'inherit',env:{...process.env,PORT:18038}});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms)),sessions=[];
async function waitFor(fn){for(let i=0;i<100;i++){if(fn())return;await delay(60)}throw Error('Relay timed out')}
(async()=>{
 try{
   await delay(600);
   async function browse(){
     const ws=new WebSocket('ws://127.0.0.1:18038');
     try{
       let result;ws.onopen=()=>ws.send(JSON.stringify({k:'browse'}));
       ws.onmessage=e=>{result=JSON.parse(e.data).rows};await waitFor(()=>result);return result;
     }finally{ws.close()}
   }
   for(let i=0;i<16;i++){
     const ws=new WebSocket('ws://127.0.0.1:18038'),messages=[];
     sessions.push({ws,messages});
     ws.onmessage=e=>messages.push(JSON.parse(e.data));
     ws.onopen=()=>ws.send(JSON.stringify({k:'join',flag:i?'KE':'RW',weather:i?0:2,name:'Car '+i,host:i===0,public:i===0,code:'KIGALI38',track:1}));
     await waitFor(()=>messages.some(m=>m.k==='list'&&m.names.length===i+1));
     if(i===1)assert.deepEqual(await browse(),[['KIGALI38',1,2]]);
     if(i===15)assert.deepEqual(await browse(),[]);
   }
   sessions[0].ws.send(JSON.stringify({k:'start'}));
   await waitFor(()=>sessions.every(s=>s.messages.some(p=>p.k==='start')));
   assert.deepEqual(sessions.map(s=>s.messages.find(p=>p.k==='start').index),Array.from({length:16},(_,i)=>i));
   for(const [i,s] of sessions.entries())s.ws.send(JSON.stringify({k:'drive',spec:{style:56,rgb42:0x112233},x:1+i,z:20,y:1,v:0,d:1.4+6.2*Math.floor(i/2),a:0,finish:400}));
   await waitFor(()=>sessions.every(s=>s.messages.some(p=>p.cars?.length===16)));
   for(const s of sessions){
     assert.equal(s.messages.find(p=>p.k==='start').weather,2);
     const cars=s.messages.find(p=>p.cars?.length===16).cars;
     assert.equal(cars[0].flag,'RW');assert.equal(cars[3].flag,'KE');
     assert.ok(cars.every(o=>o.spec.style===56&&o.spec.rgb42===0x112233));
   }
   console.log('16 clients received distinct grid slots, weather, flags and RGB paint');
 }finally{for(const s of sessions)s.ws.close();relay.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
