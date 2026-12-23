const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const mobile of [false]){
   const p=await browser.newPage({viewport:{width:850,height:mobile?416:570},hasTouch:mobile,isMobile:mobile}),errors=[];
   p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
   p.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,1400));if(/shader error|VALIDATE_STATUS|not compiled/i.test(e.text()))errors.push(e.text())}});
   p.setDefaultTimeout(180000);
   await p.addInitScript(key=>localStorage.setItem(key,JSON.stringify({detail:true,preset:0,quality:0,displaySize:0,owned:Array(12).fill(true)})),mobile?'appo_mobile_24':'appo_pc_15');
   await p.goto(pathToFileURL(mobile?'build/mobile16/index.html':'build/PC/Play.html').href);
   const click=q=>p.locator(q).first().evaluate(el=>el.click());
   const log=()=>p.evaluate(()=>{const {g,view}=RW.life16.state();return {buttons:[...document.querySelectorAll('[data-act]')].map(b=>b.dataset.act).slice(0,40),mode:g?.mode,rivals:g?.rivals?.length,z:g?.z,remaining:g?.world15?.remaining,doors:view.doors,boot:view.boot}});
   const snap=async k=>{
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
     console.log(k,JSON.stringify(await log()));
     for(const part of (await p.screenshot({type:'jpeg',quality:80})).toString('base64').match(/.{1,1500}/g))console.log('VIEW22'+k+' '+part);
   };
   const act=async k=>{const q='[data-act="'+k+'"]';if(await p.locator(q).count())await click(q)};
   await p.locator('[data-act=jobs]').waitFor();console.log('HOME',JSON.stringify(await log()));
   await act('garage');await p.waitForTimeout(1800);await act('doors');await act('boot');await p.waitForTimeout(2400);await snap('BAY');
   await p.reload();await p.locator('[data-act=jobs]').waitFor();await act('play');await act('green');await p.keyboard.down('ArrowUp');await p.waitForTimeout(3200);await snap('RACE');await p.keyboard.up('ArrowUp');
   await p.reload();await click('[data-act=jobs]');await click('[data-type=bus]');await click('#accept');await click('#auto16');await p.waitForTimeout(4000);await snap('JOB');
   await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
