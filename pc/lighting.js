(function(R,T){
'use strict';
const U=R.rig;
const sunset=new T.Color(0xff9e64),origin=new T.Vector3(),toSun=new T.Vector3(),up=new T.Vector3(0,1,0);
const tag=o=>{
 if(!o.isMesh||!o.material||o.material.transparent)return;
 const m=o.material;
 if(m===R.solid||m===R.towers||m===R.shell||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.uniforms?.baseTint)o.layers.enable(3);
};
class LightRig{
 constructor(v){
   this.v=v;this.lens=new R.Lens(v);this.tick=0;this.treeWind={value:0};
   this.light=new T.SpotLight(0xe2f2ff,0,44,.54,.58,1.3);
   this.light.castShadow=false;
   v.scene.add(this.light,this.light.target,v.sun.target);
   const shadowCam=this.shadowCam=new T.OrthographicCamera(-43,43,43,-43,.1,204);
   shadowCam.layers.set(3);
   this.depth=new T.MeshDepthMaterial({side:T.DoubleSide});
   this.capable=v.renderer.capabilities.isWebGL2;
   for(const m of R.treeMats){
     const wind=this.treeWind;
     m.onBeforeCompile=shader=>{
       shader.uniforms.windTime=wind;
       shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n transformed.x+=.135*uv.y*uv.y*sin(windTime*1.73+position.z*.29+position.x*.11);');
     };
     m.needsUpdate=true;
   }
 }
 shadows(day,level){
   const v=this.v,r=v.renderer;
   U.shadowWeight.value=0;
   if(!this.capable||level<2||day<.03)return;
   const size=[0,0,768,1024,1536,2048][level];
   if(!this.depthAtlas){
     this.depthAtlas=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)});
   }
   const old=this.depthAtlas.width;
   this.depthAtlas.setSize(size,size);
   // Quarter-rate at the entry preset, full rate for cinematic/high-detail.
   if(this.tick%(level>3?1:level===3?2:4)===0||old!==size||!U.sunDepth.value||this.changed){
     const cam=this.shadowCam;
     v.scene.traverseVisible(tag);
     cam.position.copy(origin).addScaledVector(toSun,106);
     cam.lookAt(origin);cam.updateMatrixWorld();
     const previous=v.scene.overrideMaterial;
     try{
       v.scene.overrideMaterial=this.depth;
       r.setRenderTarget(this.depthAtlas);r.render(v.scene,cam);
     }finally{r.setRenderTarget(null);v.scene.overrideMaterial=previous}
     U.lightFromWorld.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
     U.sunDepth.value=this.depthAtlas.depthTexture;U.shadowPixel.value=.84/size;
   }
   U.shadowWeight.value=.51*day;
 }
 reflections(g,hero,level){
   U.probeMix.value=0;
   if(level<2||!hero.visible)return;
   const v=this.v,r=v.renderer;
   if(!this.probe){
     this.env=new T.WebGLCubeRenderTarget(96,{minFilter:T.LinearFilter,generateMipmaps:false});
     this.probe=new T.CubeCamera(.24,104,this.env);
     this.face=0;this.filled=false;
   }
   if(this.changed){this.filled=false;this.face=0}
   if(this.tick%(level>2?1:3)===0||!this.filled){
     // Keep the player's mesh out of its own environment map. Capture only
     // one face per refresh, never read from an active render target.
     const cube=this.probe;
     cube.position.copy(origin);cube.position.y+=1.16;
     cube.updateMatrixWorld(true);
     const visible=hero.visible;
     try{
       hero.visible=false;U.probeMap.value=null;
       r.setRenderTarget(this.env,this.face);r.render(v.scene,cube.children[this.face]);
       this.face=(this.face+1)%6;if(!this.face)this.filled=true;
     }finally{r.setRenderTarget(null);hero.visible=visible}
     U.probeMap.value=this.env.texture;
   }
   U.probeMix.value=this.filled?(level>2?.61:.45):0;
 }
 before(v,g,t,hero,cockpit){
   const level=v.res<=.72?1:v.s.preset;
   this.changed=this.lastGame!==g&&(!g||!this.lastGame||this.lastGame.mode!==g.mode);
   this.lastGame=g;this.tick++;this.treeWind.value=t;
   origin.copy(hero.position);
   const night=g?.dark||0;
   const phi=g?.s?.period===0?((g.t||0)/178+.31)*Math.PI*2:g?.s?.period===1?1.16:.34;
   toSun.set(-Math.cos(phi)*.78-.32,Math.max(.21,Math.sin(phi)*.93+.11),-.54).normalize();
   U.sunAxis.value.copy(toSun);
   v.sun.position.copy(origin).addScaledVector(toSun,76);v.sun.target.position.copy(origin);
   v.sun.color.set(0xffe6c6).lerp(sunset,night*(1.-night)*3);
   U.beamAxis.value.set(0,0,-1).applyQuaternion(hero.quaternion).normalize();
   const coach=(g?.world15?.shift||g?.world15?.fleet)?.kind==='bus';
   U.beamOrigin.value.copy(origin).addScaledVector(up,coach?.94:.68).addScaledVector(U.beamAxis.value,coach?2.06:0);
   U.beamPower.value=g&&g.lights!==false?(.076+.92*night)*(g.high?2.2:1):0;
   U.brakeLevel.value=g?.braking?.42+.58*night:0;
   U.surfaceWater.value=g?.wet?(g.sky===3?1:.72):0;
   this.light.position.copy(U.beamOrigin.value).addScaledVector(U.beamAxis.value,2.33);
   this.light.target.position.copy(this.light.position).addScaledVector(U.beamAxis.value,19);
   this.light.target.position.y-=.68;this.light.intensity=level>0?13*U.beamPower.value:0;
   const turn=v.camera;
   if(cockpit&&R.look){
     turn.rotateY(R.look.yaw);turn.rotateX(R.look.pitch);
   }
   R.detailPC?.(v,g,t,hero,cockpit,level);
   this.shadows((1-night)*(g?.wet?.52:1),level);
   this.reflections(g,hero,level);
 }
}
R.LightRig=LightRig;
})(RW,THREE);
