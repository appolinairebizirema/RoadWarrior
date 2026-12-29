const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const local=process.argv.includes('--local');
 try{
   const pages=await Promise.all([false,true,true].map(async mobile=>{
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
   await both(async p=>{await click(p,'#cup25');await click(p,'#online36');await click(p,'#rush36 details summary')});
   const key='test'+process.env.GITHUB_RUN_ID;
   await both(p=>p.evaluate(key=>{
     const run=RW.grid38.open;
     RW.grid38.open=(dialog,host,code,...rest)=>run(dialog,host,code==='CONVOY4F'?key:code,...rest);
   },key));
   await click(a,'#convoy41');
   await until(a,()=>document.querySelector('#msg36')?.textContent.startsWith('GROUP '));
   for(const p of pages.slice(1)){
     await click(p,'#convoy41');
     await until(p,()=>document.querySelector('#msg36')?.textContent.startsWith('GROUP '));
   }
   await until(a,()=>document.querySelector('#msg36').textContent.includes('3/16'));
   await click(a,'#start38');
   await wait(()=>RW.life16.state().g?.world15?.group38?.length===2);
   await wait(()=>{const m=RW.life16.state().g.world15;return m.group38.every(o=>Math.hypot(o.x-m.x,o.z-m.z)>3)});
   console.log('Public Free Drive 3 clients connected with distinct starting points');
   await b.keyboard.down('ArrowUp');
   await until(a,()=>RW.life16.state().g.world15.group38.some(o=>o.v>1));
   console.log('Convoy motion verified');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
