require('./map41.cjs');
const fs=require('fs'),p='build/kigali34.json',data=JSON.parse(fs.readFileSync(p)),[roads,pins]=require('./map42.json');
data[0].push(...roads);data[2].push(...pins);
fs.writeFileSync(p,JSON.stringify(data));
