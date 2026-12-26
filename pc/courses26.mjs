// Generate courses on the directed street graph, penalising hairpins and narrow lanes.
// Search states contain the incoming edge, so approaching an intersection from a
// different direction can be cheaper than turning across the centre island.
export default function plan(N,points,stops){
 const dist=(a,b)=>N.dist(points[a],points[b]);
 function leg(path,target,radius){
  const heap=[],best=new Map();
  const used=new Set(path.slice(0,-1));
  function add(s){
   const key=s.prev*points.length+s.n;
   if((best.get(key)??Infinity)<=s.cost)return;
   best.set(key,s.cost);s.f=s.cost+dist(s.n,target);
   let i=heap.length;
   while(i&&heap[(i-1)>>1].f>s.f){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}
   heap[i]=s;
  }
  add({n:path.at(-1),prev:path.at(-2)??-1,cost:0});
  while(heap.length){
   let top=heap[0],x=heap.pop(),i=0;
   if(heap.length){
    while(2*i+1<heap.length){
     let j=2*i+1;if(heap[j+1]?.f<heap[j].f)j++;
     if(heap[j].f>=x.f)break;heap[i]=heap[j];i=j;
    }
    heap[i]=x;
   }
   const {n,prev,cost}=top;
   if(cost>best.get(prev*points.length+n))continue;
   if(dist(n,target)<=radius){
    const part=[];while(top.parent){part.push(top.n);top=top.parent}
    path.push(...part.reverse());return;
   }
   for(const {to,len,width} of N.adj[n]){
    const a=points[prev],b=points[n],c=points[to];
    const cosine=a?((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/Math.max(.001,dist(prev,n)*len):1;
    const turn=cosine<-.65?3000:Math.pow(1-cosine,2)*42;
    add({prev:n,n:to,cost:cost+(used.has(to)&&to!==target?1800:0)+len*(width<4?1.27:1)+turn,parent:top});
   }
  }
  throw Error('No race path '+target);
 }
 const races=[[5, 14, 6], [34, 1, 3], [10, 11, 1], [7, 8], [3, 27, 4], [6, 22, 27], [5, 14, 6, 22, 27, 3, 1, 11, 10, 2, 4, 9, 5],[0,1,3],[7,18,17],[43,45,47],[9,4,30],[38,43,49],[5,7],[2,10],[3,0],[4,6],[43,47],[49,43,38]];
 return races.map(([from,...dest])=>{
  const nodes=from===5?[60197,17372,60198,60199,35262,60196,96454]:[stops[from]];
  dest.forEach((to,i)=>leg(nodes,to===from?nodes[0]:stops[to],0));
  // Collapse short detours that send the field back into oncoming racers.
  // Splice only at the exact same OSM node, preserving directed adjacency.
  function simplify(first){
    for(let i=first;i<nodes.length;i++){
      const k=nodes.lastIndexOf(nodes[i],i-1);
      if(k>=first-1&&k>=0&&i-k<=72){nodes.splice(k+1,i-k);i=k}
    }
  }
  simplify(1);
  const split=nodes.length;
  leg(nodes,nodes[0],0);
  simplify(split);
  console.log('Street grid',from,dest,split,nodes.length);
  return {nodes,split};
 });
}
