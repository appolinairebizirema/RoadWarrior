require('./map42.cjs');
const fs=require('fs'),p='build/kigali34.json',data=JSON.parse(fs.readFileSync(p));
const more=JSON.parse(require('zlib').inflateSync(Buffer.from(fs.readFileSync('pc/kigali44.b64','ascii'),'base64')));
for(let k=0;k<3;k++)data[k].push(...more[k]);
console.log('Kigali 44 OSM additions',more.map(s=>s.length));
fs.writeFileSync(p,JSON.stringify(data));
