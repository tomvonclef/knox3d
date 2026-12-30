// The seasons. Deciduous trees come in two versions that share a place and a
// size: leafy crowns, which change color and thin out, and bare limbs with
// twigs. Pines, hedges and shrubs stay green all year. setSeason() switches
// the whole map at once.
const f = v => ({ value: v });
// uLeaf: share of the leaf sprays that hang on, uAutumn and uSpring: how far
// their colors have turned, uBare: 1 in winter, for woods too far for limbs.
export const SEASON = { uLeaf: f(1), uAutumn: f(0), uSpring: f(0), uBare: f(0) };
export const SEASONS = { spring: { leaf: .8, spring: 1 }, summer: { leaf: 1 }, autumn: { leaf: .84, autumn: 1 }, winter: { leaf: 0, bare: 1 } };
let now = 'summer'; const only = [];
export const season = () => now;
// A mesh that belongs to some seasons only, such as trees built for winter.
export const inSeason = (mesh, ...names) => { only.push([mesh, names]); mesh.visible = names.includes(now); return mesh; };
// Small trees whose foliage is drawn with the evergreen shrubs: winter draws
// only the first instances of the mesh, the shrubs.
const thinned = [], thin = ([mesh, all, green]) => { mesh.count = now === 'winter' ? green : all; };
export const bareInWinter = (mesh, green) => { thinned.push([mesh, mesh.count, green]); thin(thinned.at(-1)); };
export function setSeason(name = 'summer') {
  const s = SEASONS[name]; if (!s) throw Error(`No season called ${name}: ${Object.keys(SEASONS).join(', ')}`); now = name;
  SEASON.uLeaf.value = s.leaf; SEASON.uAutumn.value = s.autumn || 0; SEASON.uSpring.value = s.spring || 0; SEASON.uBare.value = s.bare || 0;
  for (const [mesh, names] of only) mesh.visible = names.includes(name);
  thinned.forEach(thin); return name;
}
// One block of trees from buildTrees(), near or far, in the present season.
export function showTrees(t, near) { const bare = now === 'winter' && !!t.bare; t.hi.visible = near && !bare; t.lo.visible = !near && !bare; if (t.bare) { t.bare.hi.visible = near && bare; t.bare.lo.visible = !near && bare; } }

// Leaf color through the year. id is a random number for the tree. Most turn
// yellow, orange, red or brown in autumn, some stay green, and a few flower
// in spring.
export const LEAF_PARS = 'uniform float uLeaf,uAutumn,uSpring,uBare;\n';
export const LEAF_COLOR = `vec3 seasonal(vec3 c, float id){ float l=dot(c,vec3(.3,.6,.1));
 if(uAutumn>0.){ vec3 f=id<.16?c/max(l,.001)*vec3(1.25,1.02,.8):id<.44?vec3(2.25,1.45,.2):id<.68?vec3(2.3,.92,.15):id<.82?vec3(2.,.4,.16):vec3(1.35,.86,.4); c=mix(c,f*l*1.25,uAutumn); }
 if(uSpring>0.){ vec3 f=id>.93?vec3(2.7,1.75,2.2):id>.88?vec3(2.5,2.45,2.25):vec3(1.25,1.6,.42); c=mix(c,f*l*(id>.88?1.9:1.3),uSpring); }
 return mix(c,vec3(1.05,.93,.84)*l*.9,uBare); }\n`;
