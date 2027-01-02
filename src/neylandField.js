// Paint on the existing playing surface. Field coordinates are in meters
// from midfield, x along the long axis and positive y toward the west.
// The October 2025 aerial supplies the season and the two sideline marks.

// The marks that a caller can leave blank, to put its own there: `blank` in buildCity(). pilotPlaces() in neyland.js says where they are.
export const PILOT = 'neyland_pilot';
export const BLANKABLE = [PILOT];

const pilotLabel = `float fieldPilot(vec2 p){
  vec2 a=p+vec2(2.87,0.);
  float d=min(fieldBar(a+vec2(.54,0.),.23,1.04),
    abs(max(abs(a.x)-.56,abs(a.y+.29)-.54))-.21);
  d=min(d,fieldBar(p-vec2(-1.49,.29),.21,.74));
  d=min(d,fieldBar(p-vec2(-1.49,-.85),.21,.2));
  d=min(d,fieldBar(p-vec2(-.72,0.),.22,1.04));
  vec2 o=p-vec2(.58,.28);
  d=min(d,abs(length(o)-.575)-.205);
  d=min(d,fieldBar(p-vec2(1.96,0.),.23,1.01));
  d=min(d,fieldBar(p-vec2(2.03,-.28),.53,.19));
  d=min(d,fieldBar(p-vec2(2.24,.83),.39,.18));
  return min(d,fieldBar(p-vec2(3.2,-.82),.48,.12));
}
`;
const pilotPaint = `        if(m.x>0.) c=mix(c,vec3(.82,.81,.76),1.-smoothstep(-e*.5,e*.5,fieldPilot(m-vec2(22.86,11.43))));
`;

export const fieldLabels = `
// Half-widths for a 6 by 4 foot block numeral, with a bevel on the zero.
float yardDigit(vec2 p, int n){
  vec2 a=abs(p);
  if(n==0) return abs(max(max(a.x-.44,a.y-.76),a.x+a.y-1.06))-.135;
  if(n==1) return min(max(a.x-.15,a.y-.91),max(abs(p.x+.16)-.3,abs(p.y+.76)-.15));
  if(n==4) {
    float post=max(abs(p.x-.29)-.14,a.y-.91);
    float arm=max(a.x-.61,abs(p.y-.2)-.14);
    return min(post,min(arm,max(abs(p.x-.7*(-p.y)-(-.34))-.16,abs(p.y+.35)-.56)));
  }
  float bars=max(a.x-.59,min(abs(a.y-.76),a.y)-.145);
  float x=n==3?.45:(n==2?-sign(p.y):sign(p.y))*.45;
  return min(bars,max(abs(p.x-x)-.14,a.y-.78));
}
float yardNumber(vec2 p){
  // Face each label toward its nearer sideline.
  if(p.y<0.) p=-p;
  float n=floor(p.x/9.144+.5);
  vec2 u=p-vec2(9.144*n,17.07);
  float d=min(yardDigit(u+vec2(.92,0.),5-int(abs(n))),yardDigit(u-vec2(.92,0.),0));
  // Arrow points toward the nearer goal, except at midfield.
  if(n!=0.) d=min(d,max(abs(u.y)*1.55+u.x*sign(n)-2.5,1.78-u.x*sign(n)));
  return d;
}
float fieldBar(vec2 p,float w,float h){return max(abs(p.x)-w,abs(p.y)-h);}
float fieldSEC(vec2 p){
  float k=abs(p.x);
  float d=fieldBar(p-vec2(-.36,0.),.14,1.66);
  d=min(d,fieldBar(vec2(p.x,abs(p.y)-1.55),.49,.14));
  d=min(d,fieldBar(p,.43,.14));
  vec2 a=vec2(k-1.24,p.y);
  d=min(d,fieldBar(vec2(a.x,abs(a.y)-1.13),.48,.15));
  if(p.x>0.) d=min(d,fieldBar(a+vec2(.37,0.),.15,1.16));
  else {
    d=min(d,fieldBar(a,.48,.14));
    d=min(d,fieldBar(vec2(a.x+sign(a.y)*.34,abs(a.y)-.58),.15,.58));
  }
  return d;
}
${pilotLabel}`;

export const fieldPaint = `{ vec2 q=vQ, f=abs(q); float e=max(fwidth(q.x),fwidth(q.y))+.02; vec3 c=vec3(.075,.16,.035)*(.965+.07*step(4.572,mod(q.x+2.286,9.144)))*(.88+.22*vn(q*.35))*(.85+.3*vn(q*6.));
      // Green margins frame four rows of
      // 30 five-foot checks, mirrored at the opposite end.
      if (f.x>46.7 && f.x<54. && f.y<23.6) {
        vec2 p = vec2(f.x-50.292,q.y);
        vec2 edge = abs(p)-vec2(3.048,22.86);
        float d = max(edge.x,edge.y);
        vec2 parity = mod(floor(p/1.524),2.);
        vec2 band = 1.-smoothstep(vec2(0.),vec2(e),abs(mod(p,1.524)-.762)*-1.+.762);
        float check = mix(mod(parity.x+parity.y,2.),.5,max(band.x,band.y));
        vec3 paint = mix(vec3(.87,.2,.01),vec3(.81,.81,.78),check);
        c=mix(c,paint*(.88+.24*vn(q*3.)),1.-smoothstep(-e*.5,e*.5,d));
      }
      float ln=0.;
#ifdef SEPARATE_FIELD_MARKS
      if(abs(f.x-22.86)<.5 && f.y>8.4 && f.y<14.4) ln=1.-smoothstep(.06,.06+e,abs(f.x-22.86));
#else
      float yl=abs(mod(q.x+2.286,4.572)-2.286); ln=(1.-smoothstep(.06,.06+e,yl))*step(f.x,45.9)*step(f.y,24.4); ln=max(ln,(1.-smoothstep(.06,.06+e,abs(mod(q.x+.4572,.9144)-.4572)))*max(step(abs(f.y-6.1),.35),step(abs(f.y-23.9),.35))*step(f.x,45.));
#endif
      ln=max(ln,(1.-smoothstep(.85,.85+e,abs(f.y-25.3)))*step(f.x,56.7)); ln=max(ln,(1.-smoothstep(.85,.85+e,abs(f.x-55.8)))*step(f.y,26.2)); c=mix(c,vec3(.75,.75,.71),ln*.92);
      if(f.y>15.5&&f.y<18.6&&f.x<40.) {
        float number=yardNumber(q);
        c=mix(c,vec3(.79,.79,.76),1.-smoothstep(-e*.5,e*.5,number));
      }
#ifndef SEPARATE_FIELD_MARKS
      // Orange T at midfield, facing the west sideline.
      float crossbar=max(f.x-3.55,abs(q.y+2.73)-.72);
      float stem=max(f.x-.92,abs(q.y-.19)-2.54);
      float foot=max(f.x-1.83,abs(q.y-2.96)-.49);
      float tips=max(abs(f.x-3.12)-.43,abs(q.y+2.)-.78);
      float mark=min(min(crossbar,stem),min(foot,tips));
      c=mix(c,vec3(.83,.82,.78),1.-smoothstep(.17-e*.5,.17+e*.5,mark));
      c=mix(c,vec3(.88,.19,.012)*(.85+.28*vn(q*3.)),1.-smoothstep(-e*.5,e*.5,mark));
#endif
      // Fixed lettering on the October 2025 field, inside the 25s.
      if(f.x>18.6&&f.x<27.1&&f.y>8.4&&f.y<14.4) {
        vec2 m=q*sign(q.y);
        float d=length(m+vec2(22.86,-11.43));
        if(d<2.64){
          vec3 ink=vec3(.81,.20,.012);
          vec3 paper=vec3(.81,.79,.73);
          vec2 v=m-vec2(-22.86,11.43);
          float text=fieldSEC(v);
          vec3 disk=mix(paper,ink,1.-smoothstep(-e*.5,e*.5,min(text,2.21-d)));
          c=mix(c,disk,1.-smoothstep(2.38-e*.5,2.38+e*.5,d));
        }
${pilotPaint}      }
      // The orange team area meets the field border on both sidelines.
      // The darker rectangles sit past the ends of the team area.
      if(f.y>25.8){
        float pad=max(abs(f.x-40.4)-10.75,abs(f.y-31.25)-3.05);
        c=mix(c,vec3(.172,.188,.193),1.-smoothstep(-e*.5,e*.5,pad));
        float side=max(f.x-27.9,abs(f.y-29.25)-3.08);
        vec3 orange=vec3(.82,.253,.054)*(.92+.14*vn(q*2.));
        float stripe=abs(f.y-28.04)-.105;
        orange=mix(orange,vec3(.79,.77,.71),1.-smoothstep(-e*.5,e*.5,stripe));
        c=mix(c,orange,1.-smoothstep(-e*.5,e*.5,side));
      }
     float ap=smoothstep(34.35,34.45+e,f.y)+smoothstep(58.2,58.3+e,f.x); c=mix(c,vec3(.2,.2,.2)*(.8+.35*vn(q*1.3)),min(ap,1.)); diffuseColor.rgb=c; }`;

// The two above, without the marks named in blank
export const fieldShader = (blank = []) => (blank.includes(PILOT)
  ? { labels: fieldLabels.replace(pilotLabel, ''), paint: fieldPaint.replace(pilotPaint, '') }
  : { labels: fieldLabels, paint: fieldPaint });
