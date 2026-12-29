"""Run from the repository root after node pc/map41.cjs with the Rwanda PBF as first argument."""
from pathlib import Path
import json,re,math,sys,zlib,osmium,numpy as np
from scipy.spatial import cKDTree
nodes,links,stops,*_=json.loads(zlib.decompress(Path('pc/kigali151.zlib').read_bytes()))
lanes,_,places=json.loads(Path('build/kigali34.json').read_bytes())
xy=np.array(nodes)[:,:2]
base=cKDTree(xy)
existing=cKDTree(np.vstack([xy,(xy[np.array(links)[:,0]]+xy[np.array(links)[:,1]])/2,np.array([p for row in lanes for p in row[2]])]))
seen={(n,t.casefold()) for t,n,*_ in places}
pins=[];roads=[];cells=set()
def project(p):
    return np.array(p)*[111130.08649519,-111195.31386675]+[-3343902.60659141,-217390.61428671]
class Expand(osmium.SimpleHandler):
    def way(self,w):
        t=w.tags
        label=t.get('name','')[:64]
        if len(w.nodes)<2 or len(w.nodes)>260 or re.search('[<>&]',label):return
        a=w.nodes[0].location
        if not a.valid() or not 29.9<a.lon<30.3 or not -2.1<a.lat<-1.8:return
        if not t.get('highway'):
            if label and any(t.get(k) for k in ('building','sport','healthcare','historic','man_made','place','public_transport','natural','craft')):
                d,n=base.query(project([a.lon,a.lat]))
                if d<110 and (int(n),label.casefold()) not in seen:
                    pins.append([label,int(n),'landmark']);seen.add((int(n),label.casefold()))
            return
        if t['highway'] not in ('residential','living_street','unclassified','tertiary','secondary','primary','service'):return
        if t.get('service') in ('parking_aisle','driveway','emergency_access') or t.get('oneway','no') not in ('no','0') or any(t.get(k) for k in ('bridge','tunnel','junction','area','construction')):return
        if any(t.get(k,'yes') not in ('yes','permissive','designated') for k in ('access','vehicle','motor_vehicle','motorcar')):return
        if not all(n.location.valid() for n in w.nodes):return
        q=project([(n.lon,n.lat) for n in w.nodes])
        dist,idx=base.query(q)
        matches=np.flatnonzero(dist<=4)
        if not len(matches):return
        segments=[(a,b,True) for a,b in zip(matches,matches[1:])]
        segments.extend([(matches[0],0,False),(matches[-1],len(q)-1,False)])
        for i,j,through in segments:
            if i==j or idx[i] in stops or math.dist(q[i],q[j])<24:continue
            if through and (idx[j] in stops or idx[i]==idx[j]):continue
            path=q[min(i,j):max(i,j)+1].copy()
            if i>j:path=path[::-1]
            path[0]=xy[idx[i]]
            if through:path[-1]=xy[idx[j]]
            lens=np.linalg.norm(np.diff(path,axis=0),axis=1)
            if lens.sum()>1250 or through and abs(nodes[idx[i]][2]-nodes[idx[j]][2])>lens.sum()*.115:continue
            pts=[path[0]]
            for u,v,l in zip(path,path[1:],lens):
                for x in np.linspace(u,v,1+math.ceil(l/12))[1:]:
                    if math.dist(x,pts[-1])>2:pts.append(x)
            pts=pts[1:-1] if through else pts[1:]
            if len(pts)<2:continue
            gap=existing.query(pts)[0]
            if max(gap)<14 or min(gap)<5.6 or (not through and gap[-1]<13):continue
            active={(round(x/6),round(z/6)) for x,z in pts}
            if cells & active:continue
            cells.update(active)
            roads.append([int(idx[i]),label,np.round(pts,1).tolist()]+([int(idx[j])] if through else []))
Expand().apply_file(sys.argv[1],locations=True,idx='flex_mem')
print(len(roads),sum(len(r)==4 for r in roads),len(pins))
Path('pc/map42.json').write_text(json.dumps([roads,pins],separators=(',',':')))
