// Walls: which side of a building faces a street, what its windows and cornice look like, and the shader that paints them.
// aS = style, seed, kind (0 street front with shops, 1 side or back, 2 party wall, 3 plain elevation), recipe (packed below).
import * as T from 'three';
import { rng } from './common.js';
import { candyOutline } from './candy.js';

export const WALL = `
vec2 gTl; float gFl;
float sdB(vec2 p, vec2 b){ vec2 q=abs(p)-b; return max(q.x,q.y); }
float sdO(vec2 p, vec2 b, float ar){ float d=sdB(p,b); if(ar>.5){ float r=ar>1.5?b.x:b.x*1.9; vec2 q=p-vec2(0.,b.y-r); if(q.y>0.) d=max(d,length(q)-r); } return d; }
float cov(float d, float a){ return 1.-smoothstep(-a,a,d); }
float ln(float q, float w, float a){ return clamp((min(q+a,w)-max(q-a,-w))/(2.*a),0.,1.); }
// how much open sky a reflected ray sees over the buildings across the street
float skyVis(vec3 r, float v){ float az=atan(r.x,r.z)*7.; float k=floor(az), sk=(.5+.75*h11(k+41.))*max(1.-v/46.,0.)-.03; float el=r.y/max(length(r.xz),.05); return smoothstep(sk-.03,sk+.05,el); }
vec3 lampOn(vec3 w, float v){ return w*lampAt(vP.xz)*uNight*uNight*1.7*exp(-v*.085); }
bool brick(vec3 c,float st,float kd){ return st<.5||(st<1.5&&kd>.5&&kd<2.5)||(st>4.5&&st<5.5&&c.r>c.b*1.6); }
vec3 wallAt(vec3 c){ float st=vS.x, sd=floor(vS.y+.5), kd=floor(vS.z+.5), rc=floor(vS.w+.5), u=vW.x, v=vW.y, L=vW.z, H=vW.w; gRo=.92; gMe=0.; gEm=vec3(0.); gTl=vec2(0.); gFl=1.;
 float wt=mod(rc,8.), tp=mod(floor(rc/8.),4.), pr=mod(floor(rc/32.),2.), bd=mod(floor(rc/64.),4.), sc=mod(floor(rc/256.),4.), nw=mod(floor(rc/1024.),2.), gt=mod(floor(rc/2048.),4.); float h0=fract(sd*.6180), h1=fract(sd*.3719), h2=fract(sd*.7548); bool tva=st>1.5&&st<2.5&&wt>.5&&wt<1.5&&gt>2.5; if(tva) h1=0.;
 float fu=fwidth(u)+1e-4, fv=fwidth(v)+1e-4, aa=max(fu,fv), near=1.-smoothstep(.012,.05,aa), mid=1.-smoothstep(.05,.35,aa);
 // ---- the wall itself
 bool br=brick(c,st,kd); vec3 w=c; if(br) w=fired(c); float big=got[0], streak=got[1], fine=got[2]; // from facade()
 if(br){ vec2 k=vec2(u/.215,v/.074); float r=floor(k.y); k.x+=mod(r,2.)*.5; vec2 id=floor(k), q=fract(k)-.5; float b=h21(mod(id,vec2(311.,197.))+h0*17.); float mo=max(smoothstep(.34,.45,abs(q.y)),smoothstep(.45,.49,abs(q.x)));
  w*=mix(1.,.7+.55*b+.25*step(.93,b),near); w=mix(w,mix(vec3(.42,.38,.33),w*1.25,.35),mix(.2,mo,near)*.6); gTl.y-=sign(q.y)*smoothstep(.3,.42,abs(q.y))*near*.35; 
  float cl=got[3]; w*=.8+.4*cl; float hd=1.-smoothstep(.1,.3,abs(fract(r/7.)*7.-3.)); w*=1.-.05*hd*(1.-smoothstep(.02,.08,aa)); }
 else if(st<1.5||st>6.5){ vec2 k=vec2(u/1.15,v/.56); float r=floor(k.y); k.x+=mod(r,2.)*.5; vec2 id=floor(k), q=fract(k)-.5; float b=h21(mod(id,97.)+h0*9.); float jx=smoothstep(.485-fu*.4,.5,abs(q.x)), jy=smoothstep(.47-fv*.8,.495,abs(q.y)); w*=.9+.18*b; w*=1.-.3*mid*max(jx,jy); gTl+=vec2(-sign(q.x)*jx,-sign(q.y)*jy)*.3*near; }
 else if(st>3.5&&st<4.5){ float lap=1.-smoothstep(.045,.1,fv);
  if(v<-.06){ vec2 k=vec2(u/.215,v/.074); k.x+=mod(floor(k.y),2.)*.5; vec2 f=abs(fract(k)-.5); float h=h21(mod(floor(k),97.)+h0*9.); w=h1<.62?fired(mix(vec3(.23,.085,.06),vec3(.33,.15,.1),h2))*(.75+.5*h):vec3(.36,.35,.32)*(.85+.3*h); w=mix(w,vec3(.36,.33,.29),max(smoothstep(.36,.46,f.y),smoothstep(.45,.49,f.x))*near*.7); }
  else if(wt>1.5&&wt<2.5){ vec2 k=vec2(u/.17,v/.14); float r=floor(k.y); k.x+=mod(r,2.)*.5; vec2 f=fract(k)-vec2(.5,0.); float a=length(vec2(f.x,min(f.y-.5,0.))); w*=(.86+.24*h21(mod(vec2(floor(k.x),r),97.)))*(1.-.4*lap*smoothstep(.4,.52,a)); } // fish-scale shingles in a gable
  else { float q=fract(v/.115); w*=1.-.3*lap*smoothstep(.72,1.,q); w*=.95+.09*h11(floor(v/.115)+sd); gTl.y-=.22*lap*smoothstep(.0,.8,q); } }
 else if(st>4.5&&st<5.5){ float q=fract(u/.3); gTl.x+=cos(q*6.283)*.5*mid; w*=.94+.06*sin(q*6.283)*mid; gRo=.6; }
 else { w*=.93+.14*fine*mid; }
 float dirt=(.35+.65*h1); w*=mix(1.,.62+.72*big,.75*dirt+.2); if(tva) dirt=.16; w*=1.-.2*dirt*smoothstep(.45,.85,streak)*(.4+.6*smoothstep(H*.3,H,v)); w=mix(w,w*vec3(.72,.7,.66),(1.-smoothstep(.0,1.5,v+big*1.4-.5))*.75*step(-.5,v)); if(v<.0) w*=.86; w*=1.-(tva?.05:.28)*smoothstep(H-2.6,H-1.2,v)*(1.-smoothstep(H-.9,H-.5,v))*step(.5,streak+.2); gRo-=.1*fine;
 if(st>1.5&&st<2.5&&wt>5.5&&(wt<6.5||L<20.)){ // blank precast hall: tall panels, a drip joint two thirds up
  float j=max(1.-smoothstep(.012,.03+fu,abs(fract(u/3.1)-.5)*3.1),1.-smoothstep(.012,.035+fv,abs(v-H*.68))); w*=1.-.38*j*mix(.25,1.,mid); w*=.94+.1*h11(floor(u/3.1+.5)+sd); gEm=lampOn(w,v); return w; }
 if(st<.5&&gt>2.5){ // exhibition hall: louvred glass bays between brick piers on limestone footings
  float nb=max(1.,floor(L/23.+.45)), cw=L/nb, px=u-(floor(u/cw)+.5)*cw, e=cw*.5-abs(px), pw=L<8.?9.:2.1, pier=cov(e-pw,fu*.7), top=cov(H-1.25-v,fv*.7);
  float ly=v/.62; vec2 lk=vec2(u/1.25+.5*mod(floor(ly),2.),ly); vec3 lime=(.84+.32*h21(mod(floor(lk),97.)+sd))*mix(vec3(.56,.49,.4),vec3(.64,.58,.5),big); lime*=1.-.4*mid*max(smoothstep(.45,.5,abs(fract(lk.x)-.5)),smoothstep(.42,.5,abs(fract(ly)-.5)));
  w=mix(w,lime,1.-smoothstep(3.3-fv,3.3+fv,v)); w=mix(w,vec3(.5,.46,.4)*(.85+.25*big),cov(abs(v-3.42)-.12,fv)); w=mix(w,vec3(.1,.115,.11)*(.8+.3*fine),top);
  float g=(1.-pier)*(1.-top)*step(.35,v), ea=smoothstep(0.,.9,e-pw); if(g>.004){
   float fq=abs(fract(v/1.24)-.5)*1.24, fin=ln(.62-fq,.085,fv*.6), un=(1.-smoothstep(.0,.5,(1.-fract(v/1.24))*1.24-.08))*(1.-fin)*mid, mq=abs(fract(px/1.55)-.5)*1.55, mu=ln(.775-mq,.035,fu*.6), fl=ln(abs(v-H*.5),.34,fv*.6);
   vec3 rf=reflect(normalize(vP-cameraPosition),normalize(vN+(vec3(vn(vP.xy*.7),vn(vP.zy*.6),vn(vP.xz*.7))-.5)*.03)); float vis=skyVis(rf,v); vec2 pid=vec2(floor(px/1.55+.5),floor(v/1.24)); vec3 gl=vec3(.16,.24,.24)*(.8+.4*h21(pid+sd))*mix(.35,1.,vis)*mix(.45,1.,ea);
   float fr=max(max(fin,mu),fl); gl*=1.-.55*un; gl=mix(gl,vec3(.055,.06,.058)*(1.+.8*fin),fr); w=mix(w,gl,g); gRo=mix(gRo,mix(.08,.55,fr),g); gMe=.9*g*(1.-fr); gTl.y+=fin*.5*g*near;
   gEm+=vec3(1.,.74,.46)*(.16+.5*vn(vec2(u*.35,v*.5+sd)))*(.35+.65*h11(floor(u/cw)*3.1+floor(v/(H*.5))*7.+sd))*g*(1.-fr)*smoothstep(.1,.5,uNight); }
  gEm+=lampOn(w,v)*(1.-g); return w; }
 if(kd>1.5&&kd<2.5){ // party wall: patched common brick, old whitewash, no windows
  float pa=got[4], e=smoothstep(.55,.57+fv,pa+.05*fine); w=mix(w,w*mix(vec3(.72,.74,.78),vec3(1.22,1.14,1.02),h2),e*.7); if(h1>.55){ float ws=smoothstep(.4,.8,got[6])*smoothstep(-.1,.5,sin(u*.4+sd))*(.5+.5*streak); w=mix(w,vec3(.5,.47,.42)*(.7+.4*fine),ws*.42); } float tar=smoothstep(H-1.3-.5*got[5],H-1.,v)*step(.45,h0); w=mix(w,vec3(.09,.085,.08),tar*.75); gEm=lampOn(w,v); return w; }
 // ---- the grid of bays and floors, in meters
 float bw=2.5,fh=4.,g0=4.8,lit=.36,dp=.24; vec2 b=vec2(.56,1.08); float ar=0.; vec2 mu=vec2(0.); // mu: mullions across, panes per light
 if(st<1.5){ if(wt<.5){ } else if(wt<1.5){ bw=3.5; b=vec2(1.12,1.08); } else if(wt<2.5){ bw=4.9; b=vec2(1.85,1.12); } else if(wt<3.5){ bw=2.5; b=vec2(.6,1.28); ar=2.; } else if(wt<4.5){ bw=2.6; b=vec2(.6,1.12); ar=1.; } else if(wt<5.5){ bw=4.6; b=vec2(1.75,1.2); fh=4.3; } else if(wt<6.5){ bw=1.95; b=vec2(.5,1.05); } else { bw=3.; b=vec2(.62,.95); fh=3.5; } if(st>.5) fh*=.95; }
 else if(st<2.5){ fh=3.85; lit=.42; dp=.35; if(wt<2.5){ bw=4.6; b=vec2(9.,gt>2.5?1.02:gt>.5?1.38:.95); if(gt>.5) dp=.12; } else if(wt<4.5){ bw=2.9; b=vec2(1.05,1.05); dp=.55; } else if(wt<6.5){ bw=1.7; b=vec2(.56,1.45); dp=.5; } else { bw=3.7; g0=3.2; b=vec2(1.5,1.25); dp=.7; } }
 else if(st<3.5){ bw=1.62; fh=3.85; g0=5.; lit=.38; dp=.03; b=vec2(9.,9.); } else if(st<4.5){ bw=3.3; fh=3.; g0=3.; b=vec2(.48,.82); lit=.55; dp=.1; if(wt>.5){ bw=L; if(wt>2.5) b.x=.98; if(wt>3.5) b.x=-1.; } } else if(st<5.5){ bw=6.; fh=5.5; g0=5.5; b=vec2(1.9,.75); lit=.2; } else if(st<6.5){ bw=8.5; fh=3.1; g0=3.1; b=vec2(9.,.78); lit=1.; dp=.4; } else { bw=4.6; fh=60.; g0=.1; b=vec2(.75,max(H*.3,1.)); ar=2.; lit=.8; dp=.35; }
 bool side=kd>.5&&kd<1.5; if(side&&st<1.5){ bw*=1.35; if(b.x>1.2) b=vec2(.62,1.); ar=min(ar,1.); }
 fh*=.95+.1*h1; if(st>1.5&&st<2.5&&wt>6.5) fh=3.2; g0=st<1.5&&H>7.4&&H<11.?max(3.4,H*.47):min(g0+.5*h2*step(st,1.5),H*.8); float top=st<1.5?1.7:st<2.5?1.2:.6; float nb=floor(L/bw+.3), nf=max(1.,floor((H-g0-top)/fh+.5)), f1=max((H-g0-top)/nf,.6); if(st>3.5&&st<4.5&&H-g0-top<1.9) nf=0.;
 if((nb<1.||H<3.)&&!(st>2.5&&st<3.5&&gt>.5)){ gEm=lampOn(w,v); return w; }
 float tr=H-v-(gt<1.5?1.6:0.); if(st>2.5&&st<3.5&&gt>.5){ nb=max(1.,floor(L/1.553+.5)); if(tr<0.){ gMe=.55; gRo=.42; gEm=lampOn(w,v); return vec3(.07,.072,.075)*(.9+.2*fine); } } // First Tennessee Plaza: two rows of panes to a floor, counted from the metal band at the top
 float cw=L/nb, ix=floor(u/cw), px=u-(ix+.5)*cw; bool bs=v<0.&&st<2.5, gf=v<g0&&!bs; float iy=bs?-2.+floor(v/3.6):gf?-1.:floor((v-g0)/f1); if(iy>nf-.5&&!((st<.5||st>2.5&&st<3.5)&&gt>.5)){ if(st>2.5&&st<3.5){ gMe=.8; gRo=.3; } gEm=lampOn(w,v); return w; }
 float fy=bs?fract(v/3.6)*3.6:gf?v:v-g0-iy*f1, chh=bs?3.6:gf?g0:f1; if(st>2.5&&st<3.5&&gt>.5){ gf=false; iy=-1.-floor(tr/1.848); chh=1.848; fy=chh-mod(tr,chh); w=vec3(.022,.024,.028); } if(bs) w*=mix(vec3(.8),vec3(.62,.6,.56),h2); b.x=min(b.x,cw*.5+(st>1.5&&st<2.5&&wt<2.5&&!gf&&!bs?.3:-.12)); bool shop=gf&&kd<.5&&H>(st<1.5?3.9:5.5); float ga=st>5.5&&st<6.5?1.:0.;
 if(tp>.5&&iy>nf-1.5&&nf>2.&&st<1.5&&b.x<1.3) ar=tp>1.5?2.:1.; float sill=st<1.5?(f1<3.3?.5:.9):st<2.5?(wt<2.5?(gt>.5?.6:.95):wt<4.5?.95:.45):st<4.5?.85:st<5.5?2.6:st<6.5?1.05:H*.16; if(st>2.5&&st<3.5) sill=0.;
 b.y=min(b.y,(chh-sill-.35)*.5); vec2 p=vec2(px,fy-sill-b.y); if(st>2.5&&st<3.5){ b=vec2(cw*.5-.035,(gt>.5?chh:f1)*.5-.03); p.y=fy-chh*.5; if(gf) b.y=chh*.5-.05; }
 if(side&&st<1.5&&h11(ix*7.7+sd)>.72||bs&&h11(ix*3.7+iy+sd)>.6) b.x=-1.;
 vec3 trim=st<.5?(sc<.5?vec3(.62,.57,.48):sc<1.5?w*.92:sc<2.5?vec3(.68,.66,.61):vec3(.3,.19,.155)):w*1.12; trim*=.72+.4*big; 
 // piers and string courses stand proud of the wall
 if(pr>.5&&!side&&st<1.5&&!shop){ float e=cw*.5-abs(px), pw=.28; float i=cov(e-pw,fu); w*=1.+.07*i; float ed=(1.-smoothstep(0.,.05+fu,abs(e-pw)))*mid; gTl.x-=sign(px)*ed*.6; w*=1.-.3*(1.-smoothstep(pw,pw+.2,e))*(1.-i)*mid; }
 if(bd>.5&&!side&&st<1.5&&!gf){ float e=bd>1.5?fy-(sill-.17):fy; if(bd<2.5||iy<.5){ float t=bd>1.5?.17:.3; float i=cov(abs(e-t*.5)-t*.5,fv); w=mix(w,trim,i*.9); gTl.y+=(1.-smoothstep(0.,.04+fv,abs(e-t)))*.5*mid; w*=1.-.38*mid*(1.-smoothstep(0.,.22,-e))*step(e,0.); } }
 vec3 tn=normalize(vec3(-vN.z,0.,vN.x)), e=normalize(vP-cameraPosition), rd=vec3(dot(e,tn),e.y,max(-dot(e,vN),.08)); vec2 slope=clamp(rd.xy/rd.z,vec2(-5.),vec2(5.)); vec3 sn=vec3(dot(uSunDir,tn),uSunDir.y,dot(uSunDir,vN));
 float hs=h11(ix*17.13+iy*91.7+sd*3.31); vec2 cell=vec2(cw,chh);
 // ---- shopfronts: stall riser, plate glass, transom, fascia
 float door=0.; vec3 pc=vec3(.1); if(shop){ float ns=max(1.,floor(L/4.4+.5)), sw=L/ns; float is=floor(u/sw); px=u-(is+.5)*sw; float hc=h11(is*3.1+sd*1.7), h3=h11(floor(is/2.)*5.3+sd); hs=h3; pc=h3<.2?vec3(.028,.05,.042):h3<.36?vec3(.13,.025,.018):h3<.5?vec3(.3,.27,.21):h3<.64?vec3(.025,.045,.075):h3<.8?vec3(.03,.028,.026):vec3(.17,.1,.05); float ft=g0-.34, fb=g0-1.15; float inn=cov(abs(px)-sw*.5+.26,fu); vec3 pier=mix(w*.92,trim,step(.5,h1)); w=mix(pier,pc*(.75+.5*fine),inn); door=step(.55,hc); cell=vec2(sw,g0);
  if(v>fb){ float i=cov(abs(v-(fb+ft)*.5)-(ft-fb)*.5,fv); vec3 sg=hc<.35?pc*1.6+.02:hc<.6?vec3(.32,.29,.23):pc*.8; w=mix(mix(w,trim*.9,.8),sg*(.8+.3*fine),i*inn); gEm+=sg*i*inn*uNight*.6*step(.4,h3); gTl.y+=(1.-smoothstep(0.,.05+fv,abs(v-ft-.1)))*.6*mid; w*=1.-.35*(1.-smoothstep(0.,.3,ft-v))*step(v,ft)*mid; b=vec2(-1.); }
  else { float dx=abs(px-(hc-.5)*sw*.3); float isD=door*cov(dx-.75,fu); b=vec2(sw*.5-.34,(fb-.12-.55*(1.-isD))*.5); p=vec2(px,v-.55*(1.-isD)-b.y); dp=mix(.12,1.,isD); mu=vec2(isD>.5?1.5:1.35,0.); door=isD; }
  ar=0.; }
 else if(gf&&ga<.5&&st<2.5&&st>-.5&&!side){ if(h11(ix*5.1+sd)>.8){ b=vec2(min(.85,cw*.4),min(1.45,g0*.36)); p=vec2(px,v-b.y); door=1.; dp=.35; } else sill=1.; }
 if(st<.5&&gt>1.5&&gt<2.5){ // the candy factory: floors count down from the roof; wide steel sash on its ends, balcony doors along its sides
  if(L<20.) return w; // the park side and its short returns are detailed in candy.js
  float t=H-v, k=t<3.1?0.:1.+floor((t-3.1)/3.81), tc=k<.5?1.58:5.07+(k-1.)*3.81, s=L<34.?L/25.1:L/7., q=(u-L*.5)/s, hw=1.98, x0=0., dr=0., vb; k=min(k,8.); shop=false; door=0.; ar=0.;
  if(L<34.){ float a=abs(q); if(a>8.6){ x0=10.35; hw=.6; } else if(a>3.1) x0=6.05; x0*=sign(q)*s; vb=min(min(abs(a-3.1),abs(a-8.9)),abs(a-12.35)); cell=vec2(6.*s,3.81); if(k>4.5) hw=-1.; }
  else { float i=floor(u/s); x0=(i+.5)*s-L*.5; dr=mod(i,2.)<.5&&k<3.5?1.:0.; hw=mod(i,2.)<.5?1.15:1.9; vb=min(abs(fract(u/s+.5)-.5)*s,min(u,L-u)); cell=vec2(s,3.81); if(k>(vN.x>0.?5.5:4.5)) hw=-1.; }
  trim=vec3(.4,.34,.23)*(.75+.4*big); px=u-L*.5-x0; ix=floor(x0*2.+99.); iy=k; float hb=k<.5?.69:1.17; b=vec2(hw,dr>.5?(k<.5?1.07:1.48):hb); p=vec2(px,tc-t+b.y-hb); hs=h11(ix*17.13+iy*91.7+sd*3.31);
  float yl=max(cov(abs(t-.5)-.22,fv),cov(abs(t-2.74)-.2,fv)); yl=max(yl,cov(vb-.21,fu)*cov(abs(t-1.6)-1.3,fv)); w=mix(w,vec3(.5,.36,.13)*clamp(dot(w,vec3(4.2)),.6,1.25),yl*.92); w*=1.-.3*mid*cov(abs(t-3.06)-.05,fv);
  float pr2=abs(vb-.62); if(k>.5) w*=1.-.35*near*cov(pr2-.03,fu)*step(.35,fract(t/.62)); w*=1.-.16*smoothstep(.55,.9,vn(vec2(u*3.,sd)))*smoothstep(3.,4.,t)*exp(-(t-3.)*.12); }
 if(st<.5&&gt>.5&&gt<1.5){ // the old courthouse: a low basement, then two tall storeys of arched sash in pairs between brick pilasters, on cream courses
  gt=0.; shop=false; door=0.; iy=v<6.2?0.:v<12.4?1.:2.; ar=iy<.5?0.:2.; b=vec2(L<3.4?-1.:.56,iy<.5?.42:iy<1.5?1.5:1.8); px+=(mod(ix,2.)<.5?-1.:1.)*cw*.09; p=vec2(px,v-(iy<.5?5.45:iy<1.5?8.95:14.6)); cell=vec2(cw,6.); hs=h11(ix*17.13+iy*91.7+sd*3.31);
  float m2=mod(u,2.*cw), e=min(m2,2.*cw-m2), i=cov(e-.36,fu); w*=1.+.09*i; w*=1.-.32*mid*(1.-smoothstep(.36,.6,e))*(1.-i); float yl=max(max(cov(abs(v-6.95)-.13,fv),cov(abs(v-12.45)-.13,fv)),cov(abs(v-9.85)-.07,fv)*.8); w*=1.-.35*mid*(1.-smoothstep(0.,.2,min(abs(v-6.75),abs(v-12.25)))); w=mix(w,trim,yl); w*=1.-.25*cov(abs(v-17.6)-.25,fv)*step(.5,fract(u/.5)); }
 if(tva){ // the TVA towers: white precast, a slot of six panes to a bay, floors counted down from the coping
  float t=H-v-3.36, k=floor(t/4.12), y=t-k*4.12, nb=max(1.,floor(L/8.62+.5)); cw=(L-.68)/nb; ix=clamp(floor((u-.34)/cw),0.,nb-1.); px=u-.34-(ix+.5)*cw; shop=false; door=0.; iy=-k; b=vec2(cw*.5-.47,t<0.?-1.:.765); p=vec2(px,.765-y); cell=vec2(cw,4.12); gt=4.; dp=.2; pr=0.;
  float lo=step(43.9,t); if(lo>.5){ b=vec2(cw*.5-1.1,2.25); p=vec2(px,47.15-t); cell=vec2(cw,8.); iy=9.; } if(b.y<0.) b.x=-1.;   // the ground floor, level with the plaza: tall glass between the columns
  hs=h11(ix*17.13+iy*91.7+sd*3.31); float e=cw*.5-abs(px), sp=step(0.,t)*(1.-lo), jn=cov(e-.012,fu)*(1.-sp*step(y,2.3))+sp*cov(abs(e-.47)-.012,fu)*step(1.53,y)*step(y,2.3)+sp*cov(abs(y-2.3)-.012,fv)*step(e,.47);
  w*=1.-.4*jn*(1.-smoothstep(.04,.4,aa)); w*=1.+.05*sp*step(e,.47)*step(y,2.3)*mid; w*=.97+.05*h11(ix*3.7+iy*11.3+sd); }
 // ---- the opening, seen through a real recess
 float dfx=smoothstep(.22,.7,fu/cell.x), dfy=smoothstep(.22,.7,fv/cell.y), df=max(dfx,dfy); float m=mix(cov(abs(p.x)-b.x,fu*.6),clamp(2.*b.x/cell.x,0.,1.),dfx)*mix(cov(abs(p.y)-b.y,fv*.6),clamp(2.*b.y/cell.y,0.,1.),dfy); if(ar>.5) m=min(m,mix(cov(sdO(p,b,ar),aa*.6),1.,df)); if(b.x<0.) m=0.; if(st>1.5&&st<2.5&&wt<2.5&&!tva) m*=cov(abs(u-L*.5)-L*.5+.4,fu);
 float cs=(1.-df)*(b.x>0.?1.:0.); if(st<1.5&&!shop&&cs>0.){ // sill, lintel or arch hood, with the shadow they throw
  float sl=cov(sdB(p-vec2(0.,-b.y-.08),vec2(b.x+.14,.08)),aa*.6); float li=ar>.5?cov(sdO(p,b,ar)-.24,aa*.6)*step(b.y-b.x*(ar>1.5?1.:.4),p.y):cov(sdB(p-vec2(0.,b.y+.15),vec2(b.x+.14,.15)),aa*.6); if(sc>.5&&sc<1.5&&ar<.5) li*=.35; if(gt>1.5) li*=.0; float t=clamp(max(sl,li),0.,1.)*cs*(1.-m); float un=cs*(1.-smoothstep(0.,.35,-b.y-.16-p.y))*step(p.y,-b.y-.16)*step(abs(p.x),b.x+.14); w=mix(w*(1.-.34*un*mid),trim,t); float rn=cs*step(p.y,-b.y-.16)*step(abs(p.x),b.x+.1)*smoothstep(1.8,0.,-b.y-p.y)*smoothstep(.45,.8,vn(vec2(u*6.,sd+iy))); w*=1.-.22*rn; gTl.y+=(1.-smoothstep(0.,.03+fv,abs(p.y+b.y+.01)))*.5*sl*mid; }
 if(st>3.5&&st<4.5&&cs>0.&&v>0.){ // painted casing, a cap over it and the shadow of the sill
  float ca=cov(sdB(p-vec2(0.,.03),b+vec2(.11,.14)),aa*.6)*cs*(1.-m), un=cs*(1.-smoothstep(0.,.16,-b.y-.11-p.y))*step(p.y,-b.y-.11)*step(abs(p.x),b.x+.11); w=mix(w*(1.-.35*un*mid),(h0<.8?vec3(.78,.76,.7):vec3(.12,.13,.11))*(.8+.25*big),ca); w*=1.-.4*ca*(1.-smoothstep(0.,.03+fv,abs(p.y-b.y-.12)))*mid; }
 if(m<.004){ gEm+=lampOn(w,v); return w; }
 vec2 g=p+slope*dp; float dg=sdO(g,b,ar); float rv=(1.-df)*smoothstep(-aa*.5,aa*.5,dg); // past the edge of the glass: the reveal
 vec2 so=sn.z>.02?g+clamp(sn.xy/sn.z,vec2(-9.),vec2(9.))*dp:vec2(99.); float sh=smoothstep(-.03,.03,sdO(so,b,ar)); sh=mix(sh,.5,df);
 // frame, meeting rail and glazing bars
 float fw=st<1.5?.075:st<2.5?.06:st<3.5?.035:st<4.5?.07:.05; if(shop) fw=.07; float fr=smoothstep(-fw-aa*.6,-fw+aa*.6,dg); float pane=0.; vec2 pid=vec2(ix,iy);
 if(st<1.5||st>3.5&&st<4.5||st>6.5){ if(!shop&&door<.5){ if(b.x>1.5&&wt<4.5){ float q=abs(abs(g.x)-b.x*.52); pane=max(pane,ln(q,.07,aa*.5)); if(abs(g.x)>b.x*.52) pane=max(pane,ln(abs(g.y),.035,aa*.5)); else pane=max(pane,ln(abs(g.y-b.y*.45),.035,aa*.5)); pid.x+=sign(g.x)*step(b.x*.52,abs(g.x))*.3; }
   else if(st<1.5&&wt>4.5&&wt<5.5){ vec2 q=abs(fract(g/vec2(.44,.52)+.5)-.5)*vec2(.44,.52); pane=max(pane,.9*ln(min(q.x,q.y),.02,aa*.5)); }
   else { if(b.x>.9){ pane=max(pane,ln(abs(g.x),.09,aa*.5)); pid.x+=step(0.,g.x)*.5; } pane=max(pane,ln(abs(g.y),.035,aa*.5)); float hx=b.x>.9?abs(abs(g.x)-b.x*.52):abs(g.x); if(h2>.35) pane=max(pane,.85*ln(hx,.016,aa*.5)); if(h2>.75&&g.y>0.) pane=max(pane,.85*ln(abs(g.y-b.y*.5),.016,aa*.5)); } }
  else if(shop){ if(door<.5){ float q=abs(fract(g.x/mu.x+.5)-.5)*mu.x; pane=max(ln(q,.025,aa*.5),ln(abs(v-g0+1.95),.035,aa*.5)); } else pane=cov(abs(abs(px-(h11(floor(u/cell.x)*3.1+sd*1.7)-.5)*cell.x*.3)-.55)-.05,aa*.6); } else pane=ln(abs(g.x),.04,aa*.5); }
 else if(st<2.5){ float q=abs(fract((u+slope.x*dp)/1.5)-.5)*1.5; if(tva){ float s=b.x/3.; pane=ln(abs(fract(g.x/s+.5)-.5)*s,.03,aa*.5); } else if(wt<2.5) pane=ln(.75-q,.03,aa*.5); else pane=ln(abs(g.x),.03,aa*.5); }
 else if(st<3.5&&gt>.5&&gt<1.5) pane=.85*ln(abs(abs(g.y)-b.y*.34),.028,aa*.5);
 else if(st>4.5&&st<5.5){ vec2 q=abs(fract(g/vec2(.5,.5)+.5)-.5)*.5; pane=.9*ln(min(q.x,q.y),.02,aa*.5); }
 fr=max(fr,pane)*(1.-df*.7)*(1.-ga);
 vec3 fc=st<1.5?(sc<.5?vec3(.6,.58,.52):sc<1.5?vec3(.035,.045,.04):sc<2.5?vec3(.07,.05,.04):vec3(.5,.47,.4)):st<3.5?(gt>.5?vec3(.022,.024,.028):vec3(.09,.085,.08)):st<4.5?vec3(.7,.69,.65):vec3(.13,.16,.15); if(shop) fc=pc*.8+.01; fc*=.8+.35*h11(ix*3.+iy*7.); 
 // ---- glass: sky over rooftops in the reflection, blinds and rooms behind it
 float on=step(1.-lit*mix(.25,1.,uNight),hs)*smoothstep(.12,.5,uNight); if(shop) on=max(.035+.05*step(.6,hs),step(.22,hs)*smoothstep(.05,.4,uNight));
 bool cur=st>2.5&&st<3.5; float hp1=h11(pid.x*13.7+pid.y*57.3+sd); vec2 wob=(vec2(h11(hp1*91.),h11(hp1*37.))-.5)*(cur?.03:.05)+(vec2(vn(vP.xy*.9+vP.z),vn(vP.zy*.8+vP.x+9.))-.5)*(cur?.025:.035); float nd=abs(u-L*.5); vec3 nn=normalize(vN+tn*wob.x+vec3(0.,wob.y,0.)); vec3 rf=reflect(e,nn); float vis=skyVis(rf,v); if(cur&&gt>.5) vis=max(vis,.5);
 vec3 gl=cur?c*(.84+.24*hp1):(gt<.5?vec3(.2,.225,.235):gt<1.5?vec3(.42,.66,.64):gt<2.5?vec3(.3,.29,.28):gt<3.5?vec3(.36,.46,.54):vec3(.105,.125,.15))*(.7+.5*hp1); if(cur&&gt>.5&&L<3.&&L>2.) gl*=.16;
 float bl=0.; if(!shop&&!cur&&ga<.5&&door<.5&&gt<.5){ float hb=h11(hp1*77.+pid.x); float dn=h11(hp1*31.)*1.7-.35; bl=step(.5,hb)*step(h11(pid.y*3.+sd),.93)*step(b.y-2.*b.y*clamp(dn,0.,1.),g.y); } vec3 bc=h11(hp1*19.)<.7?vec3(.52,.49,.42):vec3(.3,.27,.23); bc*=.86+.14*step(.5,fract(g.y/.07))*near; bc*=mix(1.,.5,sh*step(.02,sn.z));
 vec3 room=vec3(0.); { vec3 rp=vec3((g+b)/max(2.*b,vec2(.1)),0.), dd=rd/vec3(max(2.*b,vec2(.1)),shop?7.:4.5); vec3 tt=max((step(0.,dd)-rp)/(dd+vec3(1e-5)),0.); float tm=min(tt.z<=0.?9.:tt.z,min(tt.x<=0.?9.:tt.x,tt.y<=0.?9.:tt.y)); vec3 hp=rp+dd*tm; vec3 lc=ga>.5?vec3(1.,.86,.6):mix(vec3(1.,.72,.42),vec3(.85,.92,1.),step(.72,h11(hs*13.7))); vec3 wc=mix(vec3(.55,.45,.34),vec3(.8,.76,.68),h11(hs*5.)); float s2=tm==tt.y?(dd.y>0.?1.5:.32):tm==tt.z?.8-.45*step(hp.y,.38)*step(.4,vn(vec2(hp.x*6.,hs*50.))):.6; room=lc*wc*s2*mix(1.1,.45,clamp(hp.z,0.,1.)); 
  if(shop&&ga<.5&&mid>.02){ // stock on shelves round the walls, tube lights, and things standing in the window
   float hs2=hs*50., ym=hp.y*2.*b.y, xm=tm==tt.z?hp.x*2.*b.x:hp.z*7.+20.; if(tm!=tt.y){ vec2 k=vec2(xm/.21,ym/.46); float q=h21(floor(k)+hs2); float sec=step(.22,h11(floor(xm/1.7)*3.7+hs2)); float it=step(fract(k.y),.3+.55*q)*step(.1,fract(k.x))*step(ym,2.4)*sec; vec3 ic=mix(vec3(.42,.13,.08),mix(vec3(.1,.22,.26),vec3(.6,.5,.3),h11(q*31.)),step(.35,q)); room=mix(room,lc*ic*.6,it*.9*mid); room*=1.-.6*step(fract(k.y),.08)*step(ym,2.5)*sec*mid; }
   else if(dd.y>0.) room+=lc*1.8*step(abs(fract(hp.x*2.*b.x/1.5)-.5),.08)*step(abs(fract(hp.z*3.)-.5),.3);
   vec2 w1=g+b+slope*.45; float wx=w1.x/.95+hs2, wi=floor(wx), h3=h11(wi*5.7), fx=(fract(wx)-.5)*.95; float hh=h3<.3?0.:.35+1.2*h11(h3*57.), sw=.13+.2*h11(h3*91.); float body=cov(abs(fx)-sw*(hh>1.1?mix(1.,.45,smoothstep(.7,.95,w1.y/hh)):1.),aa)*cov(w1.y-hh,aa); vec3 bc2=mix(vec3(.05,.045,.04),mix(vec3(.35,.1,.06),vec3(.4,.35,.25),h11(h3*13.)),step(.45,h11(h3*7.))); room=mix(room,lc*bc2*(.4+.4*w1.y/2.),body*mid); room*=1.-.4*(1.-smoothstep(.0,.3,w1.y))*mid; }
  room=mix(room,lc*vec3(.5,.42,.32),max(bl*.75,df)); }
 float pwr=(shop?.8:.95)*(.5+.8*h11(hs*3.3)); float gm=1.-max(fr,rv);
 if(ga>.5){ gl=vec3(.03); vec3 in1=vec3(.05); gRo=mix(gRo,.9,m); gl=mix(gl,w*.4,rv); } else { gl*=mix(cur?.42:.3,1.,vis); gl=mix(gl,bc,bl*.62); float me=(cur||gt>.5?.94:.66)*(1.-bl*.55); vec3 rvc=w*(st<.5?.62:.75)*(sn.z>.02?mix(1.,.55,sh):.7); vec3 fcc=fc*mix(1.,.6,sh); gl=mix(gl,fcc,fr); gl=mix(gl,rvc,rv); gRo=mix(gRo,mix(mix(cur?.05:.07,.35,bl*.5),.55,max(fr,rv)),m); gMe=me*m*gm; gF=mix(1.,mix(.1,1.,vis),m); if(!cur) gl*=1.-.3*smoothstep(.0,.35,dg+.35)*(1.-fr)*(1.-df); gTl=mix(gTl,wob,m*gm); }
 gEm+=room*on*m*pwr*mix(.55,1.,uNight)*(ga>.5?1.:gm); gEm+=lampOn(w,v)*(1.-m);
 return mix(w,gl,m); }
// cornices, string courses and copings
vec3 trimAt(vec3 c){ gRo=.85; gMe=0.; float n=got[0], s=got[1]; vec3 w=c*(.62+.6*n)*(1.-.25*smoothstep(.5,.9,s)); if(vN.y<-.3) w*=.55; if(vN.y>.5) w*=vec3(.75,.74,.72); gEm=c*lampAt(vP.xz)*uNight*uNight*.35; return w; }
`;
// What a building's surface is, by its style: a wall, trim, a flat roof, a pitched one or its edge. c: its own color. Needs LAND and PATTERN.
// The noise of each comes first, in one place (noises() in common.js), and the code that paints it reads got[] in the same order.
export const FACADES = `vec3 facade(vec3 c){ gN=vec2(0.); float st=vS.x, sd=floor(vS.y+.5), u=vW.x, v=vW.y, L=vW.z, H=vW.w; gRo=.92; gMe=0.; gF=1.; gEm=vec3(0.);
 float kd=floor(vS.z+.5), md=floor(vW.x+.5); int many; vec2 q=vec2(0.);
 if(st<19.5){ need[0]=vec3(u*.33+sd*1.3,v*.21,5.); need[1]=vec3(u*1.7+sd*3.1,v*.13,1.); need[2]=vec3(u*5.3+sd,v*2.9,1.); need[3]=vec3(vec2(u*.9,v*1.15)+sd*1.7,5.); need[4]=vec3(u*.21+sd,v*.27,1.); need[5]=vec3(u*2.,sd,1.); need[6]=vec3(u*1.7+sd,v*.22,5.); many=kd>1.5&&kd<2.5?7:brick(c,st,kd)?4:3; }
 else if(st<20.5){ float cs=cos(vW.x), sn=sin(vW.x); q=vec2(cs*vP.x+sn*vP.z,-sn*vP.x+cs*vP.z); float ty=floor(vW.y+.5); need[0]=vec3(vP.xz*.13+sd,5.); need[1]=vec3(vP.xz*.55+sd*2.,5.); need[2]=ty<.5?vec3(vP.xz*.085+sd*3.,5.):vec3(vec2(q.x*.9,q.y*.5)+sd,5.); need[3]=vec3(q*vec2(.9,.16)+sd,5.); many=ty<.5?4:ty<4.5?2:3; }
 else if(st<21.5){ vec2 h=normalize(vN.xz+vec2(1e-4,0.)); q=vec2(dot(vP.xz,vec2(-h.y,h.x)),dot(vP.xz,h)/max(vN.y,.2)); need[0]=vec3(q*.2+sd,5.); need[1]=vec3(q*vec2(.7,.12)+sd*3.,5.); need[2]=vec3(q*2.3,1.); many=3; if(md>1.5&&md<2.5){ need[0]=vec3(q*.3+sd,5.); need[1]=vec3(q*.13+sd,5.); need[2]=vec3(q*vec2(1.6,.14)+sd,5.); } }
 else if(st<22.5){ float h=vW.w-vW.y; need[0]=vec3(vec2(u*.35,h*.8)+sd,5.); need[1]=vec3(vec2(u*2.3,h*.35)+sd,5.); many=2; }
 else { need[0]=vec3(vP.xz*.5+vP.y*.7,5.); need[1]=vec3(dot(vP.xz,vec2(1.3,1.7)),vP.y*.4,1.); many=2; }
 noises(many);
 if(st>22.5) return trimAt(c);
 if(st>19.5){ if(st<20.5){ vec3 o=roofTop(c,vP.xz,q,floor(vW.y+.5),sd); gRo=gR; gEm=o*lampAt(vP.xz)*uNight*.25; return o; } if(st<21.5){ vec2 h=normalize(vN.xz+vec2(1e-4,0.)); setW(q); gRo=.93; vec3 b=c; float wash=(.72+.56*got[0])*(1.-.25*smoothstep(.55,.75,got[1]));
  if(md>1.5&&md<2.5){ float sm=fract(q.x/.46), rb=1.-smoothstep(.02,.05+gW*1.5,abs(sm-.5)); gRo=.5+.2*got[0]; return b*(.8+.4*got[1])*(1.-.3*rb*clamp(.12/gW,0.,1.))*(1.-.22*smoothstep(.5,.8,got[2])); }   // standing-seam metal
  if(md>2.5){ float cl=abs(fract(q.x/.24)-.5)*2., rw=fract(q.y/.36); float ft=clamp(.09/gW,0.,1.); gRo=.85; return b*(.7+.6*h21(floor(q/vec2(.24,.36))))*mix(1.,(.55+.6*(1.-cl*cl))*(.65+.45*smoothstep(0.,.35,rw)),ft)*wash*1.08; }   // clay tile
  return b*asphalt(q,gW)*wash*(.94+.12*got[2]); } float h=vW.w-vW.y; vec3 o=c*(.62+.55*got[0]); o*=1.-.4*smoothstep(.45,.8,got[1])*smoothstep(1.2,.1,h); o*=1.-.3*(1.-smoothstep(.012,.04+fwidth(u),abs(fract(u/3.05)-.5)*3.05)); gRo=.85; gEm=o*lampAt(vP.xz)*uNight*.4; return o; }
 return wallAt(c); }`;
// apply the shader's bump, in the wall's own frame
export const BUMP = '#ifdef USE_FOG\n if(vS.x<19.5){ vec3 tq=normalize(vec3(-vN.z,0.,vN.x)); normal=normalize(normal+(viewMatrix*vec4(tq*gTl.x+vec3(0.,gTl.y,0.),0.)).xyz); }\n#endif\n';

const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const SIDE = ['#8a4030', '#a35a3c', '#6b382c', '#a8704c', '#7a5546', '#94785a', '#7d2f26', '#5c3f36'].map(lin), PAINT = ['#d9d4c6', '#cfc8b6', '#b9b6ad', '#8f918d', '#4b4744', '#e4dfd2', '#a99f8c', '#6d746f'].map(lin);
// clay and firing: plain red, orange, deep red, plum, brown, buff
// the shader's `fired`, for trim cut to match
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, fired = c => { const l = c[0] * .36 + c[1] * .5 + c[2] * .14, r = ss(1.5, 2.6, c[0] / Math.max(c[1], .001)), k0 = 1.25 - .35 * Math.min(1, l * 6), k = k0 + ((1.2 + .22 * ss(.03, .1, l)) * (1 - .32 * ss(.13, .4, l)) - k0) * r; return [1, .96 + .04 * r, .92 - .07 * r].map((m, i) => (l + (c[i] - l) * (.54 + .05 * r)) * m * k); };
const KILN = [[1, 1, 1], [1.16, 1.18, .82], [1.1, .74, .72], [.8, .78, .95], [.82, 1.12, 1.1], [1.25, 1.9, 1.7], [1, 1, 1]];
const TRIM = ['#cbbfa6', '#ddd6c6', '#b3a78f', '#57503f', '#4a332a', '#3f5048', '#2f2d2b', '#a8a396'].map(lin);
// profiles run up the wall: [out, up from the wall top]
const PROF = [
  [[0, -1.55], [.1, -1.55], [.12, -1.32], [.06, -1.28], [.06, -.62], [.42, -.5], [.6, -.24], [.62, -.02], [.68, .0], [.68, .14], [0, .22]],
  [[0, -.95], [.08, -.95], [.1, -.55], [.26, -.42], [.34, -.12], [.38, .08], [0, .14]],
  [[0, -1.25], [.09, -1.15], [.09, -.7], [.2, -.6], [.2, .05], [.24, .07], [.24, .15], [0, .18]],
  [[0, -.2], [.06, -.2], [.06, .05], [0, .08]],
];
// Buildings that a photograph pins down: [x, z, {r: reach in meters, st: style, w: window type, top, pier, band, sash, c: cornice, gt: glass tint, col, trim, side, skip: modeled elsewhere}]
const YM = { st: 0, w: 0, c: 1, sash: 0, band: 1, pier: 0, top: 0, col: '#6f3a2c', trim: '#d6cbb4', hall: 1, bare: 1 }, KNOWN = [
  // The lower walls of the school and the red roof off Broadway, and of the
  // iron works west of the tracks. See references/roof-layouts.md.
  [-335.93, -984.87, { r: .6, st: 4, col: '#d8d0bd', trim: '#e2dccb' }],
  [-343.87, -909.28, { r: .6, st: 4, col: '#cdc6b8', trim: '#d8d2c4' }],
  [-530.6, -293.9, { r: .6, col: '#a08c7a', trim: '#5d5b55' }],
  [994.41, 998, { r: .5, y1: 47.94, trim: '#d7d3ca' }], // Measured porch in samHouston.js
  [531.15, -796.85, { r: .52, skip: 1 }], // Open forecourt in eastSummit.js
  [-113.51, -144.49, { r: .6, skip: 1 }], // Kendrick Place, both rows in kendrick.js
  [-104.25, -123.52, { r: .6, skip: 1 }],
  // Tickle Engineering. The two faces above Neyland Drive are in tickle.js.
  [-224.17, 760.91, { r: 1, y1: 28.87, st: 0, w: 0, c: 0, pier: 0, top: 0, band: 0, col: '#73372d', trim: '#b7aca2' }],
  [-219.58, 736.46, { r: 1, st: 0, c: 0, col: '#73372d', trim: '#b7aca2' }],
  [-155.7, 811.33, { r: 2, skip: 1 }], // Basler Boathouse and its foundation, both drawn in boathouse.js
  // Andrew Johnson Building at Gay and Hill.
  [436.34, 163.03, { r: .6, skip: 1 }],
  [433.44, 169.63, { r: .6, skip: 1 }],
  [440, 170.15, { r: .6, skip: 1 }],
  [439.2, 164.4, { r: .6, skip: 1 }],
  // Blount Mansion, its dependencies and the Craighead-Jackson House.
  [510.36, 192.34, { r: .6, skip: 1 }],
  [525.25, 204.93, { r: .6, skip: 1 }],
  [533, 172.3, { r: .6, skip: 1 }],
  [505.95, 202.48, { r: .6, skip: 1 }],
  [521.15, 197, { r: .6, skip: 1 }],
  // Knoxville Museum of Art on World’s Fair Park Drive.
  [-427.83, 14.89, { r: 2, skip: 1 }],
  // United States Post Office and Court House on Main Street.
  [116.15, 181.03, { r: .6, skip: 1 }],
  [147.08, 176.96, { r: .6, skip: 1 }],
  [137.03, 185.03, { r: .6, skip: 1 }],
  [109.53, 197.6, { r: .6, skip: 1 }],
  // Lawson McGhee Library and its stair tower.
  [85.61, 35.44, { r: .6, skip: 1 }],
  [77.6, 35.16, { r: .6, skip: 1 }],
  // Medical Arts Building at Main and Locust, and its penthouse.
  [63.28, 227.27, { r: .6, skip: 1 }],
  [65.42, 232.42, { r: .6, skip: 1 }],
  // Its low wing, pulled back behind the front that medicalArts.js draws on Locust.
  [41.18, 205.56, { r: .6, hall: 1, poly: [[14.7, 193.7], [18.4, 196.7], [22.6, 196.7], [29.6, 191.7], [35.6, 190.7], [37.6, 186.7],
    [54.07, 180.85], [64.66, 203.99], [63.3, 209.3], [55.4, 212.3], [55.4, 217.7], [61.4, 229.3], [55.6, 231.3], [52.6, 228.3],
    [43.6, 207.3], [38.4, 207.3], [21.6, 214.3], [15.7, 202.3]] }],
  // Regas Square on West Depot Avenue.
  [-74.59, -881.12, { r: .6, skip: 1 }],
  // Lamar House and the Bijou Theatre, Gay at Cumberland.
  [319.38, 53.57, { r: .6, skip: 1 }],
  // JFG factory and Jackson Ateliers.
  [110.8, -736.3, { r: .6, skip: 1 }],
  [115.98, -727.1, { r: .6, skip: 1 }],
  [131.85, -749.9, { r: .6, skip: 1 }],
  // Old Customs House and East Tennessee History Center.
  [191.85, -113.39, { r: .6, skip: 1 }],
  [236.83, -144.76, { r: .6, skip: 1 }],
  [238.22, -135.49, { r: .6, skip: 1 }],
  [215.4, -128.1, { r: .6, skip: 1 }],
  // The two stepped brick towers at Gay and Market.
  [248.14, -93.9, { r: .6, skip: 1 }],
  [215.43, -69.52, { r: .6, skip: 1 }],
  // First Baptist Church.
  [189.67, 284.16, { r: .6, skip: 1 }],
  [185.72, 269.42, { r: .6, skip: 1 }],
  [178.5, 256, { r: .6, skip: 1 }],
  // Bank of America.
  [132.77, 265.45, { r: .6, skip: 1 }],
  [138.08, 267.93, { r: .6, skip: 1 }],
  [138.18, 255.35, { r: .6, skip: 1 }],
  // Canopy on Gay at Embassy Suites.
  [196.83, -237.6, { r: .6, skip: 1 }],
  // Sterchi Lofts.
  [63.95, -643.6, { r: .6, skip: 1 }],
  // The three warehouses facing the railway and two low neighbors.
  // The bank tower behind Sterchi Lofts is a cool off-white in IMG_8368.
  [63.85, -423.1, { r: 7, col: '#c9cdd1' }],
  // Past the tracks in IMG_8360: a long blank wall of dark brick, and flats
  // in brown and gray.
  [261.5, -939.1, { r: 6, st: 0, w: 0, c: 1, top: 0, pier: 0, band: 0, bare: 1, col: '#553a33', trim: '#7d736a' }],
  [307, -829, { r: 9, st: 0, w: 1, c: 1, top: 0, pier: 0, col: '#6d5f5a', trim: '#b9b6b0' }],
  // The brick pair by the crossing on Central, dark in IMG_8355 and 8367.
  [182.4, -890.8, { r: 4, st: 0, w: 1, c: 3, top: 0, pier: 0, band: 0, col: '#5d4a44', trim: '#8f8a82' }], [175.6, -873.5, { r: 4, st: 0, w: 1, c: 3, top: 0, pier: 0, band: 0, col: '#5b5049', trim: '#6d655d' }],
  [170.175, -866.55, { r: .75, bare: 1, st: 0, w: 1, col: '#673a2c' }],
  [175.45, -872, { r: .75, bare: 1, st: 0, w: 1, col: '#763e31' }],
  [121.025, -817.85, { r: .6, skip: 1 }],
  [109.15, -807.3, { r: .6, skip: 1 }],
  [100.15, -799.475, { r: .6, skip: 1 }],
  // Howard H. Baker Jr. U.S. Courthouse.
  [253.05, 122.94, { r: .6, skip: 1 }],
  [341.33, 82.67, { r: .6, skip: 1 }],
  [323.5, 86.25, { r: .6, skip: 1 }],
  [285.49, 103.57, { r: .6, skip: 1 }],
  [348.12, 98.19, { r: .6, skip: 1 }],
  [255.42, 86.72, { r: .6, skip: 1 }],
  [193.81, 163, { r: .6, skip: 1 }],
  [253.75, 83.25, { r: .6, skip: 1 }],
  // Church Street United Methodist Church.
  [-45.28, 372.12, { r: .6, skip: 1 }],
  [-35.03, 381.3, { r: .6, skip: 1 }],
  [-73.78, 401.14, { r: .6, skip: 1 }],
  [-114.1, 422.95, { r: .6, skip: 1 }],
  [-38.75, 366.68, { r: .6, skip: 1 }],
  [-18.11, 356.37, { r: .6, skip: 1 }],
  // St. John’s Episcopal Cathedral.
  [167.56, 59.6, { r: .6, skip: 1 }],
  [149.41, 52.17, { r: .6, skip: 1 }],
  [157.64, 76.01, { r: .6, skip: 1 }],
  [156.4, 72.3, { r: .6, skip: 1 }],
  // Knoxville YWCA.
  [89.97, -65.35, { r: 1, skip: 1 }],
  // John J. Duncan Federal Building.
  [71.13, 103.12, { r: .6, skip: 1 }],
  [64.22, 103.19, { r: .6, skip: 1 }],
  [82.5, 117.5, { r: .6, skip: 1 }],
  // Patrick Sullivan’s saloon.
  [215.586, -874.986, { r: 0.75, skip: 1 }],
  [215.65, -889.033, { r: 0.75, skip: 1 }],
  // South Central Street. Keep the party walls and the roofs behind the shopfronts.
  [229.675, -844.2, { r: .75, st: 0, w: 0, c: 3, top: 0, hall: 1, bare: 1, col: '#8a4835', y1: 31.78 }],
  [249.85, -833.517, { r: .75, st: 0, w: 0, c: 3, top: 0, hall: 1, bare: 1, col: '#733a2b' }],
  [247.4, -837, { r: .75, st: 0, w: 0, c: 3, top: 0, hall: 1, bare: 1, col: '#733a2b', y1: 31.84 }],
  [235.025, -819.175, { r: .75, st: 0, w: 0, c: 3, top: 0, hall: 1, bare: 1, col: '#924e39', y1: 31.9 }],
  [240.05, -812.925, { r: .75, st: 0, w: 0, c: 3, top: 0, hall: 1, bare: 1, col: '#5a342c', y1: 36.18 }],
  // Round courtyard at Jackson and North Central.
  [189.09, -869.03, { r: .6, skip: 1 }],
  // Boyd’s Jig & Reel.
  [201.52, -824.1, { r: 0.75, skip: 1 }],
  // West side of South Central by Commerce.
  [204.6, -794.7, { r: 0.8, skip: 1 }],
  [205.38, -785.2, { r: 0.8, skip: 1 }],
  // West Jackson Avenue south side.
  [160.825, -772.225, { r: 0.8, skip: 1 }],
  [173.125, -782.25, { r: 0.8, skip: 1 }],
  [166.95, -787.75, { r: 0.8, skip: 1 }],
  [182.4, -802.275, { r: 0.8, skip: 1 }],
  // 119–135 South Central.
  [217.25, -767.15, { r: 0.8, skip: 1 }],
  [214.62, -756.78, { r: 0.8, skip: 1 }],
  [219.3, -744.05, { r: 0.8, skip: 1 }],
  [218.85, -729.75, { r: 0.8, skip: 1 }],
  [225.575, -731.5, { r: 0.8, skip: 1 }],
  [218.75, -721.725, { r: 0.8, skip: 1 }],
  [222.1, -714.625, { r: 0.8, skip: 1 }],
  // The Walnut Building.
  [126.95, 20.88, { r: 1, skip: 1 }],
  // Mechanics’ Bank and Trust.
  [300.85, -142.15, { r: 0.8, skip: 1 }],
  // Fidelity Building.
  [251.53, -289.47, { r: 1, skip: 1 }],
  // Miller’s Building at Gay and Union.
  [172.85, -283, { r: 0.8, skip: 1 }],
  [180.875, -265.125, { r: 0.8, skip: 1 }],
  [172.225, -285.025, { r: 0.8, skip: 1 }],
  [159.68, -273.975, { r: 0.8, skip: 1 }],
  // The Kennedy, Hope Brothers and Woodruff’s on South Gay.
  [230.225, -306.2, { r: 0.8, skip: 1 }],
  [227.625, -314.5, { r: 0.8, skip: 1 }],
  [222.625, -325.575, { r: 0.8, skip: 1 }],
  // Bliss north of Miller’s Building.
  [164.175, -302.45, { r: 1, skip: 1 }],
  // Kress beside Bliss on South Gay.
  [155.35, -322.4, { r: 1, skip: 1 }],
  // Daylight Building on Union at Walnut.
  [-18.1, -180.55, { r: 1, skip: 1 }],
  // James White’s Fort.
  [743.28, 0.275, { r: 1, skip: 1 }],
  [752.44, 5.36, { r: 1, skip: 1 }],
  // Austin Peay Memorial Administration Building.
  [-607.16, 601.31, { r: 1, skip: 1 }],
  [-610.7, 630.6, { r: 1, skip: 1 }],
  [-621.95, 575.35, { r: 1, skip: 1 }],
  // Ayres Hall.
  [-512.06, 561.13, { r: 1, skip: 1 }],
  [-514.36, 555.9, { r: 1, skip: 1 }],
  // South College.
  [-443.7, 593.99, { r: 1, skip: 1 }],
  // Alumni Memorial Building.
  [-553.09, 725.48, { r: 0.85, skip: 1 }],
  [-559.68, 706.88, { r: 0.85, skip: 1 }],
  [-528.79, 708.81, { r: 0.85, skip: 1 }],
  // General Building on Market at Church.
  [177.3, -41.23, { r: 0.26, skip: 1 }],
  [178.571, -40.857, { r: 0.26, skip: 1 }],
  // City County Building tower, terrace and lower garage.
  [352.73, 291.89, { r: .6, skip: 1 }], [342.4, 283.33, { r: .6, skip: 1 }],
  [351.56, 305.85, { r: .6, skip: 1 }], [338.65, 273.95, { r: .6, skip: 1 }], [349.4, 298.2, { r: .6, skip: 1 }],
  // Cut out the curved lobby and Main Street arch, in descending index order.
  [292.62, 211.95, { r: .6, omit: [28, 36, 0, 5] }], [290.77, 212.62, { r: .6, omit: [7, 13, 0, 3] }],
  [-821, 190, { r: 4, st: 0, w: 0, c: 3, sash: 0, band: 0, pier: 0, top: 0, col: '#7a2e23', trim: '#cbbfae', hall: 1, bare: 1, lid: 1, fl: 48.95, y1: 57.5, poly: [[-831.15, 187.19], [-824.45, 184.29], [-826.23, 180.16], [-820.45, 177.66], [-818.23, 182.8], [-816.85, 182.21], [-815.82, 184.59], [-814.24, 185.22], [-812.82, 188.52], [-813.36, 190.29], [-810.66, 196.53], [-819.75, 200.46], [-820.94, 197.7], [-821.17, 198.69], [-821.99, 200.77], [-824.04, 201.66], [-826.12, 200.83], [-827.01, 198.78], [-826.65, 197.34], [-828.03, 197.93], [-829.82, 193.8], [-829.87, 189.9]] }], // Laurel Terrace: its roofs, tower and porches are in civic.js
  [401.6, -164.6, { r: 1.5, skip: 1 }], [434.0, -183.8, { r: 3, skip: 1 }], [679.4, -218.6, { r: 3, st: 0, w: 1, c: 0, sash: 1, band: 0, pier: 0, top: 0, col: '#6b4c3b', trim: '#d8d6ce' }], [418.9, -172.5, { r: 1.5, skip: 1 }], [405.3, -189.9, { r: 1.5, skip: 1 }], [423.2, -150.3, { r: 1.5, skip: 1 }], [407.1, -140.9, { r: 1.5, skip: 1 }], [397.3, -146.7, { r: 1.5, skip: 1 }], [402.8, -149.2, { r: 1.5, skip: 1 }], [409.9, -181.7, { r: 1.5, skip: 1 }], [419.4, -159.2, { r: 1.5, skip: 1 }], [415.6, -189.0, { r: 1.5, skip: 1 }], [417.3, -183.2, { r: 1.5, skip: 1 }], // First Presbyterian Church: in church.js
  [297.2, 446, { r: 3, skip: 1 }], [329.4, 431, { r: 3, skip: 1 }], [268.6, 446.6, { r: 3, skip: 1 }], // Volunteer Landing's pavilions and washrooms: in civic.js
  [630.7, -268.9, { r: 1, skip: 1 }], [602.5, -279.6, { r: 1, skip: 1 }], [616.3, -260.9, { r: 1, skip: 1 }], [652.8, -309.5, { r: 1, skip: 1 }], [572.7, -262.6, { r: 1, skip: 1 }], // the bus station: in busstation.js
  [62.9, -340, { r: 4, skip: 1 }], [45.9, -332.2, { r: 2, skip: 1 }], // Market Square's stage and the awning by it: in market.js
  // Gay Street, east side from Wall Avenue down to Church
  [200, -375, { w: 1, c: 0, pier: 1, band: 3, sash: 0, top: 0, col: '#c9b592', trim: '#d6c9ad', side: '#6b3a2e' }], [205, -365, { w: 3, c: 1, band: 1, sash: 2, col: '#a39a88', trim: '#c4baa4', side: '#6b3a2e' }], [210, -354, { w: 1, c: 0, pier: 1, band: 2, sash: 0, col: '#d8d2c2', trim: '#e6e0d2', side: '#8a4032' }], [217, -337, { w: 3, c: 1, band: 3, sash: 0, col: '#cdbd98', trim: '#ddd2b4', side: '#7d4636' }], [223, -326, { w: 1, c: 0, pier: 1, band: 2, sash: 0, top: 2, col: '#a7a7a2', trim: '#c3c2bb', side: '#7d4636' }], [228, -314, { w: 1, c: 1, pier: 1, band: 1, sash: 0, top: 2, col: '#dcd9d0', trim: '#e8e5dc', side: '#74382c' }], [232, -307, { w: 2, c: 1, band: 0, sash: 2, col: '#4c3529', trim: '#4a2019', side: '#2f2624' }],
  [246.8, -260.5, { r: 3, st: 0, w: 0, c: 0, sash: 0, band: 0, pier: 0, top: 0, col: '#8d5140' }], [242.4, -238.7, { r: 3, st: 0, w: 0, c: 0, sash: 0, band: 0, pier: 0, top: 0, col: '#5f3a30' }], [257.8, -229.1, { r: 3, st: 0, w: 0, c: 0, sash: 0, band: 0, pier: 0, top: 0, col: '#5b4338' }], [260.6, -222.8, { r: 3, st: 0, w: 0, c: 0, sash: 0, band: 0, pier: 0, top: 0, col: '#5b4338' }], [256.5, -212.6, { r: 3, st: 0, w: 0, c: 0, sash: 0, band: 0, pier: 0, top: 0, col: '#6d3a2e' }], [257.4, -204.6, { r: 3, st: 0, w: 0, c: 0, sash: 0, band: 0, pier: 0, top: 0, col: '#4d3429' }], [177.7, -187.6, { r: 2, skip: 1 }], // Gay Street by Krutch Park: the fronts and the park's pump house are in gaystreet.js
  [285.24, -204.56, { r: 1, skip: 1 }], [286, -199, { r: 16, st: 0, w: 0, c: 0, band: 2, sash: 2, pier: 0, col: '#4d3027', trim: '#ddd6c6' }], [281.4, -165.23, { r: 1, skip: 1 }], [295.8, -152, { r: 1, skip: 1 }], [270, -153, { r: 4, skip: 1 }],
  [304.17, -122, { r: 1, skip: 1 }], [317.85, -127.35, { r: 1, skip: 1 }], [305.1, -115.8, { r: 1, skip: 1 }], // Arcade Building and its rooftop units
  [442.27, 116.61, { r: .8, skip: 1 }], [444.4, 116.02, { r: .8, skip: 1 }], // Riverview Tower and penthouse in plaza.js
  // west side
  [229.88, -174.15, { r: 1, skip: 1 }], // the rooms on the Holston's roof are in holston.js
  [219.45, -166.3, { r: 1, skip: 1 }], [219, -166, { r: 14, st: 1, w: 1, c: 0, band: 2, sash: 2, pier: 0, top: 2, col: '#cbbb97', trim: '#4d483e' }], [164, -302, { r: 11, st: 1, w: 2, c: 1, band: 3, sash: 0, pier: 1, col: '#dcd5c4', trim: '#e6e0d2' }], [155, -322, { r: 8, st: 1, w: 2, c: 1, band: 2, sash: 0, pier: 1, col: '#ddd6c2', trim: '#cfc7b2' }], [176, -276, { r: 14, st: 1, w: 7, c: 3, band: 0, sash: 0, pier: 1, col: '#c9c6bd', trim: '#dad7ce' }],
  // the TVA towers and the boxes on their roofs; the hotel behind them, white bands with a blank shaft
  [-6.3, -391.7, { r: 1, over: 40, st: 2, w: 1, gt: 3, y1: 97.1, bare: 1, hall: 1, col: '#d9d5cb' }], [63.8, -423.1, { r: 1, over: 40, st: 2, w: 1, gt: 3, y1: 97.1, bare: 1, hall: 1, col: '#d9d5cb' }], [-5, -392, { r: 5, over: 5, st: 2, w: 6, y1: 103.6, bare: 1, hall: 1, col: '#cfccc3' }], [63.6, -423.1, { r: 3, st: 2, w: 6, y1: 103.6, bare: 1, hall: 1, col: '#cfccc3' }], [-18.3, -373.2, { r: 2, st: 2, w: 0, col: '#d9d5cb' }], [11.1, -367.6, { r: 2, st: 3, col: '#5d837c' }],
  [-7, -490, { r: 3, st: 2, w: 0, hall: 1, col: '#cdc9c0' }], [-10, -496.9, { r: 3, st: 2, w: 0, col: '#cdc9c0' }], [-26.4, -480.2, { r: 3, st: 2, w: 6, hall: 1, col: '#cdb496' }],
  // Women's Basketball Hall of Fame and the ball over its north end, both in basketball.js
  [846.83, -31.26, { r: 1, skip: 1 }], [845.93, -70, { r: 1, skip: 1 }],
  // 303 Flats, student housing by the Henley Street Bridge: brick and flat windows are a guess, in place of a metal shed's walls
  [263.9, 910.67, { r: 2, st: 0, w: 1, c: 3, sash: 1, band: 1, pier: 0, top: 0, col: '#7a6a5d', trim: '#c9c5ba' }],
  // the community building by the flats off Hall of Fame Drive
  [620.85, -603, { r: 2, st: 0, w: 1, c: 0, sash: 1, band: 0, pier: 0, col: '#6d5045', trim: '#c9c5ba' }], [624.6, -588.1, { r: 2, st: 0, w: 1, c: 0, sash: 1, band: 0, pier: 0, col: '#6d5045', trim: '#c9c5ba' }],
  // towers
  [385.7, 35.4, { r: 3, over: 40, st: 3, gt: 1, col: '#7a9bb0' }], [385.7, 35.4, { r: 3, over: 15, lid: 1, st: 3, gt: 3, col: '#7a9bb0' }], [385.6, 35.3, { r: 3, skip: 1 }], [383.3, 41.2, { r: 2, skip: 1 }], [475.9, -2.4, { r: 2, skip: 1 }], [526.8, -.1, { r: 2, st: 0, w: 1, c: 3, sash: 1, band: 1, pier: 0, top: 0, col: '#23262e', trim: '#a3262b' }], [421, 31, { r: 12, st: 6, col: '#b0a48f' }], [432.5, 12, { r: 3, skip: 1 }], [440.9, 42.3, { r: 3, skip: 1 }], [-78.8, -190.6, { r: 2, st: 2, w: 2, col: '#8f9290' }], [-100.5, -229.8, { r: 2, st: 2, w: 2, col: '#8f9290' }],
  [177, -41, { r: 2, st: 0, w: 7, c: 0, sash: 0, band: 0, pier: 1, col: '#a08168', trim: '#b9aa96' }], [179.5, -41, { r: 1.5, st: 2, w: 3, col: '#24211f' }], [47, 14, { r: 9, st: 2, w: 7, col: '#6f6562' }], [34, 15, { r: 5, st: 2, w: 6, col: '#b3b0ab' }], [141, -83, { r: 10, st: 2, w: 0, col: '#d3d1cb' }], [121, -85, { r: 8, st: 2, w: 0, col: '#c9c6be' }],
  [248, -94, { r: 12, st: 2, w: 0, col: '#83503f', gab: 60, roof: [104, 116, 112] }], [444, 115, { r: 24, st: 2, w: 0, gt: 1, col: '#d2c7b4' }], [441, 167, { r: 20, st: 0, w: 7, c: 0, sash: 0, band: 0, pier: 0, col: '#643a30', trim: '#d8cfbd' }], [292, 214, { r: 22, st: 2, w: 0, gt: 2, col: '#b3ada2' }], [342, 282, { r: 46, st: 2, w: 0, gt: 2, col: '#b3ada2' }], [352, 186, { r: 14, st: 0, w: 4, c: 1, sash: 0, band: 1, col: '#8a4334', trim: '#ddd5c4' }],
  // the Convention Center: brick and louvered glass under the surveyed roofs
  [-182.19, 155.89, { r: 2, st: 0, gt: 3, w: 0, c: 3, pier: 0, band: 0, top: 0, col: '#81503f', trim: '#8c8578', hall: 1, bare: 1, lid: 1 }], [-146.3, 81.9, { r: 2, skip: 1 }],
  [-396, 91, { r: 6, poly: candyOutline, st: 0, gt: 2, w: 5, c: 3, sash: 2, band: 0, pier: 0, top: 0, col: '#74362d', trim: '#a99b7c', cor: '#2a2725', hall: 1, bare: 1 }], // the Candy Factory
  // the Old City: South Central Street's west side, and the tall one across from it
  [222.1, -714.6, { r: 4, st: 0, w: 2, c: 0, sash: 0, band: 0, pier: 0, top: 0, col: '#8d4636', trim: '#cbbb84', cor: '#59605f', side: '#8a4a38' }], [218.8, -721.7, { r: 4, st: 0, w: 6, c: 2, sash: 1, band: 0, pier: 0, top: 0, col: '#87402f', trim: '#c9b67c', cor: '#5f443b', side: '#8a4a38' }], [225.6, -731.5, { r: 3, skip: 1 }], [218.8, -729.8, { r: 3, y1: 29.9, st: 0, w: 6, c: 2, sash: 3, band: 0, pier: 0, top: 1, col: '#97503e', trim: '#6f8468', cor: '#684c42', side: '#9a5a42' }],
  [219.3, -744, { r: 5, st: 0, w: 0, c: 3, sash: 1, band: 0, pier: 0, top: 0, col: '#8c4b3d', trim: '#7a4a3c', side: '#7c4335' }], [214.6, -756.8, { r: 5, st: 0, w: 4, c: 2, sash: 1, band: 0, pier: 0, col: '#985442', trim: '#6b4438', cor: '#644a40', side: '#a8694a' }], [217.2, -767.1, { r: 4, st: 0, w: 3, c: 1, sash: 0, band: 3, pier: 1, col: '#96503f', trim: '#d3cdb6', cor: '#83904f', side: '#8a4a38' }], [240.1, -812.9, { r: 4, st: 0, w: 1, c: 0, sash: 0, band: 3, pier: 1, col: '#7f4334', trim: '#d8d2c2', cor: '#4b4a45', side: '#6d3a2d' }],
  [350.3, 184.5, { r: 4, y1: 48.3, st: 0, gt: 1, w: 0, c: 3, sash: 0, band: 0, pier: 0, top: 0, col: '#8f4936', trim: '#ddd8cb', hall: 1, bare: 1, omit: [14, 21] }], [344, 166.6, { r: 2, skip: 1 }], [352, 184.8, { r: .8, skip: 1 }], // the old courthouse: its roofs and tower are in civic.js
  // The white shed roof on Henley, and a frame house between them
  [385, 36, { r: 1.5, st: 2, w: 6, col: '#7e868d' }], [-17, 210.8, { r: 5, st: 2, w: 6, y1: 36.9, col: '#b98f62', hall: 1, bare: 1 }], [169, 124.3, { r: 1, st: 4, w: 0, c: 3, y1: 41.8, gab: 48, col: '#b9b6a8' }], [169.8, 124.6, { r: .5, skip: 1 }],
  [-18.9, 152.2, { r: 1, skip: 1 }], [-11.9, 156.4, { r: 1, skip: 1 }], [-2.4, 137.5, { r: 1, skip: 1 }], [11.9, 139.4, { r: 1, skip: 1 }], [23.2, 135.3, { r: 1, skip: 1 }], [13.6, 130.3, { r: 1, skip: 1 }], [14.3, 145.1, { r: 1, skip: 1 }], [-14, 102, { r: 1, skip: 1 }], [-35.7, 128.2, { r: 1, skip: 1 }], [-26.5, 111.2, { r: 1, skip: 1 }], // the Church and Henley flats and the old court: in courtblock.js
  [-201.4, 60, { r: 3, skip: 1 }], [-211.8, 80, { r: 2, skip: 1 }], [-203.6, 75.6, { r: 2, skip: 1 }], [-191.7, 84.8, { r: 3, skip: 1 }], [-65.6, 29.2, { r: 2, skip: 1 }], [-65.5, 49.5, { r: 2, skip: 1 }], [-233.3, 23.1, { r: 1, skip: 1 }], [-234.2, 24.4, { r: 1, skip: 1 }], [-213.3, -25.7, { r: 1, skip: 1 }], [-212.7, -12.8, { r: 1, skip: 1 }], // by the Henley Street Crossover, all in crossover.js: canopies, the Convention Center's glass roof, the conference centre, the hotel and the dark tower beside it
  // the Y on Clinch: dark brick and cream stone under red tile
  [-106.7, -24.5, { r: 1.5, st: 2, w: 1, c: 3, col: '#6b4a3e' }], [-112.5, -38.1, { r: 1.5, ...YM, w: 0, c: 3, band: 0 }], ...[[-102.9, -57.2], [-93.5, -36.2], [-68.3, -63.9], [-58.6, -56.3], [-66.3, -41.9], [-87.2, -56], [-85, -45]].map(([x, z]) => [x, z, { r: 1.5, ...YM }]),
  // around World's Fair Park and Summit Hill
  [-307, 161, { r: 13, skip: 1 }], [-113, -276, { r: 16, st: 2, w: 0, gt: 3, col: '#e2e0da' }],
  // the old L&N Station and its depot, old City Hall, Summit Towers
  [-360.5, -202, { r: 18, skip: 1 }], [-423, -150, { st: 0, w: 4, c: 2, sash: 0, band: 1, col: '#84483d', trim: '#d9ccb0' }],
  [-221, -323, { r: 8, st: 0, w: 0, c: 1, sash: 0, band: 2, pier: 0, col: '#7f473d', trim: '#ded8ca' }], [-238, -334, { r: 6, skip: 1 }], [-203, -325, { r: 6, skip: 1 }], [-229, -293, { r: 6, skip: 1 }], [-288, -333, { st: 0, w: 1, c: 1, sash: 0, band: 2, pier: 0, col: '#83463d', trim: '#e2dccd' }], [-226, -387, { r: 14, st: 2, w: 5, gt: 2, col: '#83705f' }], [-240, -381, { r: 6, st: 2, w: 0, col: '#83705f' }],
  // the Southern Railway's station, freight office and freight shed: built in depot.js
  [9.9, -846.5, { r: 1.2, skip: 1 }], [-7.3, -833.0, { r: 1.2, skip: 1 }], [27.1, -859.8, { r: 1.2, skip: 1 }], [-13.6, -828.1, { r: 1.2, skip: 1 }], [33.4, -864.6, { r: 1.2, skip: 1 }], [-67.3, -793.0, { r: 1.2, skip: 1 }], [-52.4, -804.6, { r: 1.2, skip: 1 }], [-44.5, -810.8, { r: 1.2, skip: 1 }], [46.6, -750.2, { r: 1.2, skip: 1 }], [23.8, -757.8, { r: 1.2, skip: 1 }],
  // the flour mill on Central Street, now flats: its white front and its silos are in depot.js. In front of it, the flats approved in 2026: gray boards over a brick podium
  [172.8, -982.4, { r: 1.2, skip: 1 }], [186.9, -964.1, { r: 1.2, skip: 1 }], [227.4, -995.4, { r: 1.2, skip: 1 }], [161.9, -996.5, { r: 1.2, st: 1, w: 1, c: 0, sash: 0, band: 1, pier: 0, top: 0, col: '#b3a88f', trim: '#c6bda8' }],
  [176.8, -1008.0, { r: 1.2, st: 0, w: 0, c: 3, sash: 0, band: 0, pier: 0, top: 0, col: '#7d3829', trim: '#a08a78' }], [182.2, -995.8, { r: 1.2, st: 0, w: 0, c: 3, sash: 0, band: 0, pier: 0, top: 0, col: '#7d3829', trim: '#a08a78' }], [190.6, -984.6, { r: 1.2, st: 0, w: 0, c: 3, sash: 0, band: 0, pier: 0, top: 0, col: '#7d3829', trim: '#a08a78' }], [199.7, -991.6, { r: 1.2, st: 0, w: 0, c: 3, sash: 0, band: 0, pier: 0, top: 0, col: '#7d3829', trim: '#a08a78' }], [198.1, -969.2, { r: 1.2, st: 0, w: 0, c: 3, sash: 0, band: 0, pier: 0, top: 0, col: '#8e8a80', trim: '#8a857a' }], [206.8, -976.0, { r: 1.2, st: 0, w: 0, c: 3, sash: 0, band: 0, pier: 0, top: 0, col: '#7d3829', trim: '#a08a78' }],
  // Past the silos: a gray warehouse with a metal-clad top, and its dark dock roof on the rails
  [248.5, -1021.7, { r: 3, st: 2, w: 6, hall: 1, bare: 1, col: '#77756e' }], [262.7, -1026.8, { r: 3, st: 2, w: 6, hall: 1, bare: 1, col: '#4d4b47' }], [260.6, -1006.2, { r: 3, st: 2, w: 6, hall: 1, bare: 1, col: '#57554f' }],
  // Two brick blocks between the tracks and Jackson: a tall one bleached by old
  // limewash and a low one painted taupe (seen across the yard, December 2026)
  [170.2, -866.5, { r: 3, st: 0, w: 1, c: 3, sash: 0, band: 0, pier: 0, top: 0, col: '#8c8279', trim: '#9a9188', side: '#8c8279' }], [180.7, -888.3, { r: 3, st: 0, w: 1, c: 3, sash: 0, band: 0, pier: 0, top: 0, col: '#675b55', trim: '#7c716a', side: '#675b55' }],
  [102.2, -912.7, { r: 1.5, st: 2, w: 7, col: '#8d908f' }], [95.3, -920.0, { r: 1.5, st: 0, w: 1, c: 0, sash: 0, band: 1, pier: 1, top: 0, col: '#74463a', trim: '#8a8a88' }],
  // the 100 block of Gay Street: Sterchi Lofts (white terracotta front, tan brick behind), the Emporium, and across from them
  [32, -688, { r: 10, st: 0, w: 1, top: 2, c: 0, sash: 0, band: 2, pier: 1, col: '#93836a', trim: '#d4cbb6', cor: '#a89c86' }], [43, -671, { r: 9, st: 0, w: 4, c: 0, sash: 2, band: 2, pier: 0, col: '#bb9d66', trim: '#ddd4be', cor: '#4a5f75', side: '#8f7a5c' }],
  [72, -631, { r: 6, st: 0, w: 3, c: 0, sash: 1, band: 3, pier: 1, col: '#74281f', trim: '#7b3a2e', side: '#6b3a2e' }], [88.7, -624.3, { r: 5, st: 0, w: 3, c: 1, sash: 1, band: 3, pier: 1, col: '#7c2f24', trim: '#86463a', side: '#6b3a2e' }], [92, -604, { r: 9, st: 0, w: 1, c: 0, sash: 0, band: 2, pier: 0, col: '#8f8676', trim: '#c9c0ac', side: '#74382c' }],
  [-13, -655, { r: 5, st: 0, w: 0, c: 2, sash: 1, band: 0, pier: 0, col: '#56291f', trim: '#5e3a30', side: '#56291f' }], [-5, -648, { r: 5, st: 0, w: 0, c: 2, sash: 1, band: 0, pier: 0, col: '#4b2119', trim: '#54352c', side: '#4b2119' }], [4, -637, { r: 6, st: 0, w: 2, c: 1, sash: 2, band: 1, pier: 1, col: '#6d3428', trim: '#a99c86', side: '#5c3228' }], [68, -537, { r: 9, st: 0, w: 1, c: 3, sash: 0, band: 3, pier: 1, col: '#8a3328', trim: '#ddd3bd', side: '#8a3328' }],
];
export function facadeKit(W, pipIn) {
  const CS = 32, key = (x, z) => ((x / CS) | 0) * 4096 + ((z / CS) | 0), roads = new Map(), parts = [], pg = new Map(); const put = (m, x, z, v) => { const k = key(x + 2048, z + 2048); if (!m.has(k)) m.set(k, []); const a = m.get(k); if (a[a.length - 1] !== v) a.push(v); };
  for (const [p, w10, cl, name, br] of W.city.roads) { if (cl > 6) continue; for (let i = 0; i + 3 < p.length; i += 2) { const s = [p[i] / 10, p[i + 1] / 10, p[i + 2] / 10, p[i + 3] / 10, w10 / 20, cl, name, br], L = Math.hypot(s[2] - s[0], s[3] - s[1]); for (let d = 0; d <= L; d += 12) put(roads, s[0] + (s[2] - s[0]) * d / (L || 1), s[1] + (s[3] - s[1]) * d / (L || 1), s); } }
  for (const q of W.city.parts) { const P = q[0].map(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push({ x: r[i] / 10, y: r[i + 1] / 10 }); return o; }), b = [1e9, 1e9, -1e9, -1e9]; for (const v of P[0]) { b[0] = Math.min(b[0], v.x); b[1] = Math.min(b[1], v.y); b[2] = Math.max(b[2], v.x); b[3] = Math.max(b[3], v.y); } const e = { P, y0: q[1] / 10, y1: q[2] / 10, q, b }; parts.push(e); for (let x = b[0]; x < b[2] + CS; x += CS) for (let z = b[1]; z < b[3] + CS; z += CS) put(pg, x, z, e); }
  const at = (m, x, z) => m.get(key(x + 2048, z + 2048)) || [];
  const partAt = (x, z, not) => { let h = null; for (const e of at(pg, x, z)) if (e.q !== not && x > e.b[0] && x < e.b[2] && z > e.b[1] && z < e.b[3] && (!h || e.y1 > h.y1) && pipIn(x, z, e.P)) h = e; return h; };
  // the nearest street a wall looks onto: [distance, class, half width, name]
  const street = (x, z, nx, nz) => { let best = null; for (let a = 0; a < 2; a++) for (const s of at(roads, x + nx * a * 16, z + nz * a * 16)) { const ex = s[2] - s[0], ez = s[3] - s[1], l2 = ex * ex + ez * ez; if (!l2) continue; const t = Math.max(0, Math.min(1, ((x - s[0]) * ex + (z - s[1]) * ez) / l2)), dx = s[0] + ex * t - x, dz = s[1] + ez * t - z, dn = dx * nx + dz * nz, d = Math.hypot(dx, dz); if (dn <= 0 || dn < d * .7 || Math.abs(ex * nx + ez * nz) > Math.sqrt(l2) * .6 || d > (s[5] === 6 ? 26 : s[4] + 13)) continue; const sc = d + (s[5] === 5 ? 30 : 0); if (!best || sc < best[0]) best = [sc, s[5], s[4], s[6], d]; } return best; };
  const fronts = []; // street walls, for awnings, signs and balconies: {a, b, nx, nz, L, y, H, st, seed, col}
  // what one building looks like, from its seed unless a photograph says otherwise
  const recipe = (cx, cz, sid, seed, H, col) => {
    // Named meshes replace all sections, including the rooftop at 507 Gay.
    // Seeds can recur in other neighbourhoods.
    if ((seed === 712 && Math.hypot(cx + 705, cz - 858) < 52) ||
        (seed === 449 && Math.hypot(cx + 87, cz + 473) < 28) ||
        (seed === 896 && Math.hypot(cx - 190, cz + 228) < 31)) return { skip: 1 };
    const r = rng(seed * 7919 + 13); for (let i = 0; i < 3; i++) r(); if (sid === 1 && H < 26 && cz < -540 && cx > -80 && cx < 460 && r() < .85) { sid = 0; col = lin(['#83402f', '#9c4d38', '#8e4b3b', '#a75b41'][(r() * 4) | 0]); } // the Old City is brick
    const o = { st: sid, w: 0, top: 0, pier: 0, band: 0, sash: 0, c: 3, col, trim: TRIM[(r() * TRIM.length) | 0], side: SIDE[(r() * SIDE.length) | 0] }, a = r();
    if (sid < 2) { o.w = a < .24 ? 0 : a < .46 ? 1 : a < .6 ? 2 : a < .7 ? 3 : a < .82 ? 4 : a < .9 ? 5 : 6; if (H > 30) o.w = [0, 1, 6, 7][(r() * 4) | 0]; o.top = r() < .25 ? 2 : r() < .3 ? 1 : 0; o.pier = r() < .45 ? 1 : 0; o.band = (r() * 4) | 0; o.sash = (r() * 4) | 0; o.c = H < 6 ? 3 : [0, 0, 1, 1, 2, 2, 3][(r() * 7) | 0]; if (sid === 0 && cx > -330 && r() < .3 && H < 24) { o.col = PAINT[(r() * PAINT.length) | 0]; o.pt = 1; } else { const k = .82 + r() * .4, g = r() * .3, l = (o.col[0] + o.col[1] + o.col[2]) / 3; const hue = sid === 0 ? KILN[(r() * KILN.length) | 0] : KILN[0]; o.col = o.col.map((v, i) => (v + (l - v) * g) * k * (i === 2 ? .92 + r() * .2 : 1) * hue[i]); } if (r() < .4) o.trim = (sid === 0 ? fired(o.col) : o.col).map(v => Math.min(1, v * 1.2 + .015)); }
    else if (sid === 2) o.w = [0, 1, 2, 3, 4, 5][(r() * 6) | 0];
    let kn = null, bd = 1; o.kn = 0; for (const [x, z, k] of KNOWN) { if (H < k.over) continue; const d = Math.hypot(x - cx, z - cz) / (k.r || 9); if (d < bd) { bd = d; kn = k; } } if (kn) { o.kn = 1; for (const n in kn) o[n] = n === 'col' || n === 'trim' || n === 'side' || n === 'cor' ? lin(kn[n]) : kn[n]; o.pt = kn.side ? 1 : 0; }
    o.code = o.w + 8 * o.top + 32 * o.pier + 64 * o.band + 256 * o.sash + 2048 * (o.gt | 0); return o;
  };
  return { partAt, street, fronts, blanks: [], recipe, PROF, parts };
}
// sweep a profile along one wall, capped at both ends; brackets under the deep one
export function cornice(t, seed, a, b, nx, nz, y, prof, col, brk, e0 = 0, e1 = 0, sc = 1) { if (sc !== 1) prof = prof.map(([d, h]) => [d * sc, h * sc]);
  const L = Math.hypot(b.x - a.x, b.y - a.y), dx = (b.x - a.x) / L, dz = (b.y - a.y) / L, A = { x: a.x - dx * e0, y: a.y - dz * e0 }, B = { x: b.x + dx * e1, y: b.y + dz * e1 };
  let o = t; const V = (p, d, h, n) => { o.p.push(p.x + nx * d, y + h, p.y + nz * d); o.n.push(...n); o.c.push(...col); o.w.push(0, 0, 1, 1); o.s.push(23, seed, 0, 0); };
  const tri = (q, n) => { const X = q.map(([p, d, h]) => [p.x + nx * d, y + h, p.y + nz * d]), e = [0, 1, 2].map(i => X[1][i] - X[0][i]), f = [0, 1, 2].map(i => X[2][i] - X[0][i]); if ((e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2] < 0) q = [q[0], q[2], q[1]]; for (const [p, d, h] of q) V(p, d, h, n); };
  for (let i = 0; i + 1 < prof.length; i++) { const [d0, h0] = prof[i], [d1, h1] = prof[i + 1], l = Math.hypot(d1 - d0, h1 - h0) || 1, f = (h1 - h0) / l, u = -(d1 - d0) / l, n = [nx * f, u, nz * f]; V(A, d0, h0, n); V(A, d1, h1, n); V(B, d0, h0, n); V(B, d0, h0, n); V(A, d1, h1, n); V(B, d1, h1, n); }
  for (const [p, s] of [[A, -1], [B, 1]]) { const n = [dx * s, 0, dz * s]; for (let i = 1; i + 1 < prof.length; i++) { tri([[0, prof[0][1]], prof[i], prof[i + 1]].map(([d, h]) => [p, d, h]), n); } }
  if (brk) { o = t.x || t; const n = Math.max(1, Math.round(L / brk)); for (let i = 0; i <= n; i++) { const m = Math.min(Math.max(L * i / n, .16), L - .16), w = .11 * sc, c = { x: a.x + dx * m, y: a.y + dz * m }, l = { x: c.x - dx * w, y: c.y - dz * w }, r = { x: c.x + dx * w, y: c.y + dz * w }, F = (P, N) => { P = P.map(([p, d, h]) => [p, d * sc, h * sc]); tri(P.slice(0, 3), N); tri(P.slice(3), N); }; F([[l, .12, -1.2], [l, .46, -.52], [r, .12, -1.2], [r, .12, -1.2], [l, .46, -.52], [r, .46, -.52]], [nx * .9, -.44, nz * .9]); F([[l, .04, -1.2], [l, .04, -.52], [l, .46, -.52], [l, .04, -1.2], [l, .46, -.52], [l, .12, -1.2]], [-dx, 0, -dz]); F([[r, .04, -.52], [r, .04, -1.2], [r, .46, -.52], [r, .46, -.52], [r, .04, -1.2], [r, .12, -1.2]], [dx, 0, dz]); } }
}
