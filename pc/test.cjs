const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 fs.mkdirSync('checks',{recursive:true});
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 const pic=n=>page.screenshot({path:'checks/'+n+'.png',timeout:30000});
 const act=async id=>page.locator('[data-act="'+id+'"]').first().click({timeout:15000});
 try{
   await page.context().setOffline(true);
   await page.goto(pathToFileURL(path.resolve('build/PC/Play.html')).href);
   await page.waitForSelector('#intro[hidden]',{state:'attached',timeout:60000});
   await page.waitForSelector('[data-act=play]');
   await pic('home');await page.keyboard.press('Enter');await page.waitForSelector('#drive');
   await page.keyboard.down('w');await page.waitForFunction(()=>Number(document.getElementById('speed')?.textContent)>2,null,{timeout:30000});await page.keyboard.up('w');
   await pic('drive');await page.keyboard.press('c');await page.waitForTimeout(1100);await pic('cabin');
   assert.deepEqual(errors,[]);
 }catch(e){await pic('problem').catch(()=>{});throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
