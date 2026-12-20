// Far shadow cascade and two frame reprojection. Restrict extra targets to higher presets.
export default function lighting(edit){
 edit('models',['const rig={','const rig={farSun:{value:null},farMatrix:{value:new T.Matrix4()},farWeight:{value:0},']);
 for(const f of ['cityview','models','optics'])edit(f,
 ['float shadeAt(vec3 pos){',`uniform sampler2D farSun;
 uniform mat4 farMatrix;
 uniform float farWeight;
 float shadeAt(vec3 pos){`],
 ['if(blend<=.0||q.z>=1.||q.z<=.0)return 1.;',`
 if(q.z>=1.||q.z<=.0)blend=0.;
 float farShade=0.;
 if(farWeight>.01&&blend<1.){
   vec3 u=(farMatrix*vec4(pos,1.)).xyz*.5+.5;
   float edge=smoothstep(0.,.12,min(.5-abs(u.x-.5),.5-abs(u.y-.5)));
   if(u.z>0.&&u.z<1.)farShade=edge*farWeight*step(texture2D(farSun,u.xy).r+.0008,u.z);
 }
 if(blend<=0.)return 1.-farShade;`],
 ['return 1.-blend*sum*shadowWeight/9.;','return 1.-mix(farShade,sum*shadowWeight/9.,blend);']);
 edit('lighting',['U.shadowWeight.value=0;', '$&U.farWeight.value=0;'],
 ['U.shadowWeight.value=.51*day;',`$&
 if(level>=3){
   if(!this.farSun){
     this.farSun=new T.WebGLRenderTarget(1024,1024,{depthTexture:new T.DepthTexture(1024,1024,T.UnsignedIntType)});
     this.farCam=new T.OrthographicCamera(-136,136,136,-136,.1,420);this.farCam.layers.set(3);
   }
   if(!U.farSun.value||this.tick%4===0||this.changed){
     const cam=this.farCam,old=v.scene.overrideMaterial;
     cam.position.copy(origin).addScaledVector(toSun,200);cam.lookAt(origin);cam.updateMatrixWorld();
     try{v.scene.overrideMaterial=this.depth;r.setRenderTarget(this.farSun);r.render(v.scene,cam)}
     finally{r.setRenderTarget(null);v.scene.overrideMaterial=old}
     U.farMatrix.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
     U.farSun.value=this.farSun.depthTexture;
   }
   U.farWeight.value=.39*day;
 }`]);
 edit('lens',['uniform sampler2D film,depthMap;',`$&
 uniform sampler2D history14;uniform mat4 prev14;uniform float factor14;`],
 ['float dist=-v.z;',`$&
 if(factor14>.0&&dist>2.){
   vec4 old14=prev14*eye*vec4(v,1.);
   vec2 q14=old14.xy/max(.001,old14.w)*.5+.5;
   if(old14.w>0.&&all(greaterThan(q14,vec2(0.)))&&all(lessThan(q14,vec2(1.)))){
     vec3 previous=texture2D(history14,q14).rgb;
     float reject=smoothstep(.06,.24,length(previous-c));
     c=mix(c,clamp(previous,c-.135,c+.135),factor14*(1.-reject));
   }
 }`],
 ['const values={film:', 'const values={prev14:new T.Matrix4(),history14:null,factor14:0,film:'],
 ['this.target.setSize(x,y);',`const temporal=v.s.preset>=3&&x*y<=4200000;
 if(temporal&&!this.previous){
    this.previous=new T.WebGLRenderTarget(x,y,{type:this.target.texture.type,depthTexture:new T.DepthTexture(x,y,T.UnsignedIntType)});
 }
 u.factor14.value=temporal&&this.prevGame===g&&this.prevWidth===x&&this.prevHeight===y?.38:0;
 u.history14.value=temporal?this.previous.texture:null;
 u.film.value=this.target.texture;u.depthMap.value=this.target.depthTexture;
 this.target.setSize(x,y);
 if(temporal){this.frame14=(this.frame14||0)+1;c.projectionMatrix.elements[8]+=((this.frame14%2)*2-1)*.49/x;c.projectionMatrix.elements[9]+=((this.frame14%4<2)?1:-1)*.49/y;c.projectionMatrixInverse.copy(c.projectionMatrix).invert()}`],
 ['r.render(this.scene,this.cam);',`$&
 if(temporal){
   u.prev14.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
   this.prevGame=g;this.prevWidth=x;this.prevHeight=y;
   [this.previous,this.target]=[this.target,this.previous];c.updateProjectionMatrix();
 }else this.prevWidth=0;`]);
}
