const {spawn}=require('node:child_process'),assert=require('node:assert/strict');
const relay=spawn(process.execPath,['pc/relay38.cjs'],{stdio:'inherit',env:{...process.env,PORT:18038}});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms)),sessions=[];
async function waitFor(fn){for(let i=0;i<100;i++){if(fn())return;await delay(60)}throw Error('Relay timed out')}
(async()=>{
 try{
   await delay(600);
   for(let i=0;i<16;i++){
     const ws=new WebSocket('ws://127.0.0.1:18038'),messages=[];
     sessions.push({ws,messages});
     ws.onmessage=e=>messages.push(JSON.parse(e.data));
     ws.onopen=()=>ws.send(JSON.stringify({k:'join',name:'Car '+i,host:i===0,code:'KIGALI38',track:1}));
     await waitFor(()=>messages.some(m=>m.k==='list'&&m.names.length===i+1));
   }
   sessions[0].ws.send(JSON.stringify({k:'start'}));
   await waitFor(()=>sessions.every(s=>s.messages.some(p=>p.k==='start')));
   assert.deepEqual(sessions.map(s=>s.messages.find(p=>p.k==='start').index),Array.from({length:16},(_,i)=>i));
   for(const [i,s] of sessions.entries())s.ws.send(JSON.stringify({k:'drive',x:1+i,z:20,y:1,v:0,d:1.4+6.2*Math.floor(i/2),a:0,finish:400}));
   await waitFor(()=>sessions.every(s=>s.messages.some(p=>p.cars?.length===16)));
   console.log('16 clients received the group grid');
 }finally{for(const s of sessions)s.ws.close();relay.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
