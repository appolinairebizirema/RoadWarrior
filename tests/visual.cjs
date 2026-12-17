// Independent render fixtures for the same offline assets as the APK.
const path=require('node:path');
const assert=require('node:assert/strict');
module.exports=async browser=>{
  const page=await browser.newPage({viewport:{width:410,height:842},deviceScaleFactor:1.5});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,900))});
  await page.setContent('<style>*{margin:0}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas>');
  for(const f of ['vendor/three.min','js/race','js/models','models/CarConcept','js/concept','js/street','js/optics','js/landscape','js/view']){
    await page.addScriptTag({path:path.resolve('app/src/main/assets/'+f+'.js')});
  }
  await page.evaluate(()=>{
    window.state=RW.upgrade({quality:2});
    window.scene=new RW.View(document.querySelector('canvas'),state);
  });
  const actual=await page.evaluate(async()=>{
    if(!await scene.carReady)return [];
    const body=scene.hero.userData.body.userData;
    return [body.doors.length,body.wheels.length,...body.wheels.map(w=>new THREE.Box3().setFromObject(w,true).min.y)];
  });
  assert.deepEqual(actual.slice(0,2),[2,4]);assert.ok(actual.slice(2).every(v=>Math.abs(v)<.03));
  for(const [track,z,quality,car,tag] of [
    [0,0,3,0,'gt'],[0,115,2,0,'crossing'],[0,385,2,0,'traffic'],[0,162,2,0,'avenue'],[0,1630,1,4,'night'],[1,166,1,1,'mist'],
    [2,228,0,3,'low'],[3,15,1,5,'city'],[4,13,2,2,'desert'],[5,88,2,1,'neon'],
    [6,239,1,3,'metro'],[7,149,1,0,'snow']
  ]){
    const data=await page.evaluate(([id,z,q,car,tag])=>{
      state.car=car;state.quality=q;scene.resize();
      scene.map(id);scene.setCar(car);
      const g=new RW.Race(state,'free',id);g.z=z;g.v=44;
      g.objects=[];g.next=z+21;g.oppositeNext=z+33;g.spawn();
      g.signal=g.signals?RW.signalAt(z,3.1):null;
      if(tag==='crossing')g.objects=[];
      if(tag==='traffic')g.objects=[
       {type:'bus',vehicle:true,dir:1,x:5.7,z:z+21,v:15},
       {type:'bike',vehicle:true,dir:1,x:-1.9,z:z+11,v:20},
       {type:'taxi',vehicle:true,dir:1,x:1.9,z:z+40,v:20},
       {type:'sedan',vehicle:true,dir:-1,x:-5.7,z:z+24,v:19}
      ];
      scene.camera.fov=z?61:50;
      for(let n=0;n<2;n++)scene.render(z?g:null,1.1);
      const gl=scene.renderer.getContext();
      return [gl.getError(),scene.renderer.info.render.triangles];
    },[track,z,quality,car,tag]);
    console.log(tag,data);
    assert.equal(data[0],0);assert.ok(data[1]>10000);
    await page.screenshot({path:'checks/'+tag+'.png',timeout:30000});
  }
  assert.deepEqual(errors,[]);await page.close();
};
