"""Draw the cutouts and the flat paint on Clayton's sign. No image inputs."""
import json
from math import comb
from pathlib import Path
from random import Random

from shapely import (Polygon, affinity, coverage_is_valid, coverage_simplify,
                     coverage_union_all, get_parts, orient_polygons, polygonize,
                     set_precision, union_all)

# All distances after layout are in millimetres above the 37 m datum.
# Snap the shared boundaries together before triangulating in the viewer.
GRID = 2


def outline(start, *edges):
    """Straight, quadratic or cubic segments in 100-unit lettering."""
    points = [start]
    for edge in edges:
        controls = [points[-1], *zip(edge[::2], edge[1::2])]
        degree = len(controls) - 1
        steps = 1 if degree == 1 else 10
        for i in range(1, steps + 1):
            t = i / steps
            weights = [comb(degree, j) * t**j * (1-t)**(degree-j) for j in range(degree+1)]
            points.append([sum(a*w for a, w in zip(axis, weights)) for axis in zip(*controls)])
    return Polygon(points)


def pierced(face, hole):
    return Polygon(face.exterior, [hole.exterior])


# Draw both lines with the same cut letters. The upper row is condensed.
CAPS = {
    'W': [104, outline([0, 100], [24, 100], [33, 48], [42, 96], [63, 96], [72, 48],
        [80, 100], [104, 100], [84, 0], [61, 0], [52, 48], [43, 0], [20, 0])],
    'H': [76, outline([0, 100], [24, 100], [24, 63], [52, 63], [52, 100], [76, 100],
        [76, 0], [52, 0], [52, 41], [24, 41], [24, 0], [0, 0])],
    'O': [80, pierced(
        outline([40, -1], [13, -1, 0, 15, 0, 50], [0, 85, 13, 101, 40, 101],
            [67, 101, 80, 85, 80, 50], [80, 15, 67, -1, 40, -1]),
        outline([40, 20], [52, 20, 55, 29, 55, 50], [55, 71, 52, 80, 40, 80],
            [28, 80, 25, 71, 25, 50], [25, 29, 28, 20, 40, 20]))],
    'L': [62, outline([0, 100], [24, 100], [24, 22], [62, 22], [62, 0], [0, 0])],
    'E': [65, outline([0, 100], [65, 100], [65, 79], [24, 79], [24, 61], [58, 61],
        [58, 41], [24, 41], [24, 21], [65, 21], [65, 0], [0, 0])],
    'S': [71, outline([3, 10], [12, 31], [32, 17, 48, 18, 48, 28],
        [48, 40, 2, 36, 2, 70], [2, 101, 36, 111, 69, 91], [60, 71],
        [43, 83, 26, 83, 26, 73], [26, 61, 71, 64, 71, 32], [71, -3, 35, -10, 3, 10])],
    'A': [83, pierced(outline([0, 0], [28, 100], [56, 100], [83, 0], [58, 0], [54, 18],
        [29, 18], [25, 0]), outline([34, 38], [49, 38], [42, 72]))],
    'F': [64, outline([0, 100], [64, 100], [64, 79], [24, 79], [24, 58],
        [57, 58], [57, 38], [24, 38], [24, 0], [0, 0])],
    'U': [78, outline([0, 100], [24, 100], [24, 36], [24, 14, 54, 14, 54, 36],
        [54, 100], [78, 100], [78, 35], [78, -14, 0, -14, 0, 35])],
    'R': [78, pierced(outline([0, 100], [39, 100], [80, 100, 86, 56, 58, 42],
        [78, 0], [51, 0], [34, 36], [24, 36], [24, 0], [0, 0]),
        outline([24, 57], [37, 57], [53, 57, 53, 79, 37, 79], [24, 79]))],
    'N': [78, outline([0, 0], [0, 100], [22, 100], [55, 46], [55, 100], [78, 100],
        [78, 0], [56, 0], [23, 55], [23, 0])],
    'I': [25, outline([0, 0], [0, 100], [25, 100], [25, 0])],
    'T': [75, outline([0, 100], [75, 100], [75, 78], [50, 78], [50, 0],
        [25, 0], [25, 78], [0, 78])]
}

# The name is in script. Keep the loop in the l, the low y,
# the crossed t, and the small separate apostrophe.
SCRIPT = [
    outline([89, 17], [67, -12, 0, -7, 0, 48], [0, 82, 22, 107, 57, 107],
        [83, 107, 100, 77, 82, 71], [75, 69, 70, 74, 69, 82],
        [64, 110, 22, 95, 22, 49], [22, 9, 57, 0, 85, 24]),
    pierced(outline([106, 35], [89, 54, 86, 105, 113, 105], [139, 105, 136, 58, 118, 33],
        [121, 6, 135, 6, 143, 16], [147, 10], [132, -10, 111, -3, 106, 35]),
        outline([111, 49], [121, 69, 122, 95, 115, 95], [106, 95, 106, 68, 111, 49])),
    pierced(outline([190, 49], [190, 58], [208, 58], [208, 24], [208, 10, 214, 8, 221, 15],
        [221, 6], [211, -5, 198, 0, 192, 10], [173, -10, 147, -1, 147, 26],
        [147, 53, 172, 70, 190, 49]),
        outline([176, 11], [189, 11, 195, 49, 179, 49], [165, 49, 159, 11, 176, 11])),
    outline([227, 60], [247, 60], [247, 25], [247, 10, 269, 10, 270, 25],
        [270, 62], [290, 62], [290, -23], [270, -23], [270, 9],
        [254, -5, 227, -3, 227, 21]),
    pierced(outline([298, 9], [313, 24], [309, 66], [299, 66], [299, 74], [309, 74],
        [310, 113, 344, 115, 343, 76], [386, 76], [386, 68], [342, 68], [338, 43, 329, 26],
        [335, 4, 347, 10, 355, 17], [359, 10], [345, -4, 325, -1, 317, 14], [302, 4]),
        outline([324, 42], [334, 68], [323, 68])),
    pierced(outline([364, 28], [364, 64, 424, 72, 424, 36], [424, -5, 364, -15, 364, 28]),
        outline([389, 10], [405, 10, 411, 49, 399, 49], [383, 49, 376, 10, 389, 10])),
    outline([431, 0], [431, 57], [448, 57], [448, 47], [459, 65, 481, 62, 481, 42],
        [481, 20], [481, 6, 492, 6, 501, 14], [505, 9], [491, -8, 464, -2, 464, 18],
        [464, 34], [464, 56, 448, 33, 448, 15], [448, 0]),
    outline([488, 67], [495, 74], [479, 83, 492, 101, 503, 91],
        [514, 80, 500, 68, 488, 67]),
    outline([509, 15], [517, 30, 524, 44, 525, 58], [537, 60],
        [533, 47, 559, 38, 559, 23], [559, 8, 548, 2, 527, 3], [527, 10],
        [550, 12, 537, 28, 531, 36], [515, 11]),
    outline([515, -2], [523, 2, 533, -5], [531, -11], [522, -8, 517, -9])
]


def layout():
    def place(face):
        return set_precision(affinity.affine_transform(face, [sx, 0, 0, sy, x, y]), GRID)

    sx, sy, x, y = 11.7, 11, -6640, 1860
    yield [place(shape) for shape in SCRIPT]
    for word, x, y, sx, sy, gap in [('WHOLESALE', 340, 1870, 9.18, 9, 101),
                                   ('FURNITURE', -2980, 540, 13.1, 10.65, 170)]:
        letters = []
        for char in word:
            width, shape = CAPS[char]
            letters.append(place(shape))
            x += width * sx + gap
        yield letters


# The red paint flakes off along the grain. The looped name, the foot
# of the F and the first R are particularly bare. The two Us retain
# most of their colour. These are illustrative wear patterns.
WEAR = [
    [.63, .99, .46, 1, .9, .82, .91, .45, .61, .5],
    [.38, .45, .34, .25, .31, .55, .38, .3, .46],
    [.75, .08, .99, .39, .26, .51, .17, .59, .3]
]


def scratches(face, wear, rand, foot):
    """Breaks grouped along the grain, plus islands of missing paint."""
    left, low, right, high = face.bounds
    slope = rand.uniform(-.016, .135)
    y = low
    while y < high:
        y += rand.uniform(18, 54) / (.46 + 1.18*wear**2)
        x = rand.uniform(left, right)
        length = rand.uniform(86, 450)
        bare = rand.random() < wear
        shade = rand.choice(['primer', 'wood', 'faded']) if bare else rand.choice(['grain', 'faded'])
        yield shade, streak(x, y, length, rand.uniform(6, 20), slope, rand)
        if bare and rand.random() < .65:
            yield rand.choice(['wood', 'primer']), streak(x-45, y+12, length*.52, 8, slope, rand)

    for i in range(round(2.5*wear**2)):
        x, y = rand.uniform(left, right), rand.uniform(low, high)
        if foot and not i:
            x, y = left+86, low+88
        for k in range(4):
            yield ('wood' if k % 2 else 'primer'), streak(
                x+rand.uniform(-65, 65), y+k*24, rand.uniform(47, 211),
                rand.uniform(12, 57), slope+.16, rand)


def streak(x, y, width, height, slope, rand):
    top, bottom = [], []
    for u in [-.5, -.28, .04, .31, .5]:
        v = y + width*u*slope + rand.uniform(-.4, .4)*height
        d = 0 if abs(u) == .5 else height*rand.uniform(.12, .91)
        top.append((x+width*u, v+d))
        bottom.append((x+width*u, v-d))
    return Polygon(top + bottom[-2:0:-1])


def paint(letters, wear, dx, dy, rand, row):
    """Partition the face once. No paint layer sits above any other."""
    assert len(letters) == len(wear)
    red = union_all(letters)
    edge = affinity.translate(red, round(dx*.25), round(dy*.25))
    shadow = affinity.translate(red, dx, dy)
    marks = {c: [] for c in ['grain', 'faded', 'wood', 'primer']}
    for i, (face, amount) in enumerate(zip(letters, wear)):
        for color, mark in scratches(face, amount, rand, row == 2 and i == 0):
            if face.intersects(mark):
                marks[color].append(mark)

    # Fine scars across the most exposed strokes and worn black offsets.
    detail = Random(106 + row)
    for face, amount in zip(letters, wear):
        if amount < .72:
            continue
        left, low, right, high = face.bounds
        for _ in range(int((high-low)/30)):
            x = detail.uniform(left-35, right)
            y = detail.uniform(low-48, high)
            marks[detail.choice(['wood', 'primer', 'faded'])].append(streak(
                x, y, detail.uniform(80, 260), detail.uniform(5, 15), .088, detail))
    # Cut all the paint boundaries at once, then give each patch a
    # single colour. Keep the narrow keyline clear of most of the wear.
    layers = {'shadow': shadow, 'ivory': edge, 'red': red}
    layers.update({k: union_all(v, grid_size=GRID) for k, v in marks.items()})
    lines = union_all([g.boundary for g in layers.values()], grid_size=GRID)
    pieces = {key: [] for key in layers}
    for piece in get_parts(polygonize(get_parts(lines))):
        sample = set_precision(piece, 0).representative_point()
        if red.covers(sample):
            color = next((k for k in reversed(marks) if layers[k].covers(sample)), 'red')
        elif edge.covers(sample):
            color = 'ivory'
        elif shadow.covers(sample):
            color = 'wood' if layers['primer'].covers(sample) or layers['faded'].covers(sample) else 'shadow'
        else:
            continue
        pieces[color].append(piece)
    # Remove sub-pixel nicks on both sides of each shared boundary.
    areas = coverage_simplify([coverage_union_all(p) for p in pieces.values()], 10)
    assert coverage_is_valid(areas)
    board = coverage_union_all(areas)
    assert board.is_valid and board.area == sum(g.area for g in areas)
    return {'board': board, **dict(zip(pieces, areas))}


def rings(shape):
    for piece in get_parts(orient_polygons(shape)):
        if piece.area:
            yield [[int(n) for xy in list(ring.coords)[:-1] for n in xy]
                   for ring in [piece.exterior, *piece.interiors]]


def draw():
    rand = Random(517)
    for row, (letters, wear, (dx, dy)) in enumerate(zip(
            layout(), WEAR, [(-62, -76), (-74, -84), (-98, -106)])):
        palette = paint(letters, wear, dx, dy, rand, row)
        yield {name: list(rings(area)) for name, area in palette.items()}


if __name__ == '__main__':
    path = Path(__file__).resolve().parents[1] / 'src/claytons.json'
    rows = []
    for row in draw():
        lines = [f'    "{k}": ' + json.dumps(v, separators=(',', ':')) for k, v in row.items()]
        rows.append('  {\n' + ',\n'.join(lines) + '\n  }')
    path.write_text('[\n' + ',\n'.join(rows) + '\n]\n')
