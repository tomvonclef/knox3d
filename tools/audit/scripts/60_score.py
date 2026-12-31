"""Collect this run's numbers and set them beside the plan's starting point (main 667d1e1, after PR #172) and the plan's targets. usage: 60_score.py [phase], phase one of all, ground, trees, buildings, decks, colors"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
J=lambda n: json.load(open(f'{W}/out/{n}.json')); ph=sys.argv[1] if len(sys.argv)>1 else 'all'
dk=J('decks'); hh=[q for q in J('heights') if q['b6']>.5 and q['height']>3]
rows=[ # phase, what, now, audit, target, test
('ground','streets steeper than 28% over 8 m',J('ground')['steep_count'],25,21,'<='),
('ground','ground under decks more than 2 m off',J('ground')['under_deck_over2'],.0367,.025,'<='),
('ground','street samples more than 1 m off the survey',round(J('roadground')['main']['over1'],4),.0203,.0205,'<='),
('trees','canopy covered by drawn crowns',J('canopy')['covered'],.682,.83,'>='),
('trees','the same in woods',J('canopy')['covered_woods'],.663,.90,'>='),
('trees','bare patches over 60 m2',J('canopy')['bare_over_60'],87,12,'<='),
('trees','trees with a height taken from a wire',len(J('wiretrees')['wire']),73,5,'<='),
('trees','trees over 5 m with nothing there in 2016 or 2025',J('trees')['stats']['trees_over_5m_neither_green_2025_nor_tall_2016'],53,5,'<='),
('trees','trees in all',J('canopy')['trees'],4492,5600,'<='),
('buildings','traced detached houses: median overlap',J('houses_detached')['iou'],.64,.72,'>='),
('buildings','the same more than 1.3 times too large',J('houses_detached')['over_13'],.21,.05,'<='),
('buildings','pitched roofs drawn flat',len(J('flatgables')['flat']),6,2,'<='),
('buildings','roofs within 2 m of the survey',round(float(np.mean([abs(q['err'])<2 for q in hh])),3),.984,.975,'>='),
('buildings','OSM buildings: median overlap',J('footprints')['osm_now']['stats']['median_iou'],.994,.99,'>='),
('decks','deck footprint agreement with the survey slab',J('deckslab')['iou'],.826,.90,'>='),
('decks','decks within 1 m of the surveyed width',round(float(np.mean([abs(r['model_w']-r['lidar_w'])<=1 for r in dk])),2),.33,.70,'>='),
('decks','decks shifted more than 1 m',round(float(np.mean([r['absoff']>1 for r in dk])),2),.49,.20,'<='),
('colors','roofs with the wrong brightness',J('roofsign')['wrong'],23,6,'<=')]
bad=0; print(f'{"":2}{"measure":58}{"now":>8}{"start":>8}{"target":>8}'); out=[]
for p,n,v,b,t,o in rows:
    ok=None if t is None else (v<=t if o=='<=' else v>=t); keep=b is not None and (v<=b*1.05+1e-9 if o=='<=' else v>=b*.98) if t is not None else None
    s='' if ok is None else 'pass' if ok else 'FAIL' if ph in('all',p) else 'worse' if not keep else 'later'; bad+=s in('FAIL','worse'); out.append(dict(phase=p,measure=n,now=v,start=b,target=t,result=s)); print(f'  {n:58}{v:>8}{"" if b is None else b:>8}{"" if t is None else t:>8}  {s}')
json.dump(out,open(W+'/out/score.json','w'),indent=1); print('failed',bad); sys.exit(bad>0)
