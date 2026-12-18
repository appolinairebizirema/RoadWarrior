// Optional private Rush Club. Put behind a trusted HTTPS reverse proxy.
'use strict';
const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {promisify}=require('node:util');
const derive=promisify(crypto.scrypt);
const file=process.env.CLUB_DB||path.join(__dirname,'players.json');
const users=new Map(fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[]);
const sessions=new Map(),rooms=new Map();
const persist=()=>{fs.writeFileSync(file+'.tmp',JSON.stringify([...users]),{mode:0o600});fs.renameSync(file+'.tmp',file)};
const id=bytes=>crypto.randomBytes(bytes).toString('hex');
const requireTrue=(ok,code=400)=>{if(!ok)throw code};
const prune=()=>{
  for(const [k,v] of sessions)if(v.until<Date.now())sessions.delete(k);
  for(const [k,v] of rooms)if(v.expires<Date.now())rooms.delete(k);
};
setInterval(prune,60000).unref();
let loginBudget=25;
setInterval(()=>loginBudget=25,60000).unref();
async function service(op,d,token){
  if(op==='/register'||op==='/signin'){
    requireTrue(loginBudget-->0,429);
    requireTrue(typeof d.name==='string'&&/^[A-Za-z0-9_-]{3,14}$/.test(d.name)&&typeof d.pass==='string'&&d.pass.length>=10&&d.pass.length<=96);
    const name=d.name.toLowerCase(),user=users.get(name),salt=user?.salt||id(16);
    const digest=await derive(d.pass,salt,32);
    if(op==='/register'){
      requireTrue(!users.has(name),409);
      users.set(name,{salt,hash:digest.toString('hex'),score:0});persist();
    }else requireTrue(user&&crypto.timingSafeEqual(digest,Buffer.from(user.hash,'hex')),401);
    const key=id(32);sessions.set(key,{name,until:Date.now()+6*3600000});return {token:key};
  }
  const session=sessions.get(token);requireTrue(session&&session.until>Date.now(),401);
  const name=session.name,user=users.get(name);
  if(op==='/logout'){sessions.delete(token);return {}}
  if(op==='/backup'){
    requireTrue(d.data?.version===2);user.data=d.data;persist();return {};
  }
  if(op==='/restore'){requireTrue(user.data,404);return {data:user.data}}
  if(op==='/top')return {rows:[...users].map(([name,u])=>({name,score:u.score})).sort((a,b)=>b.score-a.score).slice(0,10)};
  if(op==='/create'){
    requireTrue(rooms.size<200,429);
    const room=id(4);rooms.set(room,{finish:d.version===9?18750:1500,players:new Map([[name,{z:0,x:0}]]),expires:Date.now()+300000});return {room};
  }
  const room=rooms.get(d.room);requireTrue(room&&room.expires>Date.now(),404);
  if(op==='/join'){
    requireTrue(!room.players.has(name)&&room.players.size===1&&(d.version===9)===(room.finish===18750),409);
    room.players.set(name,{x:0,z:0});room.begin=Date.now()+1400;return {room:d.room};
  }
  requireTrue(op==='/sync'&&room.players.has(name),403);
  requireTrue(Number.isFinite(d.x)&&Math.abs(d.x)<=7&&Number.isFinite(d.z)&&d.z>=0&&d.z<=room.finish+10);
  const prev=room.players.get(name);
  if(!prev.finished){
    const finished=d.finished===true&&d.z>=room.finish&&Date.now()-room.begin>room.finish*8;
    room.players.set(name,{x:d.x,z:d.z,name,paint:Math.max(0,Math.min(5,d.paint|0)),finished});
    room.expires=Date.now()+300000;
    if(finished&&Number.isInteger(d.score)&&d.score>user.score&&d.score<=50000){user.score=d.score;persist()}
  }
  return {distance:room.finish,ready:!!room.begin,delay:(room.begin||0)-Date.now(),peer:[...room.players].find(x=>x[0]!==name)?.[1]};
}
const server=http.createServer(async(req,res)=>{
  res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
  res.setHeader('Access-Control-Allow-Origin','null');
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  try{
    requireTrue(req.method==='POST'&&req.headers['content-type']==='application/json',400);
    let raw='';for await(const chunk of req){raw+=chunk;requireTrue(raw.length<=16384,413)}
    let body=JSON.parse(raw);requireTrue(body&&typeof body==='object');
    res.end(JSON.stringify(await service(req.url,body,(req.headers.authorization||'').replace(/^Bearer /,''))));
  }catch(err){res.writeHead(Number.isInteger(err)?err:400);res.end('{}')}
});
if(require.main===module)server.listen(Number(process.env.PORT||8787),'127.0.0.1');
module.exports=server;
