"""Write views for 19_views.mjs: two oblique views of every sampled place. usage: 62_views.py <spots|rules|findings> <out.json>"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
import csv,math
k,out=sys.argv[1:3]
I=[(s['id'],s['x'],s['z']) for s in json.load(open(W+('/sample.json' if k=='spots' else '/rules.json')))['sample']] if k!='findings' else [(r['id'],float(r['x']),float(r['z'])) for r in csv.DictReader(open(__file__.rsplit('/',2)[0]+'/baseline/findings.csv'))]
g=np.fromfile(W+'/model/model_ground.f32','<f4').reshape(1024,1024); R=[]
for i,x,z in I:
    y=float(g[min(max(int((z+1024)/2),0),1023),min(max(int((x+1024)/2),0),1023)])
    for n,(a,d,h) in enumerate(((35,60,38),(215,60,38))): t=math.radians(a); R.append([f'{i}_{"ab"[n]}',900,600,f'{x+d*math.sin(t):.1f},{y+h:.1f},{z-d*math.cos(t):.1f},{x:.1f},{y+5:.1f},{z:.1f}@0@50'])
json.dump(R,open(out,'w')); print(len(R),'views')
