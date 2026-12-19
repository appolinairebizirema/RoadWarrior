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
   // Observe launch inside the browser. On slow GPU runners page.goto can
   // return after the menu has loaded and the temporary cover has closed.
   await page.addInitScript(()=>{
     requestAnimationFrame(function sample(){
       const el=document.getElementById('intro');
       if(el && !el.hidden && el.clientWidth>=innerWidth && el.clientHeight>=innerHeight &&
           getComputedStyle(el).visibility==='visible' && el.querySelectorAll('img').length===2 &&
           [...el.querySelectorAll('img')].every(img=>img.complete && img.naturalWidth>0)){
         window.openingFrame={text:el.innerText,src:el.querySelector('.art').getAttribute('src')};
       }else if(!el || !el.hidden)requestAnimationFrame(sample);
     });
   });
   await page.goto(pathToFileURL(path.resolve('app/src/main/assets/index.html')).href);
   const act=id=>page.locator((id==='events'?'nav ':'')+'[data-act="'+id+'"]').tap({timeout:20000});
   const pic=name=>page.screenshot({path:'checks/'+name+'.png',timeout:30000});
   const cover=page.locator('#intro');
   const credit='Appolinaire Bizi-P';
   assert.equal(await page.title(),'Appo Kigali Rush');
   await page.waitForFunction(()=>!!window.openingFrame,null,{timeout:15000});
   const shot=await page.evaluate(()=>window.openingFrame);
   assert.doesNotMatch(shot.text,/Tegereza|2D/i);
   assert.ok(shot.text.includes(credit));
   assert.equal(shot.src,'kigali.webp');
   assert.equal(await cover.locator('.signature b').textContent(),credit);
   await cover.waitFor({state:'hidden',timeout:30000});
   await page.waitForSelector('[data-act=play]',{timeout:30000});await pic('menu');
   await act('play');
   await page.waitForSelector('#mini');
   await page.waitForTimeout(1600);await pic('roam');
   await act('atlas');await pic('map7');await act('poi-1');
   await page.locator('#street').filter({hasText:'Kimironko'}).waitFor();
   await act('fuel');await page.locator('#street').filter({hasText:'Lake Fuel'}).waitFor();
   await act('engine');await page.waitForSelector('#engine[aria-pressed=false]');
   await act('engine');await page.waitForSelector('#engine[aria-pressed=true]');
   await act('lights');await act('blink-r');await act('gear');await pic('selector');
   await act('range-R');
   await page.locator('#gear').filter({hasText:'R'}).waitFor();
   for(const k of ['P','N','S','D']){
     await act('gear');await act('range-'+k);
     await page.locator('#gear').filter({hasText:k}).waitFor();
   }
   await act('camera');await page.waitForTimeout(600);await pic('interior8');
   await act('pause');await act('district');await pic('district');
   await act('urban-circuit');await pic('grid9');
   await act('laps-0');await act('skill-3');
   assert.match(await page.locator('[data-act=green]').textContent(),/3 LAPS/);
   await act('laps-1');await act('skill-1');await act('green');
   await page.waitForSelector('#mini');await page.waitForTimeout(850);await pic('circuit9');assert.equal(await page.locator('#pilotNames .pilot').count(),7);
   await page.setViewportSize({width:820,height:390});
   await page.waitForTimeout(900);await pic('landscape9');
   for(const id of ['.gas','.brake','#gearSwitch','#engine','#hand','#fuel']){
     const b=await page.locator(id).boundingBox();
     assert.ok(b.x>=-1&&b.x+b.width<=821&&b.y>=-1&&b.y+b.height<=391,id);
   }
   await page.setViewportSize({width:390,height:820});
   await act('pause');await act('district');
   await act('urban-parking');await pic('school9');await page.locator('.play[data-act=lesson-1]').tap();
   await page.waitForTimeout(600);await pic('park7');
   await act('pause');await act('quit');
   await act('settings');
   assert.equal(await page.locator('[data-act=developer] strong').textContent(),credit);
   await pic('settings');await act('developer');
   assert.ok(await cover.isVisible());
   await pic('developer');
   assert.equal(await page.evaluate(()=>window.onBack()),true);
   assert.ok(await cover.isHidden());
   await act('home');
   await page.evaluate(()=>RW.loadConcept().then(()=>true));
   await act('garage');await act('doors');
   assert.equal(await page.locator('[data-act=doors]').getAttribute('aria-pressed'),'true');
   await page.waitForTimeout(1350);await pic('doors');
   await act('doors');await act('next');await act('listen');await pic('garage');await act('home');
   await act('events');await pic('events');await act('mode-race');
   await page.locator('.play[data-act=home]').tap();await act('play');await act('green');
   await page.waitForTimeout(800);await pic('highway9');
   await act('pause');await act('quit');await act('events');await act('mode-free');await page.locator('.play[data-act=home]').tap();
   await act('play');
   await page.locator('#guide').filter({hasText:/GAZI/}).waitFor({timeout:60000});
   assert.equal(await page.locator('#distance').textContent(),'0 m');
   await pic('pedals');
   await act('reverse');await page.locator('#gear').filter({hasText:'R'}).waitFor();
   await pic('reverse9');await act('reverse');
   const finger=async (id,name)=>{
     const b=await page.locator('[data-hold='+name+']').boundingBox();
     return {id,x:b.x+b.width/2,y:b.y+b.height/2};
   };
   const touch=await page.context().newCDPSession(page);
   const send=(type,touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints});
   const horn=await finger(3,'horn');await send('touchStart',[horn]);
   assert.equal(await page.locator('[data-hold=horn].held').count(),1);
   await send('touchEnd',[]);
   const gas=await finger(1,'gas'),brake=await finger(2,'brake');
   const shoe=()=>page.locator('.gas .shoe').evaluate(e=>getComputedStyle(e).transform);
   const resting=await shoe();
   await send('touchStart',[gas]);
   await page.locator('#distance').filter({hasText:/^[1-9][0-9]+ m$/}).waitFor({timeout:60000});
   await pic('race');
   assert.notEqual(await shoe(),resting);
   await send('touchStart',[gas,brake]);
   await page.locator('#speed').filter({hasText:/^0$/}).waitFor({timeout:30000});
   assert.equal(await page.locator('[data-hold].held').count(),2);
   await pic('braking');await send('touchEnd',[]);
   // Software WebGL can delay input delivery and CSS frames. Verify both
   // releases and the actual end pose without assuming a frame rate.
   await page.locator('[data-hold].held').first().waitFor({state:'detached',timeout:15000});
   // Poll from Node so the game can keep its strict script policy.
   const deadline=Date.now()+15000;
   while(await shoe()!==resting&&Date.now()<deadline)await page.waitForTimeout(120);
   assert.equal(await shoe(),resting);
   assert.equal(await page.locator('[data-hold].held').count(),0);
   await act('camera');await pic('cockpit');
   await act('pause');await act('resume');await act('pause');await act('quit');
   await page.setViewportSize({width:320,height:568});await pic('small');
   await act('settings');await act('lang');await act('developer');
   await cover.waitFor({state:'visible'});
   await pic('small-cover');
   await page.locator('#intro-back').tap();
   await act('home');
   assert.equal((await page.locator('[data-act=play]').textContent()).trim(),'Race now');
   await act('events');await act('district');await act('urban-roam');
   await page.waitForSelector('#mini');await pic('small-drive');
   for(const selector of ['.gas','.brake','#engine','#hand','#gearSwitch','#fuel']){
     const b=await page.locator(selector).boundingBox();
     assert.ok(b.x>=0&&b.x+b.width<=321&&b.y+b.height<=569,selector);
   }
   await act('pause');await act('quit');
   await page.setViewportSize({width:390,height:820});
   await act('radio');await pic('radio10');await act('radio-play');
   await page.locator('.play[data-act=home]').tap();
   await act('settings');await act('control');await act('manualBox');
   await act('weather');await act('weather');await act('home');
   await act('jobs');await pic('jobs10');
   for(const label of ['Range Rover','Mercedes-AMG G 63','Jeep Wrangler']){
     await act('truck');
     assert.ok((await page.locator('[data-act=truck]').textContent()).includes(label));
   }
   await act('shift-trail');
   await page.waitForSelector('#rim');await page.waitForTimeout(800);await pic('trail10');
   const reverseBox=await page.locator('#reverse').boundingBox();
   const brakeBox=await page.locator('.brake').boundingBox();
   assert.ok(Math.abs(reverseBox.x+reverseBox.width/2-brakeBox.x-brakeBox.width/2)<3);
   assert.ok(reverseBox.y+reverseBox.height<=brakeBox.y);
   await act('reverse');await page.locator('#gear').filter({hasText:'R'}).waitFor({timeout:6000});
   await pic('rear10');await act('reverse');await act('camera');
   await page.setViewportSize({width:820,height:390});await page.waitForTimeout(900);await pic('cabin10');
   await act('pause');await act('quit');
   await page.setViewportSize({width:390,height:820});await act('settings');
   await act('manualBox');await act('control');await act('home');
   for(const kind of ['taxi','delivery','police','bus']){
     await act('jobs');await act('shift-'+kind);await page.waitForSelector('#mini');
     await page.waitForTimeout(650);await pic('job-'+kind);
     if(kind==='police'){await act('siren');await act('siren')}
     await act('pause');await act('quit');
   }
   await act('garage');
   for(let i=11;i>=6;i--){
     await act('prev');await page.waitForTimeout(510);await pic('car-'+i);
   }
   assert.deepEqual(errors,[]);
   await page.close();await require("./visual.cjs")(browser);await require("./audio.cjs")(browser);await require("./duel.cjs")(browser);
 }catch(error){
   if(page)await page.screenshot({path:'checks/problem.png',timeout:30000}).catch(()=>{});
   throw error;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});