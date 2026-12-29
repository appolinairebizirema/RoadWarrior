"""Run after map44.cjs with Rwanda PBF and V44 Game/js/kigali15.js. OSM contributors, ODbL 1.0."""
from pathlib import Path
import json,sys,osmium,numpy as np,re,zlib,math,base64
from scipy.spatial import cKDTree
nodes,links,stops,*_=json.loads(Path(sys.argv[2]).read_text().split('window.Kigali15=')[1].split(';\n')[0])
mid=(np.array(nodes)[np.array(links)[:,0],:2]+np.array(nodes)[np.array(links)[:,1],:2])/2
centers=cKDTree(mid);limits={};surfaces={};trees=[];grid=set()
lanes,blocks,pins=json.loads(Path('build/kigali34.json').read_bytes())
xy=np.array(nodes)[:,:2]
tree=cKDTree(xy)
edges=np.array(links)[:,:2]
road=cKDTree(np.vstack([xy,(xy[edges[:,0]]+xy[edges[:,1]])*.5,np.array([p for r in lanes for p in r[2]])]))
seen={(i,s.casefold()) for s,i,*_ in pins}
covered={(r[0],r[1]) for r in blocks}
cells=set();roads=[];places=[];houses={};districts={}
def project(a,b):return (111130.08649519*a-3343902.60659141,-111195.31386675*b-217390.61428671)
def pin(t,a):
 label=t.get('name','')[:60].strip()
 if not label or re.search('[<>&]',label):return
 kind=next((t[k] for k in ['amenity','place','shop','tourism','office','healthcare','leisure','historic','railway','public_transport','sport','building'] if k in t),None)
 if not kind:return
 d,i=tree.query(project(a.lon,a.lat));key=int(i),label.casefold()
 if d<165 and key not in seen:
  places.append([label,int(i),kind[:32] if re.fullmatch('[a-z_]+',kind) else 'landmark']);seen.add(key)
class Add(osmium.SimpleHandler):
 def node(self,n):
  if n.tags.get('natural')=='tree' and 29.94<n.location.lon<30.30 and -2.12<n.location.lat<-1.80:
   pt=project(n.location.lon,n.location.lat)
   if 9<road.query(pt)[0]<42:trees.append([round(pt[0],1),round(pt[1],1)])
  if 'name' in n.tags and 29.94<n.location.lon<30.30 and -2.12<n.location.lat<-1.80:pin(n.tags,n.location)
 def way(self,w):
  t=w.tags
  if len(w.nodes)<2 or len(w.nodes)>220:return
  a=w.nodes[0].location
  if not a.valid() or not 29.94<a.lon<30.30 or not -2.12<a.lat<-1.80:return
  if 'name' in t:pin(t,a)
  if 'building' in t and 5<=len(w.nodes)<=12 and w.is_closed():
   q=np.array([project(n.lon,n.lat) for n in w.nodes if n.location.valid()])[:-1]
   if len(q)<4:return
   x,z=map(round,q.mean(0));cell=x//185,z//185
   if (x,z) in covered or not (-16000<x<19000 and -14000<z<15000):return
   size=np.ptp(q,axis=0);area=size.prod()
   if min(size)<8 or max(size)>80 or area<houses.get(cell,(0,))[0]:return
   d=road.query([x,z])[0]
   if not 15<d<62:return
   lvl=t.get('building:levels','0')
   houses[cell]=(area,[x,z,min(int(lvl),22) if lvl.isdigit() else 0,-1,*np.round(q-[x,z],1).flatten().tolist()])
  speed=t.get('maxspeed','')
  km=int(speed) if re.fullmatch(r'[1-9]0',speed) else 0
  material=t.get('surface','')
  surf=1 if material in ('paving_stones','cobblestone','sett') else 2 if material in ('unpaved','compacted','gravel','ground','dirt','earth','fine_gravel') else 0
  if t.get('highway') in ('trunk','primary','secondary','tertiary','unclassified','residential','service','living_street','track') and (km or surf):
   line=[project(n.lon,n.lat) for n in w.nodes if n.location.valid()]
   for (ax,ay),(bx,by) in zip(line,line[1:]):
    dx=bx-ax;dy=by-ay;length=math.hypot(dx,dy)
    if length<2:continue
    for j in centers.query_ball_point([(ax+bx)/2,(ay+by)/2],length*.5+3):
     ex,ey=mid[j]-[ax,ay]
     if abs(dx*ey-dy*ex)>length*2.9 or not 0<=ex*dx+ey*dy<=length**2:continue
     u,v=links[j][:2];ux,uy=nodes[u][:2];vx,vy=nodes[v][:2]
     if abs((vx-ux)*dx+(vy-uy)*dy)<.95*length*math.dist((ux,uy),(vx,vy)):continue
     if km:limits[j]=km
     if surf:surfaces[j]=surf
  if t.get('highway') not in ('road','residential','tertiary','secondary','unclassified','service','living_street','track'):return
  if any(k in t for k in ('bridge','tunnel','area','junction','construction')) or t.get('oneway','no') not in ('no','0') or t.get('service') in ('parking_aisle','driveway','emergency_access'):return
  if any(t.get(k,'yes') not in ('yes','permissive','designated') for k in ('access','motor_vehicle','motorcar','vehicle')):return
  if not all(n.location.valid() for n in w.nodes):return
  q=np.array([project(n.lon,n.lat) for n in w.nodes]);dist,ids=tree.query(q)
  hit=np.flatnonzero(dist<7)
  if len(hit)==0:return
  for i,j in [(hit[0],0), (hit[-1],len(q)-1),*zip(hit,hit[1:])]:
   if i==j or ids[i] in stops or math.dist(q[i],q[j])<22:continue
   through=dist[j]<7
   if through and (ids[j] in stops or ids[j]==ids[i]):continue
   path=q[min(i,j):max(i,j)+1].copy()
   if j<i:path=path[::-1]
   path[0]=xy[ids[i]]
   if through:path[-1]=xy[ids[j]]
   lens=np.linalg.norm(np.diff(path,axis=0),axis=1)
   if lens.sum()>1500 or through and abs(nodes[ids[i]][2]-nodes[ids[j]][2])>lens.sum()*.10:continue
   pts=[path[0]]
   for u,v,d in zip(path,path[1:],lens):
    for k in np.linspace(u,v,1+math.ceil(d/11))[1:]:
     if math.dist(k,pts[-1])>2.5:pts.append(k)
   pts=pts[1:-1] if through else pts[1:]
   if len(pts)<2:continue
   gap=road.query(pts)[0]
   if max(gap)<10 or min(gap)<3.9 or not through and gap[-1]<9:continue
   occupied={(round(x/5),round(z/5)) for x,z in pts}
   if occupied & cells:continue
   cells.update(occupied)
   name=re.sub('[<>&]','',t.get('name',''))[:55]
   roads.append([int(ids[i]),name,np.round(pts,1).tolist()]+([int(ids[j])] if through else []))
Add().apply_file(sys.argv[1],locations=True,idx='flex_mem')
rows=[h for _,h in houses.values()]
print(len(limits),len(surfaces),len(trees));print(len(roads),sum(len(r[2]) for r in roads),len(rows),len(places))
data=json.dumps([roads,rows,places,[limits,surfaces,trees]],separators=(',',':')).encode()
Path('pc/kigali45.b64').write_bytes(base64.b64encode(zlib.compress(data,9)))
