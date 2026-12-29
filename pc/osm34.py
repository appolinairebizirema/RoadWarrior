"""Align named junctions before importing public OSM access roads, POIs and buildings."""
import json, zlib, itertools, re, math, sys
from collections import defaultdict
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
import osmium

nodes,links,stops,names,streets=json.loads(zlib.decompress(Path('pc/kigali151.zlib').read_bytes()))
xy=np.array(nodes)[:,:2]
def key(s):
    m=re.match(r'^(K[NGK])\s*(\d+)\b',s.upper())
    return m[1]+m[2] if m else ''
base=defaultdict(set)
for a,b,k,j in links:
    tag=key(streets[j])
    if tag:
        base[a].add(tag);base[b].add(tag)
def pairs(index):
    result={}
    for n,s in index.items():
        for p in itertools.combinations(sorted(s),2):
            result[p]=n if p not in result else None
    return result
old=pairs(base)
del base
cross=defaultdict(set)
loc={}
ways=[]
buildings=[]
poi=[]
degree=defaultdict(int)
class Kigali(osmium.SimpleHandler):
    def node(self,n):
        kind=n.tags.get('highway')
        if n.location.valid() and 29.9<n.location.lon<30.3 and -2.1<n.location.lat<-1.8:
            if n.tags.get('name') and any(k in n.tags for k in ('healthcare','education','building','industrial','man_made','public_transport','sport','railway','natural','emergency')):
                poi.append((n.tags['name'][:64],n.location.lon,n.location.lat,'landmark'))
            if kind=='bus_stop' and not n.tags.get('name'):poi.append(('Bus stop',n.location.lon,n.location.lat,'bus_stop'))
            if n.tags.get('traffic_calming') in ('hump','bump','table'):poi.append(('Speed hump',n.location.lon,n.location.lat,'hump'))
            if n.tags.get('name') and any(k in n.tags for k in ('shop','tourism','amenity','leisure')):
                poi.append((n.tags['name'][:64],n.location.lon,n.location.lat,next(n.tags[k] for k in ('shop','amenity','tourism','leisure') if k in n.tags)))
        if kind in ('crossing','traffic_signals','mini_roundabout') and n.location.valid() and 29.9<n.location.lon<30.3 and -2.1<n.location.lat<-1.8:
            poi.append(({'crossing':'Crossing','traffic_signals':'Traffic signal','mini_roundabout':'Roundabout'}[kind],n.location.lon,n.location.lat,kind))
        if n.tags.get('name') and n.location.valid() and 29.9<n.location.lon<30.3 and -2.1<n.location.lat<-1.8:
            for k in ('office','craft','historic','public_transport','aeroway'):
                if n.tags.get(k):
                    poi.append((n.tags['name'][:64],n.location.lon,n.location.lat,k));break
        if n.tags.get('amenity') in ('hospital','school','fuel','bus_station','marketplace','parking','university','bank','clinic','pharmacy','restaurant','cafe','police','bus_stop','college','hospital','doctors','library','taxi','charging_station','fast_food','place_of_worship','atm','bus_stop','bicycle_parking','cinema','courthouse','community_centre','theatre','arts_centre','car_wash','car_rental','post_office','townhall','embassy','fire_station','bus_station','parking_entrance','veterinary','dentist','kindergarten') or n.tags.get('tourism') in ('hotel','museum','attraction','guest_house','viewpoint') or n.tags.get('highway')=='bus_stop' or n.tags.get('shop') in ('mall','supermarket','convenience','bakery','clothes','electronics','car','car_repair','tyres','motorcycle','hardware','mobile_phone','furniture','pharmacy','books','beauty','butcher') or n.tags.get('leisure') in ('stadium','park','sports_centre','swimming_pool','fitness_centre','pitch') or n.tags.get('place') in ('suburb','quarter','neighbourhood','village','locality'):
            label=n.tags.get('name')
            if label and 29.9<n.location.lon<30.3 and -2.1<n.location.lat<-1.8:
                poi.append((label[:64],n.location.lon,n.location.lat,next(n.tags[k] for k in ('amenity','tourism','shop','leisure','place','highway') if k in n.tags)))
    def way(self,w):
        t=w.tags;h=t.get('highway')
        if not h and not any(k in t for k in ('building','leisure','tourism','amenity','shop','office','landuse','aeroway','historic')):return
        if not 2<=len(w.nodes)<=180:return
        first=w.nodes[0].location
        if not first.valid() or not (29.9<first.lon<30.3 and -2.1<first.lat<-1.8):return
        if not h:
            if t.get('name') and any(k in t for k in ('amenity','tourism','shop','leisure','office','landuse','aeroway','historic')):
                poi.append((t['name'][:64],first.lon,first.lat,next(t[k] for k in ('amenity','tourism','shop','leisure','office','landuse','aeroway','historic') if k in t)))
            if 5<=len(w.nodes)<=36 and w.is_closed() and t.get('building') and t.get('building') not in ('no','roof','shed','garage'):
                level=t.get('building:levels','')
                buildings.append(([ (n.lon,n.lat) for n in w.nodes if n.location.valid()][:-1],min(24,int(level)) if re.fullmatch(r'\d{1,2}',level) else 0))
            return
        if h not in ('trunk','primary','secondary','tertiary','unclassified','residential','living_street','service','tertiary_link','secondary_link','primary_link'):return
        label=t.get('name','');tag=key(label)
        ids=[]
        for n in w.nodes:
            if not n.location.valid():return
            loc[n.ref]=(n.lon,n.lat);ids.append(n.ref)
            if tag:cross[n.ref].add(tag)
        for a,b in zip(ids,ids[1:]):degree[a]+=1;degree[b]+=1
        if h not in ('primary','tertiary','secondary','residential','living_street','unclassified','service','tertiary_link','secondary_link','primary_link'):return
        if h=='service' and (t.get('access','yes')!='yes' or t.get('service') in ('driveway','parking_aisle','emergency_access') or (not label and t.get('access')!='yes')):return
        if t.get('area')=='yes' or t.get('construction'):return
        if any(t.get(k,'yes') not in ('yes','permissive','designated') for k in ('access','motor_vehicle','vehicle','motorcar')):return
        if t.get('oneway','no') not in ('no','0') or any(k in t for k in ('junction','bridge','tunnel')):return
        ways.append((ids,label[:64]))
Kigali().apply_file(sys.argv[1],locations=True,idx='flex_mem')
anchors=[[*loc[n],*xy[old[k]]] for k,n in pairs(cross).items() if n and old.get(k) is not None]
assert len(anchors)>100,len(anchors)
a=np.array(anchors)
def project(p):
    return np.asarray(p)*scale+offset
valid=np.ones(len(a),dtype=bool)
for radius in [500,100,25,8,4,3]:
    x=a[valid,:2];y=a[valid,2:]
    scale=((x-x.mean(0))*(y-y.mean(0))).sum(0)/((x-x.mean(0))**2).sum(0)
    offset=y.mean(0)-scale*x.mean(0)
    valid=np.linalg.norm(project(a[:,:2])-a[:,2:],axis=1)<radius
    print('V34 control points',valid.sum(),scale,offset)
    assert valid.sum()>100
assert 105000<scale[0]<115000 and -115000<scale[1]<-105000
tree=cKDTree(xy)
places=[]
used35=set()
for label,x,y,category in poi:
    d,i=tree.query(project([x,y]))
    if d<(180 if category in ('neighbourhood','suburb','quarter','village','locality','stadium','park') else 95) and not re.search('[<>&]',label) and (int(i),label.casefold()) not in used35 and (category not in ('crossing','traffic_signals','mini_roundabout') or d<12):
        places.append([label,int(i),category]);used35.add((int(i),label.casefold()))
# Spread the building budget over 160 m cells. Larger outlines get priority.
blocks=defaultdict(list)
for poly,level in buildings:
    if len(poly)<4:continue
    q=project(poly);center=q.mean(0);x,z=center
    if not (-13000<x<14700 and -11200<z<11900):continue
    size=np.ptp(q,axis=0)
    if min(size)<6 or max(size)>90:continue
    blocks[int(x//160),int(z//160)].append((size.prod(),len(blocks[int(x//160),int(z//160)]),[round(x),round(z),level,-1,*np.round(q-np.round(center),1).flatten().tolist()]))
shells=[row[2] for rows in blocks.values() for row in sorted(rows,reverse=True)[:9]]
# Only attach genuinely missing dead ends at an existing junction. No changes to through routing.
extras=[]
samples=np.vstack([xy,(xy[np.array(links)[:,0]]+xy[np.array(links)[:,1]])/2])
road=cKDTree(samples)
for ids,label in ways:
    if degree[ids[0]]==1:ids=ids[::-1]
    if degree[ids[-1]]!=1 or degree[ids[0]]<3 or any(degree[n]>2 for n in ids[1:-1]):continue
    q=project([loc[n] for n in ids]);d,i=tree.query(q[0])
    if d>2.4 or road.query(q[-1])[0]<20:continue
    q[0]=xy[i]
    if np.linalg.norm(np.diff(q,axis=0),axis=1).sum()>900:continue
    pts=[]
    for u,v in zip(q,q[1:]):
        for pt in np.linspace(u,v,max(2,math.ceil(math.dist(u,v)/16)+1))[1:]:
            if np.linalg.norm(pt-(pts[-1] if pts else q[0]))>2:pts.append(pt)
    if not pts or any(dist<8 and math.dist(pt,q[0])>15 for dist,pt in zip(road.query(pts)[0],pts)):continue
    extras.append([int(i),label,np.round(pts,1).tolist()])
# Match junctions at BOTH ends before accepting missing through streets.
bridges=[]
seen=set()
for ids,label in ways:
    cuts=[j for j,node in enumerate(ids) if degree[node]>2 or j in (0,len(ids)-1)]
    for start,end in zip(cuts,cuts[1:]):
        if end-start<1:continue
        q=project([loc[n] for n in ids[start:end+1]])
        d,idx=tree.query(q[[0,-1]])
        i,j=map(int,idx)
        key35=tuple(sorted([i,j]))
        if max(d)>2.5 or i==j or key35 in seen or math.dist(xy[i],xy[j])<30:continue
        if len(q)==2:
            midpoint=(q[0]+q[1])/2
            if road.query(midpoint)[0]<18:continue
        elif road.query(q[1:-1])[0].max()<13:continue
        q[0],q[-1]=xy[i],xy[j]
        lengths=np.linalg.norm(np.diff(q,axis=0),axis=1)
        total=lengths.sum()
        if total>1100 or abs(nodes[i][2]-nodes[j][2])>total*.12:continue
        pts=[q[0]]
        for u,v,d in zip(q,q[1:],lengths):
            for p in np.linspace(u,v,max(2,math.ceil(d/14)+1))[1:]:
                if math.dist(p,pts[-1])>=2:pts.append(p)
        if math.dist(pts[-1],q[-1])<2:pts.pop()
        if not pts[1:] or any(g<7 and min(math.dist(p,q[0]),math.dist(p,q[-1]))>14 for p,g in zip(pts[1:],road.query(pts[1:])[0])):continue
        seen.add(key35)
        bridges.append([i,label,np.round(pts[1:],1).tolist(),j])
print('V41 through connections',len(bridges))
extras.extend(bridges)
# Additional OSM branches, anchored to a known junction. Stop at the next
# junction and avoid painting over existing or newly added streets.
used=set()
for row in extras:
    for x,z in row[2]:used.add((round(x/6),round(z/6)))
for ids,label in ways:
    cuts=[j for j,node in enumerate(ids) if degree[node]>2 or j in (0,len(ids)-1)]
    for a,b in zip(cuts,cuts[1:]):
        q=project([loc[n] for n in ids[a:b+1]])
        gap,index=tree.query(q[[0,-1]])
        if gap[0]>gap[1]:q=q[::-1];gap=gap[::-1];index=index[::-1]
        if gap[0]>3 or gap[1]<26 or road.query(q[-1])[0]<23:continue
        q[0]=xy[index[0]]
        pts=[q[0]]
        for u,v in zip(q,q[1:]):
            for pt in np.linspace(u,v,max(2,math.ceil(math.dist(u,v)/13)+1))[1:]:
                if math.dist(pts[-1],pt)>2:pts.append(pt)
        if len(pts)<4 or len(pts)>70:continue
        cells={(round(x/6),round(z/6)) for x,z in pts[1:]}
        if cells & used or min(road.query(pts[2:])[0])<9:continue
        used.update(cells)
        extras.append([int(index[0]),label,np.round(pts[1:],1).tolist()])
print('V41 OSM additions',len(extras),len(shells),len(places))
Path('build/kigali34.json').write_text(json.dumps([extras,shells,places]))
