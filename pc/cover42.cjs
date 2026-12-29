const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('assert/strict'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try{
  const file='build/PC/Game/index.html',url=pathToFileURL(file).href;
  const page=await b.newPage();
  await page.route('**/*.js',r=>r.abort());
  await page.goto(url);
  for(const [width,height] of [[1918,878],[1366,768],[1024,768],[2560,1080]]){
   await page.setViewportSize({width,height});
   for(const at of [0,2500,4999]){
    const ok=await page.evaluate(t=>{
     const art=document.querySelector('#intro .art');
     for(const animation of art.getAnimations()){animation.pause();animation.currentTime=t}
     const r=art.getBoundingClientRect(),title=document.querySelector('.mark40').getBoundingClientRect();
     return art.naturalWidth>1000&&r.left<=.1&&r.top<=.1&&r.right>=innerWidth-.1&&r.bottom>=innerHeight-.1&&title.right<innerWidth*.45;
    },at);assert.ok(ok,'cover '+width+' / '+height+' at '+at);
   }
   console.log('Panoramic cover verified',width,height);
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
