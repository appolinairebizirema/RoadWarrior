(function(R,T){
 const cache={};
 R.parts24=key=>{
   if(cache[key])return cache[key];
   const bytes=Uint8Array.from(atob(window[key+'24']),c=>c.charCodeAt(0)),view=new DataView(bytes.buffer);
   if(view.getUint32(0,true)!==0x46546c67||view.getUint32(8,true)!==bytes.length)throw Error(key);
   const end=20+view.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,end)));
   const attr=(a,Type)=>{const b=doc.bufferViews[doc.accessors[a].bufferView];return new Type(bytes.buffer,end+8+b.byteOffset,b.byteLength/Type.BYTES_PER_ELEMENT)};
   const parts={};
   for(const primitive of doc.meshes[0].primitives){
     parts[doc.materials[primitive.material].name]={p:attr(primitive.attributes.POSITION,Float32Array),i:attr(primitive.indices,Uint16Array)};
   }
   return cache[key]=parts;
 };
 R.shell24=(body,materials)=>{
   const parts=R.parts24(window.mobile16?'compact':'long');
   for(const [key,{p,i}] of Object.entries(parts)){
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setIndex(new T.BufferAttribute(i,1));geo.computeVertexNormals();
     const panel=new T.Mesh(geo,materials[key]);panel.name='Metro24-'+key;panel.castShadow=key!=='glass';panel.receiveShadow=true;body.add(panel);
   }
 };
})(RW,THREE);
