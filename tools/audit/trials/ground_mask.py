"""Trial for package 1: where the ground patch may act. Cells near a surveyed deck or an open street, outside the boxes of hand-modeled places.
Rail bridges stay in, since their boxes are long diagonals. usage: ground_mask.py <pipeline work folder> <out.npy>. Give the result to pipeline/patch_data.py"""
import sys,os,json,numpy as np; from scipy import ndimage as ndi
WF,out=sys.argv[1:]; g=np.load(WF+'/grids.npz')['bridge'][64:-64,64:-64]>0; road=np.load(WF+'/city.npz')['roadm']>0
near=(ndi.distance_transform_edt(~ndi.binary_opening(g))<12)|(ndi.distance_transform_edt(~road)<6); box=np.zeros((2048,2048),bool)
for l in json.load(open(os.environ['AUDIT_W']+'/model/landmarks.json')):
    x0,_,z0,x1,_,z1=l['box']
    if (x1-x0)*(z1-z0)>40000 or any(k in l['name'] for k in('rail_bridge','viaduct','ramps','_and_','signs','crossover')): continue
    box[max(int(z0+1020),0):max(int(z1+1028),0),max(int(x0+1020),0):max(int(x1+1028),0)]=1
np.save(out,near&~box); print(int((near&~box).sum()),'square meters may change')
