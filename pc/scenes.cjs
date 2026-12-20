'use strict';
// An independent, offline renderer test at a lower output resolution keeps
// software WebGL affordable while exercising the most expensive shaders.
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];
 fs.mkdirSync('stills',{recursive:true});
 const shot=name=>page.screenshot({path:'stills/'+name+'.png',timeout:45000});
 const click=id=>page.locator('[data-act="'+id+'"]').first().click({timeout:45000});
 const frames=async()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
 page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|feedback loop/i.test(m.text())){console.log(m.text().slice(0,2000));errors.push(m.text().slice(0,150))}});
 page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
 try{
   await page.context().setOffline(true);
   await page.addInitScript(()=>{
     if(!location.pathname.endsWith('index.html'))return;
     localStorage.setItem('appo_pc_11',JSON.stringify({preset:5,displaySize:0,adaptive:false,period:3,weather:3,detail:true,car:7,owned:Array(12).fill(true)}));
   });
   await page.goto(pathToFileURL(path.resolve('build/PC/Game/index.html')).href);
   await page.waitForSelector('#intro[hidden]',{state:'attached',timeout:90000});
   await click('play');await frames();await shot('rain');
   await page.keyboard.press('c');await frames();await shot('dashboard');
   await page.mouse.move(600,320);await page.mouse.down({button:'right'});await page.mouse.move(710,324);
   await frames();assert.ok(Math.abs(await page.evaluate(()=>RW.look.yaw))>.1);
   await page.mouse.up({button:'right'});
   await page.keyboard.press('m');await page.waitForSelector('#atlas');
   await shot('gps');await click('poi-12');await frames();
   await page.keyboard.press('p');await click('quit');
   await click('settings');await click('quality');await click('weather');await click('home');
   await click('jobs');await click('shift-bus');await frames();await shot('bus');
   await page.keyboard.press('p');await click('quit');await click('jobs');await click('shift-trail');await frames();await shot('trail');
   assert.deepEqual(errors,[]);
   console.log('Extreme storm, mouse look, dashboard, GPS, Low, Bus and Off-road passed');
 }catch(e){await shot('problem').catch(()=>{});throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
