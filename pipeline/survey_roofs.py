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

    # Work on 2 m cell centres, without changing the walk grid below.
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
