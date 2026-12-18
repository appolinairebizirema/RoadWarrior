// Two real Chrome data channels on the same machine, with no external discovery.
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async browser=>{
 const players=await Promise.all([0,1].map(async id=>{
   const page=await browser.newPage();
   await page.setContent('<main></main>');
   for(const f of ['race','direct'])await page.addScriptTag({path:path.resolve('app/src/main/assets/js/'+f+'.js')});
   await page.evaluate(id=>{
     window.RTCPeerConnection=class extends RTCPeerConnection{constructor(){super({iceServers:[]})}};
     window.warnings=[];
     window.link=RW.direct({s:{car:id},tr:(a,b)=>b,btn:()=>'',modal:x=>document.querySelector('main').innerHTML=x,
       say:x=>warnings.push(x),onStart:()=>window.car={x:id,z:id?62:112,end:(w,reason)=>window.result=reason}});
     link.show();document.querySelector('#guestName').value='Racer'+id;
   },id);
   return page;
 }));
 const [a,b]=players;
 async function transfer(from,to,cmd){
   await from.evaluate(k=>link.action(k),cmd);
   const code=await from.evaluate(()=>document.querySelector('#offer')?.value);
   assert.ok(code,JSON.stringify(await from.evaluate(()=>warnings)));
   await to.fill('#reply',code);
 }
 await transfer(a,b,'host');await transfer(b,a,'join');
 await a.evaluate(()=>link.action('answer'));
 await Promise.all(players.map(p=>p.waitForFunction(()=>link.racing)));
 await a.evaluate(()=>link.update(car));
 await b.waitForFunction(()=>{link.update(car);return car.peer?.z===112});
 assert.equal(await b.evaluate(()=>car.peer.driver.name),'Racer0');
 await a.waitForFunction(()=>{link.update(car);return car.peer?.z===62});
 await a.evaluate(()=>link.finish({...car,z:18751,win:true}));
 await b.waitForFunction(()=>{link.update(car);return window.result==='place'});
 for(const page of players)await page.close();
 console.log('Peer invite, start, driver name, distance and finish verified');
};
