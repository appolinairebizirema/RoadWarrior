// Shared, offline facade and foliage atlases. One draw per atlas per 80 m cell.
(function(R,T){
 const L=R.life16,N=R.network15;
 const leaves=R.paintTexture(1024,512,c=>{
   const rnd=R.random(212);
   for(let type=0;type<2;type++){
     const x=256+512*type;
     function branch(u,y,a,len,depth){
       const X=u+Math.sin(a)*len,Y=y-Math.cos(a)*len;
       c.lineWidth=.6+depth*1.18;c.strokeStyle=depth>3?'#554134':'#443732';
       c.beginPath();c.moveTo(u,y);c.lineTo(X,Y);c.stroke();
       if(depth>0){
         for(let i=-1;i<=1;i++)branch(X,Y,a+i*(.27+rnd()*.52)+rnd()*.41-.205,len*(.6+.21*rnd()),depth-1);
       }else{
         const base=type&&rnd()<.61?['#604482','#9167b2','#c497dc']:['#193c29','#385d32','#617e3b','#93a652'];
         for(let i=0;i<22;i++){
           const v=rnd(),dx=(rnd()-.5)*50,dy=(.5-v)*38;
           c.fillStyle=base[Math.min(base.length-1,Math.floor((.68*v+.32*rnd())*base.length))];
           c.beginPath();c.ellipse(X+dx,Y+dy,2+rnd()*5,2+rnd()*2.7,rnd()*3,0,6.284);c.fill();
         }
       }
     }
     c.save();c.beginPath();c.rect(x-254,0,508,511);c.clip();
     for(let i=-2;i<=2;i++)branch(x,495,i*.43,95+12*rnd(),5);
     c.restore();
   }
 });
 const facade=R.paintTexture(1024,1024,c=>{
   const rnd=R.random(242);
   for(let f=0;f<4;f++){
     c.save();c.translate(0,f*256);
     const wall=['#c69873','#e4d2b7','#90acb6','#c5c2bb'][f];
     c.fillStyle=wall;c.fillRect(0,0,1024,256);
     if(f===0||f===3){
       for(let row=0;row<24;row++)for(let x=-20+(row%2)*17;x<1024;x+=34){
         c.fillStyle=rnd()>.5?'#69372338':'#fff1ce35';c.fillRect(x,row*11,33,10);
       }
     }
     c.fillStyle='#392d2755';c.fillRect(0,0,1024,18);
     for(let i=0;i<6;i++){
       const x=i*170+12,y=f===2?8:31,w=145,h=f===2?226:161;
       c.fillStyle='#423932';c.fillRect(x-5,y-4,w+10,h+12);
       const grad=c.createLinearGradient(0,y,0,y+h);
       grad.addColorStop(0,'#263648');grad.addColorStop(.3,'#7897a7');grad.addColorStop(.68,'#436073');grad.addColorStop(1,'#14232e');
       c.fillStyle=grad;c.fillRect(x,y,w,h);
       if(rnd()<.42){c.fillStyle='#efdba351';c.fillRect(x+3,y+4,38,h-10)}
       for(let j=0;j<16;j++){const t=rnd()*h*.3;c.fillStyle='#132a334f';c.fillRect(x+j*9,y+h-t,9,t)}
       if((i+f)%3===1){
         c.fillStyle='#ffebbb56';for(let j=0;j<7;j++)c.fillRect(x,y+15+j*8,w,3);
       }
       c.fillStyle='#26313c';c.fillRect(x,y+h*.27,w,5);c.fillRect(x+70,y,5,h);
       c.fillStyle='#f0ebe1';c.fillRect(x-9,y+h+6,w+18,7);
       c.fillStyle='#130f0d42';c.fillRect(x-6,y+h+13,w+15,7);
     }
     for(let i=0;i<8000;i++){c.fillStyle=rnd()<.5?'#1112':'#fff2';c.fillRect(rnd()*1024,rnd()*256,2,1)}
     c.restore();
   }
 });
 const mats=[leaves,facade].map((map,i)=>{
   map.anisotropy=4;
   return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:i?0:.43});
 });
 const clock={value:0};mats[0].onBeforeCompile=shader=>{
   shader.uniforms.time21=clock;
   shader.vertexShader='uniform float time21;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=uv.y*uv.y*.093*sin(1.8*time21+.34*position.z+.11*position.x);');
 };
 L.time21=clock;
 L.scenery21=(group,b,lit,sign)=>{
   const cells=mats.map(()=>({pos:[],uv:[]}));
   function plane(i,pts,u,v,w,h){
     const {pos,uv}=cells[i],coords=[[u,v],[u+w,v],[u+w,v+h],[u,v+h]];
     for(const n of [0,1,2,0,2,3]){pos.push(...pts[n]);uv.push(...coords[n])}
   }
   return {
     tree(x,y,z,n,rand){
       const size=4.3+rand()*2.1;
       for(let k=0;k<3;k++){
         const a=k*Math.PI/3+n,dx=Math.sin(a)*size*.53,dz=Math.cos(a)*size*.53;
         plane(0,[[x-dx,y+1.45,z-dz],[x+dx,y+1.45,z+dz],[x+dx,y+size+1.45,z+dz],[x-dx,y+size+1.45,z-dz]],n%7?0:.5,0,.5,1);
       }
     },
     facade(x,y,z,X,Z,side,w,floors,seed){
       const pt=(t,h,d)=>[x+t*X+side*Z*d,y+h,z+t*Z-side*X*d];
       const face=(l,r,h,H,d)=>[pt(l,h,d),pt(r,h,d),pt(r,H,d),pt(l,H,d)];
       const variant=floors>4?2:seed%2;
       for(let k=1;k<floors;k++){
         const Y=k*3.28;
         plane(1,face(-w*.494,w*.494,Y,Y+3.26,5.205),0,.751-variant*.25,1,.248);
         b.quad(0xe3dccc,...face(-w*.51,w*.51,Y+3.15,Y+3.32,5.24));
       }
       if(w>5){
         plane(1,face(-.47*w,.47*w,.09,2.75,5.26),0,.001,1,.248);
         const top=seed%2?0x07554f:0xb36038;
         b.quad(top,...face(-.5*w,.5*w,2.46,3.16,5.55));
         b.quad(top,pt(-w*.5,2.46,5.55),pt(w*.5,2.46,5.55),pt(w*.5,2.61,6.26),pt(-w*.5,2.61,6.26));
         for(const k of [-.46,0,.46]){
           const [a,h,c]=pt(w*k,1.21,5.5);b.cyl(0xc4bcac,a,h,c,.098,2.54);
         }
         const yaw=Math.atan2(side*Z,-side*X);
         const block=(color,t,h,d,W,H,D,rot=0)=>b.box(color,...pt(t,h,d),W,H,D,rot,yaw);
         const near=id=>Math.hypot(x-N.points[N.stops[id]][0],z-N.points[N.stops[id]][1])<760;
         const market=near(2)||near(5)||near(7),business=near(6)||near(12)||near(3);
         const names=market?['Imbuto','Isoko','Imyenda','Ibirungo','Amata','Imboga']:business?['Ikawa','Ibitabo','Serivisi','Galerie','Farumasi','Icyayi']:['Umugati','Ubudozi','Farumasi','Boutique','Salon','Ibiribwa','Amata'];
         const shop=(seed+(side>0?3:0))%names.length;
         const color=[0x106360,0x9d4229,0x1e4573,0xb57b22,0x346339,0x712d47,0x245062][shop];
         // Close the gap from the shop to the verge with raised steps and a plinth.
         block(0x827869,0,-1.88,6.63,w+1,3.84,3.42);
         for(let step=0;step<3;step++)block(0xc3b7a6,0,.04-step*.136,8.18+.38*step,w+.6,.13,.39);
         block(0x443c36,0,.07,5.54,w,.025,.65);
         for(const q of [-1,1]){
           block(0x182d37,q*.77,1.2,5.32,.063,2.38,.13);
           block(0x9aa9a6,q*.1,1.11,5.47,.035,.41,.055);
         }
         block(0x21434b,0,1.22,5.31,1.48,2.31,.072);
         block(0x758f91,0,1.98,5.37,1.4,.59,.026);
         if(seed%2===0||market||business)sign(group,names[shop],...pt(0,2.85,5.69),yaw,Math.min(w*.73,3.82));
         for(let stripe=0;stripe<10;stripe++){
           block(stripe%2?color:0xece2c3,(stripe-4.5)*w/10,2.39,6.04,w/10+.004,.075,1.48,.23);
           block(stripe%2?color:0xece2c3,(stripe-4.5)*w/10,2.145,6.76,w/10+.004,.195,.05);
         }
         if(market){
           for(const q of [-1,1]){
             block(0x764728,w*.285*q,.49,6.82,w*.274,.83,.78);
             for(let j=0;j<3;j++){
               block(0xb87b4b,w*.285*q,.49+.18*j,7.24,w*.275,.127,.045);
               for(let k=0;k<3;k++)b.leaf([0xdb4b2c,0x73913b,0xffb73e][(j+shop)%3],...pt(w*.285*q+(j-1)*w*.075,1.01,6.61+k*.2),.22,.16,.17);
             }
           }
         }else{
           for(const q of [-1,1]){
             b.cyl(0x954934,...pt(q*w*.42,.33,7.49),.33,.51);
             b.leaf(0x30603a,...pt(q*w*.42,.95,7.49),.54,.73,.51);
           }
         }
         if(!business&&floors<3){
           for(const q of [-1,1])block(0x9d4834,0,3.28*floors+1.23,q*2.66,w+1,.18,5.67,q*.22);
         }else{
           block(0xb4b3ad,0,floors*3.28+1.22,0,w*.35,1.12,2.28);
           b.cyl(0x293237,...pt(w*.29,floors*3.28+1.53,1.38),.88,1.63);
         }

       }
     },
     shelter(id){
       const p=N.points[N.stops[id]],nearest=N.nearest(p[0],p[1]);if(!nearest)return;
       const {e}=nearest,angle=-e.angle+Math.PI/2;
       const along=(t,d,h)=>[p[0]+t*e.x-e.z*(d+e.width),p[2]+h,p[1]+t*e.z+e.x*(d+e.width)];
       for(const t of [-3,0,3]){
         const [x,,z]=along(t,2.39,0);if(N.nearest(x,z).gap<e.width+.62)return;
       }
       for(const t of [-2.8,0,2.8]){
         b.cyl(0x263b41,...along(t,2.81,1.5),.062,3.12);
         b.cyl(0x35494e,...along(t,1.95,.31),.05,.62);
       }
       b.box(0x005b54,...along(0,2.18,3.074),6.51,.163,2.32,0,angle);
       b.box(0xe9b939,...along(0,1.03,3.024),6.51,.099,.071,0,angle);
       b.box(0x89664a,...along(0,1.95,.591),5.83,.097,.51,0,angle);
       lit.box(0xffedbb,...along(0,1.68,2.966),4.7,.047,.148,0,angle);
       sign(group,N.names[id],...along(0,1.15,2.586),Math.atan2(e.z,-e.x),4.68);
     },
     finish(){
       cells.forEach(({pos,uv},i)=>{
         if(!pos.length)return;
         const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
         group.add(new T.Mesh(geo,mats[i]));
       });
     }
   };
 };
})(RW,THREE);
