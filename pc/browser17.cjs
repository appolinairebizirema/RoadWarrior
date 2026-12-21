const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const mobile of [false,true]){
   const p=await browser.newPage({viewport:{width:850,height:mobile?416:570},hasTouch:mobile,isMobile:mobile}),errors=[];
   p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
   p.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,1400));if(/shader error|VALIDATE_STATUS|not compiled/i.test(e.text()))errors.push(e.text())}});
   p.setDefaultTimeout(180000);
   await p.addInitScript(key=>localStorage.setItem(key,JSON.stringify({preset:0,quality:0,displaySize:0,owned:Array(12).fill(true)})),mobile?'appo_mobile_18':'appo_pc_15');
   await p.goto(pathToFileURL(mobile?'build/mobile16/index.html':'build/PC/Play.html').href);
   const click=q=>p.locator(q).first().evaluate(el=>el.click());
   await click('[data-act=jobs]');await click(mobile?'[data-type=moto]':'[data-type=taxi]');await click('#accept');
   await p.locator('#auto16').waitFor();
   if(!mobile)assert.equal(await p.evaluate(()=>RW.life16.state().view.hero.userData.body.userData.mint),1);
   await click('#walk17');assert.ok(await p.evaluate(()=>!!RW.life16.state().g.world15.foot));
   await p.locator('#walk17').filter({hasText:'Enter'}).waitFor();await click('#walk17');
   await click('#auto16');
   let distance=0;for(let n=0;n<90&&distance<1;n++){await p.waitForTimeout(700);distance=await p.evaluate(()=>RW.life16.state().g.world15.dist)}assert.ok(distance>=1);
   console.log(mobile?'Moto Android layout':'Taxi PC',await p.locator('.lifeHUD').innerText());
   if(!mobile){
     for(const [label,cam] of [['BODY',0],['CABIN',1],['SEAT',6]]){
       await p.evaluate(index=>{const {g}=RW.life16.state();g.world15.cam=index;g.world15.assist=false},cam);
       await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
       const capture=await p.screenshot({type:'jpeg',quality:76});
       for(const part of capture.toString('base64').match(/.{1,1500}/g))console.log('VIEW18'+label+' '+part);
     }
   }
   assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
