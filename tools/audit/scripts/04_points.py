"""Clip the USGS 2016 returns to the audit window and keep them in map coordinates. usage: 04_points.py <workdir>"""
import sys,glob,numpy as np,laspy
W=sys.argv[1]; out=[]
for f in sorted(glob.glob(f'{W}/dl/lidar_copc/*.laz')):
    with laspy.open(f) as r:
        for p in r.chunk_iterator(4_000_000):
            x=np.asarray(p.x)-236623; z=3983755-np.asarray(p.y); y=np.asarray(p.z)-247.72; c=np.asarray(p.classification)
            ok=(np.abs(x)<1220)&(np.abs(z)<1220)&(c!=7)&(c!=18)&(y>-15)&(y<200)
            a=np.zeros(ok.sum(),dtype=[('x','<f4'),('z','<f4'),('y','<f4'),('c','u1'),('r','u1'),('n','u1'),('i','<u2')])
            for k,v in (('x',x),('z',z),('y',y),('c',c),('r',np.asarray(p.return_number)),('n',np.asarray(p.number_of_returns)),('i',np.asarray(p.intensity))): a[k]=v[ok]
            out.append(a)
a=np.concatenate(out); np.save(f'{W}/model/points.npy',a); print(len(a)); print(np.unique(a['c'],return_counts=True))
