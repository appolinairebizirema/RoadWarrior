const assert=require('node:assert/strict'),room=require('./room38.js');
let time=1000;const r=room(2,()=>time),inbox=Array.from({length:17},()=>[]);
for(let i=0;i<17;i++){
 assert.equal(r.add(i,p=>inbox[i].push(p),i===0),i<16);
 r.input(i,{k:'name',name:'Driver'+i});
}
assert.equal(r.size(),16);r.input(7,{k:'start'});assert.equal(inbox[1].at(-1).k,'list');
r.input(0,{k:'start'});assert.equal(inbox[7].at(-1).track,2);
time=7000;
for(let i=0;i<16;i++)r.input(i,{k:'drive',d:20+i,x:2,y:2,z:2,v:23,a:1,finish:400});
r.frame();assert.equal(inbox[0].at(-1).cars.length,16);
time+=100;r.input(1,{k:'drive',d:400,x:2,y:2,z:2,v:23,a:1,finish:400,done:true});r.frame();
assert.equal(inbox[0].at(-1).cars[1].time,0);
time+=9000;for(let i=0;i<16;i++)if(i!==1)r.input(i,{k:'drive',d:20+i,x:2,y:2,z:2,v:23,a:1,finish:400});r.input(1,{k:'drive',d:400,x:2,y:2,z:2,v:23,a:1,finish:400,done:true});r.frame();
assert.equal(inbox[0].at(-1).cars[1].time,10.1);
r.drop(2);r.frame();assert.equal(inbox[0].at(-1).cars.length,15);
console.log('Group: capacity, owner start, clock, progress limits, finish and disconnect OK');
time+=100;r.input(0,{k:'drive',x:0,y:0,z:0,a:0,d:22,v:3,finish:400,signal:-1,light:2,rev:true});
r.frame();const sync44=inbox[0].at(-1).cars.find(c=>c.id===0);
assert.deepEqual([sync44.signal,sync44.light,sync44.rev],[-1,2,true]);
time+=4600;r.frame();assert.deepEqual(inbox[0].at(-1).cars.map(c=>c.id),[1]);
