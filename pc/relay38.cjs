// Behind a TLS reverse proxy. Run with npm install ws then node pc/relay38.cjs.
const {WebSocketServer}=require('ws'),room=require('./room38.js');
const server=new WebSocketServer({host:process.env.BIND_HOST||'127.0.0.1',port:Number(process.env.PORT||8038),maxPayload:1024});
const rooms=new Map();let seq=0;
server.on('connection',socket=>{
 const id=String(++seq);let active,code,owner=false,count=0;
 const send=p=>{if(socket.readyState===1&&socket.bufferedAmount<32768)socket.send(JSON.stringify(p))};
 const reject=()=>{send({k:'error',reason:'Room unavailable'});socket.close()};
 const timer=setInterval(()=>{if(!active||count>180)socket.terminate();count=0},10000);
 socket.on('message',data=>{
   let p;try{p=JSON.parse(data)}catch{return socket.close()}
   if(!p||++count>200)return socket.close();
   if(active){
     active.room.input(id,p);
     if(active.room.started())active.public=false;
     return;
   }
   if(p.k==='browse'){
     const rows=[];
     for(const [code,g] of rooms)if(g.public&&g.room.size()<16)rows.push([code,g.track,g.room.size()]);
     send({k:'directory',rows});return;
   }
   if(p.k!=='join'||typeof p.code!=='string'||!/^[A-Z2-9]{8}$/.test(p.code)||!Number.isInteger(p.track)||p.track<0||p.track>6)return reject();
   code=p.code;owner=p.host===true;
   if(owner){
     if(rooms.has(code)||rooms.size>=200){owner=false;return reject()}
     rooms.set(code,{public:p.public===true,track:p.track,room:room(p.track),sockets:new Set()});
   }
   const group=rooms.get(code);if(!group||!group.room.add(id,send,owner))return reject();
   active=group;active.sockets.add(socket);active.room.input(id,{k:'name',name:p.name,flag:p.flag,weather:p.weather});
 });
 socket.on('error',()=>socket.terminate());
 socket.on('close',()=>{
   clearInterval(timer);if(!active)return;
   active.room.drop(id);active.sockets.delete(socket);
   if(owner){rooms.delete(code);for(const s of active.sockets)s.close()}
 });
});
setInterval(()=>{for(const g of rooms.values())g.room.frame()},100);
