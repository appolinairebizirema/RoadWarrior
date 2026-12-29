const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const mobile of (process.argv[2]?[process.argv[2]==='mobile']:[false,true])){
   const p=await browser.newPage({viewport:{width:850,height:mobile?416:570},hasTouch:mobile,isMobile:mobile}),errors=[];
   p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
   p.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,1400));if(/shader error|VALIDATE_STATUS|not compiled/i.test(e.text()))errors.push(e.text())}});
   p.setDefaultTimeout(180000);
   await p.addInitScript(key=>localStorage.setItem(key,JSON.stringify({preset:0,quality:0,displaySize:0,owned:Array(12).fill(true)})),mobile?'appo_mobile_24':'appo_pc_15');
   await p.goto(pathToFileURL(mobile?'build/mobile16/index.html':'build/PC/Play.html').href);
   const click=q=>p.locator(q).first().evaluate(el=>el.click());
   await click('[data-act=jobs]');await click(mobile?'[data-type=bus]':'[data-type=taxi]');assert.equal(await p.locator('#from16,#to16').count(),0);
   assert.ok((await p.locator('.assignment19').innerText()).includes('2.5 km'));
   await click('#accept');
   await p.locator('#route16').waitFor();assert.equal(await p.locator('#auto16').count(),0);
   if(!mobile)assert.equal(await p.evaluate(()=>RW.life16.state().view.hero.userData.body.userData.mint),1);
   await p.evaluate(()=>{const g=RW.life16.state().g;g.hp=g.maxHp*.4;g.flat14=true;g.v=0});
   await p.locator('#sana46').waitFor();
   if(mobile)await p.locator('#sana46').tap();else await p.keyboard.press('F10');
   assert.ok(await p.evaluate(()=>{const g=RW.life16.state().g;return !g.flat14&&g.hp===g.maxHp&&g.world15.shift!=null}));
   console.log('Roadside repair verified',mobile?'mobile':'PC');
   await click('#walk17');assert.ok(await p.evaluate(()=>!!RW.life16.state().g.world15.foot));
   await p.locator('#walk17').filter({hasText:'Enter'}).waitFor();await click('#walk17');
   await p.keyboard.down('ArrowUp');
   let distance=0;for(let n=0;n<90&&distance<1;n++){await p.waitForTimeout(700);distance=await p.evaluate(()=>RW.life16.state().g.world15.dist)}assert.ok(distance>=1);await p.keyboard.up('ArrowUp');
   console.log(mobile?'Bus Android layout':'Taxi PC',await p.locator('.lifeHUD').innerText());
   assert.equal(await p.evaluate(()=>window.FleetData19.length),8);
   {
     for(const [label,cam] of (mobile?[['BUS',0],['SIDE',4],['SEATS',6],['CLOSE',6],['CAB',1],['EXIT',0]]:[['TAXI',0],['DRONE',5],['LONG',4]])){
       if(label==='DRONE'){
         const got=p.waitForEvent('download',{timeout:60000});
         await click('#photo24');const shot=await got;
         assert.match(shot.suggestedFilename(),/^Kigali-46-.*[.]jpg$/);
         assert.equal(await shot.failure(),null);
         console.log('Photo mode download verified');
       }
       await p.evaluate(([index,name])=>{const {g,view}=RW.life16.state();
       if(name==='LONG'){
         const L=RW.life16;
         L.start(g,view,L.offer('bus',5,1));
         if(view.hero.userData.body.userData.ext24!==3.51)throw Error('PC coach');
       }
       g.world15.close21=name==='CLOSE';if(index===6){g.world15.shift.stage='ride';g.world15.remaining=500;g.world15.arrived=false}
       if(name==='EXIT'){g.world15.shift.stage='exit';g.world15.shift.timer=3.1;g.v=0}
       g.world15.cam=index;g.world15.assist=false},[cam,label]);
       await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
       const capture=await p.screenshot({type:'jpeg',quality:90});
       for(const part of capture.toString('base64').match(/.{1,1500}/g))console.log('VIEW22'+label+' '+part);
     }
   }
   const snap=async k=>{
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
     for(const part of (await p.screenshot({type:'jpeg',quality:82})).toString('base64').match(/.{1,1500}/g))console.log('VIEW22'+k+' '+part);
   };
   await p.reload();await click('[data-act=jobs]');await click('[data-type=bus]');await click('#express27');
   assert.ok(await p.evaluate(async()=>{
     const ctx=new OfflineAudioContext(1,44100,44100);
     const buf=await ctx.decodeAudioData(Uint8Array.from(atob(window.Station27),ch=>ch.charCodeAt(0)).buffer);
     return buf.duration>11&&buf.duration<13;
   }));
   await click('#hide27');await snap(mobile?'BUSPHONE':'PLATFORM');
   assert.ok(await p.evaluate(()=>{
     const {g,view}=RW.life16.state(),m=g.world15;
     return m.hide27&&view.bay27.visible&&m.target===5&&m.remaining<16&&!m.assist;
   }));
   await click('#tools27');await p.locator('#route16').waitFor();await click('#route16');
   await p.locator('#kigaliAtlas input').fill('KN 13');
   await click('#kigaliAtlas .places button');await click('#here29');await click('#plus29');
   await click('#kigaliAtlas .closeMap');await click('#tools27');
   // Exercise the real HUD at an isolated arrival and advance passenger timers.
   await p.evaluate(()=>{
     const {g}=RW.life16.state(),m=g.world15;
     RW.network15.reset(m,5);m.a=RW.life16.bay28(5).a;m.remaining=0;g.v=0;
   });
   await click('#open27');
   await p.locator('.lifeHUD strong').filter({hasText:'Barinjira'}).waitFor();
   await p.evaluate(()=>{
     const j=RW.life16.state().g.world15.shift;
     j.timer=RW.life16.duration(j)-.005;
   });
   await click('#close27');
   await p.evaluate(()=>{RW.life16.state().g.world15.shift.closeTime27=.719});
   await click('#signal27');
   assert.ok(await p.evaluate(()=>{
     const {g}=RW.life16.state(),m=g.world15;
     return m.target===14&&m.shift.stage==='ride'&&!m.shift.signal27&&!m.assist;
   }));
   if(!mobile){
     for(const [id,name] of [[3,'KCC'],[11,'STADIUM'],[10,'ARENA'],[6,'CBD']]){
       await p.evaluate(id=>{
         const {g}=RW.life16.state(),m=g.world15;
         m.target=id;RW.network15.reset(m,id);m.cam=0;
       },id);
       await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
       const before=await p.evaluate(()=>{const m=RW.life16.state().g.world15;return [m.x,m.z,m.a]});
       await click('#look27');await snap(name);
       assert.deepEqual(await p.evaluate(()=>{const m=RW.life16.state().g.world15;return [m.x,m.z,m.a]}),before);
       await click('#look27');
     }
   }
   if(!mobile){
     for(const [id,name] of [[8,'REBERO'],[9,'GISOZI'],[2,'MARKET']]){
       await p.evaluate(id=>{
         const {g}=RW.life16.state(),m=g.world15;
         m.target=id;RW.network15.reset(m,id);m.cam=5;
       },id);
       await snap(name);
     }
   }
   await p.reload();await p.locator('#cup25').waitFor();await click('#cup25');assert.equal(await p.locator('#classic41').count(),1);await click('#grid25');
   assert.equal(await p.evaluate(()=>RW.life16.state().g?.world15?.cup?.cars.length),8);
   assert.equal(await p.locator('#reset26').count(),0);await snap(mobile?'PHONE':'GRID');
   await p.evaluate(()=>{RW.life16.state().g.world15.cup.time=-.1});
   await p.keyboard.down('ArrowUp');
   for(let n=0;n<95;n++){await p.waitForTimeout(800);if(await p.evaluate(()=>RW.life16.state().g.world15.cup.cars[7].d>3))break}
   assert.ok(await p.evaluate(()=>RW.life16.state().g.world15.cup.cars[7].d>3));
   await p.keyboard.up('ArrowUp');
   if(!mobile){
     await p.reload();await click('[data-act=garage]');await p.locator('.bay26').waitFor();await click('[data-act=doors]');await click('[data-act=boot]');await p.waitForTimeout(4200);await snap('BAY');
     await p.locator('.bay26 button').filter({hasText:'Pro'}).first().evaluate(el=>el.click());
     await p.locator('#catalog38').selectOption('0');
     await click('#tune29 button');
     await p.locator('#tune29 button').filter({hasText:'Body •'}).first().evaluate(el=>el.click());
     assert.equal(await p.evaluate(()=>RW.life16.state().view.hero.userData.body.userData.style32),1);
     for(let j=0;j<10;j++)await p.locator('#tune29 button').filter({hasText:'Body •'}).first().evaluate(el=>el.click());
     assert.equal(await p.evaluate(()=>RW.life16.state().view.hero.userData.body.userData.style32),11);
   for(let i=1;i<=56;i++){
     await p.locator('#catalog38').selectOption(String(i));
     assert.equal(await p.evaluate(()=>RW.life16.state().view.hero.userData.body.userData.style32),i);
   }
   await p.locator('#catalog38').selectOption('53');
   await p.locator('[aria-label="HEX paint"]').fill('#FC8724');
   await p.getByText('Apply RGB',{exact:true}).evaluate(el=>el.click());
   assert.equal(await p.evaluate(()=>RW.life16.state().view.hero.userData.body.userData.dye42.getHexString()),'fc8724');
   await p.getByText('Factory paint',{exact:true}).evaluate(el=>el.click());
   console.log('Pickup custom RGB verified');
   await p.locator('#catalog38').selectOption('11');
   await click('.nav46 button:last-child');
   await p.locator('#plate33').fill('RWA 037 A');
     await click('#tune29 button');
     assert.equal(await p.locator('#plate33').inputValue(),'RWA 037 A');
     await p.locator('#service29 button').filter({hasText:'Save plate'}).first().evaluate(el=>el.click());
     await click('#done29');await click('[data-act=doors]');await click('[data-act=boot]');await p.waitForTimeout(3700);assert.equal(await p.locator('.garage [data-act=plate]').first().textContent(),'RWA 037 A');assert.ok((await p.locator('.garage header .center h2').first().textContent()).toLowerCase().includes('lamborghini'));await snap('HURACAN');
     await p.locator('.bay26 button').filter({hasText:'Pro'}).first().evaluate(el=>el.click());
     await click('.nav46 button:last-child');await click('#service29 button');
     for(let i=0;i<60&&!await p.evaluate(()=>!!RW.life16.state().g?.world15?.lesson29);i++)await p.waitForTimeout(500);
     assert.ok(await p.evaluate(()=>!!RW.life16.state().g?.world15?.lesson29));
     assert.equal(await p.evaluate(()=>RW.life16.state().g.world15.target),14);
   }
   assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
