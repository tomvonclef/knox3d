"""Corrections from October 2025 NAIP in downtown Knoxville, in decimetres."""

# Preserve the order of aerial detections. The viewer uses it for the seeded
# vehicle models, paint and tent substitutions throughout downtown.
EDGES = [
    # Rails, bridge shadows and the strip of trees next to Second Creek.
    (-1152, 7362), (-1242, 7492), (-1282, 7538), (-1362, 7662), (-1212, 7688),
    (-1618, 7882), (-1642, 7932), (-1668, 7972), (-1698, 8022), (-1962, 8442), (-2078, 8602),
    # Walls, planting beds and the concrete edges of the Tickle lawn.
    (-2302, 7422), (-2028, 7538), (-2592, 7708), (-1932, 7722), (-2618, 7752),
    (-2662, 7828), (-2442, 7832), (-2598, 7832), (-1968, 7902), (-2022, 7942),
    (-2378, 8002), (-2282, 8052), (-2628, 8058), (-2302, 8098), (-2612, 8112),
    (-2082, 8122), (-2132, 8158), (-2112, 8172), (-2548, 8278), (-2522, 8288),
    (-2502, 8542), (-2728, 8588),
    # Pale strips on the walk by the courthouse, ramp and tree canopy on Main.
    (3178, 1902), (3242, 2032), (3218, 1942), (2942, 1582), (3072, 1572), (3028, 1578),
    # Crosswalks, shaded trees, curb and wall edges at Gay and Hill.
    (4128, 1638), (4148, 1692), (4168, 1742), (4202, 1832), (4358, 1962),
    (4472, 1478), (4112, 1998), (4302, 2172), (4628, 1978), (4042, 1918),
    (4108, 2158),
    # Hill Avenue and State Street tree shadows, bushes and the shadow of the Craighead-Jackson House.
    (5192, 1778), (5282, 1652), (4898, 1838), (5112, 1732), (5298, 2022),
    (5218, 1832), (5318, 1618),
    # Museum planters, paving, vestibule and the crossing on Worlds Fair Park Drive.
    (-4488, 182), (-4442, 282), (-4438, 382), (-4392, 222), (-4632, 318),
]


def correct_parking(data):
    # The two cars by the boathouse park parallel to the track.
    corrections = {(-1818, 8202): [-1796, 8214, 119], (-1738, 8322): [-1756, 8334, 123]}
    cars = data['cars']
    for i in range(0, len(cars), 6):
        replacement = corrections.get((cars[i], cars[i + 1]))
        if replacement:
            cars[i:i + 3] = replacement
    data['omit'] = EDGES
