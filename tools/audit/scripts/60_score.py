"""Set this run's numbers beside the plan's starting point (December 30, 2026), the best that a finished repair has reached, and the plan's targets.
usage: 60_score.py [phase], phase one of all, ground, trees, buildings, decks, colors. 60_score.py --accept stores the numbers of the last run that beat the stored ones, once a repair is done"""
import json, os, sys
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../baseline/scores.json')
PHASES = 'all', 'ground', 'trees', 'buildings', 'decks', 'colors'

def measure(J):
    """[measure, value] in the order of scores.json. J reads one of the run's result files"""
    H, dk, can, osm, house, slab = J('heights'), J('decks'), J('canopy'), J('footprints')['osm_now']['stats'], J('houses_detached'), J('deckslab')
    near = lambda q: round(sum(abs(r['err']) < 2 for r in q)/len(q), 3); share = lambda q, n=3: round(sum(q)/len(q), n); old = [q for q in H if q['b6'] > .5 and q['height'] > 3]
    return [
        ('places where a street is steeper than 28% over 8 m', J('ground')['steep_count']),
        ('ground under decks more than 2 m off', J('ground')['under_deck_over2']),
        ('street samples more than 1 m off the survey', round(J('roadground')['main']['over1'], 4)),
        ('canopy covered by drawn crowns', can['covered']),
        ('the same in woods', can['covered_woods']),
        ('bare patches over 60 m2', can['bare_over_60']),
        ('canopy covered, with cleared ground counted', can['counted']['covered']),
        ('the same in woods, with cleared ground counted', can['counted']['covered_woods']),
        ('bare patches over 60 m2, with cleared ground counted', can['counted']['bare_over_60']),
        ('canopy left out as cleared ground, m2', can['cleared_m2']),
        ('trees as high as a wire or roof above them', len(J('wiretrees')['wire'])),
        ('trees over 5 m with nothing there in 2016 or 2025', J('trees')['stats']['trees_over_5m_neither_green_2025_nor_tall_2016']),
        ('trees in all', can['trees']),
        ('traced detached houses: median overlap', house['iou']),
        ('the same more than 1.3 times too large', house['over_13']),
        ('pitched roofs drawn flat', len(J('flatgables')['flat'])),
        ('roofs within 2 m, where the survey saw mostly roof', near(old), len(old)),
        ('roofs within 2 m, all, new buildings included', near(H), len(H)),
        ('OSM buildings: median overlap', osm['median_iou'], osm['compared']),
        ('OSM buildings that overlap over 70%', osm['all_over_70'], osm['reference_buildings']),
        ('OSM buildings missing from the map', osm['missing_in_model'], osm['reference_buildings']),
        ('deck footprint agreement with the survey slab', slab['iou']),
        ('decks within 1 m of the surveyed width', share([abs(r['model_w'] - r['lidar_w']) <= 1 for r in dk], 2), len(dk)),
        ('decks shifted more than 1 m', share([r['absoff'] > 1 for r in dk], 2), len(dk)),
        ('roofs with the wrong brightness', J('roofsign')['wrong'])]

def judge(base, now, phase='all'):
    """base: the rows of scores.json. A measure passes when it meets its target. Whatever the phase, no fault may grow more than 5% beyond the best that was stored,
    even if it still meets the target. Where more is better, the fault is what is missing from 1. A cap, such as the number of trees, only has a target. A measure without a target only has to
    stay close to its best"""
    out = []
    for b in base:
        v, t, best, less = now[b['measure']], b['target'], b['best'], b['better'] == 'less'
        ok = t is None or (v <= t if less else v >= t); kept = b.get('cap') or (v <= best*1.05 + 1e-9 if less else 1 - v <= (1 - best)*1.05 + 1e-9)
        out.append({**b, 'now': v, 'result': 'worse' if not kept else '' if t is None else 'pass' if ok else 'FAIL' if phase in ('all', b['phase']) else 'later'})
    return out

def accept(base, now):
    """The same rows, with the best raised where this run beats it, and never lowered"""
    return [{**b, 'best': (min if b['better'] == 'less' else max)(b['best'], now[b['measure']])} for b in base]

if __name__ == '__main__':
    W = os.environ['AUDIT_W']; ph = sys.argv[1] if len(sys.argv) > 1 else 'all'
    def J(n):
        with open(f'{W}/out/{n}.json') as f: return json.load(f)
    with open(BASE) as f: base = json.load(f)
    m = measure(J); now = {q[0]: q[1] for q in m}; assert [b['measure'] for b in base] == [q[0] for q in m]
    if ph == '--accept':
        with open(BASE, 'w') as f: f.write('[\n ' + ',\n '.join(map(json.dumps, accept(base, now))) + '\n]\n')
        sys.exit()
    assert ph in PHASES, f'phase: one of {", ".join(PHASES)}'
    rows = judge(base, now, ph); n = {q[0]: q[2] for q in m if len(q) > 2}
    print(f'{"":2}{"measure":58}{"of":>6}{"now":>8}{"start":>8}{"best":>8}{"target":>8}')
    for r in rows: print(f'  {r["measure"]:58}{n.get(r["measure"], ""):>6}{r["now"]:>8}{r["start"]:>8}{r["best"]:>8}{"" if r["target"] is None else r["target"]:>8}  {r["result"]}')
    bad = sum(r['result'] in ('FAIL', 'worse') for r in rows)
    with open(f'{W}/out/score.json', 'w') as f: json.dump(dict(phase=ph, inputs=J('inputs'), measures=rows), f, indent=1)
    print('failed', bad); sys.exit(bad > 0)
