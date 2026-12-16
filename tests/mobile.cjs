// Optional integration check using Chrome on a GitHub runner.
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 let page;
 try{
   page=await browser.newPage({viewport:{width:390,height:820},hasTouch:true,isMobile:true});
   const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
   page.on('console',msg=>{if(msg.type()==='error'){
     console.error(msg.text().slice(0,1200));if(/shader|webgl|framebuffer/i.test(msg.text()))errors.push(msg.text().slice(0,300))
   }});
   await page.goto(pathToFileURL(path.resolve('app/src/main/assets/index.html')).href);
   const act=id=>page.locator((id==='events'?'nav ':'')+'[data-act="'+id+'"]').tap({timeout:20000});
   const pic=name=>page.screenshot({path:'checks/'+name+'.png',timeout:30000});
   await page.waitForSelector('[data-act=play]',{timeout:30000});await pic('menu');
   await act('garage');await act('next');await pic('garage');await act('home');
   await act('events');await pic('events');await act('mode-free');await page.locator('.play[data-act=home]').tap();
   await act('play');await page.locator('#distance').filter({hasText:/^[1-9][0-9]+ m$/}).waitFor({timeout:60000});
   await pic('race');await act('camera');await pic('cockpit');
   await act('pause');await act('resume');await act('pause');await act('quit');
   await page.setViewportSize({width:320,height:568});await pic('small');
   await act('settings');await act('lang');await act('home');
   assert.equal((await page.locator('[data-act=play]').textContent()).trim(),'Race now');
   assert.deepEqual(errors,[]);
   await page.close();await require("./visual.cjs")(browser);
 }catch(error){
   if(page)await page.screenshot({path:'checks/problem.png',timeout:30000}).catch(()=>{});
   throw error;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});