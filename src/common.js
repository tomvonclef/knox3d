// Shared uniforms, atmosphere, the material helper and a small mesh builder. Everything on screen goes through here.
import * as T from 'three';
export const V3 = T.Vector3, C = (h) => new T.Color(h);
const v3 = (x = 0, y = 0, z = 0) => ({ value: new V3(x, y, z) }), f1 = (v = 0) => ({ value: v });
export const U = {
  uTime: f1(), uSunDir: v3(0, 1, 0), uSunCol: v3(1, 1, 1), uZen: v3(), uHor: v3(), uGlow: v3(), uCloud: v3(), uFog: f1(1), uNight: f1(), uGray: f1(), uHero: v3(), uEye: v3(), uCut: f1(1), uLamp: { value: null }, uCloudAmt: f1(.5), uStars: f1(), uWind: f1(1), uFlash: v3(), uFlashP: { value: new T.Vector4() },
};
// ---- time of day. sun = [azimuth, elevation] in degrees; at night it is the moon.
const LOOK = [
  { sun: [232, 33], sc: [5.6, 4.55, 3.2], zen: [.07, .23, .7], hor: [.52, .73, .98], glow: [1.5, 1.3, 1.0], cloud: [2.0, 1.92, 1.8], amb: 1.0, fog: .5, night: 0, exp: 1.12, stars: 0, ca: .42 },
  { sun: [248, 13], sc: [5.2, 2.75, 1.15], zen: [.1, .19, .43], hor: [.74, .47, .31], glow: [1.75, .7, .2], cloud: [1.5, .8, .5], amb: .92, fog: .85, night: .22, exp: 1.02, stars: 0, ca: .56 },
  { sun: [256, 5.5], sc: [3.1, 1.15, .5], zen: [.075, .085, .25], hor: [.6, .25, .27], glow: [1.7, .44, .13], cloud: [1.05, .38, .32], amb: .8, fog: 1.4, night: .72, exp: 1.18, stars: .35, ca: .6 },
  { sun: [148, 42], sc: [.42, .56, .95], zen: [.012, .021, .058], hor: [.055, .07, .125], glow: [.075, .095, .15], cloud: [.05, .062, .1], amb: .62, fog: 1.1, night: 1, exp: 1.5, stars: 1, ca: .42 },
  { sun: [98, 9], sc: [6.9, 4.2, 2.3], zen: [.12, .26, .5], hor: [.62, .6, .56], glow: [1.8, .85, .32], cloud: [1.5, 1.02, .78], amb: 1, fog: .72, night: .1, exp: 1.04, stars: 0, ca: .5 },
];
const lerp = (a, b, k) => a + (b - a) * k;
// overcast runs from 0, the clear sky of LOOK, to 1, a closed gray deck by
// day and city glow on low cloud by night. Photographs are rarely sunny.
export const look = { amb: 1, exp: 1, tod: 0, overcast: 0 };
const GRAY = { day: { zen: [.6, .68, .82], hor: [1, 1.05, 1.15], glow: [1, 1.03, 1.09], cloud: [.4, .44, .52], sc: [.14, .14, .14], amb: 1.8, exp: 1.02, ca: .8, fog: .3 }, night: { zen: [.02, .022, .028], hor: [.066, .058, .05], glow: [.07, .06, .05], cloud: [.075, .068, .064], sc: [.3, .3, .32], amb: .8, exp: 1.85, ca: .75, fog: .8 } };
function closeSky(o) {
  const n = Math.min(1, Math.max(0, (U.uNight.value - .3) / .5)), g = k => Array.isArray(GRAY.day[k]) ? GRAY.day[k].map((v, i) => lerp(v, GRAY.night[k][i], n)) : lerp(GRAY.day[k], GRAY.night[k], n);
  for (const [u, k] of [['uZen', 'zen'], ['uHor', 'hor'], ['uGlow', 'glow'], ['uCloud', 'cloud'], ['uSunCol', 'sc']]) { const c = g(k), v = U[u].value; v.set(lerp(v.x, c[0], o), lerp(v.y, c[1], o), lerp(v.z, c[2], o)); }
  U.uCloudAmt.value = lerp(U.uCloudAmt.value, g('ca'), o); U.uStars.value *= 1 - o; U.uFog.value = lerp(U.uFog.value, g('fog'), o); look.amb = lerp(look.amb, g('amb'), o); look.exp = lerp(look.exp, g('exp'), o);
}
export function setTime(t) {
  const i = Math.min(LOOK.length - 2, Math.max(0, Math.floor(t))), k = Math.min(1, Math.max(0, t - i)), A = LOOK[i], B = LOOK[i + 1], m = n => lerp(A[n], B[n], k), m3 = n => A[n].map((v, j) => lerp(v, B[n][j], k));
  // the sun sets and the moon rises: fade the light out and swap direction half way
  let az = lerp(A.sun[0], B.sun[0], k), el = lerp(A.sun[1], B.sun[1], k), dim = 1; if (Math.abs(A.sun[0] - B.sun[0]) > 60) { const s = k < .5 ? A : B; az = s.sun[0]; el = s.sun[1]; if (s === A) el -= k * 14; else if (i === 3) el -= (1 - k) * 14; dim = Math.min(1, Math.abs(k - .5) * 2.6 + .02); }
  az *= Math.PI / 180; el *= Math.PI / 180; U.uSunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  U.uSunCol.value.fromArray(m3('sc')).multiplyScalar(dim); U.uZen.value.fromArray(m3('zen')); U.uHor.value.fromArray(m3('hor')); U.uGlow.value.fromArray(m3('glow')); U.uCloud.value.fromArray(m3('cloud')); U.uFog.value = m('fog'); U.uNight.value = m('night'); U.uStars.value = m('stars'); U.uCloudAmt.value = m('ca'); look.amb = m('amb'); look.exp = m('exp'); look.tod = t; U.uGray.value = look.overcast; if (look.overcast) closeSky(look.overcast);
}
export const DECL = `uniform float uTime,uFog,uNight,uGray,uCut,uCloudAmt,uStars,uWind; uniform vec3 uSunDir,uSunCol,uZen,uHor,uGlow,uCloud,uHero,uEye,uFlash; uniform vec4 uFlashP;\n`;
export const SKY = `
vec3 skyBase(vec3 d){ float h=max(d.y,0.), s=clamp(dot(d,uSunDir),-1.,1.), a=s*.5+.5; vec3 c=mix(uHor,uZen,1.-exp(-h*2.9)); float hz=exp(-h*4.2); c=mix(c,uGlow,hz*pow(a,3.5)*.85); c+=uGlow*pow(max(s,0.),6.)*.22+uSunCol*(pow(max(s,0.),48.)*.07+pow(max(s,0.),400.)*.35); return c; }
float h21(vec2 p){ p=fract(p*vec2(234.34,435.345)); p+=dot(p,p+34.23); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
// Several of them from one place. GPU compilers copy a function into every spot that calls it, and preparing a large shader can freeze a game
// for seconds. So a shader with many patterns writes down where it needs noise, need[i]=vec3(place, 1 for vn() or 5 for fbm()), calls
// noises(count) once and finds the results in got[].
vec3 need[8]; float got[8];
void noises(int count){ for(int i=0;i<count;i++){ vec2 p=need[i].xy; float a=need[i].z>1.?.5:1.,s=0.; for(float o=need[i].z;o>.5;o-=1.){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } got[i]=s; } }
vec3 haze(vec3 col, vec3 w, vec3 e){ vec3 v=w-e; float L=length(v); vec3 d=v/max(L,.001); float hy=max(w.y,0.); float k=1.-exp(-pow(L*.00034*uFog,1.8)*mix(1.,.45,clamp(hy/260.,0.,1.))); vec3 f=skyBase(normalize(vec3(d.x,max(d.y,.015),d.z))); return mix(col,f*.92,k); }
`;
// swap three's fog for the haze above
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vHz;\n#endif'; T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvHz=mvPosition.xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nvarying vec3 vHz;\n#endif\n' + DECL + SKY;
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
{ vec3 wd=(vec4(vHz,0.)*viewMatrix).xyz; vec3 wp=wd+cameraPosition; vec3 fl=uFlashP.xyz-wp; gl_FragColor.rgb+=diffuseColor.rgb*uFlash/(1.+dot(fl,fl)*uFlashP.w);
#ifdef ADDFOG
 float LL=length(wd); gl_FragColor.rgb*=exp(-pow(LL*.00034*uFog,1.8));
#else
 gl_FragColor.rgb=haze(gl_FragColor.rgb,wp,cameraPosition);
#endif
}
#endif`;
// Patterns painted in object space, chosen per vertex (aM.w):
//   1 checkerboard, 2 houndstooth, 3 planks, 4 marble, 5 worn steel, 6 awning stripes,
//   7 glass panes, 8 shingles, 13 rough stone blocks, 14 stained cloth, 15 poured concrete,
//   16 brick, 19 standing-seam metal roofing, 20 scored paving (square to the riverfront),
//   21 asphalt shingles, 23 painted brick, 24 basket weave, 26 Flemish bond,
//   27 Austin Peay brick, 28 South College brick, 29 Sunsphere glazing,
//   30 Sunsphere cap, 31 Jackson Avenue pavers, 32 worn sign paint,
//   33–34 reserved by regasPatio.js, 35 weathered sidewalk, 36 tree well soil,
//   37 old brick of mixed firings, 38 the same with lime and soot left on it,
//   39 pavers laid in herringbone, square to the mesh, 40 hard-fired brick
//   of one even maroon, 41 painted stucco, 42 crazed road paint,
//   43 thickly painted brick in 6.8 cm courses, 44 old brick under a thin haze
//   of lime, 45 crushed stone, 46 weathered
//   paving with faint gray stains, 47 churned earth, 48 paint
//   that flakes off rusty steel.
export const FIRED = `
// Derive a brick's true albedo from its hex color: real red brick reflects about a fifth
// of incident light (twice what a shaded photo suggests) and leans orange rather than maroon.
// Black, brown and buff bricks stay close to their input hex.
vec3 fired(vec3 c){ float l=dot(c,vec3(.36,.5,.14)), r=smoothstep(1.5,2.6,c.r/max(c.g,.001)); return mix(vec3(l),c,.54+.05*r)*mix(vec3(1.,.96,.92),vec3(1.,1.,.85),r)*mix(mix(1.25,.9,clamp(l*6.,0.,1.)),mix(1.2,1.42,smoothstep(.03,.1,l))*mix(1.,.68,smoothstep(.13,.4,l)),r); }
`;
export const PATTERN = FIRED + `
// Asphalt shingles: 14 cm courses of mixed-shade tabs with a shadow under each butt.
// q runs across and down the slope; w is the pixel footprint size.
float asphalt(vec2 q,float w){ float y=q.y/.143, r=floor(y), x=q.x/.31+r*.5+h21(vec2(r,7.))*.35, k=clamp(1.25-w*9.,0.,1.); float t=h21(vec2(floor(x),r)), b=h21(vec2(floor(x*.41+r*1.7),r+3.)); float sh=(1.-smoothstep(.0,.2+w*3.,fract(y)))*k, sl=smoothstep(.46-w,.495,abs(fract(x)-.5))*k; return mix(1.,.74+.34*t+.2*b,clamp(1.2-w*4.,0.,1.))*(1.-.42*sh)*(1.-.22*sl); }
vec3 paint(vec3 c, float id, vec3 p, vec3 n, inout float ro){ vec3 a=abs(n); vec2 q=a.y>max(a.x,a.z)?p.xz:(a.x>a.z?p.zy:p.xy); float fw=max(fwidth(q.x),fwidth(q.y));
 if(id<.5) return c;
 // First the noise of whichever pattern this is: see noises(). The patterns below read it from got[], in this order.
 int kind=int(id+.5), many=0; vec2 cell=vec2(0.);
 if(kind==15){ need[0]=vec3(q.x*1.9,q.y*.16,5.); need[1]=vec3(q*.45,5.); need[2]=vec3(q*4.7,1.); many=3; }
 else if(kind==5){ need[0]=vec3(q*.7+p.y*.1,5.); many=1; }
 else if(kind==16){ need[0]=vec3(q*.5,5.); many=1; }
 else if(kind==3){ need[0]=vec3(q.x*1.2+floor(q.y/.42)*7.,q.y*22.,1.); many=1; }
 else if(kind==17){ need[0]=vec3(q*2.,1.); many=1; }
 else if(kind==13){ need[0]=vec3(q*3.1,1.); many=1; }
 else if(kind==23){ need[0]=vec3(q.x*1.7,q.y*.2,5.); need[1]=vec3(q*.6,5.); many=2; }
 else if(kind==35||kind==36||kind==46){ vec2 tile=abs(mod(q,16.)-8.); need[0]=vec3(tile*2.3,5.); need[1]=vec3(tile*27.,1.); need[2]=vec3(tile*9.,5.); many=kind==36?3:2; }
 else if(kind==42){ need[0]=vec3(q*11.,1.); need[1]=vec3(q*11.+9.,1.); need[2]=vec3(q*7.,1.); need[3]=vec3(q*41.,1.); need[4]=vec3(q*37.,1.); need[5]=vec3(q*3.1,1.); many=6; }
 else if(kind==41){ need[0]=vec3(q*.8,5.); need[1]=vec3(q*vec2(31.,37.),1.); need[2]=vec3(q*vec2(1.7,.35)+7.,5.); many=3; }
 else if(kind==37||kind==38||kind==40||kind==44){ need[0]=vec3(q*vec2(21.,55.),1.); need[1]=vec3(q*.62,5.); need[2]=vec3(q*.35+9.,1.); need[3]=vec3(q*vec2(2.6,7.),1.); need[4]=vec3(q*(kind==38?vec2(17.,34.):vec2(13.,41.)),1.); many=kind==38||kind==44?5:4; }
 else if(kind==39){ need[0]=vec3(q*.33+4.,5.); need[1]=vec3(q*43.,1.); many=2; }
 else if(kind==32){ float y=q.y+.025*vn(q*vec2(3.,6.))+.009*vn(q*vec2(8.,12.)); need[0]=vec3(q.x*3.,y*39.,1.); need[1]=vec3(q.x*7.,y*118.,1.); many=2; }
 else if(kind==31){ need[0]=vec3(p.xz*.42,5.); need[1]=vec3(p.xz*1.1+17.,5.); need[2]=vec3(p.xz*31.,1.); many=3; }
 else if(kind==29||kind==30){
   // Sunsphere. In tower-local coordinates the panel seams run along meridians and parallels.
   vec3 r = normalize(p - vec3(.85,69.35,.62));
   float longitude = (atan(r.z,r.x)-.108)*4.7746483;
   float latitude = degrees(asin(clamp(r.y,-1.,1.)));
   cell = vec2(longitude, (latitude+55.)*(12./109.));
   need[0]=vec3(93.*cell.x,2.7*cell.y,1.); need[1]=vec3(p.xz*1.5+p.y*.44,5.); many=2;
 }
 else if(kind==4){ need[0]=vec3(q*.55+fbm(q*.9)*2.4,5.); many=1; }
 else if(kind==14){ need[0]=vec3(p.xz*.35,5.); need[1]=vec3(atan(p.x,p.z)*300.,p.y*.3,5.); many=2; }
 else if(kind==18){ need[0]=vec3(q*.6,5.); many=1; }
 else if(kind==19){ float u=dot(p.xz,normalize(vec2(-n.z,n.x)+1e-5))/.52; need[0]=vec3(u*1.3,p.y*.35,5.); need[1]=vec3(p.xz*.23,5.); need[2]=vec3(u*2.1,p.y*.8,1.); many=3; }
 else if(kind==20&&a.y>.7){ vec2 u=vec2(dot(p.xz,vec2(.9067,-.4217)),dot(p.xz,vec2(.4217,.9067))); need[0]=vec3(u*vec2(.35,1.1)+floor(u/vec2(3.05,2.44))*.7,5.); need[1]=vec3(p.xz*.16,5.); need[2]=vec3(p.xz*9.,1.); many=3; }
 else if(kind==21){ vec2 h=normalize(n.xz+vec2(1e-4,0.)), s=a.y>.15?vec2(dot(p.xz,vec2(-h.y,h.x)),dot(p.xz,h)/max(a.y,.2)):vec2(q.x,-p.y); need[0]=vec3(s*.2,5.); need[1]=vec3(s*2.3,1.); many=2; }
 else if(kind==43){ need[0]=vec3(q*vec2(11.,3.),1.); need[1]=vec3(q*vec2(8.,15.),1.); need[2]=vec3(q*.6,5.); need[3]=vec3(q.x*1.7,q.y*.2,5.); need[4]=vec3(q*47.,1.); many=5; }
 else if(kind==48){ need[0]=vec3(q*vec2(1.1,.42)+3.,5.); need[1]=vec3(q*vec2(9.,3.),1.); need[2]=vec3(q*31.,1.); need[3]=vec3(q*vec2(3.,.7),1.); many=4; }
 else if(kind==47){ need[0]=vec3(p.xz*.8,5.); need[1]=vec3(p.xz*5.,1.); need[2]=vec3(p.xz*23.,1.); many=3; }
 else if(kind==45){ need[0]=vec3(p.xz*7.,1.); need[1]=vec3(p.xz*2.1,1.); need[2]=vec3(p.xz*.5,5.); many=3; }
 else if(kind>25&&kind<29){ vec2 wall=a.y>.7?p.xz:vec2(dot(p.xz,normalize(vec2(-n.z,n.x)+1e-6)),p.y); need[0]=vec3(wall*.87,1.); need[1]=vec3(wall*73.,1.); need[2]=vec3(wall*3.4,1.); many=3; }
 noises(many);
 // Weathered sidewalk and soil. Fade fine details when too small
 // to resolve or baked as a flat swatch.
 if(id>34.5 && id<36.5 || id>45.5 && id<46.5){
   // Keep the hash inputs small enough to resolve millimeter grains
   // even at the edge of the map. Mirror the noise across tile edges.
   vec2 tile=abs(mod(q,16.)-8.);
   float wash=got[0], grit=got[1];
   float grain=h21(mod(floor(q*186.),251.));
   float fine=step(.00001,fw)*(1.-smoothstep(.003,.016,fw));
   float detail=step(.00001,fw)*(1.-smoothstep(.035,.16,fw));
   if(id>35.5 && id<37.){
     float soil=.5*wash+.6*grit+.9*got[2];
     float flecks=1.25*(grain-.5)+.9*smoothstep(.88,.99,grain);
     return c*mix(1.,max(.12,soil+fine*flecks),detail);
   }
   float stain=smoothstep(.51,.89,wash+.32*(grit-.5));
   float pits=.34*(grain-.5)-.73*smoothstep(.94,.99,grain);
   vec3 stone=c*(.82+.36*wash+.25*(grit-.5)+fine*pits);
   return mix(c,stone*mix(vec3(1.),id>40.?vec3(.83,.81,.78):vec3(.67,.59,.51),stain),detail);
 }
 if(id>41.5 && id<42.5){
   // Thermoplastic dries into plates a hand wide, with asphalt in the gaps.
   vec2 k=q*15.+.9*vec2(got[0],got[1]), i=floor(k), f=fract(k); float a=9., b=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 o=vec2(float(x),float(y)), h=o+vec2(h21(i+o),h21(i+o+17.))-f; float d=dot(h,h); if(d<a){ b=a; a=d; } else b=min(b,d); }
   float e=step(.00001,fw)*clamp(1.25-fw*30.,0.,1.), gap=1.-smoothstep(.02,.085,sqrt(b)-sqrt(a)), wear=smoothstep(.62,.86,got[2]+.35*got[3]); return mix(c*.9,mix(c*(.88+.16*got[4]),vec3(.15,.148,.143),max(gap*(.35+.5*got[5]),wear*.32)),e);
 }
 if(id>40.5 && id<41.5) return c*(.9+.16*got[0])*(.97+.06*got[1])*mix(1.,.86,smoothstep(.6,.9,got[2]));
 if(id>36.5 && id<38.5 || id>39.5 && id<40.5 || id>43.5 && id<44.5){
   bool even=id>39.5&&id<41., hazed=id>43.5;   // Salvaged and common brick, 21.5 by 7.25 cm with its joint: most of them
   // red, some burnt nearly black, a few orange or buff. Far off, and in
   // flat swatches, it settles to the average.
   bool limed=id>37.5&&!even&&!hazed; vec2 k=q/vec2(.215,.0725); float r=floor(k.y); k.x+=mod(r,2.)*.5+(h21(vec2(r,3.))-.5)*.1;
   vec2 i=vec2(floor(k.x),r), f=abs(fract(k)-.5); float e=step(.00001,fw)*clamp(1.35-fw*20.,0.,1.), a=h21(i+vec2(5.,11.)), b=h21(i+31.), g=got[0], patchy=got[1], low=got[2];
   vec3 m=c, t=m*(.82+.5*b); float dark=even?.05:limed?.13:.34;
   if(a<dark) t=mix(m*.42,vec3(.052,.043,.045),b); else if(even) t=m*(.86+.3*b); else if(a>.93) t=limed?mix(m,vec3(.29,.25,.19),.55):m*vec3(1.55,1.22,1.02); else if(a>.8) t=m*vec3(1.24,1.06,1.);
   t*=.72+.55*g; if(limed) t=mix(t,vec3(.4,.355,.3),smoothstep(.5,.86,patchy+.3*(got[4]-.5))*(.3+.4*b)); if(hazed) t=mix(t,vec3(.33,.295,.275),smoothstep(.44,.84,patchy+.35*(got[4]-.5))*(.16+.34*b));
   float j=max(smoothstep(.405,.465,f.y),smoothstep(.45,.482,f.x)); t=mix(t,limed?vec3(.215,.19,.155):hazed?vec3(.1,.088,.08):vec3(.07,.062,.058),j);
   vec3 mean=(limed?mix(m*.9,vec3(.3,.265,.22),.2):hazed?mix(m*.84,vec3(.33,.295,.275),.12):m*.78)*(.8+.4*patchy)*(1.+step(.00001,fw)*clamp(1.4-fw*5.,0.,1.)*.16*(got[3]-.5)); return mix(mean,t*(.84+.32*low),e);
 }
 if(id>38.5 && id<39.5){
   // Two cells to a 20 by 10 cm paver. Diagonal bands of cells take turns
   // lying along x and along z.
   vec2 k=q/.1, i=floor(k), f=fract(k); float d=mod(i.x-i.y,4.), e=step(.00001,fw)*clamp(1.3-fw*16.,0.,1.); vec2 o=d<1.5?vec2(d,0.):vec2(0.,d-3.);
   vec2 id2=i-o; float w=.045; bvec4 edge=bvec4(d<1.5?d<.5:true,d<1.5?d>.5:true,d<1.5?true:d>2.5,d<1.5?true:d<2.5);
   float j=0.; if(edge.x) j=max(j,1.-smoothstep(w,w+.05,f.x)); if(edge.y) j=max(j,smoothstep(1.-w-.05,1.-w,f.x)); if(edge.z) j=max(j,1.-smoothstep(w,w+.05,f.y)); if(edge.w) j=max(j,smoothstep(1.-w-.05,1.-w,f.y));
   float b=h21(id2+vec2(3.,19.)), worn=smoothstep(.55,.8,got[0]); vec3 t=c*(.62+.6*b)*(.8+.4*got[1]); t=mix(t,vec3(.38,.36,.33),worn*step(.5,h21(id2+7.))*.75);
   return mix(c*(.86+.3*worn),mix(t,c*.22,j*.9),e);
 }
 // Worn sign paint. The broad chips are in the mesh. Only show fine
 // grain when it spans pixels, keeping flat swatches stable in exports.
 if(id>31.5 && id<32.5){
   float nearGrain=step(.00001,fw)*(1.-smoothstep(.007,.023,fw));
   float grain=got[0], fibre=got[1];
   float bare=smoothstep(.73,.97,fibre+.25*(grain-.5));
   vec3 paint=c*(.69+.38*grain+.26*fibre);
   return mix(c,mix(paint,vec3(.46,.37,.28),.55*bare),nearGrain);
 }
 // Jackson ramp paving. Running bond with the long edge across the street.
 // Reused brick: grime in broad patches, pale dust where it is scrubbed, and
 // dirt in the joints.
 if(id>30.5 && id<31.5){
   vec2 k=vec2(dot(p.xz,vec2(.613117,.789992)),dot(p.xz,vec2(.789992,-.613117)))/vec2(.2032,.1016);
   k.x+=.5*mod(floor(k.y),2.);
   vec2 d=abs(fract(k)-.5);
   float grime=got[0], scrub=got[1], h=h21(floor(k));
   vec3 b=c*(.46+grime); b=mix(b,dot(b,vec3(.34))*vec3(1.62,1.38,1.3),.6*smoothstep(.46,.74,scrub));
   vec3 t=b*(.6+.78*h+.3*(got[2]-.5))*mix(vec3(1.),vec3(.8,.76,.86),step(.62,fract(h*7.)));
   t=mix(t,vec3(.027,.023,.02),.8*max(smoothstep(.45,.49,d.x),smoothstep(.4,.47,d.y)));
   return mix(b*.79+.004,t,clamp(1.2-fw*10.,0.,1.));
 }
 // Sunsphere. Rain leaves narrow streaks below the bars, dust at the sill.
 if(id>28.5 && id<30.5){
   vec2 edge = abs(fract(cell)-.5);
   float run = got[0], wash = got[1];
   float mask = 1.-smoothstep(.04,.27,fw);
   if(id>29.5){
     float haze = (wash-.5)*.32 + (run-.5)*.093;
     ro=clamp(ro+.3*haze,.4,.85);
     return c*(1.+mask*haze);
   }
   float dust = smoothstep(.30,.47,max(edge.x,edge.y))*(.12+.22*wash);
   float drip = smoothstep(.67,.92,run)*(.18+.29*wash);
   float film = mask*(dust+drip+.11*wash);
   ro = min(.55,ro+.37*film);
   return c*(1.-.36*film);
 }
 if(id<1.5){ vec2 k=q/.9; vec2 s=sin(k*3.14159); float e=max(fw*4.,.02); float w=smoothstep(-e,e,s.x*s.y); return mix(vec3(.93,.9,.84),vec3(1.,.235,.0),w); }
 if(id<2.5){ vec2 k=fract(q/.42)*4.; vec2 i=floor(k); float m=mod(i.x+i.y,4.); float v=(i.x<2.&&i.y<2.)?1.:(i.x>=2.&&i.y>=2.)?0.:(m<2.?1.:0.); v=mix(v,.5,clamp(fw*6.,0.,1.)); return mix(vec3(.86),vec3(.07),v); }
 if(id<3.5){ float b=floor(q.y/.42); float g=got[0]; return c*(.72+.4*g)*(.82+.3*h21(vec2(b,3.)))*(1.-.5*(1.-smoothstep(0.,.05+fw,abs(fract(q.y/.42)-.5)*2.*-1.+1.))); }
 if(id<4.5){ float v=got[0]; float l=1.-smoothstep(0.,.055,abs(v-.5)); vec2 bl=abs(fract(q/vec2(2.4,1.2)+vec2(floor(q.y/1.2)*.5,0.))-.5); float j=smoothstep(.5,.485-fw*.2,max(bl.x,bl.y)); ro=.28; if(id>4.2){ ro=.5; return c*(.8+.3*v)*(1.-.14*l)*(.86+.2*h21(floor(q/vec2(2.4,1.2)+vec2(floor(q.y/1.2)*.5,0.))+3.))*mix(.62,1.,j); } return mix(mix(vec3(.72,.5,.44),vec3(.86,.72,.66),v*1.3),vec3(.42,.28,.26),l*.6)*mix(.6,1.,j); }
 if(id<5.5){ float g=got[0]; ro=clamp(ro+(g-.5)*.5,.08,1.); return c*(.78+.42*g); }
 if(id<6.5){ float s=sin(q.x*5.2); return mix(vec3(.95,.92,.86),vec3(1.,.27,.02),smoothstep(-.1-fw,.1+fw,s)); }
 if(id<8.5&&id>7.5){ float r=floor(q.y/.5); return c*(.7+.5*h21(vec2(floor(q.x/.6+r*.5),r))); }
 if(id>12.5&&id<13.5){ vec2 k=q/vec2(1.5,.62); float r=floor(k.y); k.x+=h21(vec2(r,3.))*.7; vec2 i=floor(k), f=abs(fract(k)-.5); float j=max(smoothstep(.42-fw*.5,.5,f.y),smoothstep(.46-fw*.3,.5,f.x)); return c*(.6+.6*h21(i+7.))*(.75+.5*got[0])*(1.-.6*j); }
 if(id>13.5&&id<14.5){ float g=got[0], s=got[1]; return c*(.84+.2*g)*mix(vec3(1.),vec3(.86,.84,.77),smoothstep(.45,.8,s)*.7); }
 if(id>14.5&&id<15.5){ float v=1.-a.y, s=got[0], g=got[1], l=abs(fract(q.y/1.25)-.5); c*=(.8+.34*g)*(.9+.2*got[2]); c=mix(c,c*vec3(.5,.47,.42),smoothstep(.46,.82,s)*.75*v); return c*(1.-.22*v*smoothstep(.49-fw*.4,.5,l)*clamp(1.-fw*3.,0.,1.)); }
 if(id>15.5&&id<16.5){ vec2 k=q/vec2(.24,.08); float r=floor(k.y); k.x+=r*.5; vec2 f=abs(fract(k)-.5); float e=clamp(1.3-fw*32.,0.,1.), j=max(smoothstep(.4,.46,f.y),smoothstep(.45,.485,f.x))*e; c=fired(c); return mix(c*mix(.97,.72+.5*h21(vec2(floor(k.x),r)),e)*(.8+.35*got[0]),vec3(.42,.38,.33),mix(.14,j*.6,e)); }
 if(id>16.5&&id<17.5){ float l=fract(p.y/.11); return a.y>.7?c:c*mix(1.,.45+.75*smoothstep(.1,.75,l),clamp(1.4-fwidth(p.y)*12.,0.,1.))*(.8+.35*got[0]); }
 if(id>17.5&&id<18.5){ float u=dot(p.xz,normalize(vec2(-n.z,n.x)+1e-5))/.44, f=abs(fract(u)-.5), k=fwidth(u), o=mix(smoothstep(.3-k,.3+k,f),.6,clamp(k*2.5-.5,0.,1.)); return c*(.85+.25*got[0])*mix(.2,1.,o); }
 if(id>18.5&&id<19.5){ vec2 t=normalize(vec2(-n.z,n.x)+1e-5); float u=dot(p.xz,t)/.52, k=fwidth(u), f=abs(fract(u)-.5), s=got[0], g=got[1]; c*=(.78+.36*g)*(.92+.16*h21(vec2(floor(u),5.))); c=mix(c,c*vec3(.55,.42,.32),smoothstep(.6,.9,s)*.5); c=mix(c,vec3(dot(c,vec3(.33)))*1.25,smoothstep(.55,.8,got[2])*.3); return c*(1.-.42*smoothstep(.43-k,.49,f)*clamp(1.3-k*2.2,.12,1.)); }
 if(id>19.5&&id<20.5&&a.y>.7){ vec2 u=vec2(dot(p.xz,vec2(.9067,-.4217)),dot(p.xz,vec2(.4217,.9067))), k=u/vec2(3.05,2.44), f=abs(fract(k)-.5), i=floor(k); float w=fwidth(u.x)+fwidth(u.y), s=got[0], g=got[1], j=max(smoothstep(.488-w*.1,.496,f.x),smoothstep(.485-w*.12,.495,f.y))*clamp(1.15-w*2.5,.1,1.); c*=(.86+.24*g)*(.93+.12*h21(i+3.))*(.95+.1*got[2]); c=mix(c,c*vec3(.62,.58,.52),smoothstep(.52,.85,s)*.6); return c*(1.-.5*j); }
 if(id>20.5&&id<21.5){ vec2 h=normalize(n.xz+vec2(1e-4,0.)); vec2 s=a.y>.15?vec2(dot(p.xz,vec2(-h.y,h.x)),dot(p.xz,h)/max(a.y,.2)):vec2(q.x,-p.y); return c*asphalt(s,max(fwidth(s.x),fwidth(s.y)))*(.74+.5*got[0])*(.94+.12*got[1]); }
 // Thick paint over brick. A groove shows as a dark line with a lit lip under
 // it, and fills up here and there.
 if(id>42.5&&id<43.5){ vec2 k=q/vec2(.203,.068); float r=floor(k.y+(got[0]-.5)*.14); k.x+=r*.5; float y=fract(k.y+(got[0]-.5)*.14), x=abs(fract(k.x)-.5), fu=fwidth(q.x), fv=fwidth(q.y), e=clamp(1.35-fv*42.,0.,1.), eu=clamp(1.35-fu*16.,0.,1.), open=smoothstep(.2,.55,got[1]);
   float dark=max(1.-smoothstep(.02,.1,min(y,1.-y)),.6*eu*smoothstep(.465,.49,x)), lip=smoothstep(.8,.87,y)*(1.-smoothstep(.9,.95,y)); c*=(.88+.2*got[2])*(.975+.05*h21(vec2(floor(k.x),r)));
   float s=got[3]; c=mix(c,c*vec3(.74,.7,.65),smoothstep(.55,.9,s)*.4); return c*mix(.96,(.95+.1*got[4])*(1.-.42*dark*open)*(1.+.2*lip*open),e); }
 // Old white or blue paint that flakes off rusting steel, in long uneven runs.
 if(id>47.5&&id<48.5){ float e=step(.00001,fw), a=got[0], b=got[1], d=got[2], m=smoothstep(.5,.6,a+.16*(b-.5)+.1*(d-.5)); vec3 ru=vec3(.13,.052,.03)*(.55+.9*b)*(.75+.5*d); ro=mix(ro,.95,m*e); return mix(c*mix(1.,.86+.26*got[3],e),ru,m*e); }
 // Churned earth: clods and ruts that still show from across the site.
 if(id>46.5&&id<47.5){ float e=step(.00001,fw), a=got[0], b=got[1], d=got[2]; return c*mix(1.,(.62+.75*a)*(1.+.55*(b-.5)*clamp(1.5-fw*4.,0.,1.))*(1.+.6*(d-.5)*clamp(1.3-fw*18.,0.,1.)),e); }
 // Crushed stone in two sizes, each lump lit from its own side.
 if(id>44.5&&id<45.5){ float e=step(.00001,fw)*clamp(1.3-fw*14.,0.,1.); vec3 t=c*.42; if(e>0.) for(int l=0;l<2;l++){ vec2 k=p.xz/(l<1?.105:.05)+float(l)*7.3, i0=floor(k), f0=fract(k); float d=9.; vec2 b=vec2(0.), o=vec2(0.); for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ vec2 g=vec2(x,y), h=i0+g, w=g+.15+.7*vec2(h21(h),h21(h+17.))-f0; float v=dot(w,w); if(v<d){ d=v; b=h; o=w; } } float r=h21(b+3.), m=smoothstep(.34,.2,sqrt(d))*(l<1?step(.45,r):1.); vec3 s=c*(.62+.85*h21(b+41.))*(1.+.55*dot(o,vec2(.7,-.7))); t=mix(t,s,l<1?m:m*(1.-step(.95,length(t)/max(length(c),.001)))); } return mix(c*.8*(1.+.7*(got[0]-.5)*clamp(1.5-fw*4.,0.,1.)+.5*(got[1]-.5)),t*(.85+.3*got[2]),e); }
 if(id>22.5&&id<23.5){ vec2 k=q/vec2(.24,.08); float r=floor(k.y); k.x+=r*.5; vec2 f=abs(fract(k)-.5); float j=max(smoothstep(.36,.47,f.y),smoothstep(.42,.49,f.x))*clamp(1.3-fw*32.,0.,1.), s=got[0], g=got[1]; c*=(.84+.26*g)*(.96+.07*h21(vec2(floor(k.x),r))); c=mix(c,c*vec3(.68,.63,.56),smoothstep(.5,.85,s)*.55); return c*(1.-.22*j); }
 // Campus brickwork. Alumni Memorial alternates stretchers and headers.
 // Project along the wall so rotation into map coordinates by the baker
 // preserves the measured spacing.
 if(id>25.5&&id<28.5){
   bool flemish=id<26.5, aged=id>27.5;
   vec2 wall=a.y>.7?p.xz:vec2(dot(p.xz,normalize(vec2(-n.z,n.x)+1e-6)),p.y);
   vec2 pixel=max(fwidth(wall),vec2(.001));
   float rise=flemish?.078:(aged?.082:.075);
   float row=floor(wall.y/rise), lengthX=aged?.211:.216;
   float pitch=flemish?1.5*lengthX:(mod(row,6.)<.5?.5:1.)*lengthX;
   float unit=wall.x/pitch+.5*mod(row,2.);
   float dx=fract(unit)*pitch;
   float header=flemish?step(lengthX,dx):0.;
   float w=mix(min(pitch,lengthX),.5*lengthX,header);
   vec2 size=vec2(w,rise), cell=vec2(2.*floor(unit)+header,row);
   vec2 local=vec2(dx-header*lengthX,mod(wall.y,rise));
   vec2 edge=min(local,size-local);
   float fleck=h21(cell), dark=h21(cell+17.), cloud=got[0]-.5;
   float grain=(got[1]-.5)*(1.-smoothstep(.006,.032,max(pixel.x,pixel.y)));
   float joint=(aged?.009:.0115)*(1.+.31*cloud+.45*grain);
   // Filter the two directions separately. Even at grazing angles the bed
   // joints may be visible long after the vertical joints have disappeared.
   vec2 cov=clamp((.5*(joint+pixel)-edge)/pixel,0.,1.);
   vec2 meanJoint=joint/vec2(lengthX*(flemish?.75:.86),rise);
   cov=mix(min(cov,joint/pixel),meanJoint,smoothstep(.32,.84,pixel/size));
   float mortar=cov.x+cov.y-cov.x*cov.y;
   float detail=1.-smoothstep(.25,1.19,max(pixel.x/lengthX,pixel.y/rise));
   vec3 clay=fired(c)*vec3(.91,.89,.96);
   clay*=1.+detail*(.75*(dark-.5)+vec3(.42,.34,.20)*(fleck-.5))+.32*grain;
   vec3 lime=aged?vec3(.486,.407,.318):vec3(.596,.526,.453);
   float stain=.15*(got[2]-.5)*(1.-smoothstep(.13,.38,fw));
   return mix(clay,lime,mortar)*(1.+.23*cloud+stain);
 }
 // Basket weave. Each square is a pair of 4 x 8 inch pavers.
 if(id>23.5&&id<24.5){
   vec2 cell=p.xz/.2032, i=floor(cell);
   vec2 uv=mod(i.x+i.y,2.)<1.?fract(cell):fract(cell.yx);
   vec2 f=abs(fract(uv*vec2(2.,1.))-.5)*vec2(.1016,.2032);
   float edge=min(.0508-f.x,.1016-f.y);
   float joint=1.-smoothstep(.001,.004+fw*.5,edge);
   float tint=h21(i*vec2(2.,1.)+vec2(floor(uv.x*2.),0.));
   float fade=1.-smoothstep(.029,.139,fw);
   return c*mix(1.,(.86+.33*tint)*(1.-.55*joint),fade);
 }
 return c; }`;
let uid = 0; const OUT = new Set(['roughnessmap_fragment', 'metalnessmap_fragment', 'map_fragment']); // chunks replaced outright
// Wrap any three material: shared uniforms, optional vertex/fragment patches and extra uniforms.
export function patch(m, o = {}) {
  const key = 'p' + uid++; m.fog = o.fog !== false; m.customProgramCacheKey = () => o.key || key;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DECL + (o.vpars || '')); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (m.fog ? '' : DECL + SKY) + (o.fpars && !m.fog ? o.fpars : ''));
    if (m.fog && o.fpars) s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + o.fpars);
    for (const [k, v] of Object.entries(o.v || {})) s.vertexShader = s.vertexShader.replace(`#include <${k}>`, `#include <${k}>\n` + v);
    for (const [k, v] of Object.entries(o.f || {})) s.fragmentShader = s.fragmentShader.replace(`#include <${k}>`, OUT.has(k) ? v : `#include <${k}>\n` + v);
    if (o.tweak) o.tweak(s);
  }; return m;
}
// the prop material: color, roughness, metalness, glow and pattern all come from the vertices, so whole models are one draw
const PV = { vpars: 'attribute vec4 aM; varying vec4 vM; varying vec3 vOb,vOn;\n', begin_vertex: 'vM=aM; vOb=position; vOn=normal;\n' };
const PF = { fpars: PATTERN + '\nvarying vec4 vM; varying vec3 vOb,vOn; float gRo;\n' };
export const FADE = `{ vec3 a=cameraPosition,b=uHero+vec3(0.,13.,0.)-a,p=(vec4(vHz,0.)*viewMatrix).xyz; float t=clamp(dot(p,b)/dot(b,b),0.,1.); float d=length(p-b*t); float k=(1.-smoothstep(5.,13.,d))*step(t,.93)*uCut; if(k>.02){ float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(n<k*.94) discard; } }`;
// scaled: { 13: [x, y, z] } draws pattern 13 that many times finer along each axis
export function propMat(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: o.side ?? T.FrontSide, transparent: !!o.transparent, flatShading: !!o.flat, envMapIntensity: o.env ?? 1 });
  m.userData.paint = !o.color && !o.begin && !o.f && !o.tweak; // paint() alone gives the color: tools/bake.js
  m.userData.ownPaint = o.color; m.userData.scaled = o.scaled;
  return patch(m, {
    uniforms: o.uniforms, vpars: PV.vpars + (o.vpars || ''), fpars: PF.fpars + (o.fpars || ''),
    v: { ...(o.v || {}), begin_vertex: PV.begin_vertex + (o.begin || '') + Object.entries(o.scaled || {}).map(([pattern, k]) => `if(aM.w==${pattern}.) vOb*=vec3(${k.map(v => v.toFixed(3))});`).join('') }, tweak: o.tweak,
    f: {
      color_fragment: `diffuseColor.rgb*=vColor.rgb; gRo=vM.x; diffuseColor.rgb=paint(diffuseColor.rgb,vM.w,vOb,vOn,gRo);\n` + (o.color || ''),
      roughnessmap_fragment: 'float roughnessFactor=gRo;', metalnessmap_fragment: 'float metalnessFactor=vM.y;',
      emissivemap_fragment: `totalEmissiveRadiance+=diffuseColor.rgb*vM.z;\n` + (o.emis || ''), clipping_planes_fragment: o.fade ? FADE : '', ...(o.f || {}),
    }
  });
}
// vertexColors chunk multiplies by vColor already, so strip ours
T.ShaderChunk.color_fragment = '';

// ---- mesh builder
const identity = new T.Matrix4();
const _q = new T.Quaternion(), _e = new T.Euler(), _v = new V3(), _n = new V3(), _c = new T.Color(), Y = new V3(0, 1, 0);
const cache = new Map(); const base = (k, f) => { if (!cache.has(k)) { const g = f(); cache.set(k, g.index ? g.toNonIndexed() : g); } return cache.get(k); };
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.x = []; this.st = [new T.Matrix4()]; this.part = 0; this.col = [1, 1, 1]; this.mt = [.8, 0, 0, 0]; }
  get M() { return this.st[this.st.length - 1]; }
  push(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { this.st.push(this.M.clone().multiply(new T.Matrix4().compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new V3(s, s, s)))); return this; }
  pop() { this.st.pop(); return this; }
  set(col, ro = .8, me = 0, em = 0, pat = 0) { _c.set(col); this.col = [_c.r, _c.g, _c.b]; this.mt = [ro, me, em, pat]; return this; }
  // After set(): what follows is a traffic signal's lens. Pattern .25 paints nothing, but an export knows it by that: tools/nightLight.js
  lens() { this.mt[3] = .25; return this; }
  add(g, mat) { const M = mat ? this.M.clone().multiply(mat) : this.M, N = new T.Matrix3().getNormalMatrix(M), P = g.attributes.position, Q = g.attributes.normal; for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(M); this.p.push(_v.x, _v.y, _v.z); _n.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); this.n.push(_n.x, _n.y, _n.z); this.c.push(...this.col); this.m.push(...this.mt); this.x.push(this.part); } return this; }
  tf(x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) { return new T.Matrix4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new V3(sx, sy, sz)); }
  box(x, y, z, w, h, d, rx, ry, rz) { return this.add(base('b', () => new T.BoxGeometry(1, 1, 1)), this.tf(x, y, z, w, h, d, rx, ry, rz)); }
  // Record a continuous opaque face in the current elevation's frame.
  // A tilted wall cannot be represented by an upright visibility span.
  recordWall(walls, x, z, u, v, bottom, top) {
    const m = this.M.elements;
    if (m[1] || m[9] || m[4] || m[6] || m[5] <= 0) return;
    const a = new V3(x, bottom, z).applyMatrix4(this.M);
    const b = new V3(u, top, v).applyMatrix4(this.M);
    const dx = b.x - a.x, dz = b.z - a.z, length = Math.hypot(dx, dz);
    const inset = .2;
    if (length <= 2 * inset || b.y - a.y <= 2 * inset) return;
    const t = inset / length;
    walls.push([a.x + dx * t, a.z + dz * t, b.x - dx * t, b.z - dz * t, a.y + inset, b.y - inset]);
  }
  // Only for closed, opaque boxes. Keep the four visibility spans inside
  // the faces and in mesh coordinates, even if the mesh itself is rotated.
  solidBox(walls, x0, x1, y0, y1, z0, z1) {
    const inset = .15;
    if (this.M.equals(identity) && Math.min(x1 - x0, y1 - y0, z1 - z0) > 2 * inset) {
      const a = x0 + inset, b = x1 - inset, c = z0 + inset, d = z1 - inset;
      const lo = y0 + inset, hi = y1 - inset;
      walls.push([a, c, b, c, lo, hi], [b, c, b, d, lo, hi],
        [b, d, a, d, lo, hi], [a, d, a, c, lo, hi]);
    }
    return this.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
  }
  cyl(x, y, z, r, h, seg = 12, r2 = 1, rx, ry, rz, open = false) { return this.add(base(`c${seg},${r2},${open}`, () => new T.CylinderGeometry(r2, 1, 1, seg, 1, open)), this.tf(x, y, z, r, h, r, rx, ry, rz)); }
  sph(x, y, z, r, w = 14, h = 10, sy = 1, rx, ry, rz) { return this.add(base(`s${w},${h}`, () => new T.SphereGeometry(1, w, h)), this.tf(x, y, z, r, r * sy, r, rx, ry, rz)); }
  dome(x, y, z, r, w = 16, h = 6, sy = 1) { return this.add(base(`d${w},${h}`, () => new T.SphereGeometry(1, w, h, 0, Math.PI * 2, 0, Math.PI / 2)), this.tf(x, y, z, r, r * sy, r)); }
  tor(x, y, z, r, t, a = 6, b = 24, rx = Math.PI / 2, ry, rz, arc = Math.PI * 2) { return this.add(base(`t${(t / r).toFixed(3)},${a},${b},${arc.toFixed(2)}`, () => new T.TorusGeometry(1, t / r, a, b, arc)), this.tf(x, y, z, r, r, r, rx, ry, rz)); }
  // square or round bar between two points
  bar(a, b, w, seg = 4, w2 = 1, open = false) { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length(); if (L < 1e-6) return this; const q = new T.Quaternion().setFromUnitVectors(Y, d.divideScalar(L)); return this.add(base(`c${seg},${w2},${open}`, () => new T.CylinderGeometry(w2, 1, 1, seg, 1, open)), new T.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new V3(w, L, w))); }
  // truss: n-sided lattice from y0 to y1, radius r0 to r1
  truss(y0, y1, r0, r1, sides = 4, bays = 4, w = .18, x = 0, z = 0, ph = Math.PI / 4) {
    const P = (k, j) => { const t = j / bays, a = ph + k * Math.PI * 2 / sides, r = r0 + (r1 - r0) * t; return [x + Math.cos(a) * r, y0 + (y1 - y0) * t, z + Math.sin(a) * r]; };
    for (let k = 0; k < sides; k++) { this.bar(P(k, 0), P(k, bays), w * 1.5); for (let j = 0; j < bays; j++) { this.bar(P(k, j), P(k + 1, j + 1), w * .8); this.bar(P(k + 1, j), P(k, j + 1), w * .8); this.bar(P(k, j + 1), P(k + 1, j + 1), w); } } return this;
  }
  lathe(pts, seg = 24, x = 0, y = 0, z = 0) { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg).toNonIndexed(); return this.add(g, this.tf(x, y, z, 1, 1, 1)); }
  tri(a, b, c) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); return this.add(g); }
  quad(a, b, c, d) { return this.tri(a, b, c).tri(a, c, d); }
  // chamfered armor plate: a polygon in XY, d thick, centered on z
  plate(pts, d, b = .07, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1) { const s = new T.Shape(pts.map(q => new T.Vector2(q[0], q[1]))), g = new T.ExtrudeGeometry(s, { depth: Math.max(d - b * 2, .01), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, steps: 1, curveSegments: 1 }); g.translate(0, 0, -d / 2 + b); return this.add(g.index ? g.toNonIndexed() : g, this.tf(x, y, z, sx, sy, 1, rx, ry, rz)); }
  hose(pts, r, n = 12, seg = 6) { const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new V3(...q))), n, r, seg).toNonIndexed(); return this.add(g); }
  // Keep a landmark's equipment in its original mesh, with one vertex
  // range for each unit. These meshes cast their own shadows.
  roofUnit(draw) {
    const start = this.p.length / 3;
    draw();
    const count = this.p.length / 3 - start;
    if (count) (this.roofUnits ??= []).push({ start, count });
    return this;
  }
  done(parts = false) { const g = new T.BufferGeometry(), F = (a, n) => new T.Float32BufferAttribute(a, n); g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('aM', F(this.m, 4)); if (parts) g.setAttribute('aPart', F(this.x, 1));
    if (this.roofUnits) g.userData.roofUnits = this.roofUnits;
    return g; }
}
export const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, mix = lerp, damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
// split a map-wide mesh of loose triangles into tiles, so that the camera and the sun only draw the ones they see
export function chunk(m, size = 512) {
  const g = m.geometry, P = g.attributes.position.array, by = new Map(); if (g.index) return [m];
  for (let i = 0; i < P.length; i += 9) { const k = Math.floor((P[i] + P[i + 3] + P[i + 6]) / 3 / size) * 64 + Math.floor((P[i + 2] + P[i + 5] + P[i + 8]) / 3 / size); if (!by.has(k)) by.set(k, []); by.get(k).push(i / 3); }
  return [...by.values()].map(ids => { const G = new T.BufferGeometry(); for (const n in g.attributes) { const a = g.attributes[n], s = a.itemSize, A = new a.array.constructor(ids.length * 3 * s); ids.forEach((v, j) => A.set(a.array.subarray(v * s, (v + 3) * s), j * 3 * s)); G.setAttribute(n, new T.BufferAttribute(A, s, a.normalized)); } const o = new T.Mesh(G, m.material); o.castShadow = m.castShadow; o.receiveShadow = m.receiveShadow; o.renderOrder = m.renderOrder; return o; });
}
// the same for one instanced model spread over the whole map
export function chunkInst(m, size = 512) {
  const by = new Map(), A = m.instanceMatrix.array, C = m.instanceColor; for (let i = 0; i < m.count; i++) { const k = Math.floor(A[i * 16 + 12] / size) * 64 + Math.floor(A[i * 16 + 14] / size); if (!by.has(k)) by.set(k, []); by.get(k).push(i); }
  return [...by.values()].map(ids => { const o = new T.InstancedMesh(m.geometry, m.material, ids.length); ids.forEach((v, j) => { o.instanceMatrix.array.set(A.subarray(v * 16, v * 16 + 16), j * 16); if (C) { o.instanceColor ||= new T.InstancedBufferAttribute(new Float32Array(ids.length * 3), 3); o.instanceColor.array.set(C.array.subarray(v * 3, v * 3 + 3), j * 3); } }); o.castShadow = m.castShadow; o.receiveShadow = m.receiveShadow; if (m.customDepthMaterial) o.customDepthMaterial = m.customDepthMaterial; o.computeBoundingSphere(); return o; });
}
