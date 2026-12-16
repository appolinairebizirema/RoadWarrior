(function(R,T){
'use strict';
const {Batch,roadX:X,roadY:Y,paintTexture,solid,light,random}=R;
const pi=Math.PI,hex=n=>'#'+n.toString(16).padStart(6,'0');
function sky(t,night){
 const rnd=random(t[7]*41);
 return paintTexture(1536,1024,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,558);
   g.addColorStop(0,night?'#03061a':hex(t[3]));g.addColorStop(.42,night?'#12193d':hex(t[3]));
   g.addColorStop(.79,night?'#373369':hex(t[4]));g.addColorStop(1,night?'#b87372':'#ffd49d');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let j=0;j<400;j++){c.fillStyle='rgba(255,255,255,'+rnd()*.64+')';c.fillRect(rnd()*w,rnd()*337,1.45,1.45)}
   let r=c.createRadialGradient(617,415,13,617,415,194);
   r.addColorStop(0,night?'#e4faff':'#fffcd8');r.addColorStop(.09,night?'#c8e3ff20':'#ffefaa99');r.addColorStop(1,'#ffe4aa00');c.fillStyle=r;c.fillRect(406,198,430,436);
   for(let j=0;j<70;j++){
     const x=rnd()*w,y=rnd()*428,ww=40+rnd()*130;
     c.fillStyle=j%2?'rgba(255,200,183,.095)':'rgba(88,89,160,.08)';
     c.beginPath();c.ellipse(x,y,ww,1+rnd()*7,-.055,0,2*pi);c.fill();
   }
   for(let row=0;row<4;row++){
     c.fillStyle=['#7b6593','#564e76','#343d65','#222f4f'][row];
     for(let i=0;i<w;i+=2){
       let y=438+row*30+Math.sin(i*.02+row)*16+Math.cos(i*.006+row*6)*21+Math.sin(i*.004+row*3)*24+rnd()*3;
       if(t[1]==='alpine')y-=Math.abs(Math.sin(i*.012+row))*68;
       c.fillRect(i,y,2,h-y);
       if(!['forest','alpine'].includes(t[1])&&rnd()<.48){
         c.fillStyle=rnd()<.67?'#ffdb8a':'#ff8a4b';c.fillRect(i,y+7+rnd()*62,2.2,1.5);
         c.fillStyle=['#7b6593','#564e76','#343d65','#222f4f'][row];
       }
     }
   }
 });
}
function building(a,b,x,y,z,w,h,d,r,t){
 a.box(t[1]==='neon'?0x30204d:0x283656,x,y+h/2,z,w,h,d);
 const c=t[1]==='neon'?0xfa4ccf:r()>.49?0xffb975:0x88c4fd;
 b.box(c,x,y+h-.3,z,w+.05,.15,d+.05);
 let bright=r()>.55;
 for(let j=2;j<h-1;j+=2.75){
   const m=bright?b:a;
   if(r()>.45)m.box(bright?c:0x506484,x,y+j,z+d/2,w*.8,.42,.085);
   if(r()>.32)m.box(bright?c:0x56739a,x-Math.sign(x)*w/2,y+j,z,.09,.4,d*.89);
 }
}
function dome(){
 const g=new T.Group(),a=new Batch(),b=new Batch(),p=pi/2;
 a.cyl(0x112447,0,1,0,20,3);
 for(let i=0;i<35;i++){
   const rad=18*Math.cos(i/35*1.54),y=2.6+14*Math.sin(i/35*1.54);
   a.cyl(0x193354,0,y,0,rad,.75);
   if(i%2===0)b.cyl(i<8?0x18ff98:i<14?0xffd025:0x2caaff,0,y+.17,0,rad+.12,.13);
 }
 for(let i=0;i<42;i++){
   let v=i*pi/21,x=Math.sin(v)*18.28,z=Math.cos(v)*18.28;
   a.box(0x283965,x,1.82,z,.16,4.15,.24,0,v);
   b.box(0xffdd79,Math.sin(v)*20.2,1.32,Math.cos(v)*20.2,1.37,1.28,.13,0,v);
 }
 a.add(g,solid);b.add(g,light);R.glow(g,0x1c8dff,0,8,0,69,48,.5);return g;
}
function roadTexture(){
 return paintTexture(1024,1024,(c,w,h)=>{
   const rng=random(85),g=c.createLinearGradient(0,0,w,0);
   for(let i=0;i<=16;i++)g.addColorStop(i/16,i%2?'#283048':'#3e4560');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let x of [89,312,492,666,883]){
     const r=c.createLinearGradient(x-81,0,x+81,0);
     r.addColorStop(0,'#5389f000');r.addColorStop(.49,x%2?'#ffab6844':'#3fafff33');r.addColorStop(1,'#fac98600');
     c.fillStyle=r;c.fillRect(x-81,0,162,h);
   }
   for(let i=0;i<48000;i++){
     c.fillStyle=rng()>.49?'rgba(130,154,200,.12)':'rgba(0,1,28,.19)';
     c.fillRect(rng()*w,rng()*h,1+rng()*6,rng()*2.8);
   }
 });
}
const asphalt=roadTexture();asphalt.wrapT=T.RepeatWrapping;asphalt.anisotropy=4;
const paving=new T.MeshPhongMaterial({map:asphalt,side:T.DoubleSide,shininess:12,specular:0x222442});
const cliff=new T.ConeGeometry(1,1,6);
function chunk(t,id){
 const group=new T.Group(),a=new Batch(),b=new Batch(),q=new Batch(),rng=random(id*521+33+t[7]);
 const start=id*48;
 const style=t[1],urban=['city','neon','metro'].includes(style),forest=style==='forest'||style==='alpine',winter=style==='alpine';
 const signs=style==='neon'?0xff45bd:0xffb736;
 const verts=[],uv=[],indices=[];
 const xyz=(u,v,w)=>[X(v,t)+u,Y(v,t)+w,-v];
 for(let j=0;j<=12;j++){
   let z=start+j*4,x=X(z,t),y=Y(z,t);
   verts.push(x-8,y,-z,x+8,y,-z);uv.push(0,z/28,1,z/28);
   if(j===12)break;
   let k=j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);
   function band(batch,c,x1,x2,h1,h2=h1){
     batch.quad(c,xyz(x1,z,h1),xyz(x2,z,h2),xyz(x2,z+4,h2),xyz(x1,z+4,h1));
   }
   band(a,t[5],-140,140,-.52);
   if(j%3===0)for(let l of [-3.8,0,3.8])band(b,0xbfd2e4,l-.069,l+.069,.018);
   for(let u of [-1,1]){
     band(b,0xebf0ed,7.48*u,7.6*u,.018);
     band(a,0x535465,7.94*u,7.94*u,-.6,.68);
     band(a,0x71768e,7.94*u,8.46*u,.68);
     band(b,j%3===0?signs:0x4c5976,7.926*u,7.926*u,.37,.51);
     if(j%4===0){
       b.box(signs,x+7.89*u,y+.61,-z,.14,.082,.16);
       if(j===0||j===8){
         let xx=x+8.2*u;
         a.box(0x202d43,xx,y+3.75,-z,.14,8.4,.15);
         a.box(0x313644,xx-1*u,y+7.65,-z,2.6,.136,.195,0,0,-u*.26);
         b.box(0xffdea0,xx-2.4*u,y+7.9,-z,1.05,.16,.33);
         b.box(0xffbc56,xx,y+3.25,-z,.166,1.56,.17);
       }
     }
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(indices);geo.computeVertexNormals();group.add(new T.Mesh(geo,paving));
 const tunnel=id>0&&id%12===8;
 if(tunnel){
   for(let j=0;j<12;j++){
     let z=start+j*4,x=X(z,t),y=Y(z,t);
     a.box(0x16243b,x,y+8.6,-z,22,1.25,5);
     for(let side of [-1,1]){
       a.box(0x394159,x+side*9.8,y+3.6,-z,1.75,9,4.4);
       b.box(0x90efff,x+side*6,y+7.8,-z,.24,.08,3.4);
     }
   }
 }
 for(let u of [-1,1]){
   for(let j=0;j<6;j++){
     const z=start+j*8,x=X(z,t),y=Y(z,t);
     const lake=style==='lake'&&u===1;
     if(lake){
       a.box(0x257cae,x+65,y-.24,-z,111,.23,9);
       b.box(0x74d5fd,x+13+rng()*18,y,-z,4+rng()*9,.018,.14);continue;
     }
     if(j%2===0&&(urban||style==='desert')){
       let h=6+rng()*(style==='metro'?49:style==='neon'?40:24);
       if(t[0]!=='Kigali'||u===-1||!(id%16>=0&&id%16<=4))building(a,b,x+u*(24+rng()*22),y-3,-z,8+rng()*7,h,11,rng,t);
     }
     if(j%2===0){
       let ht=forest?14+rng()*28:5+rng()*14;
       a.put(cliff,t[5],x+u*(forest?36:68),y,-z,21,ht,24);
       if(winter)a.put(cliff,0xfafcff,x+u*36,y+ht*.33,-z,7,ht*.35,8);
     }
     if(tunnel||style==='metro'||(urban&&j%2===1))continue;
     const tx=x+u*(11+rng()*5),ht=forest?5+rng()*6:3+rng()*3;
     a.box(0x34293b,tx,y+ht/2-1,-z,.46,ht+2,.46);
     if(winter){
       a.put(cliff,0x215859,tx,y+ht*.81,-z,3.5,ht,3.5);
       a.put(cliff,0xeaeeff,tx,y+ht*1.12,-z,2.6,ht*.75,2.6);
     }else if(style==='desert'){
       for(let i=0;i<6;i++)a.leaf(0x3d744b,tx+Math.sin(i)*1.55,y+ht,-z+Math.cos(i)*1.55,.7,.46,2.9,0,i);
     }else{
       for(let i=-1;i<2;i++)a.leaf(i?0x166458:0x2e9563,tx+i*1.72,y+ht+.58-Math.abs(i),-z+i,2.82,forest?3.75:1.67,2.95);
     }
   }
 }
 a.add(group,solid);b.add(group,light);return group;
}
function gate(){
 const g=new T.Group(),a=new Batch(),b=new Batch();
 for(let u of [-1,1]){
   a.box(0x152133,u*7.63,3.7,0,.53,7.4,.55);b.box(0x30e7ff,u*7.63,3.7,.32,.2,7.4,.05);
 }
 a.box(0x0f1928,0,7.25,0,16,1.2,.7);
 for(let i=0;i<32;i++)b.box(0xe4fbff,i*.48-7.42,7.24+(i%2?-.24:.24),.399,.48,.48,.04);
 b.box(0x36ecff,0,6.64,0,16,.12,.84);
 a.add(g,solid);b.add(g,light);return g;
}
Object.assign(R,{sky,dome,chunk,gate});
})(RW,THREE);
