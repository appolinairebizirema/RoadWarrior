import courses from "./courses26.mjs";
// Offline build only. Keep OSM identifiers stable for signals and saved routes.
import fs from 'node:fs';
import path from 'node:path';
export default function extend(game,network){
 const file=path.join(game,'js/kigali15.js');
 const raw=fs.readFileSync(file,'utf8'),split=raw.indexOf('window.Kigali15=');
 const map=JSON.parse(raw.slice(split+16).split(';\n')[0]),city=JSON.parse(raw.split('window.City19=')[1].trim().slice(0,-1));
 const [points,links,stops,names,streets]=map;
 if(stops[0]!==14060||points[106049][0]!==4865)throw Error('Airport map revision');
 // A fictional graded forecourt ramp down to KN 5. Keep segments short on the slope.
 const ramp=streets.push('Airport • Terminal link')-1;
 const mid=points.push([4860,841,32.4])-1;
 links.push([14060,mid,2,ramp],[mid,106049,2,ramp]);
 for(const [node,name] of [[106051,'Airport - Terminal'],[826,'Nyabugogo - KN 1'],[3855,'Nyamirambo - KN 20'],[21,'Muhima - KN 1'],[1538,'Kicukiro - KK 42'],[480,'Downtown - KN 3'],[14918,'Kimironko - KG 37'],[27662,'Kanombe - KK 22']]){
   if(stops.includes(node))throw Error('Duplicate '+name);
   names.push(name);stops.push(node);
 }
 stops[5]=35260; // Nyabugogo service lane, off KN 1
 const R={clamp:(x,a,b)=>Math.max(a,Math.min(x,b))};
 new Function('RW','Kigali15','window',network)(R,map,{City19:city});
 let N=R.network15;
 // Pick well-spaced named street nodes, keeping the first 61 IDs stable.
 const seen=new Set(names),anchor=stops.slice(0,53);
 const candidates=N.edges.filter(e=>!e.dirt&&!e.roundabout&&e.kind>=1&&e.len>16&&/^(KN|KG|KK) [0-9]/.test(e.name));
 const at=n=>points[n],distance=(a,b)=>N.dist(at(a),at(b));
 for(const radius of [820,1400,2300]){
   for(const origin of anchor){
     if(stops.length>=101)break;
     const local=candidates.filter(e=>distance(e.a,origin)<radius&&!seen.has(e.name)&&N.adj[e.a].length>=2);
     let best=259,pick;
     for(const e of local){
       const gap=Math.min(...stops.map(n=>distance(e.a,n)));
       if(gap>best){best=gap;pick=e}
     }
     if(pick){seen.add(pick.name);stops.push(pick.a);names.push(pick.name)}
   }
   if(stops.length>=101)break;
 }
 if(stops.length!==101)throw Error('Missing route locations '+stops.length);
 // Add local destinations on the bundled OSM graph. Keep existing IDs for saves.
 // Prefer the longest paved two-way stretch of each distinct street near a hub.
 const hubs=[5,14,6,3,1,10,11,0,7,12,54,55,56,57,58,59,60];
 for(const hub of hubs){
   const choices=candidates.filter(e=>!e.one&&distance(e.a,stops[hub])<1550&&N.adj[e.a].length===2)
     .sort((a,b)=>b.len-a.len||a.id-b.id);
   let added=0;
   for(const edge of choices){
     if(seen.has(edge.name)||stops.some(n=>distance(n,edge.a)<155))continue;
     seen.add(edge.name);stops.push(edge.a);
     names.push(names[hub].split(' - ')[0]+' · '+edge.name);
     if(++added===2)break;
   }
 }
 // Add coverage around the other hubs, without reassigning existing IDs.
 for(let hub=0;hub<53;hub++){
   if(hubs.includes(hub))continue;
   const edge=candidates.filter(e=>!e.one&&distance(e.a,stops[hub])<1450&&N.adj[e.a].length===2&&!seen.has(e.name))
     .sort((a,b)=>distance(a.a,stops[hub])-distance(b.a,stops[hub]))
     .find(e=>stops.every(n=>distance(n,e.a)>155));
   if(edge){seen.add(edge.name);stops.push(edge.a);names.push(names[hub].split(' - ')[0]+' · '+edge.name)}
 }
 // Choose a named through street in each uncovered kilometre cell.
 const cells31=new Map(),before31=stops.length;
 for(const e of candidates){
   if(e.one||N.adj[e.a].length!==2||seen.has(e.name))continue;
   const k=Math.floor(e.p[0]/1000)+','+Math.floor(e.p[1]/1000);
   const gap=Math.min(...stops.map(n=>distance(e.a,n)));
   if(gap>260&&gap>(cells31.get(k)?.gap||0))cells31.set(k,{gap,e});
 }
 for(const {e} of [...cells31.values()].sort((a,b)=>b.gap-a.gap)){
   if(stops.length>=before31+56)break;
   if(seen.has(e.name)||stops.some(n=>distance(n,e.a)<240))continue;
   stops.push(e.a);names.push(e.name);seen.add(e.name);
 }
 const remaining32=candidates.filter(e=>!e.one&&N.adj[e.a].length===2&&!seen.has(e.name));
 // Append only, preserving every saved stop ID. Cover smaller neighbourhood cells.
 const prior32=stops.length,areas32=new Set();
 for(const e of remaining32.sort((a,b)=>b.len-a.len)){
   const cell=e.p.slice(0,2).map(x=>Math.floor(x/620)).join(',');
   if(areas32.has(cell)||seen.has(e.name)||stops.some(n=>distance(n,e.a)<205))continue;
   areas32.add(cell);seen.add(e.name);names.push(e.name);stops.push(e.a);
   if(stops.length-prior32===64)break;
 }
 console.log('V32 infill',stops.length-prior32);
 console.log('V31 new OSM locations',stops.length-before31,names.slice(before31).join(', '));
 console.log('Additional named roads',names.slice(61).join(', '));
 // Keep stable public stop IDs. Pick a through lane for each transfer
 // before rebuilding both the fare matrix and race graph.
 stops[14]=31872; // Muhima, KN 11
 stops[3]=55192;  // KCC, KG 644
 stops[1]=60430;  // Remera, KG 109
 // Add cul-de-sacs after the legacy stop selection so save IDs remain stable.
 const source34='pc/kigali34.json';
 if(fs.existsSync(source34)){
   const [lanes,outlines,places,profile45]=JSON.parse(fs.readFileSync(source34,'utf8'));
   const oldCount=links.length;
   const endPins=[];
   for(const [anchor,name,path34,exit35] of lanes){
     if(stops.includes(anchor)||stops.includes(exit35)||!path34.length)continue;
     const label=name.replace(/[<>&]/g,'')||'Local access '+(endPins.length+1);
     let streetId=streets.indexOf(label);
     if(streetId<0)streetId=streets.push(label)-1;
     let from=anchor;
     let distance35=0,total35=0;
     if(exit35!=null){
       let last=points[anchor];
       for(const pt of [...path34,points[exit35]]){total35+=N.dist(last,pt);last=pt}
       if(Math.abs(points[exit35][2]-points[anchor][2])>total35*.12)continue;
     }
     for(const [x,z] of path34){
       const p=points[from],length=Math.hypot(x-p[0],z-p[1]);
       if(length<1)continue;
       distance35+=length;
       const h=exit35!=null?points[anchor][2]+(points[exit35][2]-points[anchor][2])*distance35/total35:(N.nearest(x,z,N.near(x,z,4))?.h??p[2]);
       const to=points.push([x,z,p[2]+R.clamp(h-p[2],-length*.12,length*.12)])-1;
       links.push([from,to,1,streetId]);from=to;
     }
     if(exit35!=null&&from!==anchor)links.push([from,exit35,1,streetId]);
     if(from!==anchor)endPins.push([label,from]);
   }
   // Reject duplicate or overlapping building rectangles before lane clearance checks.
   const occupied=new Map();
   function reserve(row,existing){
     const [x,z,,, ...outline]=row;
     const X=outline.filter((_,i)=>i%2===0),Z=outline.filter((_,i)=>i%2);
     const l=x+Math.min(...X),r=x+Math.max(...X),t=z+Math.min(...Z),b=z+Math.max(...Z);
     const cells=[];
     for(let i=Math.floor(l/50);i<=Math.floor(r/50);i++)for(let j=Math.floor(t/50);j<=Math.floor(b/50);j++){
       const key=i+','+j;
       if(!occupied.has(key))occupied.set(key,[]);
       const entries=occupied.get(key);
       if(!existing&&entries.some(a=>a[0]<r&&a[1]>l&&a[2]<b&&a[3]>t))return false;
       cells.push(entries);
     }
     for(const cell of cells)cell.push([l,r,t,b]);
     return true;
   }
   for(const row of city[3])reserve(row,true);
   for(const row of outlines)if(reserve(row,false))city[3].push(row);
   city[7]=[...endPins,...places];city[9]=profile45;city[8]=[oldCount,endPins.length];
   new Function('RW','Kigali15','window',network)(R,map,{City19:city});
   N=R.network15;
   console.log('V45 map expansion',endPins.length,'streets',links.length-oldCount,'links',places.length,'places');
 }
 city[4]=stops.map(()=>[]);
 for(let i=0;i<stops.length;i++){
   const tree=N.route(i);
   stops.forEach((s,j)=>{
     if(!Number.isFinite(tree.cost[s]))throw Error('Disconnected '+names[j]);
     city[4][j].push(Math.ceil(tree.cost[s]));
   });
 }
 // Exclude outlines that overlap a drivable lane. Also catch a road contained in a polygon.
 function obstructs([x,z,,id,...coords]){
   const radius=Math.max(...coords.map(Math.abs));
   const edges=N.near(x,z,Math.ceil((radius+30)/80));
   for(const e of edges){
     const limit=e.width+1,dx=e.p[0]-x,dz=e.p[1]-z;
     if(Math.max(Math.abs(dx),Math.abs(dz))>radius+e.len+limit)continue;
     let inside=false;
     for(let i=0,j=coords.length-2;i<coords.length;j=i,i+=2){
       const a=coords[i]-dx,b=coords[i+1]-dz,c=coords[j]-dx,d=coords[j+1]-dz;
       if((b>0)!==(d>0)&&a+(c-a)*b/(b-d)>0)inside=!inside;
       // Clip the wall segment against the road's oriented rectangle.
       let lo=0,hi=1;
       for(const [u,v,min,max] of [[e.x,e.z,-1,e.len+1],[-e.z,e.x,-limit,limit]]){
         const t=a*u+b*v,s=(c-a)*u+(d-b)*v;
         if(Math.abs(s)<1e-8){if(t<min||t>max)hi=-1;continue}
         const l=(min-t)/s,h=(max-t)/s;
         lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));
       }
       if(lo<=hi)return true;
     }
     if(inside)return true;
   }
   return false;
 }
 city[3]=city[3].filter(row=>!obstructs(row));
 city[5]=courses(N,points,stops);
 // Bake approach signs once, using the same directed path as the fare matrix.
 const boards={},placed=[];
 for(const [number,...itinerary] of [[27,5,14,6,3,1,10],[31,5,2],[32,6,34],[33,7,1],[34,43,49],[35,2,5],[36,34,6],[37,1,7],[38,49,43],[39,9,4],[40,38,47],[41,30,10],[42,8,6],[43,5,7],[44,2,10],[45,3,0],[46,38,43],[47,43,47],[48,4,6]]){
 for(let k=1;k<itinerary.length;k++){
   const dest=itinerary[k],tree=N.route(dest);
   let n=stops[itinerary[k-1]],since=400;
   while(n!==stops[dest]){
     const q=tree.next[n],r=tree.next[q],p=points[n],end=points[q];
     const length=distance(n,q);
     since+=length;
     if(length>=14&&r!==-1){
       const dx=(end[0]-p[0])/length,dz=(end[1]-p[1])/length;
       const angle=Math.atan2(dx,-dz),next=points[r];
       const bend=Math.atan2(next[0]-end[0],end[1]-next[1])-angle;
       const turn=Math.abs(Math.atan2(Math.sin(bend),Math.cos(bend)))>.64;
       if(since>(turn?64:440)||tree.cost[n]<160&&since>135){
         const width=N.adj[n].find(v=>v.to===q).width;
         const d=Math.min(length*.56,22),offset=width+2.58;
         const x=end[0]-dx*d-dz*offset,z=end[1]-dz*d+dx*offset;
         const nearby=N.near(x,z),road=N.nearest(x,z,nearby);
         if(road&&road.gap>road.e.width+1.1&&!placed.some(([a,b])=>Math.hypot(a-x,b-z)<12)&&stops.every(i=>Math.hypot(x-points[i][0],z-points[i][1])>16)){
           const tile=Math.floor(x/80)+','+Math.floor(z/80);
           (boards[tile]??=[]).push([x,end[2]+(p[2]-end[2])*d/length,z,-angle,dest,turn?Math.sign(Math.sin(bend)):0,Math.max(10,Math.round((tree.cost[q]+d)/10)*10),number]);
           placed.push([x,z]);
           since=0;
         }
       }
     }
     n=q;
   }
 }
 }
 city[6]=boards;

 console.log('V29 directional bus signs',Object.values(boards).flat().length);

 console.log('V24',links.length,'links',names.length,'stops',city[3].length,'clear outlines');
 fs.writeFileSync(file,raw.slice(0,split)+'window.Kigali15='+JSON.stringify(map)+';\n// City footprints and routes © OpenStreetMap contributors, ODbL 1.0\nwindow.City19='+JSON.stringify(city)+';\n');
}
