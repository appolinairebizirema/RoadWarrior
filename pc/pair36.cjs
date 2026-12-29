const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const local=process.argv.includes('--local');
 try{
   const pages=await Promise.all([false,true].map(async mobile=>{
     const p=await browser.newPage({bypassCSP:local,viewport:{width:660,height:384},hasTouch:mobile,isMobile:mobile});
     p.setDefaultTimeout(120000);
     p.on('console',m=>{if(m.text().startsWith('Rush36')||m.type()==='error')console.log(m.text().slice(0,600))});
     p.on('pageerror',e=>console.log('Client error',e.stack?.slice(0,460)));
     await p.addInitScript(({key,local})=>{
       localStorage.setItem(key,JSON.stringify({preset:0,quality:0,displaySize:0,owned:Array(12).fill(true)}));
       if(local)window.addEventListener('DOMContentLoaded',()=>{
         const Peer0=window.Peer;if(!Peer0)return;
         window.Peer=class extends Peer0{constructor(id){super(id,{host:'127.0.0.1',port:9011,path:'/',secure:false,config:{iceServers:[]}})}};
       });
     },{key:mobile?'appo_mobile_24':'appo_pc_15',local});
     await p.goto(pathToFileURL(mobile?'build/mobile16/index.html':'build/PC/Play.html').href);
     return p;
   }));
   const [a,b]=pages;
   for(const p of pages)await p.evaluate(()=>{
     const old=window.Peer;
     window.Peer=class extends old{
       constructor(...args){
         super(...args);
         this.on('error',e=>console.log('Rush36 peer error',e.type));
         this.on('open',()=>console.log('Rush36 signalling open'));
         this.on('connection',c=>this.check(c));
       }
       connect(...args){const c=super.connect(...args);this.check(c);return c}
       check(c){
         c.on('open',()=>console.log('Rush36 channel open'));
         c.on('close',()=>console.log('Rush36 channel closed'));
         const seen=new Set();
         c.on('data',p=>{if(!seen.has(p.k)){seen.add(p.k);console.log('Rush36 received',p.k)}});
       }
     };
   });
   const click=(p,q)=>p.locator(q).first().evaluate(el=>el.click());
   const both=fn=>Promise.all(pages.map(fn));
   const until=async(p,fn,timeout=150000)=>{
      const end=Date.now()+timeout;
      while(Date.now()<end){
        if(await p.evaluate(fn))return;
        await p.waitForTimeout(400);
      }
      throw Error('Rush36 wait '+fn.toString().slice(0,120)+' '+await p.evaluate(()=>document.querySelector('#live36,#msg36')?.textContent));
   };
   const wait=fn=>both(p=>until(p,fn));
   for(const quick of [false,true]){
     await both(async p=>{await click(p,'#cup25');await click(p,'#online36')});
     for(const p of pages)await p.evaluate(()=>new MutationObserver(()=>console.log('Rush36 status',document.querySelector('#msg36')?.textContent?.replace(/ROOM CODE.*/, 'room ready'))).observe(document.querySelector('#msg36'),{childList:true}));
     await a.locator('#name36').fill('Keza');await b.locator('#name36').fill('Gisa');
     if(!quick){
       await a.locator('#contact37').evaluate(el=>el.click());
       await click(a,'#create36');
       await until(a,()=>document.querySelector('#msg36')?.textContent.startsWith('ROOM CODE'),50000);
       const code=(await a.locator('#msg36').textContent()).slice(-8);
       await b.locator('#code36').fill(code);await click(b,'#join36');
     }else{
       await click(a,'#quick36');
       await until(a,()=>document.querySelector('#msg36')?.textContent.startsWith('Waiting'),50000);
       await click(b,'#quick36');
     }
     await wait(()=>RW.life16.state().g?.world15?.cup?.online36&&document.querySelector('#live36')?.textContent.includes(' ms '));
     assert.equal(await b.evaluate(()=>RW.life16.state().g.world15.touch37),!quick);
     assert.equal(await a.evaluate(()=>RW.life16.state().g.world15.rival36.name),'Gisa');
     assert.equal(await b.evaluate(()=>RW.life16.state().g.world15.rival36.name),'Keza');
     await wait(()=>!!RW.life16.state().g.world15.visual37);
     await click(a,'#chat37');
     await a.locator('dialog[open] input').last().fill('Muraho');
     await a.locator('dialog[open] form button').last().evaluate(el=>el.click());
     await until(b,()=>document.querySelector('#live36 small')?.textContent.includes('Muraho'));
     console.log('V45 both opponent models visible and chat verified');
     await a.keyboard.down('ArrowUp');
     await until(b,()=>RW.life16.state().g.world15.rival36.d>3);
     await a.keyboard.up('ArrowUp');await b.keyboard.down('ArrowUp');
     await until(a,()=>RW.life16.state().g.world15.rival36.d>3);
     await b.keyboard.up('ArrowUp');
     console.log('Rush36',local?'local':'cloud',quick?'Quick Match':'Room Code','PC and mobile both moved');
     if(!quick){
       await both(p=>click(p,'#again36'));
       await wait(()=>RW.life16.state().g.world15.round36===2&&RW.life16.state().g.world15.cup.cars[7].d<2);
       console.log('Rush36 rematch verified');
       await both(p=>click(p,'#leave36'));
       await both(p=>p.reload());
     }
   }
   await both(p=>click(p,'#leave36'));
   await both(p=>p.reload());
   await both(async p=>{await click(p,'#cup25');await click(p,'#online36');await click(p,'#rush36 details summary')});
   await a.locator('#weather42').selectOption({index:2});
   await click(a,'#host38');
   await until(a,()=>document.querySelector('#msg36')?.textContent.startsWith('GROUP '));
   const groupCode=(await a.locator('#msg36').textContent()).split(' ')[1];
   await b.locator('#code36').fill(groupCode);await click(b,'#join38');
   await until(a,()=>!document.querySelector('#start38').disabled);
   await click(a,'#start38');
   await wait(()=>RW.life16.state().g?.world15?.group38?.length===1);
   await wait(()=>RW.life16.state().g.world15.visual40===true);
   await wait(()=>RW.life16.state().g.world15.weather42===2&&RW.life16.state().g.wet);
   console.log('Group 3D opponents and synchronized rain confirmed');
   await click(a,'#group40 button');await until(a,()=>document.querySelector('dialog[open] pre')?.textContent.includes('★'));
   await click(a,'dialog[open] header button');
   await b.keyboard.down('ArrowUp');
   await until(a,()=>RW.life16.state().g.world15.group38[0]?.d>3);
   await b.keyboard.up('ArrowUp');
   console.log('Group sprint PC/mobile positions confirmed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
