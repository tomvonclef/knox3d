"""Correct roof levels in a fresh city bake or the existing city and surface pair."""
import math
import numpy as np
from shapely import Polygon, contains_xy


def corners(x, z, angle, points):
    c, s = math.cos(angle), math.sin(angle)
    return [round(10*n) for u,v in points for n in (x+c*u+s*v,z-s*u+c*v)]


def correct(parts, surface):
    def part(seed, first):
        return next(p for p in parts if p[4] == seed and p[0][0][0] == first)

    # Work on 2 m cell centers, without changing the walk grid below.
    def cells(x,z,r,angle):
        j,i = np.mgrid[(1024+z-r)//2:(1024+z+r)//2,(1024+x-r)//2:(1024+x+r)//2]
        dx,dz = 2*i-1023-x,2*j-1023-z
        c,s = math.cos(angle),math.sin(angle)
        return (slice(j.min(),j.max()+1),slice(i.min(),i.max()+1)), c*dx-s*dz,s*dx+c*dz

    # Replace the full bounding-box gable with flat side roofs and a
    # narrower shell. Keep the two stage sections in their original slots.
    civic = part(111,8937)
    civic[2] = 331
    civic[6:] = [0]
    area,u,v = cells(806,-269,124,.522)
    grid = surface[area]
    footprint = Polygon(np.array(civic[0][0]).reshape(-1,2)/10)
    inside = contains_xy(footprint,806+u*math.cos(.522)+v*math.sin(.522),
                         -269-u*math.sin(.522)+v*math.cos(.522))
    grid[inside] = 33.1
    vault = (abs(u-3.6)<23.0)&(v>=-37)&(v<=105)
    vault &= inside
    grid[vault] = (33.1+(7.25-.75*np.cos(np.pi*(v+37)*18/142)**2)*(1-((u-3.6)/23.0)**2))[vault]
    grid[inside] = np.maximum(grid[inside],33.1)
    for first,l,r in [(8269,3.6,20.6),(8051,-13.4,3.6)]:
        box = part(111,first)
        box[0] = [corners(806,-269,.522,[(l,5.6),(r,5.6),(r,22),(l,22)])]
        box[2] = 424
    grid[(u>=-13.4)&(u<=20.6)&(v>=5.6)&(v<=22)] = 42.4

    # Volunteer Hall. Preserve the low returns below the south wing.
    garage = part(182,-9124)
    garage[6:] = [0]
    wing = part(566,-9329)[0][0]
    if wing[106:108] != [-8444,3859] or wing[118:120] != [-8143,3832]:
        raise ValueError("Volunteer Hall courtyard vertices have changed")
    wing[106:118] = corners(-847,377,.395,[(8,15.1),(8,18),(14,18),(14,15.1),(27.7,15.1)])
    area,u,v = cells(-847,377,40,.395)
    grid = surface[area]
    low = (u>=-1)&(u<27.7)&(v>=9)&(v<15.1)
    grid[low] = 49.4
    grid[(u>=8)&(u<14)&(v>=15.1)&(v<18)] = 49.4
    grid[(u>=19.5)&(u<27.7)&(v>=-5.7)&(v<9)] = 49.7
    for l,r,a,b,top in [(-1,27.7,9.1,15.1,494),(19.5,27.7,-5.7,9.1,497)]:
        outline = [(l,a),(r,a),(r,b)]
        if top == 494:
            outline += [(14,b),(14,18),(8,18),(8,b)]
        ring = corners(-847,377,.395,outline+[(l,b)])
        parts.append([[ring],460,top,[2,'#c4ad99'],182,[159,157,151],0])

    # Raised east bay of the Exhibition Hall.
    ring = corners(-231,-12,.418,[(-8.6,-9.6),(11.4,-9.6),(11.4,9.8),(-8.6,9.8)])
    parts.append([[ring],313,368,[1,'#d6c6a6'],619,[218,224,221],0])
    area,u,v = cells(-231,-12,32,.418)
    grid = surface[area]
    raised = (u>=-8.6)&(u<11.4)&(v>=-9.6)&(v<9.8)
    grid[raised] = np.maximum(grid[raised],36.8)
    hall_detail(parts, surface)
    roof_profiles(parts, surface)
    kao_corner(parts, surface)


def hall_detail(parts, surface):
    """Refine the stepped plans without moving the part slots used by exports."""
    def edit(i, points, height, color):
        p = parts[i]
        if points:
            p[0] = [corners(*frame, points)]
        p[2], p[5] = round(height*10), color
        return p

    def stamp(p, fallback=None):
        poly = Polygon(np.asarray(p[0][0]).reshape(-1,2)/10)
        if not poly.is_valid:
            raise ValueError('Invalid survey outline')
        x,z,X,Z = poly.bounds
        j,i = np.mgrid[int((z+1024)//2):int((Z+1024)//2)+1,
                       int((x+1024)//2):int((X+1024)//2)+1]
        inside = contains_xy(poly,2*i-1023,2*j-1023)
        surface[j[inside],i[inside]] = p[2]/10 if fallback is None else fallback

    if [parts[i][4] for i in (240,241,242,437,439)] != [566,566,566,619,619]:
        raise ValueError('Hall part slots changed')
    frame = (-847,377,.395)
    gray = [124,130,137]
    # Lower end terraces and recessed street bays. The courtyard-facing
    # returns are shared with the previous survey pass.
    north = [(-89,-9),(-89,-37),(-82,-37),(-82,-31.4),(-65.5,-31.4)]
    for a in [-65.5,-49,-32.5,-16,.5,17]:
        north += [(a,-40.7),(a+11.4,-40.7),(a+11.4,-37),(a+16.5,-37)]
    north += [(33.5,-20.3),(44.6,-20.3)]
    south = [(29,31.6)]
    for b in [25.3,8.8,-7.7,-24.2]:
        south += [(b,31.6),(b,35.3),(b-11.6,35.3),(b-11.6,31.6)]
    wing = parts[240]
    old = wing[0][0]
    stamp(wing,46.3)
    wing[0][0] = corners(*frame,north)+old[38:124]+corners(*frame,south)+old[130:]
    stamp(edit(240,None,67.9,gray))
    for outline in [[(-82,-31.4),(-82,-40.2),(-70.6,-40.2),(-70.6,-37),(-65.5,-37),(-65.5,-31.4)],
                    [(33.5,-20.3),(33.5,-38.4),(44.6,-38.4),(44.6,-20.3)]]:
        parts.append([[corners(*frame,outline)],301,647,wing[3],566,[80,91,103],0])
        stamp(parts[-1])
    stamp(edit(241,[(-34,-27),(-22,-27),(-22,-21),(-34,-21)],72.8,gray))
    stamp(edit(242,[(-6.8,15.1),(1.6,15.1),(1.6,22.5),(-6.8,22.5)],72.9,gray))
    frame = (-231,-12,.418)
    white = [218,221,219]
    # Keep the connections to the neighboring buildings. The east shoulder
    # is straight along the high bay. The west side has a lower apron.
    base = edit(437,None,27.4,[111,121,130])
    # The inclined west skirt stops below the level membrane.
    west = base[0][0][26:34]
    base[0][0][26:34] = [*west[:2], *west[-2:]]
    stamp(base)
    parts.append([[west],137,207,base[3],619,[115,120,125],0])
    stamp(parts[-1])
    j,i = np.mgrid[445:522,350:400]
    dx,dz = 2*i-1023+231,2*j-1023+12
    inside = contains_xy(Polygon(np.array(west).reshape(-1,2)/10),dx-231,dz-12)
    u = dx*math.cos(.418)-dz*math.sin(.418)
    surface[j[inside],i[inside]] = 20.7+.7*np.clip(u[inside]+47.65,0,4.8)
    stamp(parts[438])
    stamp(edit(439,[(-27,10.4),(-27,-18.9),(11,-18.9),(11,-38.5),
                    (16,-38.5),(16,2),(11.4,2),(11.4,9.9),(-8.6,9.9)],31.7,white))
    stamp(next(p for p in parts if p[4]==619 and p[2]==368))


def roof_profiles(parts, surface):
    """Sample the same crossing gables as the renderer on the 2 m grid."""
    import json
    from pathlib import Path
    profiles = json.loads((Path(__file__).resolve().parents[1] / 'src/roofProfiles.json').read_text())
    if [parts[i][4] for i in (124, 278, 218, 219)] != [625, 366, 538, 538]:
        raise ValueError('Roof profile part slots changed')

    # Min Kao's east bays are separated above the shared low terrace.
    kao = parts[124]
    frame = profiles['kao']['frame']
    ring = kao[0][0]
    bays = [(15,-22),(15,-10),(9.6,-10),(9.6,-2.5),(15,-2.5),
            (15,9.3),(9.6,9.3),(9.6,16.7),(15,16.7),(15,28.5),
            (9.6,28.5),(9.6,33)]
    # A fourth terrace lies between the two northern gables.
    north = corners(*frame, [(-19.6,-40),(-19.6,-34.1),(-9.9,-34.1),(-9.9,-40)])
    terrace = np.reshape(north,(-1,2))[::-1].flatten().tolist()
    parts.append([[terrace],kao[1],197,kao[3],625,[148,148,144],0])
    kao[0][0] = ring[:2] + north + ring[2:14] + corners(*frame, bays) + ring[18:]
    for a,b in [(-10,-2.5),(9.3,16.7),(28.5,33)]:
        terrace = corners(*frame, [(9.6,a),(15,a),(15,b),(9.6,b)])
        parts.append([[terrace],kao[1],197,kao[3],625,[148,148,144],0])

    # Narrow the existing monitor to the raised central strip.
    works = profiles['works']['frame']
    parts[219][0] = [corners(*works,[(-13.85,-30),(-6.75,-30),(-6.75,-3.3),(-13.85,-3.3)])]
    parts[219][2] = 160
    for name,index in [('kao',124),('union',278),('works',218)]:
        profile = profiles[name]
        x,z,angle = profile['frame']
        part = parts[index]
        part[2] = round(profile['base']*10)
        j,i = np.mgrid[(1024+z-100)//2:(1024+z+100)//2,
                       (1024+x-100)//2:(1024+x+100)//2]
        X,Z = 2*i-1023,2*j-1023
        def mask(r):
            polygon = Polygon(np.asarray(r).reshape(-1,2)/10)
            if not polygon.is_valid:
                raise ValueError('Invalid outline for '+name)
            return contains_xy(polygon,X,Z)
        if name == 'kao':
            old = mask(ring)
            surface[j[old],i[old]] = 19.7
        inside = mask(part[0][0])
        c,s = math.cos(angle),math.sin(angle)
        u,v = c*(X-x)-s*(Z-z),s*(X-x)+c*(Z-z)
        top = np.full(u.shape, float(profile['base']))
        for across,center,half,start,end,eave,ridge in profile['runs']:
            lateral,along = (v,u) if across else (u,v)
            d = abs(lateral-center)/half
            hit = (d<=1)&(along>=start)&(along<=end)
            top[hit] = np.maximum(top[hit],ridge-(ridge-eave)*d[hit])
        if name == 'kao':
            # The mechanical well: floor, sloping deck, flat ledge, then the
            # grille and the equipment that stands on it.
            well = profile['well']
            box = lambda r: (u>r[0])&(v>r[1])&(u<r[2])&(v<r[3])
            top[box(well['rect'])] = well['floor']
            r = well['deck']; hit = box(r)
            top[hit] = (r[4]-(r[4]-r[5])*(v-r[1])/(r[3]-r[1]))[hit]
            for r in [well['ledge'],*well['grille'],*well['units'],*well['fans']]:
                top[box(r)] = r[4]
        surface[j[inside],i[inside]] = top[inside]


# Min Kao's round corner and glass tower: x, z, radius, top and sides. The same
# numbers draw them in src/kaoDrum.js.
KAO_CORNER = [(-383.6,409.1,7.1,32.3,32), (-376.35,416.7,3.2,42.8,8)]


# Its place in the roof frame of src/roofProfiles.json, and its top.
KAO_LINK = ([(-9.8,33),(15,33),(15,34.6),(10,34.6),(10,36.4),(-9.8,36.4)],20.2)


def kao_corner(parts, surface):
    """Add both volumes, which the map outline leaves out as paving."""
    if any(p[4] == 625 and p[2] == 323 for p in parts):
        raise ValueError('The Min Kao corner is already present')
    kao = parts[124]
    for x,z,r,top,n in KAO_CORNER:
        turn = -.425+math.pi/8 if n == 8 else 0
        ring = [round(10*v) for k in range(n) for a in [turn-2*math.pi*k/n]
                for v in (x+r*math.cos(a),z+r*math.sin(a))]
        parts.append([[ring],kao[1],round(top*10),[3,'#8fa9a5'] if n == 8 else kao[3],625,[176,177,174],0])
        j,i = np.mgrid[(1024+z-12)//2:(1024+z+12)//2,(1024+x-12)//2:(1024+x+12)//2].astype(int)
        inside = np.hypot(2*i-1023-x,2*j-1023-z) < r
        surface[j[inside],i[inside]] = np.maximum(surface[j[inside],i[inside]],top)
    # The brick strip between the south wall and the Dougherty podium.
    ring,top = KAO_LINK
    x,z,angle = -374,443,.425
    parts.append([[corners(x,z,angle,ring)],
                  kao[1],round(10*top),kao[3],625,[148,148,144],0])
    j,i = np.mgrid[(1024+z)//2:(1024+z+60)//2,(1024+x-20)//2:(1024+x+50)//2]
    X,Z = 2*i-1023-x,2*j-1023-z
    u,v = X*math.cos(angle)-Z*math.sin(angle),X*math.sin(angle)+Z*math.cos(angle)
    inside = contains_xy(Polygon(ring),u,v)
    surface[j[inside],i[inside]] = np.maximum(surface[j[inside],i[inside]],top)


def kao_walk(cost):
    """Close the 4 m walk cells under the drum. Open the passage from the
    courtyard that runs below the bridge in src/kaoWalls.js."""
    x,z,r = KAO_CORNER[0][:3]
    j,i = np.mgrid[0:cost.shape[0],0:cost.shape[1]]
    cost[np.hypot(4*i-1022-x,4*j-1022-z) < r] = 0
    for x,z in [(-378,470),(-374,470),(-374,474)]:
        cost[(z+1024)//4,(x+1024)//4] = 13
