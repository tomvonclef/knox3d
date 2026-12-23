import rasterio, numpy as np, json
from rasterio.windows import from_bounds
from pyproj import Transformer
url=open('naip.url').read().strip()
with rasterio.open('/vsicurl/'+url) as s:
    print(s.crs,s.res,s.shape,s.count,s.overviews(1))
    t=Transformer.from_crs(4326,s.crs,always_xy=True)
    cx,cy=t.transform(-83.9205,35.9627); cx,cy=round(cx),round(cy)
    H=1024
    json.dump({'cx':cx,'cy':cy,'H':H,'crs':str(s.crs)},open('frame.json','w'))
    w=from_bounds(cx-H,cy-H,cx+H,cy+H,s.transform)
    a=s.read(window=w,out_shape=(4,4096,4096),resampling=rasterio.enums.Resampling.average)
    np.save('naip4096.npy',a); print(a.shape,a.mean(axis=(1,2)))
    # surroundings at low-res
    R=3000
    b=s.bounds; print(b, cx,cy)
