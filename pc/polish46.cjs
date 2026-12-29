const fs=require('node:fs'),game=process.argv[2];
function edit(name,a,b){
 const path=game+'/js/'+name+'.js',s=fs.readFileSync(path,'utf8');
 if(!s.includes(a))throw Error(name+' missing hook '+a);
 fs.writeFileSync(path,s.replace(a,()=>b));
}
fs.appendFileSync(game+'/life16.css','\n'+fs.readFileSync('pc/style46.css','utf8'));
edit('sound','function bankFor(id){',`const diesel46=${JSON.stringify(require('./engine46.json'))};
function bankFor(id){if(id===46)return diesel46;`);
edit('sound','if(g)this.tune(id);',`const job46=g?.world15?.shift?.kind||g?.world15?.fleet?.kind;
   const build46=R.life16?.wallet?.parts29?.[id];
   const diesel=job46==='bus'||job46==='taxi'||(!job46&&!build46?.engine38&&[6,19,33,52,53,54].includes(build46?.style32));
   const bank46=diesel?46:id;
   if(g)this.tune(bank46);`);
edit('sound','const m=engineMix(g,id);','const m=engineMix(g,bank46);');
edit('sound','l.src.playbackRate.setTargetAtTime(rate,t,.021);','l.src.playbackRate.setTargetAtTime(diesel?Math.max(.68,Math.min(1.56,m.rpm/l.rpm))*(job46==="bus"?.82:1):rate,t,.032);');
fs.appendFileSync(game+'/audio/credits.txt',fs.readFileSync('pc/recordings46.txt','utf8'));
edit('app',"g=null;first=null;camera=false;",`if(!R.life16.wallet.parts29&&!R.life16.wallet.trips&&!R.life16.wallet.last&&s.car===0){
     R.life16.wallet.parts29={0:{style32:25,tyres:0,springs:0}};R.life16.save()
   }
   g=null;first=null;camera=false;`);
edit('desktop','<h2>${car[0]}</h2><small>AKAZI　 /　 TAXI · MOTO · BUS · DELIVERY</small>','<h2>${R.styles32?.[R.life16?.wallet?.parts29?.[s.car]?.style32]||car[0]}</h2><small>APPO　 /　 KIGALI RUSH</small>');
edit('desktop','<span>KIGALI GPS</span>','<span>Free Drive</span>');
edit('desktop',"'Rush Link'","'Online'");
edit('drive14',"if(page==='play'&&k==='f10'&&g.v<.4){e.preventDefault();g.flat14=false;g.heat14=55;say('Pit service • OK')}","if(page==='play'&&k==='f10'){e.preventDefault();RW.repair46()}");
edit('drive14',"g.flat14=false;g.heat14=55;say('Pit service • OK');","RW.repair46();");
edit('drive14',"mobile?'SANA IPINE':'TYRE • F10'","mobile?'SANA':'REPAIR • F10'");
edit('people21','const detailed=!street&&!helmet;', 'const detailed=!helmet&&(!street||(!window.mobile16&&k%3===0));');
edit('people21','const lite=street||window.mobile16,seg=lite?8:14','const lite=street||window.mobile16,seg=lite?(window.mobile16?9:11):16');
edit('people21','const style=k%6;',`const style=k%6;
  if(!helmet&&!driver){
    const trim=k%2?0xf6e5bf:0xeeceb0;
    band(hip,0x302720,.046,.172,.132,.026,.01);
    band(hip,0xab946a,.047,.028,.009,.023,-.122);
    if(k%3===2){
      for(const side of [-1,1])for(let j=0;j<7;j++)
        oval(spine,trim,side*(.043+j*.009),.475+.008*j,-.115+j*.006,.009,.009,.005,6);
      band(spine,0x203542,.283,.046,.008,.069,-.133,.092);
      band(spine,trim,.341,.048,.008,.012,-.142,.092);
    }
    if(k%7===1){
      loft(neck,0x1f4667,[[.207,.103,.119],[.245,.099,.113],[.279,.069,.084],[.299,.018,.026]]);
      oval(neck,0x1f4667,0,.21,-.108,.09,.009,.074,10);
    }
    if(k%5===4){
      for(let i=0;i<12;i++){const a=i*pi/6;oval(neck,0x251818,.082*Math.sin(a),.222,.084*Math.cos(a),.031,.047,.034,6)}
    }
  }`);
edit('people21','if(!street)oval(eye,0xfff4dd','if(!window.mobile16||!street)oval(eye,0xfff4dd');
