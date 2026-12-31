"""Trees whose height came from a wire or a roof above them: the modeled height stands far above the crown in the 2016 returns, and what is up there is a line or a building"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from sheet import *
from overhead import crown_under,gap,wire
from scipy.spatial import cKDTree
p=np.load(W+'/model/points.npy'); p=p[p['r']==1]; v=p[np.isin(p['c'],(1,3,4,5))]; b=p[p['c']==6]; near=cKDTree(np.stack([v['x'],v['z']],1)); roof=cKDTree(np.stack([b['x'],b['z']],1)); n=est=crowns=0; B=[]
POLE=[(606.3,-769.5)]                                                    # a utility pole and its wires stand in this small crown: the returns spread too far for the test, and were looked at one by one
for t in json.load(open(W+'/model/trees.json')):
    h,r=t['h'],t.get('found',t['crown'])/2; e13=np.clip(2.5*r+1.5,4,13); r=max(2.5,r)      # found: the crown's width in the survey, where the tree is drawn from it
    if h<9: continue
    q=v[near.query_ball_point((t['x'],t['z']),r+4)]; e=q['y']-t['y']; d=np.hypot(q['x']-t['x'],q['z']-t['z']); own=e[(d<r)&(e>2)]
    if len(own)<25: continue
    n+=1; top,low=gap(own); jump=low-top
    if jump<=3 or h<=top+3.5: continue
    if abs(h-e13)<.16: est+=1; continue      # pipeline/2a_trees.py estimated this height from the crown's width, because the tree has grown since 2016
    on=b['y'][roof.query_ball_point((t['x'],t['z']),r)]-t['y']; gone=bool((on>2).sum()>len(own)); pole=any(np.hypot(t['x']-x,t['z']-z)<.2 for x,z in POLE)
    if gone or pole or wire(q['x'],q['z'],e,d,r,low): top=top if gone else float(crown_under(q['x'],q['z'],e,d,r,top)[-1]); B.append(dict(x=round(t['x'],1),z=round(t['z'],1),h=round(h,1),crown_top=round(top,1),jump=round(jump,1),roof=gone))
    else: crowns+=1
B.sort(key=lambda r:r['crown_top']-r['h']); print(n,'tall trees checked,',len(B),'as high as a wire or roof above them. Left alone:',crowns,'real crowns with a gap,',est,'estimated heights'); [print(r) for r in B]
json.dump(dict(checked=n,wire=B,crowns=crowns,estimated=est),open(W+'/out/wiretrees.json','w'),indent=1)
