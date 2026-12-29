const fs=require('fs'),[lanes,blocks,places]=JSON.parse(require('zlib').gunzipSync(fs.readFileSync('pc/kigali40.json.gz')));
const [extra,all]=require('./map41.json');
const seen=new Set(places.map(([s,i])=>i+'|'+s.toLowerCase()));const pins=all.filter(([s,i])=>!seen.has(i+'|'+s.toLowerCase()));
fs.writeFileSync('build/kigali34.json',JSON.stringify([lanes.concat(extra),blocks,places.concat(pins)]));
