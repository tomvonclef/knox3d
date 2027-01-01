// Translates the shaders that paint the city into WGSL, for games that draw the converted city with WebGPU: node tools/surfaces.mjs [out folder]
// Writes walls.wgsl (facade() and paint(): walls, roofs and everything with a pattern), landmarks.wgsl (the same and what single landmarks add: ownPaint.js), ground.wgsl (ground()), deck.wgsl (deck(), the surface of a bridge), road.wgsl (road(), what lies on both) and stadium.wgsl (seats() and field()). surfacePlugin.js and
// groundPlugin.js in src put them to work. The GLSL stays the only place where a pattern is written down, so a game can't drift from the city as this repository draws it.
// Needs naga 31, from npm run city -- programs, or cargo install naga-cli. NAGA names another copy.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PATTERN, SKY } from '../src/common.js';
import { FACADES, WALL } from '../src/facade.js';
import { DECKS, GROUND, LAND, ROADS } from '../src/land.js';
import { GROUND_WGSL } from '../src/groundPlugin.js';
import { OWN_PAINT } from '../src/ownPaint.js';
import { standsShader } from '../src/stadium.js';
import { surfaceWgsl } from '../src/surfacePlugin.js';
import { BLOCKS } from './city/blocks.mjs';

// The field up close leaves out what the picture of it does
const STANDS = standsShader(BLOCKS.flatMap(({ blank = [] }) => blank));

const ROOT = fileURLToPath(new URL('..', import.meta.url));

// How far a surface's own coordinates go from one pixel to the next. A game finds which surface it is drawing by a lookup, so at the edge
// of one the neighboring pixel may lie on another, and the GPU's own differences would leave a line of wrong pixels there. Each is worked
// out from how the place itself changes instead: gPx and gPy, and gU for the meters along and up a wall.
const STEPS = `vec3 gPx,gPy; vec2 gU; float wide(vec3 a){ return abs(dot(gPx,a))+abs(dot(gPy,a)); } float wide(vec2 a){ return abs(dot(gPx.xz,a))+abs(dot(gPy.xz,a)); }\n`;
const ACROSS = 'normalize(vec2(-n.z,n.x)+1e-5)';
export const RULES = [
  ['PATTERN', 'float fw=max(fwidth(q.x),fwidth(q.y));', 'vec2 qX=a.y>max(a.x,a.z)?gPx.xz:(a.x>a.z?gPx.zy:gPx.xy), qY=a.y>max(a.x,a.z)?gPy.xz:(a.x>a.z?gPy.zy:gPy.xy), qw=abs(qX)+abs(qY); float fw=max(qw.x,qw.y);'],
  ['PATTERN', 'fwidth(p.y)', 'wide(vec3(0.,1.,0.))'],
  ['PATTERN', '/.44, f=abs(fract(u)-.5), k=fwidth(u)', `/.44, f=abs(fract(u)-.5), k=wide(${ACROSS})/.44`],
  ['PATTERN', '/.52, k=fwidth(u)', '/.52, k=wide(t)/.52'],
  ['PATTERN', 'fwidth(u.x)+fwidth(u.y)', 'wide(vec2(.9067,-.4217))+wide(vec2(.4217,.9067))'],
  ['PATTERN', 'max(fwidth(s.x),fwidth(s.y))', '(a.y>.15?max(wide(vec2(-h.y,h.x)),wide(h)/max(a.y,.2)):fw)'],
  ['PATTERN', 'fu=fwidth(q.x), fv=fwidth(q.y)', 'fu=qw.x, fv=qw.y'],
  ['PATTERN', 'max(fwidth(wall),vec2(.001))', 'max(a.y>.7?vec2(wide(vec2(1.,0.)),wide(vec2(0.,1.))):vec2(wide(normalize(vec2(-n.z,n.x)+1e-6)),wide(vec3(0.,1.,0.))),vec2(.001))'],
  ['WALL', 'fu=fwidth(u)+1e-4, fv=fwidth(v)+1e-4', 'fu=gU.x+1e-4, fv=gU.y+1e-4'],
  ['FACADES', 'fwidth(u)', 'gU.x'],
  ['FACADES', 'setW(q);', 'setW(q); gX=vec2(dot(gPx.xz,vec2(-h.y,h.x)),dot(gPx.xz,h)/max(vN.y,.2)); gY=vec2(dot(gPy.xz,vec2(-h.y,h.x)),dot(gPy.xz,h)/max(vN.y,.2)); gW=max(length(gX),length(gY)); gD=1.-smoothstep(.05,.4,gW);'],
  ['LAND', 'gX=dFdx(w); gY=dFdy(w);', 'gX=gPx.xz; gY=gPy.xz;'],
  ['GROUND', 'setW(qa);', 'setW(qa); gX=vec2(gPx.z,gPx.y*1.15); gY=vec2(gPy.z,gPy.y*1.15); gW=max(length(gX),length(gY)); gD=1.-smoothstep(.05,.4,gW);'],
  ['GROUND', 'setW(qb);', 'setW(qb); gX=vec2(gPx.x,gPx.y*1.15); gY=vec2(gPy.x,gPy.y*1.15); gW=max(length(gX),length(gY)); gD=1.-smoothstep(.05,.4,gW);'],
  ['ROADS', 'discard;', 'return;'],
  ['DECKS', 'fwidth(s)', 'gU.y'], ['DECKS', 'fwidth(x)', 'gU.x'],
  ['STANDS', 'fwidth(rw)', '(gU.y/.8)'], ['STANDS', 'fwidth(vS.x)', 'gU.x'], ['STANDS', 'max(fwidth(q.x),fwidth(q.y))', 'max(gU.x,gU.y)'],
  ['OWN', 'fwidth(brickUV)', 'vec2(abs(dot(vOn.xz,vec2(.78622,-.61795)))>.6?wide(vec2(-.61795,-.78622)):wide(vec2(.78622,-.61795)),wide(vec3(0.,1.,0.)))'],
  ['OWN', 'fwidth(pos)', 'vec2(front?wide(vec2(-.61795,-.78622)):wide(vec2(.78622,-.61795)),wide(vec3(0.,1.,0.)))'],
  ['OWN', 'max(fwidth(tile.x), fwidth(tile.y))', 'max(wide(vec2(.78622,-.61795)),wide(vec2(-.61795,-.78622)))/.6096'],
  ['OWN', 'fwidth(vOb.xz)', '(abs(gPx.xz)+abs(gPy.xz))'], ['OWN', 'fwidth(course.y)', '(wide(vec3(0.,1.,0.))*12.35)'], ['OWN', 'fwidth(brick.y)', '(wide(vec3(0.,1.,0.))*12.55)'],
  ['OWN', 'fwidth(p)', '(abs(gPx.xz+gPx.y*.38)+abs(gPy.xz+gPy.y*.38))'],
  // Street lamps are left to whoever lights the scene, as in bake.js
  ['LAND', 'return texture2D(uLamp,(w+1024.)/2048.).rgb;', 'return vec3(0.);'],
];

const TEXTURES = ['tK', 'tL', 'tI', 'tS', 'tT'], ARRAYS = ['tM', 'tN'];
// What the plugin calls them
export const NAMES = { smp: 'surfaceColorsSampler', tM: 'surfaceColors', tN: 'surfaceBumps', tK: 'groundEdges', tL: 'groundLines', tI: 'groundKinds', tS: 'groundShade', tT: 'groundTone' };

const HEAD = `#version 450
precision highp float;
layout(set=0,binding=0) uniform sampler smp;
${TEXTURES.map((name, i) => `layout(set=0,binding=${i + 1}) uniform texture2D ${name};`).join('\n')}
${ARRAYS.map((name, i) => `layout(set=0,binding=${i + 6}) uniform texture2DArray ${name};`).join('\n')}
float uNight,uTime,uFog; vec4 vA,vB,vC; vec2 vXZ; vec3 uSunDir,uSunCol,uZen,uHor,uGlow,cameraPosition; vec4 vW,vS; vec3 vP,vN; float gRo,gMe,gF; vec3 gEm; vec4 inColor;
layout(location=0) out vec4 outColor;
${STEPS}`;

// The first mip is all there is of the maps, so say so: sampling without a level isn't allowed in a branch
function sampled(glsl) {
  const levelled = text => {
    let out = '', from = 0;
    for (;;) {
      const start = text.indexOf('texture2D(', from);
      if (start < 0) return out + text.slice(from);
      let depth = 0, end = start + 9;
      for (;; end++) { if (text[end] === '(') depth++; if (text[end] === ')' && !--depth) break; }
      const [, name, rest] = /^(\w+),([^]*)$/.exec(text.slice(start + 10, end));
      out += `${text.slice(from, start)}textureLod(sampler2D(${name},smp),${levelled(rest)},0.)`;
      from = end + 1;
    }
  };
  return levelled(glsl.replace(/uniform sampler2D[^\n]*\n/, '')).replace(/(texelFetch|textureLod)\((\w+),/g, '$1(sampler2D($2,smp),').replace(/textureGrad\((\w+),/g, 'textureGrad(sampler2DArray($1,smp),');
}

export function sources() {
  // own(n, c): what the landmark that is number n in ownPaint.js makes of c
  const OWN = `vec3 vOb,vOn,vColor; vec4 vM,diffuseColor;
${OWN_PAINT.map((glsl, i) => `void own${i + 1}(){\n${glsl}\n}`).join('\n')}
vec3 own(float n,vec3 c){ diffuseColor=vec4(c,1.); ${OWN_PAINT.map((_, i) => `if(n>${i}.5&&n<${i + 1}.5) own${i + 1}();`).join(' ')} return diffuseColor.rgb; }
`;
  const text = { PATTERN, WALL, FACADES, LAND, GROUND, ROADS, DECKS, STANDS, OWN };
  for (const [part, old, next] of RULES) {
    if (!text[part].includes(old)) throw new Error(`tools/surfaces.mjs expects "${old}" in ${part}. Update RULES with the shader.`);
    text[part] = text[part].split(old).join(next);
  }
  for (const part of ['PATTERN', 'WALL', 'FACADES', 'GROUND', 'ROADS', 'DECKS', 'STANDS', 'OWN']) if (/\b(fwidth|dFd[xy])\(/.test(text[part])) throw new Error(`${part} measures a pixel in a way that RULES in tools/surfaces.mjs doesn't know`);
  const land = sampled(text.LAND);
  return {
    walls: { roots: ['facade', 'paint'], glsl: `${HEAD}${SKY}${land}${text.PATTERN}${text.WALL}${text.FACADES}\nvoid main(){ float r=.5; vec3 c=facade(inColor.rgb)+paint(inColor.rgb,inColor.a,vP,vN,r); outColor=vec4(c,r); }` },
    landmarks: { roots: ['facade', 'paint', 'own'], glsl: `${HEAD}${SKY}${land}${text.PATTERN}${text.WALL}${text.FACADES}${text.OWN}\nvoid main(){ float r=.5; vec3 c=facade(inColor.rgb)+paint(inColor.rgb,inColor.a,vP,vN,r)+own(r,vP); outColor=vec4(c,r+gRo); }` },
    ground: { roots: ['ground'], glsl: `${HEAD}${SKY}${land}${sampled(text.GROUND)}\nvoid main(){ outColor=vec4(ground(inColor.xy,vS),gR); }` },
    deck: { roots: ['deck'], glsl: `${HEAD}${SKY}${land}${sampled(text.DECKS)}\nvoid main(){ outColor=vec4(deck(inColor.xy,vS),gR); }` },
    stadium: { roots: ['stadium'], glsl: `${HEAD}${SKY}${text.STANDS}\nvec3 stadium(vec4 span,float mark){ return mark>.5?field(span.xy):seats(span); }\nvoid main(){ outColor=vec4(stadium(inColor,vS.x),1.); }` },
    road: { roots: ['road'], glsl: `${HEAD}${SKY}${land}${sampled(text.ROADS)}\nvoid main(){ road(); outColor=gO+gR; }` },
  };
}

// How large a shader grows once every function is copied into each place that calls it, as GPU compilers do before anything else: how long
// they take goes by that, not by the size of the file. code: GLSL or WGSL. caller: the code that calls into it, such as surfaceWgsl().
// In characters without comments and doubled spaces. Loops count once.
export function copiedSize(code, caller) {
  const bare = text => text.replace(/\/\/[^\n]*/g, '').replace(/\s+/g, ' '), bodies = new Map(), sizes = new Map(), all = bare(code);
  for (const head of all.matchAll(/\b(?:fn|void|bool|int|float|[bi]?vec[234]|mat[234]) (\w+) ?\([^(){}]*(?:\([^(){}]*\)[^(){}]*)*\)[^;{}()]*\{/g)) {
    let depth = 0, end = head.index + head[0].length - 1;
    do { if (all[end] === '{') depth++; if (all[end] === '}') depth--; end++; } while (depth);
    const body = all.slice(head.index + head[0].length - 1, end);
    if (!(bodies.get(head[1])?.length > body.length)) bodies.set(head[1], body); // of several with one name, the longest
  }
  const called = text => [...text.matchAll(/\b(\w+) ?\(/g)].map(([, name]) => name).filter(name => bodies.has(name));
  const size = name => {
    if (!sizes.has(name)) sizes.set(name, bodies.get(name).length + called(bodies.get(name)).filter(other => other !== name).reduce((sum, other) => sum + size(other), 0));
    return sizes.get(name);
  };
  return called(bare(caller).replaceAll('knox_', all.includes('fn knox_') ? 'knox_' : '')).reduce((sum, name) => sum + size(name), 0);
}
// What a game calls in each of them
export const CALLERS = { walls: surfaceWgsl(false), landmarks: surfaceWgsl(true), ...GROUND_WGSL };

// Calls that hand one component of a vector to a parameter that is written to, as f(L.b) for f(inout float x). GLSL allows that and naga
// lets it pass, but browsers refuse the WGSL. Copy the component to a variable of its own first.
export function lentComponents(glsl) {
  const found = [];
  for (const [, name, list] of glsl.matchAll(/\b(\w+)\(([^()]*\b(?:inout|out) [^()]*)\)\s*\{/g)) {
    const written = list.split(',').flatMap((parameter, i) => (/\b(inout|out) /.test(parameter) ? [i] : []));
    for (const call of glsl.matchAll(new RegExp(`\\b${name}\\(`, 'g'))) {
      const given = [''];
      let depth = 1;
      for (let i = call.index + name.length + 1; depth; i++) {
        const c = glsl[i];
        if ('(['.includes(c)) depth++;
        if (')]'.includes(c)) depth--;
        if (c === ',' && depth === 1) given.push(''); else if (depth) given[given.length - 1] += c;
      }
      if (written.some(i => /^\s*\w+(\.\w+|\[[^\]]*\])\s*$/.test(given[i]))) found.push(`${name}(${given.join(',')})`);
    }
  }
  return found;
}

// The declarations of a WGSL file: { name, text }
function declarations(wgsl) {
  const found = [], start = /^(?:@[^\n]*\n)?(?:fn|const|var(?:<private>)?|struct) (\w+)/gm;
  const heads = [...wgsl.matchAll(start)];
  heads.forEach((head, i) => found.push({ name: head[1], text: wgsl.slice(head.index, heads[i + 1]?.index).trim() }));
  return found;
}

// Keeps what the roots need, renames it so that it can't clash with the game's own shader, and squeezes out the spaces
export function tidy(wgsl, roots) {
  const all = new Map(declarations(wgsl).map(each => [each.name, each.text])), kept = new Set();
  const rooted = roots.map(root => [...all.keys()].find(name => name === root || name === `${root}_` || new RegExp(`^${root}_\\d+$`).test(name)));
  const visit = name => {
    if (kept.has(name)) return;
    kept.add(name);
    for (const [word] of all.get(name).matchAll(/\b[A-Za-z_]\w*\b/g)) if (all.has(word)) visit(word);
  };
  rooted.forEach(visit);
  // The plugin sets these, whether or not a shader still reads them
  for (const name of ['uNight', 'uSunDir', 'cameraPosition', 'vW', 'vS', 'vP', 'vN', 'gRo', 'gMe', 'gEm', 'gPx', 'gPy', 'gU', 'gR', 'gN', 'gF', 'gK', 'gO', 'vA', 'vB', 'vC', 'vXZ', 'vOb', 'vOn', 'vColor', 'vM']) if (all.has(name)) kept.add(name);
  const renamed = name => NAMES[name] ?? 'knox_' + (rooted.includes(name) ? roots[rooted.indexOf(name)] : name);
  return [...all].filter(([name, text]) => kept.has(name) && !(name in NAMES)).map(([, text]) => {
    // Derivatives in a branch: the few left are measures of blur, where a wrong pixel can't be seen
    const free = /^fn/.test(text) && /\b(dpdx|dpdy|fwidth)\(/.test(text) ? '@diagnostic(off, derivative_uniformity) ' : '';
    return free + text.replace(/\b[A-Za-z_]\w*\b/g, word => (all.has(word) ? renamed(word) : word))
      .replace(/_e(\d+)\b/g, 'e$1').replace(/\s+/g, ' ').replace(/ ?([-+*/=<>(){}[\],;:|&!]) ?/g, '$1').replace(/->/g, '->');
  }).join('\n') + '\n';
}

const findNaga = () => process.env.NAGA ?? [join(ROOT, 'out/programs/naga/bin/naga')].find(existsSync) ?? 'naga';

export function translate(program = findNaga()) {
  const work = mkdtempSync(join(tmpdir(), 'knox-wgsl-'));
  try {
    return Object.fromEntries(Object.entries(sources()).map(([name, { glsl, roots }]) => {
      const input = join(work, name + '.frag'), output = join(work, name + '.wgsl');
      const lent = lentComponents(glsl);
      if (lent.length) throw new Error(`${name}: browsers refuse ${lent.join(' and ')}. See lentComponents() in tools/surfaces.mjs`);
      writeFileSync(input, glsl);
      execFileSync(program, ['--input-kind', 'glsl', '--shader-stage', 'frag', input, output], { stdio: ['ignore', 'ignore', 'pipe'] });
      return [name, tidy(readFileSync(output, 'utf8'), roots)];
    }));
  } finally {
    rmSync(work, { recursive: true });
  }
}

if (import.meta.main) {
  const out = resolve(process.argv[2] ?? join(ROOT, 'out/city/blocks'));
  mkdirSync(out, { recursive: true });
  for (const [name, wgsl] of Object.entries(translate())) {
    writeFileSync(join(out, name + '.wgsl'), wgsl);
    console.log(`${name}.wgsl: ${(wgsl.length / 1000).toFixed(0)} KB, ${(copiedSize(wgsl, CALLERS[name]) / 1000).toFixed(0)} KB with every function copied into each place that calls it`);
  }
}
