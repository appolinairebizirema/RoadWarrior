require('./map44.cjs');
const fs=require('fs'),p='build/kigali34.json',data=JSON.parse(fs.readFileSync(p));
const more=JSON.parse(require('zlib').inflateSync(Buffer.from(fs.readFileSync('pc/kigali45.b64','ascii'),'base64')));
for(let k=0;k<3;k++)data[k].push(...more[k]);
data[3]=more[3];
console.log('V45 OSM additions',more.slice(0,3).map(s=>s.length),more[3].map(s=>Object.keys(s).length));
fs.writeFileSync(p,JSON.stringify(data));
