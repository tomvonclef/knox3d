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
    # Main Street Post Office steps, loading canopy, ramp edges and sidewalk shadows.
    (1058, 2148), (998, 2172), (1042, 2128), (998, 2148), (932, 2212),
    (952, 2162), (1088, 2108), (912, 2162), (1058, 2192), (908, 1672),
    (1112, 1578), (1068, 1598), (952, 1648), (1008, 1622), (1072, 2288),
    (1298, 1498), (758, 1742), (892, 2172), (758, 1868), (782, 1922),
    (802, 1968), (832, 2032), (898, 2268), (732, 1678), (702, 1798),
    (1478, 1542), (1502, 1608), (1532, 1682), (1602, 1822),
    # World’s Fair Park walks, the Sunsphere court and the drive around the island north of Clinch Avenue.
    (-2458, 448), (-2662, 1032), (-2628, 462), (-3648, 968), (-2528, 928),
    (-2932, 638), (-2652, 992), (-3428, 868), (-2752, 558), (-2652, 1078),
    (-3378, 842), (-2822, 588), (-2662, 902), (-2622, 868), (-3722, 1018),
    (-2662, 952), (-3192, 792), (-2588, 958), (-3178, 748), (-3188, 588),
    (-2802, 332), (-3232, 608), (-2942, 522), (-2458, 922), (-2838, 352),
    (-2448, 882), (-2778, 218), (-2628, 1032), (-2578, 442), (-3428, 898),
    (-2532, 498), (-2752, 272),
    # Cumberland crosswalk, moving southbound traffic and tree south of the Bijou.
    (3388, 78), (3522, 442), (3462, 512),
    # The two apparent cars at the State and Jackson crossing.
    (1052, -7612), (1108, -7652),
    # Tree and curb at the Market Street crossing beside the Customs House.
    (1668, -1222), (1708, -1258),
    # Planter shadows and paving on the plaza off Church Avenue.
    (2518, -752), (2628, -798), (2498, -718),
    # Summit Hill crossing, traffic lanes, tree bed and walk by the park sign.
    (1168, -5228), (1032, -4908), (1202, -5018), (862, -5722), (928, -5732),
    # Jackson warehouse edge, loading dock, apron, tree bed and driveway.
    (1262, -8302), (1388, -8142), (1308, -8242), (822, -8082), (822, -8052),
    (1062, -7792), (1458, -8058), (1498, -8092),
    # Walnut sidewalk and work equipment on the Main gate plaza.
    (1848, 1912), (1822, 1858), (2872, 1428), (2822, 1462), (2712, 1498),
    (2768, 1482), (2932, 1422), (2688, 1548), (2712, 1548), (2713, 1529),
    # Church lawn, enclosed courtyard and crosswalk marking on Henley.
    (-218, 3342), (-352, 3388), (-292, 3408), (-228, 3392), (-372, 3338),
    (38, 2912), (-302, 3868), (-218, 3782), (-188, 3792), (-312, 3782),
    # Striped pavement and the approach to the steps at the old courthouse.
    (3192, 1468), (3268, 1438),
    # Walnut sidewalk, east courtyard and cloister at St. John’s.
    (1492, 972), (1708, 768), (1692, 718), (1738, 762), (1722, 708),
    (1822, 708), (1722, 592), (1768, 568), (1858, 642), (1788, 722),
    # Roof and sidewalks at the YWCA.
    (1022, -468), (962, -712), (1022, -498), (1088, -502), (788, -352),
    (772, -608), (702, -768), (768, -402), (728, -718),
    # Moving traffic at Locust and Cumberland by the federal building.
    (458, 1408), (462, 1438),
    # Tree shadows, crosswalks and roof edges along Clinch and Walnut.
    (792, -262), (762, -338), (722, -322), (672, -232), (828, -272),
    (878, -162), (752, -948), (558, -758), (948, -978), (822, -962),
    (878, -1022), (952, -1052), (698, -918), (832, -1008), (842, -1038),
    (832, -1062),
    # Central patios, walks, false parking on roofs and Jackson lane shadows.
    (2202, -8328), (2188, -8382), (2168, -8448), (2118, -8322), (2102, -8372),
    (2078, -8438), (2152, -8192), (1812, -8332), (1678, -8212), (1658, -8312),
    (1812, -8412), (1268, -7732), (1288, -7748), (1302, -7768), (1232, -7798),
    (1382, -7912), (1402, -7922), (2092, -7332), (2062, -7418), (2088, -7388),
    (2308, -7392), (2172, -7348), (2452, -7422), (2302, -7732), (2012, -7518),
    (2038, -7602), (1978, -7602),
    # Crossings, mast and rear wall at Walnut and Church.
    (1138, 102), (1332, 342), (1118, 22), (1142, 192),
    # Roof, debris and hoist at Mechanics’ Bank and Trust.
    (3178, -1438), (3052, -1378), (2998, -1352), (2872, -1272), (2772, -1332),
    # False car detections at the two Union Avenue crossings.
    (1092, -2142), (1142, -2128),
    # Union travel lane and rear lot gates at 502 Gay.
    (2702, -2788), (2612, -3068), (2672, -3068), (2712, -3072),
    # Crosswalk at the Union corner of the Miller’s Building.
    (2062, -2618),
    # Walnut crossing, Union driveways and construction behind the Daylight Building.
    (-108, -2068), (-532, -1942), (-468, -1922), (-452, -1482), (-102, -2022),
    (-538, -1808), (-368, -1522), (-482, -1832), (-232, -1988), (-302, -1558),
    (-82, -2082), (-272, -1948), (118, -1822), (172, -1838), (-398, -1888),
    (-228, -2148), (-152, -2158), (-162, -2108), (-508, -1952), (-48, -2102),
    (-388, -1998), (-322, -1922), (-608, -1958), (-572, -1858), (-468, -1882),
    # Circle Drive curbs, trees, walking routes and service areas by Austin Peay.
    (-5688, 6012), (-6488, 6352), (-5982, 5638), (-6282, 5758), (-6202, 6172),
    (-6388, 6318), (-6492, 6318), (-6282, 5808), (-6178, 6132), (-6318, 5552),
    (-6128, 6098), (-5758, 6002), (-6148, 5582), (-6248, 6148), (-6268, 5498),
    (-5818, 5918), (-6262, 6012), (-6338, 5598), (-5628, 6208), (-6292, 5862),
    # Ayres Hall terraces and brick approaches.
    (-5272, 5498), (-5298, 5432), (-5282, 5358), (-5418, 5652), (-5278, 5568),
    (-5348, 5532),
    # Middle Drive sidewalk, hatch marks, basement steps, equipment and crossing.
    (-5892, 7002), (-5842, 7008), (-5702, 6992), (-5298, 7018), (-5198, 7038),
    (-5228, 7092), (-5128, 7048), (-5102, 7072), (-5048, 7078), (-4968, 7098),
    (-4992, 7172), (-5662, 6942), (-5432, 6862), (-5312, 6932), (-5258, 6922),
    (-5198, 6928), (-5152, 6962), (-4882, 7048), (-4828, 7032), (-4738, 7022),
    (-4668, 7008), (-4622, 6998), (-4558, 6982), (-4622, 7042), (-4812, 7138),
    (-5762, 6922),
    # Hesler wall, stepped plaza and retaining walls beyond Middle Drive.
    (-4638, 6842), (-4702, 6872), (-4758, 6898), (-4812, 6928), (-5718, 6648),
    (-6082, 7188), (-6152, 7188),
    # Market at Church, sidewalk bands and the rear wall of the parking lot.
    (1798, -618), (1742, -778), (1818, -568), (1688, -928), (1648, -1012),
    (1768, -782), (1772, -958), (1748, -832), (1912, -632), (1802, -678),
    (1848, -752), (1928, -582), (1958, -542), (1758, -722), (1712, -882),
    (2002, -452), (1788, -722), (1872, -332), (1778, -288), (1678, -742),
    (1558, -718),
    # The ballast and loading strip along the Jackson sheds.
    (888, -8352), (108, -7548), (1098, -8448), (158, -7632), (302, -7748),
    (342, -7778), (208, -7672), (252, -7708), (802, -8108), (932, -8308),
    (388, -7812), (868, -8232), (1058, -8418), (462, -7872), (968, -8342),
    (752, -8088), (698, -8042), (798, -8168), (632, -8012), (512, -7912),
    (748, -8118), (582, -7968), (688, -8062),
    # Atchley: tree shadows, the small outbuilding and roof just south
    # of the lot entrance. Retain the red work vehicles farther west.
    (9862, 8402), (9882, 8422), (9758, 8748), (9912, 8698), (9962, 8678),
    (9902, 8628), (9882, 8728), (9818, 8732), (9928, 8732), (9898, 8658),
    # West 5th at Van: empty curb cuts, lane paint and service road nose.
    (-6412, -9322), (-6802, -9478), (-7038, -9508), (-7122, -9508),
    (-6432, -9352), (-7178, -9518),
    # Cumberland turn lanes, sidewalk and the two Circle Drive entrances.
    (-8212, 5272), (-8088, 5222), (-8042, 5202), (-7992, 5182),
    (-7938, 5158), (-7868, 5128), (-7818, 5108), (-7758, 5082),
    (-7702, 5058), (-7672, 5202), (-7618, 5022), (-7562, 4998),
    (-7378, 4922), (-7328, 4902), (-7262, 4878), (-7208, 4852),
    (-7182, 4998), (-7158, 4832), (-7108, 4812), (-7058, 4792),
    (-7012, 4778), (-6958, 4778), (-6912, 4738), (-6898, 4888),
    (-6782, 4698), (-6772, 4842), (-6712, 4812), (-6652, 4792),
    (-6522, 4812), (-6502, 4858), (-6478, 4902), (-6418, 4962),
    (-6318, 4732), (-6278, 4772), (-6252, 4838), (-6212, 4472),
    (-6172, 4642), (-6172, 4742), (-6162, 4452), (-6098, 4762),
    (-6072, 4762),
    # Through traffic at James Agee and Phillip Fulmer Way.
    (-7452, 4878), (-7418, 5268), (-7398, 5322), (-7368, 5392),
    # Traffic and sidewalk detections at Town View and East Summit Hill.
    (6262, -7738), (6858, -7822), (6912, -7822), (6898, -8052),
    (7052, -7848), (7418, -7902), (7492, -7902), (7548, -7908), (7592, -7918),
    # Two vehicles in the entrance on West Jackson.
    (1658, -8312), (1812, -8412),
    # The strip next to the tracks is clear in both NAIP surveys.
    (1218, -8522),
]


def correct_parking(data):
    # The two cars by the boathouse park parallel to the track.
    corrections = {
        # The public lot north of Jackson has two angled double rows.
        # The rail boundary and east wall have separate parking angles.
        (1588, -8422): [1576, -8430, 164], (1602, -8402): [1594, -8408, 164],
        (1528, -8288): [1527, -8294, 110], (1458, -8378): [1455, -8387, 110],
        (1612, -8472): [1612, -8467, 164], (1662, -8598): [1663, -8614, 142],
        (1512, -8528): [1508, -8519, 164], (1668, -8408): [1663, -8400, 164],
        (1608, -8672): [1616, -8676, 142], (1628, -8628): [1648, -8634, 142],
        (1412, -8438): [1419, -8434, 110], (1412, -8358): [1415, -8352, 110],
        (1682, -8378): [1680, -8378, 164], (1288, -8502): [1289, -8503, 73],
        (1588, -8718): [1584, -8717, 142], (1532, -8258): [1545, -8271, 110],
        (1792, -8442): [1791, -8449, 142],
        (-1818, 8202): [-1796, 8214, 119], (-1738, 8322): [-1756, 8334, 123],
        # The car opposite the Post Office is parallel to the Main Street curb.
        (1368, 2158): [1364, 2155, 158],
        # Centre the car opposite the Daylight Building 1.4 m from the curb.
        (-458, -1408): [-467, -1395, 155],
        # Rotate into the diagonal stall off Circle Drive in front of Austin Peay.
        (-5848, 5858): [-5867, 5855, 122],
        # On Gay the two cars by Fidelity and Bliss straddle the curb.
        (2188, -2642): [2180, -2638, 66],
        (1798, -3222): [1810, -3228, 66],
        # Parallel parking 1.3 m out from the surveyed curb beside JFG.
        (1168, -7478): [1162, -7473, 52],
        (1122, -7532): [1118, -7529, 52],
    }
    cars = data['cars']
    for i in range(0, len(cars), 6):
        replacement = corrections.get((cars[i], cars[i + 1]))
        if replacement:
            cars[i:i + 3] = replacement
    data['omit'] = EDGES
