import { estabrookPaint, estabrookPavement } from './estabrook.js';
import { highlandClear, highlandFrame, highlandProfile } from './highlandCurbs.js';
import { mimosaKerb, mimosaLines, mimosaPoint, mimosaWalk } from './mimosaRoad.js';
import { cooperRibbon } from './cooper.js';
import { circleParkPaint } from './circlePark.js';
import { floridaPaint } from './floridaStreet.js';
import { hillCrosswalks } from './hillApproach.js';
import { neylandEast, medianStart, medianEnd, neylandMedianPaint, stadiumMedianPaint } from './neylandMedian.js';
import { grandRibbons, grandRibbon, grandPaint, grandExit, grandExitPoint } from './grandRamps.js';
import { callawayPaint, hasCallaway } from './callawayRamp.js';
import { gantryRibbon } from './i40.js';
import { forkPaint, forkRibbon } from './blackstockFork.js';
import { interstatePaint } from './interstateSign.js';
import { parkwayPaint, terrainTriangles } from './parkwayBend.js';
import { parkwayShoulder } from './parkwayWall.js';
import { summitRampPaint, summitRampPavement } from './summitRamp.js';
import { summitApproachPavement, summitBridgePaint, summitEast, summitSpan } from './summitBridge.js';
import { coliseumLane, coliseumPaint } from './coliseumLanes.js';
import { neylandGores } from './neylandGores.js';
import { parkwayTrack } from './parkwayTrack.js';
import { henleyLawn } from './henleyLawn.js';
import { henleyGores } from './henleyGores.js';
import { regasPaint, regasStall } from './regasSite.js';
import { U as depotAxis, depotPath, depotParking, terminalPoint } from './terminalPlan.js';
import { jacksonLotPaint, jacksonStall } from './jacksonLot.js';
import { broadwayLanes } from './broadwayLanes.js';
import { nelsonPaint } from './nelsonRefuge.js';
import { summitPaint } from './eastSummit.js';
import { campusPaint, campusCrossing } from './cumberland.js';
import { drawDriveways, drivewayShader, openings } from './driveways.js';
import { coverShader, drawCovers } from './covers.js';
import { crossingPath, drawCrossing, hallBridgePaint, measuredPaint, junctionPavers, sherrodStops, sevierPaint, painted as marked, reach, LOOK } from './crossings.js';
import { arrows, arrowRoads, arrowShape, parseArrows } from './arrows.js';
import { neylandStops } from './neylandCrossing.js';
import { sherrodGrass } from './sherrodIsland.js';
import { riverfrontApron, riverfrontParkingLines } from './riverfrontParking.js';
import { fifthPaint } from './fifth.js';
import { marionPaint, blackstockCrossing } from './marion.js';
import { councilPaint } from './councilPlace.js';
import { muroranPaint } from './muroran.js';
import { isGayBridge } from './bridge.js';
import { gayWalk, sevierJunction, southApproach, southApproachPaint } from './sevierJunction.js';
import { laneLayout, laneMiddle, packMarks, preservationPaint, sideLanes, streetMarks } from './stripes.js';
import { dividers, medianPaint } from './medians.js';
// The ground and the flat roofs. The land maps say what each patch is made of; scanned materials and a lot of wear do the rest.
// The aerial photo was only ever evidence for those maps: nothing here samples it.
import * as T from 'three';
import { U, patch, clamp } from './common.js';
import { courtPaint } from './ballCourts.js';
import { narrowed, sidewalkShader } from './curbs.js';
import { joinLand, numberSidewalks } from './groundMaps.js';
import { pavingShader } from './sidewalks.js';
import { jacksonPaint } from './jacksonCrossing.js';
import { outsideZone } from './depotPlan.js';
import { HALF } from './world.js';
const NL = 11, PX = 512;    // layers: 0 worn asphalt from above, 1 cracked asphalt, 2 fine concrete, 3 brick, 4 grass, 5 dry grass, 6 leaf litter, 7 stones, 8 gravel, 9 shingles, 10 bark

// Distance out from the Southern Depot curb. The driveway and the
// intersection beyond the ends keep their mapped edges.
const depotApron = `
float depotApron(vec2 w){
 if(w.x< -102. || w.x> -10. || w.y< -880. || w.y> -805.) return -1.;
 vec2 axis=vec2(${depotAxis}), d=w-vec2(0.,-800.);
 float u=dot(d,axis);
 if(u<${depotPath.start} || u>${depotPath.end}) return -1.;
 return ${depotPath.curb}-dot(d,vec2(-axis.y,axis.x));
}`;
export const LAND = `${sidewalkShader}
${depotApron}
uniform sampler2D tK,tL,tI,tS,tT,uLamp; uniform highp sampler2DArray tM,tN;
vec2 gX,gY,gN; float gD,gR,gW,gK=0.;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
vec3 lampAt(vec2 w){ return texture2D(uLamp,(w+1024.)/2048.).rgb; }
void setW(vec2 w){ gX=dFdx(w); gY=dFdy(w); gW=max(length(gX),length(gY)); gD=1.-smoothstep(.05,.4,gW); gN=vec2(0.); gR=.9; }
// one scanned material, laid twice at different turns and sizes so that it never visibly repeats. Average brightness 1.
vec3 mt(float l,vec2 p,float s,float bump){ const mat2 R=mat2(.83,.5578,-.5578,.83); vec2 a=p/s, q=R*p/(s*2.31)+.37; vec2 ax=gX/s, ay=gY/s, bx=R*gX/(s*2.31), by=R*gY/(s*2.31); float k=smoothstep(.32,.68,vn(p*.45/s+l*7.3));
 // a layer that would not show is not read: these reads are most of what the ground costs
 vec3 c=vec3(0.); vec2 n=vec2(0.); bool nb=gD>.02&&bump>0.; if(k<1.){ c=textureGrad(tM,vec3(a,l),ax,ay).rgb*(1.-k); if(nb) n=textureGrad(tN,vec3(a,l),ax,ay).xy*(1.-k); } if(k>0.){ c+=textureGrad(tM,vec3(q,l),bx,by).rgb*k; if(nb) n+=textureGrad(tN,vec3(q,l),bx,by).xy*k; } if(nb) gN+=(n-.5)*bump*gD; return c*4.545; }
// bricks keep one size: a second layer at another scale reads as giant bricks
vec3 mb(vec2 p,float s,float bump){ vec2 a=p/s, ax=gX/s, ay=gY/s; if(gD>.02) gN+=(textureGrad(tN,vec3(a,3.),ax,ay).xy-.5)*bump*gD; return textureGrad(tM,vec3(a,3.),ax,ay).rgb*4.545*(.78+.44*vn(p*.55))*(.9+.2*vn(p*2.7+5.)); }
float seam(float x,float w){ float f=abs(fract(x)-.5); float e=fwidth(x); return smoothstep(.5-w-e,.5-w*.3,f)*clamp(w*2.5/max(e,1e-4),0.,1.); }
float cell(vec2 i,float s){ return mix(.5,h21(i+.5),1.-smoothstep(.25,1.1,gW/s)); }
vec3 slabs(vec2 w,vec2 q,float s,vec3 tone){ vec2 i=floor(q/s); float h=cell(i,s); bool split=h>.9&&gD>0.; need[0]=vec3(w*.19,5.); need[1]=vec3(w*.7+13.,5.); need[2]=vec3(w*.55+h*30.,5.); noises(split?3:2); float g=got[0]; vec3 c=mt(2.,w,3.6,.5)*tone*(.82+.3*h)*(.74+.46*g); c=mix(c,c*vec3(1.16,1.13,1.08),step(.93,h)*.8); c=mix(c,c*vec3(.72,.7,.68),smoothstep(.62,.8,got[1])*.5);
 if(split) c*=1.-.45*gD*(1.-smoothstep(.0,.008+gW*.4,abs(got[2]-.47))); float j=max(seam(q.x/s,.012),seam(q.y/s,.012)); gR=.86; return c*(1.-.5*j); }
vec3 tar(vec2 w,vec2 q,vec3 tone){ float a=fbm(w*.045), b=vn(w*.013+4.); vec3 c=mt(2.,w,2.3,.9); float ck=smoothstep(.46,.6,a)*.9; if(ck>0.) c=mix(c,mt(1.,q,3.4,1.1),ck); vec3 m=mt(0.,q,15.,0.); c*=tone*mix(vec3(1.),m,.5)*(.7+.75*b)*(.86+.28*fbm(w*.6)); gR=.86+.1*a; return c; }
float sgD(vec2 p,vec2 a,vec2 b){ p-=a; b-=a; return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.)); }
// A scanned material costs a compiler as much as five patches of noise, so where several are laid, or one of several, mt() is called from one place
const vec3 LAWN[4]=vec3[4](vec3(4.,2.4,1.6),vec3(5.,2.,1.4),vec3(8.,2.2,1.),vec3(6.,2.6,1.5));
const vec3 LAWN_TONE[4]=vec3[4](vec3(.112,.168,.074),vec3(.27,.258,.158),vec3(.24,.195,.125),vec3(.23,.145,.062));
vec3 lawn(vec2 w,vec2 q,float sk,vec3 S){ bool bare=sk>2.5&&sk<3.5; need[0]=vec3(w*.11,5.); need[1]=vec3(w*.9+3.,5.); need[2]=vec3(w*.5+21.,5.); need[3]=vec3(w*3.1,1.); need[4]=vec3(w*8.,1.); need[5]=vec3(w*23.,1.); need[6]=vec3(w*.33+9.,5.); need[7]=vec3(w*2.3,1.); noises(bare?8:6); float f=got[0], g=got[1]; float dry=clamp(.88-S.b*1.35+(f-.5)*1.5,0.,1.); if(bare) dry=clamp(dry+.3,0.,1.); if(sk>3.5) dry*=.25;
 float gv=0.; if(bare) gv=smoothstep(.5,.95,got[6]+.22*got[7])*.45;
 float lf=smoothstep(.74,1.4,got[2]*.9+.3*got[3]+S.g*.55); if(sk>1.5&&sk<2.5) lf=max(lf,.72); float lv=mix(.62,smoothstep(.38,.58,got[4]+.25*got[5]-.12),gD); lv*=lf*.75;
 // green grass and dry grass, then bare gravel and leaves over them
 vec4 amount=vec4(1.-dry,dry,gv,lv); vec3 c=vec3(0.); for(int i=0;i<4;i++){ if(amount[i]>0.){ vec3 m=mt(LAWN[i].x,w,LAWN[i].y,LAWN[i].z)*LAWN_TONE[i]; c=i<2?c+m*amount[i]:mix(c,m,amount[i]); } if(i==1){ c*=.72+.56*g; if(sk>3.5) c*=.9+.2*smoothstep(-.1,.1,sin(q.x*.62)); } }
 gR=.98; return c; }
${henleyLawn}
${parkwayTrack}
${courtPaint}
${pavingShader}
vec3 toneAt(vec2 w){ return texture2D(tT,(w+(vec2(vn(w*.9),vn(w*.9+31.))-.5)*1.3+1024.)/2048.).rgb*2.; } // how light this stretch of paving is, against the average for its kind
${mimosaKerb}
vec3 land(vec2 w){ setW(w); vec2 uv=(w+1024.)/2048.; vec3 Tn=toneAt(w); vec3 L=(vec3(texture2D(tK,uv).r,texture2D(tL,uv).gb)*255.-128.)*(3./127.); vec3 S=texture2D(tS,uv).rgb; vec3 I=texelFetch(tI,ivec2(clamp(uv+(vec2(vn(w*2.6),vn(w*2.6+31.))-.5)*.0011,0.,.9999)*2048.),0).rgb; float sX=(texture2D(tI,uv).r*255.-128.)*(6./127.);
 // loose ground meets in a ragged line; between pavings the edge is the one most of the four nearest cells agree on, which runs straight
 { vec2 tp=clamp(uv,.0005,.9995)*2048.-.5, f=fract(tp); ivec2 t0=ivec2(tp); vec3 a=texelFetch(tI,t0,0).rgb, b=texelFetch(tI,t0+ivec2(1,0),0).rgb, e=texelFetch(tI,t0+ivec2(0,1),0).rgb, d=texelFetch(tI,t0+ivec2(1,1),0).rgb; vec4 k=mod(floor(vec4(a.g,b.g,e.g,d.g)*255.+.5),16.), wt=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y), sc=vec4(dot(wt,vec4(equal(k,k.xxxx))),dot(wt,vec4(equal(k,k.yyyy))),dot(wt,vec4(equal(k,k.zzzz))),dot(wt,vec4(equal(k,k.wwww))));
  float bs=max(max(sc.x,sc.y),max(sc.z,sc.w)); vec4 q4=vec4(a,k.x); if(sc.y>=bs) q4=vec4(b,k.y); if(sc.z>=bs) q4=vec4(e,k.z); if(sc.w>=bs) q4=vec4(d,k.w); float jk=mod(floor(I.g*255.+.5),16.); bool pa=q4.w>.5&&q4.w<2.5||q4.w>4.5&&q4.w<5.5||q4.w>7.5&&q4.w<8.5, pb=jk>.5&&jk<2.5||jk>4.5&&jk<5.5||jk>7.5&&jk<8.5; if(pa||pb) I=q4.xyz; }
 float id=floor(I.g*255.+.5), kd=mod(id,16.), sk=floor(id/16.), an=I.b*3.2044; float cs=cos(an), sn=sin(an); vec2 q=vec2(cs*w.x+sn*w.y,-sn*w.x+cs*w.y);
 // The former lots on Depot Avenue, now a building site. Even out the
 // baked roof shadow round the ground that depotSite.js draws.
 if(w.x>15. && w.x<175. && w.y< -848.){
   vec2 d=w-vec2(95.,-925.);
   vec2 lot=vec2(dot(d,vec2(.79016,-.61291)),dot(d,vec2(.61291,.79016)));
   if(abs(lot.x+2.75)<74.5 && abs(lot.y-4.)<27.4){
     L.g=3.; L.b=-9.;
     kd=0.; sX=-3.; S=vec3(.96,.0,.55);
   }
 }
 // The small lawn inside the Gay corner and the planting islands at
 // the head and foot of the parking aisle off Common Avenue.
 if(w.x<58. && w.x> -156. && w.y> -1007. && w.y< -794.){
   vec2 rel=w-vec2(-62.273,-879.338);
   vec2 block=vec2(dot(rel,vec2(-.78622,.61795)),dot(rel,vec2(-.61795,-.78622)));
   vec2 bed=abs(block-vec2(66.4,-3.1))-vec2(4.2,9.6);
   float grass=1.05-length(max(bed,vec2(0.)))-min(max(bed.x,bed.y),0.);
   for(int i=0;i<2;i++){
     vec2 end=abs(block-vec2(21.7,i==0?30.95:69.84))-vec2(1.66,.13);
     grass=max(grass,.83-length(max(end,vec2(0.))));
   }
   // Planted ends and middle of the row behind the alley shops.
   for(int i=0;i<3;i++){
     vec2 p=abs(block-vec2(28.4,38.8+15.4*float(i)))-vec2(1.65,.24);
     grass=max(grass,1.04-length(max(p,vec2(0.))));
   }
   // The asphalt ends at the through sidewalk on Magnolia. Preserve
   // the narrow paved walk beside the restaurant and the planted ends.
   vec2 commonLot=vec2(13.9,21.45)-abs(block-vec2(23.1,49.65));
   vec2 west=vec2(12.3,21.9)-abs(block-vec2(-91.2,47.1));
   float lot=max(min(commonLot.x,commonLot.y),min(west.x,west.y));
   if(lot>-.3){
     L.g=max(L.g,lot);
     sX=min(sX,-lot);
     Tn=mix(Tn,vec3(.72),.68*smoothstep(-.3,.3,lot));
   }
   // Round bed in the parking area and the tapered grass bank above
   // the station walk. Leave the landing and its two drives paved.
   grass=max(grass,8.4-length((block-vec2(-81.7,-69.7))*vec2(.91,1.13)));
   if(block.x> -71. && block.x<66. && block.y< -39. && block.y> -51.){
     float bank=block.y+44.8+.009*block.x;
     float ends=min(66.-block.x,abs(block.x+34.6)-5.);
     L.b=min(ends,bank);
   }
   if(grass>-.48){ L.b=max(L.b,grass); sk=0.; sX=-3.; S.b=max(.59,S.b); }
 }
 // The sidewalk of the street here, by the same vote. Its direction is that of
 // the street, not of the building beside it.
 int pave=0; vec2 pq=q; { vec2 tp=clamp(uv,.0005,.9995)*2048.-.5, f=fract(tp); ivec2 t0=ivec2(tp); vec2 a=texelFetch(tI,t0,0).ba, b=texelFetch(tI,t0+ivec2(1,0),0).ba, e=texelFetch(tI,t0+ivec2(0,1),0).ba, d=texelFetch(tI,t0+ivec2(1,1),0).ba;
  vec4 k=floor(vec4(a.y,b.y,e.y,d.y)*255.+.5), wt=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y), v=vec4(dot(wt,vec4(equal(k,k.xxxx))),dot(wt,vec4(equal(k,k.yyyy))),dot(wt,vec4(equal(k,k.zzzz))),dot(wt,vec4(equal(k,k.wwww))));
  float bs=max(max(v.x,v.y),max(v.z,v.w)), u=a.x, id=k.x; if(v.y>=bs){ u=b.x; id=k.y; } if(v.z>=bs){ u=e.x; id=k.z; } if(v.w>=bs){ u=d.x; id=k.w; }
  if(id>.5){ pave=int(id+.5); u*=3.2044; pq=vec2(cos(u)*w.x+sin(u)*w.y,-sin(u)*w.x+cos(u)*w.y); } }
 vec2 mu=vec2(dot(w-vec2(78.,-326.),vec2(.41,.912)),dot(w-vec2(78.,-326.),vec2(.912,-.41))); bool mk=mu.x>-58.&&mu.x<111.&&abs(mu.y)<(mu.x<-31.?22.:33.)&&L.r<0.;
 if(mk){ L.g=-3.; kd=2.; sX=3.; if(mu.x>62.){ vec2 e=abs(mu-vec2(85.6,-11.))-vec2(19.4,8.4)+5.; L.b=5.-length(max(e,0.))-min(max(e.x,e.y),0.); sk=mu.y>-9.3+1.5*sin((mu.x-58.)*.085)?1.:0.; S=vec3(.5,.12,.68-.3*smoothstep(.5,.8,vn(w*.6))); } if(L.b>-.02) sX=min(sX,-L.b*4.); }
 // The Tickle lawn ends at the outer retaining wall. The narrow
 // planting strip above the concrete faces is part of the terrace mesh.
 if(w.x>-270.&&w.x<-220.&&w.y>799.&&w.y<830.){
   vec2 p=w-vec2(-247.06,803.65);
   if(length(p)>15.9&&p.y>-.14*p.x){
     L.b=-3.; L.g=3.; kd=0.; sX=-3.;
   }
 }
 // The surveyed curb is concentric with the planting bed. The mapped
 // center line is 1.35 m north of it and omits the wider outer lane.
 if(w.x<-260.&&w.x>-298.&&w.y>10.&&w.y<62.){
   float r=distance(w,vec2(-278.94,42.98));
   if(r<18.) L.r=max(L.r,min(r-6.1,17.04-r));
   // The east curb of the approach curves back to the circular apron.
   if(w.y<28.){
     float z=w.y-16., x=-277.41+z*(.23+.0314*z)-w.x;
     L.r=max(L.r,min(min(x,7.-x),min(w.y-13.,26.-w.y)));
   }
 }
 // Supersede the two displaced 1 m pitch masks west of Hall of Fame Drive.
 vec2 court = vec2(0.); float pad = -100.;
 if(w.x>502. && w.x<590. && w.y>-563. && w.y<-430.){
   court=courtFrame(w);
   pad=courtPad(court);
   float path=courtWalk(court);
   // The raster stores the nearest material even well outside its
   // footprint. Only erase the old green pitch within the mask.
   if(kd==5. && sX>-.5){ kd=0.; L.b=3.; sX=-3.; }
   if(pad>-.5){ kd=5.; sX=pad; L.b=-pad; L.g=-3.; }
   if(path>-.3) { L.b=min(L.b,-path); L.g=min(L.g,-path); }
 }
 // Old courthouse lawn. The trees hide the grass in the aerial.
 // Leave the walk under the tower open between the two gateposts.
 if(w.x>310. && w.x<400. && w.y>114. && w.y<180.){
   vec2 t=mat2(.914714,.404103,-.404103,.914714)*(w-vec2(352.,184.8));
   float d=min(min(t.x+20.62,39.46-t.x),min(t.y+42.38,-24.-t.y));
   d=min(d,abs(t.x+.36)-1.4);
   if(d>0.){ L=vec3(-3.,-3.,d); sk=4.; sX=-3.; kd=0.; }
 }
 ${sherrodGrass}
 ${riverfrontApron}
 // The 2025 aerial shows a short slip lane at Willow with a small
 // triangular splitter. The earlier diagonal extended into the grass.
 if(w.x>541.&&w.x<618.&&w.y> -851.&&w.y< -785.){
   vec2 p=w-vec2(590.2,-781.55);
   float u=dot(p,vec2(.991477,-.13028)), v=dot(p,vec2(.13028,.991477));
   vec2 t=vec2(u,v);
   if(u> -37.&&u< -3.&&v< -9.6&&v> -52.){
     float verge=min(-v-9.6,25.4+.45*(u+28.)+v);
     verge=min(verge,22.4-length(max(vec2(0.),t-vec2(-26.7,-31.9))));
     verge=min(verge,u+36.2);
     if(verge>0.){ L=vec3(-verge,-3.,verge); sk=4.; sX=-3.; kd=0.; }
     else if(u< -5.&&u> -31.&&v< -17.&&v> -49.){
       L=vec3(-3.,3.,-3.); sX=-3.; kd=0.;
     }
     float turn=2.33-sgD(t,vec2(-3.05,-20.24),vec2(-13.82,-10.16));
     if(turn>0.) L=vec3(turn,-3.,-turn);
   }
   // Stop the old road paint and continue the actual main approach.
   float willow=4.92-sgD(t,vec2(.18,-10.),vec2(1.1,-39.));
   if(willow>0.) L=vec3(willow,-3.,-willow);
 }
 // The campus side of Cumberland widens at both turn pockets.
 // Measurements share the James Agee origin used for the line work.
 if(w.x > -861. && w.x < -606. && w.y > 434. && w.y < 567.){
   vec2 d=w-vec2(-745.1,502.5);
   vec2 p=mat2(.933788,.357827,-.357827,.933788)*d;
   float z=p.x<0.?12.45-.021*p.x:11.45-.025*p.x;
   // The south curb widens earlier opposite the turn lane at 16th.
   float start=-100.-23.*smoothstep(6.,10.,p.y);
   float road=min(min(z-p.y,p.y+6.02+.023*p.x), min(p.x-start,140.-p.x));
   float blend=smoothstep(start,-84.,p.x)*(1.-smoothstep(132.,140.,p.x));
   L.r=mix(L.r,max(L.r,min(road,2.9)),blend);
 }
 // Henley at Main. The measured raised island in methodist.js
 // replaces the strip in the 1 m raster between the carriageways.
 if(abs(w.x)<31. && w.y>288. && w.y<365.){
   vec2 d=w-vec2(-19.5,356.);
   vec2 p=mat2(.912681,.408683,-.408683,.912681)*d;
   L.r=max(L.r,min(5.-abs(p.x-32.5),36.-abs(p.y+19.)));
 }
 ${estabrookPavement}
 ${summitRampPavement}
 ${summitApproachPavement}
 L.r=mimosaKerb(w,L.r);
 ${mimosaWalk}
 L.r=min(L.r,-walkDepth(w)); L.g=min(L.g,-sidewalk(w));
 // At Krutch Park the alley runs in under the edge of the bed beside it,
 // and the parking lot under the grass at the foot of the wall.
 // Otherwise chips of the pale walk show in the gaps.
 if(w.x>143. && w.x<200. && w.y> -226. && w.y< -149.) {
   vec2 p=mat2(.911862,.410497,-.410497,.911862)*(w-vec2(100.,-223.));
   if(p.x>56.8 && p.x<60. && p.y>77.6 && p.y<105.5) L.g=max(L.g,.5);
   if(p.x>38. && p.x<59. && p.y>55. && p.y<61.6) L.g=max(L.g,.5);
   if(p.x>57. && p.x<59. && p.y>61. && p.y<67.8) L.g=max(L.g,.5);
   if(p.x>37.5 && p.x<41. && p.y>24. && p.y<56.) L.g=max(L.g,.5);
   if(p.x>40. && p.x<45.5 && p.y>18. && p.y<25.5) L.g=max(L.g,.5);
 }
 // The raised Jackson sidewalks replace the raster curb. Carry the
 // asphalt a little way beneath them, including under the east return.
 if(w.x>192. && w.x<230. && w.y> -876. && w.y< -826.) {
   vec2 j=mat2(.783822,.620986,-.620986,.783822)*(w-vec2(207.4,-855.6));
   float along=dot(j,vec2(-.38802,.92165)), across=dot(j,vec2(.92165,.38802));
   float street=min(5.35-abs(j.y),min(j.x+12.,20.-j.x));
   float south=min(4.42-abs(across-2.3),min(along-1.5,29.-along));
   float north=min(4.18-abs(across-.59),min(-along-3.,14.-abs(along)));
   L.r=max(L.r,max(street,max(north,south)));
 }
 // Paving continues below the open canopy on East Summit Hill.
 if(w.x>506.&&w.x<555.&&w.y> -810.&&w.y< -781.){
   vec2 d=w-vec2(514.,-798.2);
   float u=dot(d,vec2(.982936,-.183947)), v=dot(d,vec2(.183947,.982936));
   if(abs(u-16.8)<20.&&abs(v-5.36)<7.66){ L.gb=vec2(3.,-3.); sX=-3.; kd=0.; }
 }
 // Truck yard on the south bank. The pale apron follows the tree
 // row, with a wider strip of scrub at its northeast end.
 if(w.x>690. && w.x<761. && w.y>476. && w.y<539.){
   float along=w.x-721.;
   float inland=w.y-500.+.79*along;
   float verge=3.+smoothstep(1.,14.,along)+4.*smoothstep(12.,22.,along);
   float yard=min(min(w.x-690.,761.-w.x),min(inland-verge,537.-w.y));
   if(yard>-.3){
     L.g=max(L.g,yard); L.b=min(L.b,-yard); sX=min(sX,-yard);
     Tn=mix(Tn,vec3(1.21,1.19,1.16),.86*smoothstep(-.3,1.,yard));
   }
 }
 // The Vision parking lot continues through both gaps in the lot mask.
 if(w.x>878.&&w.x<962.&&w.y> -123.&&w.y< -12.){
   vec2 p=w-vec2(929.,-60.);
   float v=dot(p,vec2(.493757,.8696)), u=dot(p,vec2(.8696,-.493757))-.011*v;
   float edge=min(min(u+19.7,14.6-u),min(v+63.4,36.7-v));
   float west=min(min(u+27.6,-19.-u),min(v+4.,36.7-v));
   if(max(edge,west)>0.){ L.gb=vec2(3.,-3.); sX=-3.; kd=0.; }
 }
 // West parking stalls at South Bell. The generic paving mask
 // clips the head of the angled row and the short turnaround.
 if(w.x>941.9&&w.x<992.&&w.y> -1018.&&w.y< -961.){
   vec2 p=w-vec2(953.43,-982.87);
   float u=dot(p,vec2(.785,.619)), v=dot(p,vec2(.619,-.785));
   float edge=u+.47+.10*max(0.,v-28.)-1.55*max(0.,v-38.35)+.86*max(0.,v-40.25);
   bool stalls=edge>0.&&u<18.5&&v> -2.8&&v<44.;
   bool west=w.x<955.&&w.y> -975.8&&w.y< -969.6;
   if(stalls||west){ L.gb=vec2(3.,-3.); sX=-3.; kd=0.; }
   // A straight grass verge turns the corner at the last stall.
   if(u> -5.&&v<22.&&v> -7.&&w.y< -975.8&&
      (u<-.47||(v< -2.8&&u<4.1))){
     L.gb=vec2(-3.,3.); sX=-3.; kd=0.;
   }
   // The outer row breaks at a planted island with a rounded nose.
   float bed=1.25-length(vec2(max(0.,u-4.05),v-26.13));
   if(u>-.55&&bed>-.24){ L.gb=vec2(-bed-.18,bed); sk=4.; sX=-3.; kd=0.; }
 }
 // South Bell service court. The western spur wraps a triangular
 // verge, then ends in a square bay opposite the two short rows.
 if(w.x>946.&&w.x<968.2&&w.y> -979.&&w.y< -955.5){
   vec2 a=w-vec2(949.,-970.);
   if(a.y>.4){
     float corner=min(5.3,1.45+1.24*(a.y-.4));
     float left=a.y<4.35?corner:(a.y<10.2?.32:5.05);
     bool lawn=a.x<left||(a.y>8.65&&a.x>13.4)||a.y>13.35;
     // The pale paving at the southeast corner interrupts the bed.
     bool paved=a.x>15.6&&a.x<18.35&&a.y>9.&&a.y<12.2&&a.x+a.y>27.2;
     L.gb=paved?vec2(-3.):(lawn?vec2(-3.,3.):vec2(3.,-3.));
     sX=-3.; kd=0.;
   }else{
     // A curved walk rounds the bed north of the east stalls.
     float walk=max(14.1-.31*(a.y+.75),11.65-.79*a.y)+1.05*max(0.,a.y+.65);
     if(a.x>walk){
       float green=min(min(a.y+4.,-.32-a.y),min(18.25-a.x,a.x-15.85+.31*(a.y+.75)));
       L.gb=vec2(-3.,green); sX=-3.; kd=0.;
     }
   }
 }
 // The western rows north of Grand Avenue continue under the ramp.
 // Keep the grass beyond the tip of the lot at the north end.
 if(w.x> -666.6 && w.x< -655. && w.y> -422. && w.y< -337.){
   L.gb=vec2(3.,-3.); sX=-3.; kd=0.;
 }
 // Asphalt continues beneath the stadium ramp. Its shadow and deck
 // obscured this part of the lot in the October 2025 aerial.
 if(w.y>944.&&w.x<-345.&&w.x>-430.){
   vec2 p=w-vec2(-388.,959.);
   float west=dot(p,vec2(.852,.524)), north=dot(p,vec2(.302,.953));
   float east=dot(vec2(41.,-13.)-p,vec2(.907,.422));
   float edge=min(min(west,north),min(east,dot(vec2(14.,45.)-p,vec2(.69,.724))));
   if(edge>0.){ L.gb=vec2(3.,-3.); sX=-3.; kd=0.; }
 }
 // The track fan under Gay has continuous ballast out to the edge
 // of the Jackson sheds. Stop before the paved crossing by Central.
 if(w.x> -73.&&w.x<123.&&w.y< -713.&&w.y> -881.){
   vec2 p=w-vec2(-42.,-735.);
   float along=dot(p,vec2(.785,-.62)), across=dot(p,vec2(.62,.785));
   float edge=min(min(along+17.,185.-along),min(across+18.2,12.1+.012*along-across));
   if(edge>0.){ L=vec3(-3.); kd=4.; sX=max(sX,edge); }
 }
 // Every street with a paving of its own keeps its walk in front of the
 // parking lots, whose mapped edges run out to the curb.
 float walkO=-L.r;
 // The curb map stops counting at 3 m. Gay Street's panels and lots need
 // the distance beyond that, so take it from the center line.
 if(walkO>1.5&&w.x>-30.&&w.x<440.&&w.y>-700.&&w.y<215.){ float gd=min(min(min(sgD(w,vec2(-6.,-680.),vec2(73.,-577.)),sgD(w,vec2(73.,-577.),vec2(108.,-499.))),min(sgD(w,vec2(108.,-499.),vec2(214.,-261.)),sgD(w,vec2(214.,-261.),vec2(379.,113.)))),sgD(w,vec2(379.,113.),vec2(421.,208.)));
  if(gd<18.) walkO=mix(walkO,max(walkO,gd-6.5),smoothstep(1.5,2.9,walkO)); }
 if(pave>0&&!mk){ float reach=PV_D[pave].y; if(walkO>-.02&&reach>0.) L.g=min(L.g,-L.r<2.99||walkO>3.?walkO-reach:9.);
  if(PV_D[pave].z>.5&&kd<2.5&&sX>-1.) sX=min(sX,-1.); }
 // Keep the asphalt continuous across the old raster curb and stop
 // the gutter at the modeled stone face beside the tree row.
 float apron=depotApron(w);
 if(apron>-.3 && apron<6.){
   L=vec3(min(apron,3.),-3.,-3.); kd=0.; sX=-3.; pave=0;
   // Replace the pale sidewalk tint in the parking lane, blending
   // back to the mapped asphalt tone out in the travel lane.
   Tn=mix(vec3(.43,.48,.54),Tn,smoothstep(${depotParking.width},6.,apron));
 }
 // The concrete apron on Williams reaches a dropped curb 6.55–7.09 m out
 // from Regas. Suppress the former gutter just inside the parking lane.
 if(w.x> -37. && w.x< -15. && w.y> -941. && w.y< -915.){
   vec2 rel=w-vec2(-10.3,-901.4);
   float along=dot(rel,vec2(-.61795,-.78622))-.75;
   float edge=dot(rel,vec2(.78622,-.61795))+.18024-6.55-clamp((120.-along/.3048)*.019,0.,.54);
   if(along>21.946 && along<39.624 && edge>-.2 && edge<3.8){
     float blend=smoothstep(0.,1.3,min(along-21.946,39.624-along))*(1.-smoothstep(2.,3.8,edge));
     L=mix(L,vec3(clamp(edge+.42,0.,3.),-3.,-3.),blend);
     Tn=mix(Tn,vec3(.47,.45,.47),blend);
     sX=mix(sX,-3.,blend);
   }
 }
 // The medians on Volunteer have planted beds, with a concrete
 // path between each pair of crossings at Circle Park Drive.
 if(w.x> -719. && w.x< -675. && w.y>920. && L.r<0.){
   float axis=w.y<950. ? -716.5+.81*(w.y-921.) : w.y<965. ? -693.+.56*(w.y-950.) :
              w.y<988. ? -684.59+.24*(w.y-965.) : -680.55-.3*(w.y-1009.);
   if((w.y<989. || w.y>1006.) && abs(w.x-axis)<4.8){
     float path=w.y<989. ? 981.15-.245*(w.x+683.32) : 1010.3+.265*(w.x+683.57);
     L.b=min(-L.r-.24,abs(w.y-path)-1.45);
     L.g=-3.; sk=1.; kd=0.; sX=-3.;
   }
 }
 // Carmichael has one-foot shoulders. The land mask still has the
 // original residential width, leaving pale slabs beside the asphalt.
 float carmichael=0.;
 if(w.x>795. && w.y>831. && w.y<938. && L.g<0. && pave==0 && sX<0.){
   vec2 a=vec2(801.4,836.9), b=vec2(837.3,908.6), c=vec2(943.,931.7);
   float d=min(sgD(w,a,b),min(sgD(w,b,c),sgD(w,c,vec2(1022.5,896.6))));
   // Follow the rounded join with Millers until its own curb takes over.
   d=min(d,length(w-b)-3.6);
   carmichael=1.-smoothstep(4.3,5.1,d);
   L.b=max(L.b,min(-L.r-.3048,4.9-d));
 }
 // Hall of Fame Drive. The flared approach surrounds a grass island.
 // Its edge follows the curb distance field, leaving a narrow rim.
 if(w.x>636. && w.x<645. && w.y> -382. && w.y< -370.){
   L.b=-L.r-.21; sk=0.; kd=0.; sX=-3.;
 }
 // The interstate ramps have grass shoulders and a narrow divider.
 if(w.x> -815. && w.x< -732. && w.y> -830. && w.y< -704. && L.r<0.){
   float verge=min(min(w.x+815.,-732.-w.x),min(w.y+830.,-704.-w.y));
   float blend=smoothstep(0.,4.,verge);
   L.b=mix(L.b,-L.r-.18,blend);
   L.g=mix(L.g,-3.,blend);
   if(blend>.5){ sk=0.; kd=0.; sX=-3.; }
 }
 // Blackstock. Continue the field entrance behind the concrete
 // apron, widening the outside of the turn into the parking aisle.
 if(w.x> -953. && w.x< -920. && w.y> -243. && w.y< -222.){
   vec2 p=mat2(.932541,.361063,-.361063,.932541)*(w-vec2(-950.85,-245.85));
   float a=clamp((p.y-8.)/8.,0.,1.), b=clamp((p.y-9.4)/13.4,0.,1.);
   float west=-2.35+3.7*a*a+1.55*max(p.y-16.,0.);
   float east=5.48+13.52*b*(1.4+b*(.2-.6*b))-.27*max(p.y-23.,0.);
   float drive=min(min(p.x-west,east-p.x),min(p.y-7.34,27.-p.y));
   L.g=max(L.g,drive); L.b=min(L.b,-drive); sX=min(sX,-drive);
 }
 // The Gay Street sidewalk ends at the Sterchi retaining wall.
 if(w.x>30. && w.x<68. && w.y< -640. && w.y> -676.){
   vec2 court=mat2(.819648,.572867,-.572867,.819648)*(w-vec2(64.,-644.));
   if(court.x> -19.92 && court.x<8. && court.y> -27. && court.y< -10.){
     L=vec3(-3.); kd=0.; sX=-3.; pave=0; q=court;
   }
 }
 // The water's own cells. cutShores ends the ground at the shore, but a rim
 // of them shows where a steep bank rises through the top of the wall. Carry
 // on with the grass or paving found a little farther from the water.
 if(kd>10.5){
   if(sX>-1.){ vec2 e=vec2(1./2048.,0.), out2=vec2(textureLod(tI,uv-e,0.).r-textureLod(tI,uv+e,0.).r,textureLod(tI,uv-e.yx,0.).r-textureLod(tI,uv+e.yx,0.).r);
     L.gb=(textureLod(tL,uv+out2/max(length(out2),1e-4)*(sX+1.2)/2048.,0.).gb*255.-128.)*(3./127.); }
   sX=-3.; kd=0.; }
 // Performance Lawn. The circular apron has a curb-free junction with
 // the rectangular paving. Follow the two inlaid bands to the lawn.
 float fairBand=0.;
 if(w.x> -374. && w.x< -315. && w.y>271. && w.y<328.){
   vec2 p=mat2(.9121,.4099,-.4099,.9121)*(w-vec2(-344.78,301.64));
   float cap=23.5-length(p+vec2(.3,4.15));
   float blend=smoothstep(-.5,1.,p.y)*(1.-smoothstep(2.5,3.5,abs(cap)));
   if(blend>0.){
     sX=mix(sX,cap,blend);
     L.b=mix(L.b,-cap,blend);
     kd=1.;
   }
   float crossBar=max(abs(p.y),abs(p.x-.4)-22.6);
   float stem=max(abs(p.x),abs(p.y+12.65)-12.65);
   fairBand=1.-smoothstep(.13-gW*.4,.17+gW*.4,min(crossBar,stem));
 }
 // Let the pointed shoulder meet the grass without a cross curb.
 // Blend each side into its own mapped edge down the slope.
 float fork=0.;
 if(w.x>429. && w.x<453. && w.y> -559. && w.y< -518.){
   float south=w.y+558.2;
   float west=w.x-432.94-.133*south;
   float east=434.05+.334*south-w.x;
   float edge=min(min(west,east),south);
   float blend=smoothstep(9.,15.,south)*(1.-smoothstep(24.,39.,south))
     *smoothstep(-4.,-1.,edge);
   L.r=mix(L.r,-edge,blend);
   L.b=mix(L.b,edge-.18,blend);
   fork=smoothstep(-.06,.09,edge)*(1.-smoothstep(19.,26.,south));
 }
 float track=parkwayStrip(w);
 if(track>-.5 && L.r<-.4){
   sX=track; kd=6.;
 }
 float henleyGreen=L.b, henleyPavers=henleyGarden(w,henleyGreen,max(gW*.6,.025)); L.b=henleyGreen;
 float wb=((vn(w*1.7)-.5)*.2+(vn(w*7.)-.5)*.09)*gD, aa=max(gW*.6,.025); float kRoad=smoothstep(-aa,aa,L.r), kLot=smoothstep(-aa,aa,L.g+wb*.7), kSoft=smoothstep(-aa,aa,L.b+wb), kX=smoothstep(-aa,aa,sX+wb*.3);
 // Paved lower drive through the Gay Street viaduct. Suppress the
 // grass strip from the old embankment without repainting the bridge.
 vec2 jx=w-vec2(-6.2,-680.5);
 float ju=dot(jx,vec2(.789992,-.613117)), jv=dot(jx,vec2(.613117,.789992));
 if(abs(ju)<61. && jv > -11. && jv < -4.25){ kSoft=0.; kLot=1.; kRoad=0.; }
 vec3 c=vec3(0.); vec2 n=vec2(0.); float r=.9; float hard=1.;
 #define LAY(C,K) { gN=vec2(0.); vec3 cc=C; c=mix(c,cc,K); n=mix(n,gN,K); r=mix(r,gR,K); }
 // The asphalt of lots and roads is the same but for its tone
 vec3 worn=vec3(0.); vec2 wornN=vec2(0.); float wornR=.9; if(kRoad>.001||kLot>.001){ gN=vec2(0.); worn=tar(w,q,vec3(1.)); wornN=gN; wornR=gR; }
 if(kRoad<.999){ if(kLot<.999&&kSoft<.999){
   // The main path to Ayres has broad, pale concrete sections.
   // Align the expansion joints with the centerline of the hall.
   vec2 hp=w-vec2(-511.7,561.09);
   vec2 hc=mat2(.90347,.42866,-.42866,.90347)*hp;
   bool hall=abs(hc.x)<44. && hc.y>12. && hc.y<65.;
   vec2 joints=hall ? hc+vec2(1.46,0.) : q;
   vec3 slabTone=hall ? vec3(.555,.548,.514) : vec3(.47,.445,.4)*Tn;
   if(carmichael>.5) LAY(mt(8.,w,2.,.7)*vec3(.24,.204,.162),1.)
   else if(hall||pave==0) LAY(slabs(w,joints,hall ? 2.92 : 1.52,slabTone),1.)
   else {
    LAY(paving(pave,w,pq,walkO)*mix(vec3(1.),Tn,.6),1.)
   } }
  if(henleyPavers>.001) LAY(mb(w,.98,1.)*vec3(.49,.32,.21),henleyPavers)
  if(kLot>.001){ vec3 cc=worn*vec3(.275,.268,.256)*Tn*(1.-.2*smoothstep(.56,.78,fbm(w*.42+17.)))*(1.-.24*(1.-smoothstep(.1,.55,length(fract(q/vec2(2.75,5.8))-.5)*1.6))*step(.62,h21(floor(q/vec2(2.75,5.8))))); c=mix(c,cc,kLot); n=mix(n,wornN,kLot); r=mix(r,wornR,kLot); }
  if(kSoft>.001){ vec3 g; gN=vec2(0.); if(sk>.5&&sk<1.5){ g=mt(10.,w,1.7,1.6)*vec3(.105,.058,.034)*(.75+.5*fbm(w)); gR=1.; } else { g=lawn(w,q,sk,S); if(mk) g*=vec3(2.2,1.75,1.05); } g*=mix(1.,.62,(1.-smoothstep(.0,.34,L.b+wb))*gD); c=mix(c,g,kSoft); n=mix(n,gN,kSoft); r=mix(r,gR,kSoft); hard=1.-kSoft; }
  if(kX>.001&&kd>.5&&kd<9.5){ vec3 g; gN=vec2(0.); gR=.9;
   vec2 sc=w-vec2(-254.,101.); float sr=length(sc), a=atan(sc.y,sc.x); bool disc=sr<23., slabbed=!disc&&(kd<1.5||!mk&&kd>7.5&&kd<8.5);
   // what each kind is laid of: its noise (see noises() in common.js), its scanned material and its bricks
   int many=1; vec3 k=vec3(2.,2.,1.), m=vec3(0.), brk=vec3(0.);
   if(disc){ need[0]=vec3(w*.21,5.); need[1]=vec3(w*.33+3.,5.); many=2; k=vec3(2.,2.8,.6); }
   else if(kd<1.5) need[0]=vec3(w*.02+3.,1.);
   else if(mk){ need[0]=vec3(w*.13,5.); need[1]=vec3(w*.4+31.,5.); need[2]=vec3(w*.9,5.); need[3]=vec3(w*.8+5.,5.); need[4]=vec3(w*3.7,1.); many=5; k=vec3(8.,.55,1.); }
   else if(kd<2.5){ need[0]=vec3(w*.4,1.); need[1]=vec3(w*.5,5.); many=2; k=vec3(2.,3.,.4); }
   else if(kd<3.5){ need[0]=vec3(w*.4,5.); k=vec3(8.,2.3,1.6); }
   else if(kd<4.5){ need[0]=vec3(w*.15,5.); need[1]=vec3(w*.6,1.); many=2; k=vec3(7.,1.9,2.2); }
   else if(kd<5.5){ need[0]=vec3(w*.6,5.); k=vec3(2.,3.,.3); }
   else if(kd<6.5){ many=0; k=vec3(8.,2.,1.); }
   else if(kd<7.5){ many=0; k=vec3(10.,1.6,1.4); }
   else if(kd<8.5) many=0;
   else need[0]=vec3(w*.8,1.);
   noises(many); if(!slabbed) m=mt(k.x,w,k.y,k.z); if(disc||kd<1.5||kd<2.5&&!mk) brk=mb(disc?vec2(a*sr,sr):q,disc||kd<1.5?.92:.94,disc||kd<1.5?1.:1.2);
   if(disc){ float n=sr<13.?24.:48., rg=sr/2.6; float jt=max((1.-smoothstep(.012,.03+gW,abs(fract(a/6.2832*n)-.5)*6.2832/n*sr)),(1.-smoothstep(.012,.03+gW,abs(fract(rg)-.5)*2.6)))*clamp(.1/gW,0.,1.); g=m*mix(vec3(.37,.345,.3),vec3(.3,.275,.24),cell(vec2(floor(a/6.2832*n+.5),floor(rg+.5)),3.))*(.7+.5*got[0]); g*=1.-.32*smoothstep(.52,.75,got[1]); float br=smoothstep(.55,.5,abs(sr-10.4)); g=mix(g,brk*vec3(.23,.14,.105),br*.85); g*=1.-.5*jt*(1.-br); gR=.9; }
   else if(slabbed){ bool walk=kd<1.5; float patches=got[0]; g=slabs(w,q,walk?.92:.7,walk?vec3(.41,.355,.29):vec3(.42,.4,.36)); if(walk){ float bd=seam(q.x/7.36,.032)*step(.4,patches)*step(-70.,w.x); g=mix(g*Tn,brk*vec3(.24,.14,.1),bd*.8); } }
   else if(mk){ // Market Square: tan exposed aggregate, scored into big panels, chalked on by passers-by
    vec2 i=floor(mu/vec2(3.7,3.05)); g=m*mix(vec3(.43,.378,.3),vec3(.4,.36,.295),cell(i,3.1))*(.86+.28*got[0]); g=mix(g,g*vec3(.84,.82,.8),smoothstep(.55,.85,got[1])*.5); g*=1.-.45*max(seam(mu.x/3.7,.0035),seam(mu.y/3.05,.0035));
    vec2 ci=floor(mu/7.), cf=(fract(mu/7.)-.5)*7.-(vec2(h21(ci+3.),h21(ci+8.))-.5)*3.; float ch=step(.66,h21(ci+51.))*step(mu.x,58.); if(ch>.5){ vec2 b=vec2(.7+.6*h21(ci+5.),.5+.5*h21(ci+6.)); float ed=vn(w*3.)*.35, in1=smoothstep(.0,.12,min(b.x-abs(cf.x),b.y-abs(cf.y))-ed*.5); vec3 cc=.5+.4*cos(6.283*(h21(ci+9.)+vec3(0.,.33,.67))+floor(cf.x*2.+ed*3.)*.9); g=mix(g,mix(cc,vec3(.62),.35)*.75,in1*(.25+.4*vn(w*vec2(26.,9.)))*smoothstep(.2,.55,vn(w*1.7+4.))); } gR=.92;
    vec2 jq=vec2(mu.x-59.8,mu.y+7.7); float jd=length(max(abs(jq-vec2(.7,0.))-vec2(.4,3.6),0.))+(got[2]-.5)*2.2+(got[4]-.5)*.35, wet=1.-smoothstep(1.7,2.5,jd), pud=wet*smoothstep(.5,.75,got[3]+.25-.12*jd); // soaked round the fountain: the pebbles turn amber, with a film of water in the low spots
    float pk=clamp(1.3-gW*34.,0.,1.); vec3 pc=vec3(.62,.47,.27); if(pk>0.&&wet>0.){ vec2 v=mat2(.8,.6,-.6,.8)*mu*52., i=floor(v); float d1=9., hh=0.; for(int a=-1;a<2;a++) for(int b=-1;b<2;b++){ vec2 o=vec2(a,b), j=mod(i+o,83.); vec2 p=o+vec2(h21(j+.3),h21(j.yx+7.7))-fract(v); float d=dot(p,p); if(d<d1){ d1=d; hh=h21(j+19.1); } } pc=mix(pc,mix(vec3(.3,.21,.11),mix(vec3(.66,.42,.2),vec3(1.02,.9,.66),hh),smoothstep(.34,.1,d1)),pk); } g=mix(g,g*pc,wet); g*=1.-.25*pud; float rw=mix(.92,mix(.55,.27,pud),wet); gN*=1.-.6*pud;
    if(abs(jq.x)<.62&&abs(jq.y)<4.3){ vec2 gq=jq/vec2(.047,.062), e=fwidth(gq), f=abs(fract(gq)-.5); float bar=max(smoothstep(.27-e.x,.27+e.x,f.x),smoothstep(.3-e.y,.3+e.y,f.y)); bar=mix(bar,.55,clamp(max(e.x,e.y)*1.6-.4,0.,1.)); g=mix(vec3(.004,.006,.006),mix(vec3(.055,.075,.07),vec3(.09,.1,.09),vn(w*5.)),bar); rw=mix(.6,.3,bar); gN=vec2(0.); }
    gR=rw; }
   else if(kd<2.5){ g=brk*mix(vec3(.29,.175,.128),vec3(.31,.225,.175),got[0])*(.8+.4*got[1]); float bd=max(seam(q.x/6.6,.05),seam(q.y/6.6,.05)); g=mix(g,vec3(.33,.3,.26)*m,bd); }
   else if(kd<3.5){ g=mix(m,mt(6.,w,4.,1.),.25)*vec3(.25,.178,.112)*(.72+.56*got[0]); gR=1.; }
   else if(kd<4.5){ g=m*mix(vec3(.29,.272,.25),vec3(.2,.155,.12),smoothstep(.3,.75,got[0]))*(.8+.4*got[1]); gR=.97; }
   else if(kd<5.5){
     vec3 surface=pad>-.5 ? courtSurface(court,w,aa) : vec3(.045,.12,.095);
     g=m*surface*(.85+.3*got[0]);
   } else if(kd<6.5) g=m*vec3(.42,.33,.21);
   else if(kd<7.5) g=m*vec3(.19,.1,.055);
   else { vec2 v=w*.62+got[0]*.6; vec2 i=floor(v); float d1=9.,hh=0.; for(int a=-1;a<2;a++) for(int b=-1;b<2;b++){ vec2 o=vec2(a,b); vec2 p=o+vec2(h21(i+o),h21(i+o+9.))-fract(v); float d=dot(p,p); if(d<d1){ d1=d; hh=h21(i+o+3.); } } g=m*vec3(.3,.285,.26)*(.55+.7*hh)*mix(1.,.3,smoothstep(.12,.6,d1)); }
   c=mix(c,g,kX); n=mix(n,gN,kX); r=mix(r,gR,kX); hard=mix(hard,1.,kX); } 
  c*=1.-.44*fairBand*kX;
  // curb: a lit nose, a joint behind it
  float o=-L.r; vec4 cs4=PV_C[pave]; float kb=(1.-smoothstep(cs4.w,cs4.w+aa*2.,o))*(1.-smoothstep(-.3,.1,L.g))*clamp(.4/gW,0.,1.); vec3 stone=cs4.rgb*(.7+.5*vn(w*1.3))*mix(1.,.55,smoothstep(.6,.8,vn(w*.37))*mix(.4,1.,PV_A[pave].w));
  if(pave>0){ stone*=1.-.5*seam(pq.x/3.05,.004)*gD; float run=vn(vec2(floor(pq.x/9.15)*3.7,float(pave))), no=PV_D[pave].x; if(run<no) stone=mix(stone,vec3(.62,.36,.035)*(.8+.3*vn(w*2.)),(1.-smoothstep(.2,.24,o))*smoothstep(.72,.45,fbm(w*3.1)+.18*vn(w*17.))*.85); }
  c=mix(c,stone,kb*(1.-carmichael)); c*=1.-.45*(1.-carmichael)*(1.-smoothstep(.02,.05+aa,abs(o-cs4.w-.03)))*gD*hard; c*=mix(1.,.86+.14*smoothstep(.2,1.6,o),hard); }
 if(kRoad>.001){ vec3 g; gN=vec2(0.); if(mu.x>-66.&&mu.x<-28.&&abs(mu.y)<34.){ vec2 s=vec2(mu.y/4.4,(mu.x+4.)/3.4), i=floor(s); g=mt(2.,w,3.2,.6)*vec3(.44,.405,.345)*(.86+.2*cell(i,4.))*(.86+.28*fbm(w*.16)); g=mix(g,g*vec3(.74,.71,.68),smoothstep(.5,.8,fbm(vec2(mu.y*.12,mu.x*.9)))*.6); g*=1.-.5*max(seam(s.x,.005),seam(s.y,.005)); g=mix(g,vec3(.09,.085,.08),(1.-smoothstep(.004,.02+gW,abs(fbm(w*.31+3.)-.52)))*.4*gD); gR=.9; } // the street behind the stage: worn tan concrete
  else if(kd>9.5){ vec2 s=q/vec2(4.6,3.7); vec2 i=floor(s); g=mt(2.,w,3.4,.7)*vec3(.4,.385,.355)*(.8+.3*cell(i,4.))*(.7+.5*fbm(w*.1))*mix(vec3(1.),mt(0.,q,29.,0.),.6); g*=1.-.6*max(seam(s.x,.006),seam(s.y,.006)); gR=.88; } else { g=worn*vec3(.262,.254,.24); gN=wornN; gR=wornR; } g*=kd>9.5?mix(vec3(1.),Tn,.5)*.9:Tn;
  float e=L.r, gut=(1.-smoothstep(.42,.42+aa*2.,e))*(1.-smoothstep(-.3,.1,L.g))*clamp(.6/gW,0.,1.); g=mix(g,mt(2.,w,3.,.4)*vec3(.38,.365,.335)*(.6+.55*vn(w*.8)),gut*.85*(1.-carmichael)); g*=1.-.5*(1.-carmichael)*(1.-smoothstep(.0,.03+aa,abs(e-.45)))*gD; g*=mix(.5,1.,smoothstep(-.02,.3,e)); float lit=smoothstep(.55,.8,fbm(w*.8)+S.g*.35)*(1.-smoothstep(.1,1.,e+vn(w*2.)*.4)); g=mix(g,mt(6.,w,2.2,1.)*vec3(.15,.09,.04),lit*.8);
  // The protected lane is wider than the mapped road-paint ribbon.
  // Lay out its three short diagonals on the asphalt under the posts.
  if(w.x>190.&&w.x<211.&&w.y> -892.&&w.y< -858.){
    vec2 p=mat2(.745174,.666870,-.666870,.745174)*(w-vec2(190.826124,-869.246339));
    float across=p.x+.49*p.y;
    float amount=smoothstep(9.7,10.5,across)*(1.-smoothstep(17.,19.,across))*(1.-smoothstep(7.8,10.,abs(p.y)));
    g=mix(g,vec3(.151,.148,.146)*(.67+.37*vn(p*.9)+.33*vn(p*39.)),amount*.76);
    float edge=across-16.07-.448*max(p.y-.216,0.);
    if(p.y>.216 && p.y<3.7 && edge>0. && edge<1.12){
      float hatch=mod(p.x-.45*p.y-14.96+.344,.688)-.344;
      float fade=1.-smoothstep(.02,.07+gW*.5,abs(hatch));
      g=mix(g,vec3(.82,.81,.775),fade*.95);
    }
  }
  // Neutral, finely worn asphalt inside the Jackson crossing. Keep the
  // edge feathered into the existing approach and outside the curb faces.
  vec2 jc=mat2(.783822,.620986,-.620986,.783822)*(w-vec2(207.4,-855.6));
  if(abs(jc.x)<13. && abs(jc.y)<13.) {
    float across=min(1.-smoothstep(4.,6.,abs(jc.y)),1.-smoothstep(8.,13.,abs(jc.x)));
    float along=min(1.-smoothstep(4.,6.,abs(jc.x+.421*jc.y)),1.-smoothstep(8.,13.,abs(jc.y)));
    float amount=max(across,along);
    g=mix(g,vec3(.189,.18,.174)*(.75+.35*vn(jc*.9)+.18*vn(jc*12.)),amount*.82);
  }
  // Central, between the lane posts and the double yellow lines.
  // The sealed diagonal follows ground-plane hits from IMG_8376.
  if(abs(w.x-201.)<6. && abs(w.y+879.)<5.) {
    float u=w.x-201., v=w.y+879.04;
    // Hash small local coordinates. At city scale the high-frequency
    // sample loses precision and leaves diagonal bands in the road.
    vec2 localRoad=vec2(u,v);
    float grit=vn(localRoad*51.);
    float asphaltArea=(1.-smoothstep(3.,5.,abs(v)))*(1.-smoothstep(4.,6.,abs(u)));
    g=mix(g,g*vec3(.99,1.,1.06)*(.74+.52*grit),asphaltArea*(1.-smoothstep(.022,.082,gW)));
    float split=v+.34*u+.19*max(u-1.,0.)-.072*(vn(localRoad*5.)-.5)-.032*(grit-.5);
    float seal=1.-smoothstep(.004,.012+.36*gW,abs(split));
    g*=1.-.68*seal*(1.-smoothstep(.015,.065,gW))*(1.-smoothstep(1.2,2.1,abs(u-.19)));
  }
  c=mix(c,g,kRoad); n=mix(n,gN,kRoad); r=mix(r,gR,kRoad); }
 float st=abs(L.r); vec2 gr=vec2(dFdx(L.r),dFdy(L.r)); if(gD>.05&&L.r<.02&&L.r>-.09&&L.g<.0){ vec2 e=vec2(texture2D(tK,uv+vec2(1./2048.,0.)).r-texture2D(tK,uv-vec2(1./2048.,0.)).r,texture2D(tK,uv+vec2(0.,1./2048.)).r-texture2D(tK,uv-vec2(0.,1./2048.)).r); float l=length(e); if(l>.02) n+=e/l*1.1*gD; }
 // James White Parkway. The flat, worn tip starts just beyond the
 // painted chevrons and grades into the lower grassy divider.
 if(fork>0.){
   float south=w.y+558.2;
   float turf=smoothstep(12.,25.,south+3.*(vn(w*1.3)-.5));
   vec3 shoulder=mt(8.,w,2.,.9)*vec3(.236,.204,.157);
   vec3 verge=mix(shoulder,mt(4.,w,3.,.65)*vec3(.19,.195,.092),turf);
   verge*=.84+.36*fbm(w*.71);
   c=mix(c,verge,fork);
   n=mix(n,gN,fork);
   r=mix(r,.95,fork);
 }
 gK=(1.-kSoft)*(1.-kRoad)*(1.-kLot); c*=mix(.38,1.,S.r); gN=n; gR=r; return c; }
// flat roofs, by what the photo says covers them. q: w, turned to the building. facade() works out the noise
vec3 roofTop(vec3 c,vec2 w,vec2 q,float ty,float sd){ setW(w); float g=got[0], g2=got[1]; vec3 o,m=vec3(0.); float l=dot(c,vec3(.3,.5,.2));
 if(ty<3.5||ty>4.5){ vec3 k=ty<.5?vec3(2.,3.,.35):ty<1.5?vec3(7.,2.,1.7):ty<2.5?vec3(2.,2.4,.8):ty<3.5?vec3(8.,2.3,1.6):vec3(2.,3.6,.5); m=mt(k.x,w,k.y,k.z); }
 if(ty<.5){ o=m*mix(vec3(l),c,.45); vec2 rp=floor(q/vec2(19.,27.)); o*=.94+.1*h21(rp+sd); o*=mix(vec3(.86,.835,.79),vec3(1.04),smoothstep(.2,.55,g)); o=mix(o,o*vec3(.8,.76,.7),smoothstep(.58,.78,g2)*.5);
  float pd=got[2]+.05*g2; o*=1.-.12*smoothstep(.52,.6,pd); o=mix(o,o*vec3(.74,.69,.61),(1.-smoothstep(.0,.03,abs(pd-.545)))*.5); o*=1.-.2*smoothstep(.4,.75,got[3])*smoothstep(.3,.6,g);
  if(fract(sd*.417)>.55){ float wy=abs(mod(q.y+sd,23.)-11.5), pf=smoothstep(.47-gW,.45-gW,wy)*smoothstep(.0,.03+gW,abs(fract(q.x/1.55)-.5)*1.55-.02); o=mix(o,vec3(.23,.225,.215)*(.8+.4*g2),pf*.8); } vec2 s=q/vec2(3.05,17.); o*=1.-.3*seam(s.x,.012); o*=1.-.22*seam(s.y,.002); vec2 p=q/vec2(5.3,3.9); vec2 i=floor(p); vec2 f=abs(fract(p)-.5); float ph=h21(i+sd); if(ph>.86||ph<.09) o=mix(o,o*(ph>.5?vec3(1.12,1.12,1.1):vec3(.74,.73,.72)),(1.-smoothstep(.0,.02+gW*.3,max(f.x-.12-.3*fract(ph*57.),f.y-.1-.3*fract(ph*91.))))*(1.-smoothstep(.5,2.,gW))); gR=.62+.25*g; }
 else if(ty<1.5){ o=m*mix(vec3(l),c,.7)*(.7+.6*g)*(.85+.3*g2); o=mix(o,o*.55,smoothstep(.6,.75,g2)); gR=.95; }
 else if(ty<2.5){ o=m*mix(vec3(l),c,.7)*(.72+.6*g); o*=1.-.35*seam(q.x/1.02,.02); o*=.9+.2*cell(vec2(floor(q.x/1.02),floor(q.y/9.)),1.); o=mix(o,o*1.45,smoothstep(.6,.72,g2)*.5); gR=.84; }
 else if(ty<3.5){ o=m*mix(vec3(l),c,.95)*(.68+.62*g); o=mix(o,vec3(.3,.29,.27),smoothstep(.66,.7,g2)*.45); gR=.97; }
 else if(ty<4.5){ float s=seam(q.x/.46,.05); o=c*(.8+.35*g)*(1.-.45*s); gN.x+=0.; gR=.5+.2*g; }
 else { vec2 s=q/vec2(9.2,9.2); o=m*c*.71*(.66+.6*g); o=mix(o,o*.6,smoothstep(.62,.74,g2)); o*=1.-.45*max(seam(s.x,.004),seam(s.y,.004)); float row=mod(q.y,17.), st=row<6.6?0.:1.; float ln=(1.-smoothstep(.045,.06+gW,abs(mod(q.x,2.72)-1.36)))*clamp(.12/gW,.15,1.); ln=max(ln*st,(1.-smoothstep(.045,.06+gW,abs(row-11.8)))*clamp(.12/gW,.15,1.)); o=mix(o,vec3(.62,.61,.57),ln*.7*smoothstep(.3,.5,g2+.15)); o*=1.-.3*st*smoothstep(.55,.8,got[2]); gR=.88; }
 return o; }
`;

export async function loadLand(tex, aniso, roads = []) {
  const load = async (n, mip, filter, one) => { const t = await tex(`data/${n}.webp`); if (one) t.format = T.RedFormat; t.flipY = false; t.colorSpace = T.NoColorSpace; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : filter; t.magFilter = T.LinearFilter; t.anisotropy = mip ? aniso : 1; return t; };
  const strip = async (n, srgb) => { const t = await tex(`data/${n}.webp`), c = document.createElement('canvas'); c.width = PX; c.height = PX * NL; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t.image, 0, 0); const a = new T.DataArrayTexture(new Uint8Array(x.getImageData(0, 0, PX, PX * NL).data.buffer), PX, PX, NL); a.format = T.RGBAFormat; a.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; a.wrapS = a.wrapT = T.RepeatWrapping; a.magFilter = T.LinearFilter; a.minFilter = T.LinearMipmapLinearFilter; a.generateMipmaps = true; a.anisotropy = aniso; a.needsUpdate = true; t.dispose(); return a; };
  const [tK, tL, tI, tS, tT, tM, tN, patch] = await Promise.all([load('kerb', true, 0, true), load('land', true), load('kind', false, T.LinearFilter), load('shade', true), load('tone', true), strip('mat_c', true), strip('mat_n', false), tex('data/land-overlay.webp')]);
  const sheet = patch.image;
  if (sheet.width > 1) {
    const joined = joinLand(tL.image, sheet);
    tL.image.close?.();
    tL.image = joined;
    tL.needsUpdate = true;
  }
  sheet.close?.();
  patch.dispose();
  const kind = tI.image, cells = numberSidewalks(kind, roads);
  const kinds = new T.DataTexture(new Uint8Array(cells.buffer), kind.width, kind.height);
  kinds.colorSpace = T.NoColorSpace; kinds.minFilter = kinds.magFilter = T.LinearFilter; kinds.needsUpdate = true;
  kind.close?.(); tI.dispose();
  return { tK: { value: tK }, tL: { value: tL }, tI: { value: kinds }, tS: { value: tS }, tT: { value: tT }, tM: { value: tM }, tN: { value: tN }, uLamp: U.uLamp };
}
const LIT = 'totalEmissiveRadiance+=diffuseColor.rgb*lampAt(vXZ)*uNight*uNight*2.6;';
export const BUMP = 'normal=normalize(normal+mat3(viewMatrix)*vec3(gN.x,0.,gN.y)*.9);';
// land(), and the earth, rock and scrub of banks too steep for it. slope: the normal, then the height
// BANK: the scanned materials of a bank and their sizes. The first four are on all of them, the fifth on walls and the others by the river. Their
// bumps don't show
export const GROUND = `const vec2 BANK[9]=vec2[9](vec2(2.,5.),vec2(6.,2.6),vec2(4.,1.5),vec2(6.,2.2),vec2(2.,3.2),vec2(2.,1.7),vec2(8.,2.1),vec2(6.,2.4),vec2(5.,1.7));
vec3 ground(vec2 at,vec4 slope){ vec3 color=land(at);
 { vec3 n=normalize(slope.xyz); vec2 bn=vec2(0.); float bk=smoothstep(4.6,2.4,slope.w+(vn(at*.16)-.5)*2.); float k=1.-smoothstep(.66,.8,n.y+(fbm(at*.3)-.5)*.16); k=max(k,gK*(1.-smoothstep(.92,.965,n.y+(vn(at*.8)-.5)*.03))); if(k>.001){ vec2 g0=gN, qa=vec2(at.y,slope.w*1.15), qb=vec2(at.x,slope.w*1.15); bool ax=abs(n.x)+(vn(at*.35)-.5)*.3>abs(n.z); setW(qa); vec2 g1=gX, g2=gY; setW(qb); vec2 q=ax?qa:qb; if(ax){ gX=g1; gY=g2; gW=max(length(gX),length(gY)); gD=1.-smoothstep(.05,.4,gW); } vec3 laid[9]; for(int i=0;i<9;i++) if(i<4||(i<5?gK>.01:bk>.01)) laid[i]=mt(BANK[i].x,q,BANK[i].y,0.);
  need[0]=vec3(q*vec2(.09,.4)+3.,5.); need[1]=vec3(q*.5,5.); need[2]=vec3(q*vec2(.16,.7),5.); need[3]=vec3(q*.21+11.,5.); need[4]=vec3(q*.35+7.,5.); need[5]=vec3(q.x*1.6,slope.w*.13,5.); noises(gK>.01?6:5);
  float f=got[0], b=got[1]; vec3 c=laid[0]*mix(vec3(.2,.185,.16),vec3(.33,.31,.275),f)*(.5+.9*b); c*=1.-.45*(1.-smoothstep(0.,.05,abs(got[2]-.5))); c=mix(c,laid[1]*mix(vec3(.12,.13,.04),vec3(.2,.12,.045),b),smoothstep(.44,.6,got[3])); float rk=smoothstep(330.,380.,at.y+(b-.5)*60.); vec3 iv=mix(laid[2]*vec3(.052,.078,.026),laid[3]*vec3(.13,.082,.038),smoothstep(.42,.62,got[4]))*(.55+.8*b); if(gK>.01){ vec2 h=vec2(q.x/4.9,slope.w/1.22); vec3 rw=laid[4]*mix(vec3(.33,.31,.275),vec3(.42,.4,.36),f)*(.62+.5*b); rw*=1.-.45*smoothstep(.45,.8,got[5]); rw*=1.-.4*max(seam(h.x,.006),seam(h.y,.012)); iv=mix(iv,rw,gK); } c=mix(iv,c,rk);
  // the river's edge: broken rock, wet and dark at the waterline, giving way to earth and scrub
  if(bk>.01){ need[0]=vec3(q*.31+3.,1.); need[1]=vec3(q*2.3,1.); need[2]=vec3(q*2.3+9.,1.); need[3]=vec3(q*9.,1.); need[4]=vec3(q*1.9,1.); need[5]=vec3(q*.4+5.,5.); need[6]=vec3(q*.33+2.,5.); need[7]=vec3(q*.8+17.,5.); noises(8);
   float sz=mix(.5,.95,smoothstep(.35,.65,got[0])); vec2 v=q/vec2(.8,.62)*1.25+vec2(got[1],got[2])*.55, i=floor(v), pp=vec2(0.); float d1=9.,d2=9.,hh=0.; for(int a=-1;a<2;a++) for(int e=-1;e<2;e++){ vec2 o=vec2(a,e), p=o+vec2(h21(i+o),h21(i+o+9.))-fract(v); float d=dot(p,p); d*=.55+h21(i+o+5.); if(d<d1){ d2=d1; d1=d; hh=h21(i+o+3.); pp=p; } else if(d<d2) d2=d; } float gp=smoothstep(-.02,.2,sqrt(d2)-sqrt(d1)+(got[3]-.5)*.12); gp=mix(.8,gp,gD); float rd=smoothstep(.75,.1,sqrt(d1)); vec2 tl=clamp(pp*1.5,-1.,1.)*gD*.75; vec3 rr=laid[5]*mix(vec3(.25,.235,.205),vec3(.36,.34,.3),hh)*(.6+.6*hh)*mix(.7,1.08,rd)*mix(.42,1.,gp)*(.8+.4*sz);
   vec3 ea=mix(laid[6]*vec3(.17,.125,.08),laid[7]*vec3(.15,.1,.05),smoothstep(.4,.6,b))*(.6+.7*f); vec3 sc=mix(laid[8]*vec3(.17,.17,.085),laid[2]*vec3(.075,.11,.04),smoothstep(.35,.65,got[5]))*(.6+.7*b); float up=slope.w+(got[6]-.5)*4.2, soil=max(smoothstep(.9,1.7,up),smoothstep(.56,.7,got[7])*.85); vec3 bc=mix(rr,ea,soil); bc=mix(bc,sc,smoothstep(1.5,2.5,up+(got[4]-.5)*.8)); bc*=mix(.42,1.,smoothstep(.25,.85,slope.w+(b-.5)*.5)); c=mix(c,bc,bk); tl*=1.-soil; bn=(ax?vec2(n.x*-tl.y,-tl.x):vec2(-tl.x,n.z*-tl.y))*bk; }
  color=mix(color,c,k); gN=mix(g0,bn,k); gR=mix(gR,.95,k); } }
 return color; }
`;
export const groundMat = u => patch(new T.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: .5 }), { uniforms: u, vpars: 'varying vec2 vXZ; varying vec4 vS;', v: { begin_vertex: 'vXZ=position.xz; vS=vec4(normal,position.y);' }, fpars: LAND + GROUND + 'varying vec2 vXZ; varying vec4 vS;', f: { color_fragment: `diffuseColor.rgb=ground(vXZ,vS);`, roughnessmap_fragment: 'float roughnessFactor=gR;', normal_fragment_maps: BUMP, emissivemap_fragment: LIT.replace('*2.6;', '*2.6*texture2D(uLamp,(vXZ+1024.)/2048.).a;') } });
// bridge decks: aD = meters across from the middle, meters along, half width, tint: -4 I-40 west, -3 North Gay, -2 West 5th Avenue, -1 Gay Street, 0 gray to 1 tan, and 2 more for concrete that is new and pale
export const DECKS = `vec3 deck(vec2 at,vec4 span){ setW(at); { vec2 q=span.yx; float g=fbm(at*.12), e=span.z-abs(span.x), pale=step(1.5,span.w); vec3 c=mt(2.,at,3.4,.6)*mix(vec3(.385,.37,.34),vec3(.5,.365,.25),max(0.,span.w)-2.*pale)*(1.+.4*pale)*(.68+.6*g)*mix(vec3(1.),mt(0.,q,27.,0.),.7); c*=1.-.55*seam(span.y/11.5,.006); c=mix(c,c*.62,smoothstep(.6,.74,fbm(at*.5))*.6); float curb=e-1.3;
 if(span.w < -3.5) {
  // The shoulder runs to the concrete barrier without a sidewalk.
  curb=e+.1;
 } else if(span.w < -2.5) {
  // North Gay. Bridge coordinates start at the Jackson end. The
  // east row starts with one parallel bay before the diagonal stalls.
  float s=span.y, x=span.x, w=max(.01,.5*fwidth(s)), d=abs(x);
  float west=abs(mod(s-7.2+.72*(x+3.04)+1.72,3.44)-1.72);
  float east=abs(mod(s-15.2+.72*(x-5.55)+1.72,3.44)-1.72);
  float lane=abs(x);
  float stop=min(max(abs(s-4.65)-.17,abs(x+1.57)-1.51),max(abs(s-146.3)-.17,abs(x-1.57)-1.51));
  float edge=max(abs(x+3.04)-.06,max(7.2-s,s-131.));
  float div=max(max(west-.068,x+3.04),max(max(-8.06-x,7.1-s),s+.72*(x+3.04)-131.1));
  float ends=max(max(east-.068,3.04-x),max(max(x-8.06,13.39-s),s+.72*(x-5.55)-137.4));
  ends=min(ends,max(abs(x-3.04)-.06,max(17.-s,s-139.2)));
  float bay=max(abs(s-10.2)-3.,5.25-x);
  ends=min(ends,max(abs(bay)-.06,x-8.06));
  vec2 p=vec2(x+5.55,s-10.727);
  float box=max(abs(p.x),abs(p.y))-.65;
  c=mix(c,vec3(.035,.16,.43),1.-smoothstep(-w,w,box));
  float icon=max(abs(length(p+vec2(.12,.14))-.28)-.044,min(p.x+.06,p.y+.11));
  icon=min(icon,length(p-vec2(-.17,.4))-.092);
  icon=min(icon,sgD(p,vec2(-.17,.26),vec2(-.09,-.06))-.05);
  icon=min(icon,sgD(p,vec2(-.09,-.06),vec2(.21,-.06))-.05);
  icon=min(icon,sgD(p,vec2(.21,-.06),vec2(.36,-.36))-.05);
  ends=min(ends,icon);
  float white=min(min(edge,div),min(ends,stop));
  float fade=min(1.,.08/w);
  c=mix(c,vec3(.88,.59,.16),fade*smoothstep(4.7,5.,s)*(1.-smoothstep(145.8,146.1,s))*(1.-smoothstep(.073-w,.073+w,lane)));
  c=mix(c,vec3(.87,.86,.79),fade*(1.-smoothstep(-w,w,white)));
 } else if(span.w < -1.5) {
  // Fifth Avenue, measured west from the east end. Two skew joints
  // cross the tracks. The last 19 m of the mapped deck are asphalt.
  float s=span.y, x=span.x, d=abs(x), w=max(.012,.5*fwidth(x));
  float endJoint=min(abs(s-4.65),abs(s-135.55));
  float skew=min(abs(s+.266*x-92.25),abs(s+.146*x-45.56));
  float joint=min(endJoint,skew);
  float strip=min(abs(s-13.6),abs(s-126.55));
  float width=max(.014,.5*fwidth(s));
  float fade=min(1.,.075/w);
  float asphalt=smoothstep(138.84-width,138.84+width,s);
  vec3 base=mt(2.,at,3.4,.6)*(.73+.54*g);
  c=base*mix(vec3(.52,.496,.44),vec3(.235,.224,.216),asphalt);
  c*=1.-.52*(1.-smoothstep(.037-width,.037+width,joint))*min(1.,.06/width);
  c*=1.-.25*(1.-smoothstep(.026-width,.026+width,strip))*min(1.,.05/width);
  c*=1.-.125*exp(-3.1*pow(abs(abs(d-2.13)-.87),2.));
  float yellow=abs(d-.124), white=abs(d-4.42);
  c=mix(c,vec3(.84,.53,.104),(.56+.33*asphalt)*fade*(1.-smoothstep(.059-w,.059+w,yellow)));
  c=mix(c,vec3(.85,.835,.747),.81*fade*(1.-smoothstep(.065-w,.065+w,white)));
  curb=6.06-d;
 } else if(span.w<-.5) {
  // Northbound traffic splits into two turn lanes. In the NAIP photo the
  // divider ends about 43 m from the north end and the edge lines resume at 73 m.
  float x=span.x, s=span.y, d=abs(x), w=max(.012,.5*fwidth(x));
  float fade=min(1.,.075/w)*(1.-smoothstep(468.,471.,s));
  float centre=1.4*(1.-smoothstep(40.,65.,s));
  float yellow=abs(abs(x-centre)-.115);
  float white=min(abs(x+1.35)+max(0.,s-43.),abs(d-3.35)+max(0.,73.-s));
  // Paired left and right arrows, mirrored across the white line.
  if(s>20. && s<25.) {
   vec2 p=vec2(abs(x+1.35)-1.47,s-22.5);
   float bend=abs(length(min(p,vec2(0.)))-.48)-.13;
   float stem=max(bend,max(p.y-1.22,p.x-.18));
   float tip=max(.04-p.x,p.x+1.35*abs(p.y+.48)-.88);
   white=min(white,min(stem,tip)+.065);
  }
  c=mix(c,vec3(.85,.53,.085),fade*(1.-smoothstep(.057-w,.057+w,yellow)));
  c=mix(c,vec3(.83,.82,.74),fade*(1.-smoothstep(.065-w,.065+w,white)));
  curb=4.86-d;
 }
 float wk=smoothstep(.02,-.02,curb)*step(4.5,span.z); c=mix(c,slabs(at,q,1.5,vec3(.33,.31,.28)),wk); c*=1.-.55*(1.-smoothstep(.02,.07+gW,abs(curb)))*step(4.5,span.z); c*=mix(.62,1.,smoothstep(0.,.5,e))*mix(vec3(1.),toneAt(at),.8); return c; }}
`;
export const deckMat = u => patch(new T.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: .5, side: T.DoubleSide }), { uniforms: u, vpars: 'attribute vec4 aD; varying vec4 vD; varying vec2 vXZ;', v: { begin_vertex: 'vXZ=position.xz; vD=aD;' }, fpars: LAND + DECKS + 'varying vec2 vXZ; varying vec4 vD;', f: { color_fragment: 'diffuseColor.rgb=deck(vXZ,vD);', roughnessmap_fragment: 'float roughnessFactor=gR;', normal_fragment_maps: BUMP, emissivemap_fragment: LIT } });

// Unsignalized crossing between the City County Building and the courthouse.
export const cityCountyCrossing = (x, z) => x === 285.5 && z === 156.1;

// What roadPaint() lays on the ground: road() leaves a color times its share in gO.rgb, and the share in gO.a
export const ROADS = `vec4 gO;
void ov(vec3 c,float a){ a=clamp(a,0.,1.); gO.rgb=mix(gO.rgb,c,a); gO.a=gO.a+a*(1.-gO.a); }
// Lane lines, stop bars and crossings. Parking lines stay with ov: thinner, they would sparkle from afar as shapes. tools/bake.js can leave them out (MARKS 2) and draw them alone (MARKS 1): unworn, white in red and yellow in green.
#ifndef MARKS
#define MARKS 0
#endif
vec2 gM;
void mark(vec3 c,float a){
#if MARKS==0
 ov(c,a);
#elif MARKS==1
 gM=max(gM,(c.b<.3?vec2(0.,1.):vec2(1.,0.))*clamp(a,0.,1.));
#endif
}
float ln(float x,float w){ float e=gW*.75+.012; return (1.-smoothstep(w-e*.5,w+e,abs(x)))*clamp(w*2.4/e,0.,1.); }
// Paved crossings: 6 rose, 7 pale, 8 the stadium's checkerboard, 9 plain color.
// vC.x is 0 for white lines at both edges, 1 for none and 2 for tan without.
void pavers(vec2 w,float wear,float chip,vec3 WH){
 float tone=.86+.28*wear;
 // At Central and Jackson a light rose field has a dark header
 // course at each edge. The white bars lie outside those courses.
 if(vC.x<-.5){
   float d=vA.z-abs(vA.x);
   vec2 cell=vec2(vA.y/.207,(vA.x+vA.z)/.104);
   cell.x+=.5*mod(floor(cell.y),2.);
   vec2 seam=abs(fract(cell)-.5);
   float fade=1.-smoothstep(.012,.072,gW);
   float joint=smoothstep(.44,.5,max(seam.x,seam.y))*fade;
   vec3 brick=mix(vec3(.20,.081,.082),vec3(.442,.189,.183),smoothstep(.55-.23*gW,.56+.23*gW,d));
   ov(brick*(tone+.12*fade*(h21(floor(cell))-.5))*(1.-.35*joint),1.);
   mark(WH,ln(d-.119,.116)*(.68+.32*chip));
   return;
 }
 if(vA.w<-8.5){ ov(vC.rgb*tone,.92); return; }
 if(vA.w<-7.5){
  vec2 q=vec2(vA.y,vA.x+vA.z)/1.2; float e=gW/1.2+.02;
  vec2 f=abs(fract(q)-.5)*2.-.5; float k=smoothstep(-e,e,f.x)*2.-1.; k*=smoothstep(-e,e,f.y)*2.-1.;
  ov(mix(vec3(.76,.74,.69),vec3(.72,.23,.03),k*.5+.5)*tone,.95); return;
 }
 vec2 g=vec2(vA.y,vA.x);
 vec3 c=vA.w<-6.5?(vC.x>1.5?vec3(.43,.315,.24):vec3(.43,.39,.34)):vec3(.25,.182,.165);
 float size=vA.w<-6.5?.6:.22;
 vec2 j=abs(fract(g/size)-.5)*size; float joint=smoothstep(size*.5-.012-gW,size*.5,max(j.x,j.y))*(1.-smoothstep(size*.12,size*.5,gW));
 ov(c*tone*(.93+.14*h21(floor(g/size)))*(1.-.3*joint),1.);
 if(vC.x<.5) mark(WH,ln(abs(vA.x)-vA.z+.15,.14)*(.5+.5*chip));
}
${drivewayShader}
${coverShader}
void road(){ setW(vXZ); gO=vec4(0.); if(vA.w<-9.5){ gM=vec2(0.); if(vA.w<-19.5) cover(vXZ); else driveway(vXZ); return; } if(sidewalk(vXZ)>0. && !(vA.w == -6. && vC.x<-.5)) discard; vec2 w=vXZ; float wear=fbm(w*1.9), big=fbm(w*.23+5.); vec3 WH=vec3(.86,.85,.81), YE=vec3(.72,.42,.06); float chip=smoothstep(.2,.46,wear+.1)*(.62+.38*big); gR=.8; gM=vec2(0.);
#if MARKS==1
 chip=1.;
#endif

 if(vA.w<0.&&vC.z>.5&&texture2D(tK,(w+1024.)/2048.).r<.494) return; // the wedge at a ramp stops at the grass
 if(vA.w<-5.5){ pavers(w,wear,chip,WH); return; }
 if(vA.w<-4.5){ mark(YE,ln(vA.x,vA.z-.02)*chip); return; }
 if(vA.w<-2.5){
   vec2 p=mat2(.91146,.41139,-.41139,.91146)*w;
   if(vA.w<-3.5){
     float dotR=length(fract(p/.06)-.5);
     float dots=(1.-smoothstep(.15,.24,dotR))*(1.-smoothstep(.017,.055,gW));
     ov(vec3(.84,.55,.093)*(.83+.14*wear+.28*dots),1.);
   }else{
     ov(mb(p,.93,0.)*vec3(.245,.092,.052),1.);
     mark(WH,ln(abs(vA.x)-vA.z+.128,.126)*(.55+.45*chip));
   }
   return;
 }
 if(vA.w<-1.5){ ov(WH,ln(vA.x,.05)*chip*.7); return; } if(vA.w<0.){ mark(WH,ln(vA.x,vA.z-.02)*chip*mix(.95,.6,smoothstep(.5,.7,big))); return; }
 // whole numbers again: interpolation leaves noise in them that the hashes below would turn into speckle
 // vC: meters across from the middle of what this road paints, half that width, its markings (packMarks in stripes.js) and the distance to a road that it gives way to
 if(vC.w<0.) return;
 float x=vC.x, s=vA.y, hw=vC.y, f=floor(vA.w+.5); if(abs(x)>hw+.2) return;
 float open=floor(f/1024.); f-=open*1024.; bool noBays=f>511.5; if(noBays) f-=512.;
 // Keep the paint centered between the surveyed parapets (see clinch.js).
 bool clinch=noBays&&f>255.5;
 if(clinch) x-=(.0126*s-1.75)*smoothstep(0.,46.,s)*(1.-smoothstep(201.,220.,s));
 if(f>255.5) f-=256.; else { // a median or a curb: no paint
   float margin=(texture2D(tK,(w+1024.)/2048.).r*255.-128.)*(3./127.);
   if(mimosaKerb(w,margin)<(.494*255.-128.)*(3./127.)) return;
 }
 float cl=floor(f/32.); f-=cl*32.; float one=floor(f/16.);
 float q=floor(vC.z+.5), center=mod(q,4.); q=floor(q/4.); float bl=mod(q,2.); q=floor(q/2.); float br=mod(q,2.); q=floor(q/2.); float eL=mod(q,4.); q=floor(q/4.); float eR=mod(q,4.); q=floor(q/4.); float nl=mod(q,16.); q=floor(q/16.); float split=mod(q,8.); q=floor(q/8.); float own=mod(q,8.), ownSolid=mod(floor(q/8.),2.), bare=floor(q/16.);
 // tx, tw: the moving lanes between the parking bays
 float bw=hw<4.3?1.95:hw<4.8?2.1:2.35, tx=x-(bl-br)*bw*.5, tw=hw-(bl+br)*bw*.5;
 float lw=tw*2./nl, li=clamp(floor((tx+tw)/lw),0.,nl-1.), lx=(tx+tw)-(li+.5)*lw; float ea=s-vB.z, eb=vB.w-s, stop=exp(-max(min(ea,eb)-9.,0.)*.06); float end=smoothstep(.0,5.,min(ea,eb)); float sd=floor(vA.z*20.+.5)*.37+cl;
 // traffic: oil down the middle of each lane, two polished tracks, darker where cars wait
 float n1=fbm(vec2(s*.05,li*9.+x*.9)); ov(vec3(.06,.058,.056),exp(-lx*lx*3.2)*(.13+.3*n1)*(.5+.8*stop)*(.45+.55*end)); ov(vec3(.11,.107,.103),(exp(-pow(abs(lx)-.86,2.)*11.))*(.1+.22*big)*(.5+.5*end)*smoothstep(3.6,3.,nl*0.+1.)); 
 // repairs: cut patches, trenches, sealed cracks
 vec2 pc=vec2(floor((s+li*31.)/9.),li+sd); float h=h21(pc); if(h>.8){ vec2 pq=vec2(mod(s+li*31.,9.)-4.5,lx-(h21(pc+7.)-.5)*1.2); vec2 hs=vec2(1.+2.9*h21(pc+3.),.6+.95*h21(pc+5.)); vec2 d=hs-abs(pq); float in_=min(d.x,d.y)+(vn(w*3.1)-.5)*.07; float e=gW+.05; float k=smoothstep(-e,e,in_)*(1.-.75*smoothstep(.12,.7,gW)); ov(mt(2.,w,1.7,.5)*(h>.9?vec3(.13,.127,.125):vec3(.205,.199,.188))*(.8+.35*big),k*(h>.9?.6:.55)); ov(vec3(.035),(1.-smoothstep(.01,.05+e,abs(in_)))*.45*gD); }
 float tc=floor(s/27.), th=h21(vec2(tc,sd)); if(th>.72&&cl>.5){ float d=.55-abs(mod(s,27.)-13.-(th-.8)*30.)+(vn(w*3.1)-.5)*.06; float e=gW+.04; ov(mt(2.,w,1.7,.5)*vec3(.15,.147,.143),smoothstep(-e,e,d)*.6*(1.-.75*smoothstep(.12,.7,gW))); ov(vec3(.035),(1.-smoothstep(.01,.05+e,abs(d)))*.4*gD); }
 float wob=(fbm(vec2(s*.45,li*5.))-.5)*.7; ov(vec3(.045,.043,.042),ln(lx-lw*.5+wob*.5+.14,.016)*step(.45,vn(vec2(s*.11,li*3.+sd)))*.7); float cs=s+(fbm(vec2(x*.7,s*.02))-.5)*2.6; float ci=floor(cs/7.3); ov(vec3(.045,.043,.042),ln(mod(cs,7.3)-3.6,.015)*step(.66,h21(vec2(ci,sd+2.)))*.7);
 // manholes
 { float mc=floor(s/41.); vec2 mp=vec2(mod(s,41.)-20.+(h21(vec2(mc,1.+sd))-.5)*24.,x-(h21(vec2(mc,4.+sd))-.5)*hw*1.1); float r=length(mp); if(cl>.5&&r<.6){ float e=gW*.6+.01; ov(vec3(.06,.055,.05),(1.-smoothstep(.4,.4+e,r))*.92); ov(vec3(.015),(1.-smoothstep(.015,.03+e,abs(r-.42)))*.9); ov(vec3(.1,.09,.08),step(.5,fract(mp.x*9.))*step(.5,fract(mp.y*9.))*(1.-step(.36,r))*.5*gD); gR=.55; } }
 // Keep the generated bay dividers out of the east approach and
 // the stop line clear of the double yellow.
 if(abs(w.x-207.4)<21. && abs(w.y+855.6)<20.) {
   vec2 j=mat2(.783822,.620986,-.620986,.783822)*(w-vec2(207.4,-855.6));
   if(j.x>9. && j.x<17. && abs(j.y)<4.68) {
     if(j.x>13.94) mark(YE,ln(abs(x)-.122,.047)*(.8+.2*chip));
     return;
   }
 }
 // South Central at Boyd’s. IMG_8377 and 8406 put the double yellow
 // 2.32 m east of the building frame. Leave the two tapered walks and
 // the crosswalk clear. Blend back to the mapped axis beyond the shops.
 if(w.x>201.&&w.x<230.&&w.y> -847.&&w.y< -801.) {
   vec2 p=mat2(.268198,-.963364,.963364,.268198)*(w-vec2(207.4,-855.6));
   if(p.x>10. && p.x<51. && abs(p.y)<6.5) {
     float off=mix(p.y+2.32,vC.x,smoothstep(32.,51.,p.x));
     if(p.x>13.5) mark(YE,ln(abs(off)-.122,.047)*(.8+.2*chip));
     return;
   }
 }
 // North Central at the Jackson court. The offset is measured in
 // the frame of the terrace. Blend the offset past the pink shop to
 // avoid a step where these lines rejoin the mapped lane.
 if(w.x>188.&&w.x<211.&&w.y> -904.&&w.y< -858.){
   vec2 p=mat2(.745174,.666870,-.666870,.745174)*(w-vec2(190.826124,-869.246339));
   float across=p.x+.49*p.y;
   if(across>9.6&&across<19.6&&p.y> -17.&&p.y<11.6) {
     float off=mix(x,across-12.94+.045*p.y,smoothstep(-17.,-10.,p.y));
     mark(vec3(.978,.611,.056),ln(abs(off)-.122,.044)*(.79+.21*chip));
     float edge=across-16.07-.448*max(p.y-.216,0.);
     float stripe=ln(edge,.058);
     if(p.y< -3. && off>.157) stripe=max(stripe,ln(p.y-.59*(p.x-15.16)+4.48,.117));
     mark(WH,stripe*(.76+.24*chip));
     return;
   }
 }
 // State Street between the two warehouses has space for one moving
 // lane and curbside parking. There are no painted stalls down its center.
 if(w.x>97.&&w.x<141.&&w.y>-768.&&w.y<-703.){
   vec2 p=w-vec2(111.,-736.);
   float u=dot(p,vec2(.7906,-.6123)), v=dot(p,vec2(.6123,.7906));
   if(u>8.&&u<19.&&v> -22.5&&v<25.5) return;
 }
 // West Jackson has continuous yellow lines between the two
 // warehouse entrances, with an open apron on the north side.
 if(w.x>142.&&w.x<212.&&w.y> -858.&&w.y< -800.){
   vec2 p=w-vec2(111.,-736.);
   float u=dot(p,vec2(.7906,-.6123)), v=dot(p,vec2(.6123,.7906));
   if(u>79.78&&u<136.97&&abs(v+30.67+.1145*(u-79.78))<4.5) return;
 }
 // Follow the island offsets at Willow Avenue, including the
 // turn lanes that shift across the mapped road axis.
 if(w.x>483.&&w.x<956.&&w.y> -851.&&w.y< -738.){
   vec2 p=w-vec2(590.2,-781.55);
   float u=dot(p,vec2(.991477,-.13028)), v=dot(p,vec2(.13028,.991477));
   if(u> -104.&&u<363.&&abs(v)<(u>320.?18.:15.)) return;
   if(u> -30.&&u<8.&&v> -59.&&v< -9.5) return;
 }
 // Middle Drive has an unstriped lane by the Alumni Memorial steps.
 if(one>.5&&w.x> -593.&&w.x< -492.&&w.y>689.&&w.y<707.) return;
 // There are no parking stripes beside the basement on Union.
 if(one>.5&&w.x>206.&&w.x<261.&&w.y> -313.&&w.y< -280.){
   vec2 p=w-vec2(215.3,-282.8);
   float u=dot(p,vec2(.40576,.91398)), v=dot(p,vec2(-.91398,.40576));
   if(u> -10.&&u<2.&&v> -47.&&v<3.94) return;
 }
 // The one-way loop carries no white lane stripes. Its own curved pair
 // of yellow lines and raised curb are in the Clinch Avenue mesh.
 if(noBays&&one>.5||bare>.5) return;
 // paint
 float on=smoothstep(vB.x-.03,vB.x+.03,s)*(1.-smoothstep(vB.y-.03,vB.y+.03,s)); if(on>0.){ float tr=1.-.45*exp(-pow(abs(lx)-.86,2.)*9.), cx=tx+tw-split*lw;
  if(clinch){ mark(YE,(ln(x-.15,.062)+ln(x+.15,.062))*chip*on); mark(WH,ln(abs(x)-3.3,.078)*chip*on); return; }
  // center: 1 double yellow, 2 dashed, 3 a lane for left turns from both sides, solid outside and broken inside
  float broken=step(mod(s,12.2),3.05);
  if(center>2.5){ float e=min(abs(cx),abs(cx-lw)), i=min(abs(cx-.3),abs(cx-lw+.3)); mark(YE,(ln(e,.06)+ln(i,.06)*broken)*chip*on); }
  else if(center>1.5) mark(YE,ln(cx,.06)*broken*chip*on);
  else if(center>.5) mark(YE,(ln(cx-.15,.062)+ln(cx+.15,.062))*chip*on);
  float dash=smoothstep(0.,.05,mod(s,12.2))*(1.-smoothstep(3.05,3.1,mod(s,12.2))), k=floor((tx+tw)/lw+.5);
  if(k>.5&&k<nl-.5&&(one>.5||center>.5)&&!(center>.5&&abs(k-split)<.5)&&!(center>2.5&&abs(k-split-1.)<.5)) mark(WH,ln(tx+tw-k*lw,.058)*(own>.5&&abs(k-own)<.5?ownSolid>.5?1.:step(mod(s,3.6),.9):dash)*chip*tr*on);
  if(mod(open,2.)>.5) bl=0.; if(open>1.5) br=0.;
  // The depot-side bays are painted from the physical curb above.
  if(bl+br>.5){
    float apron=depotApron(w);
    if(apron>0. && apron<6.) { bl=0.; br=0.; }
  }
  if(bl+br>.5){ float bay=max(bl>.5?bw-x-hw:-9.,br>.5?x-hw+bw:-9.); ov(WH,ln(bay,.045)*chip*on*.8); ov(WH,ln(mod(s-14.+3.2,6.4)-3.2,.045)*step(0.,bay)*step(bay,bw-.45)*chip*on*.7); }
  float gap=step(mod(s,3.6),.9);
  if(eR>.5) mark(WH,ln(x-hw+.75,.06)*(eR>2.5?gap:eR>1.5?dash:1.)*chip*on);
  // Between Second Creek and G10 keep the ordinary white lanes, but
  // let the measured yellow hatching and turn pocket set the inside edge.
  if(eL>1.5&&eL<2.5&&w.x> -264.&&w.x< -208.&&w.y>843.&&w.y<948.){
    vec2 p=w-vec2(-237.,887.);
    float u=dot(p,vec2(.406138,-.913812));
    if(u> -60.&&u<46.) eL=0.;
  }
  if(eL>1.5&&eL<2.5) ov(YE,ln(x+hw-.75,.06)*chip*on); else if(eL>.5) ov(WH,ln(x+hw-.75,.06)*(eL>2.5?gap:1.)*chip*on); }
}`;

// ---- everything on the roads: ribbons that carry wear, patches, tar and lane paint, plus crosswalk bars, stop lines and parking stalls
export function roadPaint(W, u, lots, pip) {
  const P = [], A = [], B = [], C = [], X = [], roads = W.city.roads.map((r, i) => { const [pt, w10, cl, name, br, one, lanes] = cooperRibbon(r), p = [], s = [0]; for (let k = 0; k < pt.length; k += 2) { p.push([pt[k] / 10, pt[k + 1] / 10]); if (k) s.push(s[s.length - 1] + Math.hypot(p[p.length - 1][0] - p[p.length - 2][0], p[p.length - 1][1] - p[p.length - 2][1])); } return { i, name, p, s, L: s[s.length - 1], w: w10 / 10, cl, br: !!br, one: !!one, nl: Math.max(one ? 1 : 2, lanes || Math.round(w10 / 34)), J: [], C: [] }; }).filter(r => r.cl <= 4 && r.L > 2);
  // where roads meet: an end that lies on another road, or two that cross
  const grid = new Map(), key = (x, z) => (x >> 5) * 4096 + (z >> 5); for (const r of roads) for (let k = 0; k + 1 < r.p.length; k++) { const [a, b] = [r.p[k], r.p[k + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 16) + 1, seen = new Set(); for (let t = 0; t <= n; t++) { const q = key(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n); if (!seen.has(q)) { seen.add(q); if (!grid.has(q)) grid.set(q, []); grid.get(q).push([r, k]); } } }
  const near = (x, z, R, f) => { const seen = new Set(); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const h of grid.get(key(x + i * 32, z + j * 32)) || []) { const id = h[0].i * 4096 + h[1]; if (seen.has(id)) continue; seen.add(id); const [r, k] = h, a = r.p[k], b = r.p[k + 1], ex = b[0] - a[0], ez = b[1] - a[1], l2 = ex * ex + ez * ez || 1, t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / l2, 0, 1), d = Math.hypot(a[0] + ex * t - x, a[1] + ez * t - z); if (d < R) f(r, r.s[k] + Math.sqrt(l2) * t, d, ex / Math.sqrt(l2), ez / Math.sqrt(l2)); } };
  for (const r of roads) for (const e of [0, 1]) { const q = e ? r.p[r.p.length - 1] : r.p[0], hit = new Map(); near(q[0], q[1], 1.3, (o, s) => { if (o !== r && (!hit.has(o) || true)) hit.set(o, s); }); let legs = 1, wx = 0; for (const [o, s] of hit) { legs += s > 2 && s < o.L - 2 ? 2 : 1; wx = Math.max(wx, o.w / 2); } if (legs > 2 && r.cl > 0) { r.J.push([e ? r.L : 0, wx]); for (const [o, s] of hit) if (s > 2 && s < o.L - 2 && o.cl > 0) o.J.push([s, r.w / 2]); } }
  const cross = W.city.cross.map(c => { let best = null; near(c[0] / 10, c[1] / 10, 3, (r, s, d, dx, dz) => { if (!best || d < best.d) best = { r, s, d, dx, dz, x: c[0] / 10, z: c[1] / 10, sig: c[2] === 2 }; }); return best && crossingPath(best, c[3] ?? LOOK.zebra, c[4] ?? 0, c[5] ?? 0); }).filter(b => b); for (const c of cross) if (c.look) c.r.C.push(c);
  // a signal in the middle of a junction paints nothing, and one crossing mapped twice is painted once
  const painted = []; for (const c of cross) { if (!c.look) continue; let mid = false; if (c.sig) near(c.x, c.z, 3, (r, t, d, dx, dz) => { if (Math.abs(dx * c.dz - dz * c.dx) > .5) mid = true; }); if (c.sig && (mid || cross.some(o => !o.sig && Math.hypot(o.x - c.x, o.z - c.z) < 15)) || painted.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 4.5 && Math.abs(o.dx * c.dz - o.dz * c.dx) < .5)) continue; painted.push(c); }
  // two streets that cross between their ends leave the middle bare as well
  for (const r of roads) if (!r.br && r.cl > 0) for (let k = 0; k + 1 < r.p.length; k++) {
    const [ax, az] = r.p[k], [bx, bz] = r.p[k + 1], L = r.s[k + 1] - r.s[k], ux = (bx - ax) / (L || 1), uz = (bz - az) / (L || 1), seen = new Set();
    for (let q = 0; q <= L; q += 12) near(ax + ux * q, az + uz * q, 14, (o, t, d, ex, ez) => { if (o.i <= r.i || o.br || !(o.cl > 0) || Math.abs(ux * ez - uz * ex) < .5) return; for (let m = 0; m + 1 < o.p.length; m++) { if (seen.has(o.i * 4096 + m)) continue; const [cx, cz] = o.p[m], vx = o.p[m + 1][0] - cx, vz = o.p[m + 1][1] - cz, det = ux * vz - uz * vx; if (Math.abs(det) < 1e-6) continue; const s = ((cx - ax) * vz - (cz - az) * vx) / det, f = ((cx - ax) * uz - (cz - az) * ux) / det; if (s < 0 || s > L || f < 0 || f > 1) continue; seen.add(o.i * 4096 + m); const S = r.s[k] + s, F = o.s[m] + f * (o.s[m + 1] - o.s[m]); if (S < 2 || S > r.L - 2 || F < 2 || F > o.L - 2) continue; r.J.push([S, o.w / 2]); o.J.push([F, r.w / 2]); } });
  }
  const PLAIN = [0, 0, 0, 1], vert = (x, y, z, a, b, c = PLAIN) => { P.push(x, y, z); A.push(...a); B.push(...b); C.push(...c); };
  const at = (r, s) => { let k = 0; while (k < r.s.length - 2 && r.s[k + 1] < s) k++; const a = r.p[k], b = r.p[k + 1], l = r.s[k + 1] - r.s[k] || 1, t = (s - r.s[k]) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  // Paint on a bridge lies on that bridge's own deck: the one that both ends
  // and the middle of the road stand on. A deck may carry on past the edge of
  // the map, so read its height beside each point instead of by the length.
  const along = (d, x, z) => { let best = [1e9, 0]; for (let i = 0; i + 5 < d.length; i += 3) { const ax = d[i] / 10, az = d[i + 1] / 10, ex = d[i + 3] / 10 - ax, ez = d[i + 4] / 10 - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1), q = Math.hypot(ax + ex * t - x, az + ez * t - z); if (q < best[0]) best = [q, (d[i + 2] + (d[i + 5] - d[i + 2]) * t) / 10]; } return best; };
  for (const r of roads) if (r.br) { let best = 3; for (const [d] of W.city.decks) { let e = 0; for (const f of [0, .5, 1]) { const [x, z] = at(r, r.L * f); e = Math.max(e, along(d, x, z)[0]); if (e >= best) break; } if (e < best) { best = e; r.dk = d; } } r.H = new Map(); }
  const grand = grandRibbons(W.city.decks);
  const deckY = (r, s) => { if (!r.H.has(s)) { const [x, z] = at(r, clamp(s, 0, r.L)); r.H.set(s, along(r.dk, x, z)[1]); } return r.H.get(s); };
  const span = roads.find(r => r.br && r.name === 'Broadway Viaduct' && r.p[0][0] === -339.6);
  const broadway = span?.dk ? [span,...roads.filter(r => !r.br && r.name === 'Broadway Viaduct' && r.p[0][0] === -310.6)] : [];
  // The two Hall of Fame slabs overlap. At the median either one
  // can be on top, so read the higher face under the ribbon vertex.
  const hallDecks = (W.city.decks ?? []).filter(([p,,,name]) => name === 'Hall of Fame Drive' && p[1] < -8000);
  for (const r of roads) if (r.br && hallDecks.some(([p]) => p === r.dk)) {
    r.height = (x,z) => {
      let y = 0;
      for (const [p,w] of hallDecks) {
        const [d,h] = along(p,x,z);
        if (p === r.dk || d <= w/20 + 1.2) y = Math.max(y,h);
      }
      return y + .075;
    };
  }
  // The short ground link now sits on the retaining walls between decks.
  for (const r of roads) if (W.parkwayRamp && r.p[0][0] === 681.7 && r.p[0][1] === -72.5) {
    r.br = true; // paint into the deck texture, clear of the ground below
    r.height = (x,z) => W.surfAt(x,z) + .045;
  }
  const yAt = (r, x, z, s) => r.height ? r.height(x, z) : !r.br ? W.groundAt(x, z) + .05 : r.dk ? deckY(r, s) + .075 : W.walkAt(x, z) + .1;
  for (const c of cross) { const [x, z] = at(c.r, c.s); c.v = (c.x - x) * -c.dz + (c.z - z) * c.dx; }
  const extra = sideLanes(W.city), mouths = openings(W.city);
  const layout = laneLayout(roads, { near, at, dividers: dividers(W.city), beside: extra.beside, narrowed: r => narrowed[`${r.name}@${r.p[0].map(v => Math.round(v * 10))}`], height: (r, s) => { const [x, z] = at(r, s); return yAt(r, x, z, s); } });
  const wedges = layout.gores();
  const landingGores = neylandGores(roads, wedges);
  const callaway = hasCallaway(W.city.decks) && roads.some(r => r.p[0][0] === -878.7 && r.p[0][1] === -827);
  const west = roads.find(r => r.p[0][0] === -980.2 && r.p[0][1] === -486.7);
  const east = roads.find(r => r.p[0][0] === -1054 && r.p[0][1] === -382.3);
  const interstate = west && east;
  const southBend = roads.find(r => r.name === 'James White Parkway' && r.p[0][0] === 575.8);
  const northBend = roads.find(r => r.name === 'James White Parkway' && r.p.at(-1)[0] === 585);
  for (const r of roads) {
    if (r.br && summitSpan(W.city.roads[r.i]) || summitEast(W.city.roads[r.i])) continue;
    // The Fifth Avenue deck carries its own wheel tracks and paint.
    if (r.br && W.city.roads[r.i][3] === 'West 5th Avenue') continue;
    // The loop and its three immediate approaches have no parking bays.
    // Use a separate bit so the deck, road class and lane count survive.
    const circle = !r.br && r.cl === 4 && (r.p.some(([x, z]) => Math.hypot(x + 278.94, z - 42.98) < 15) ||
      r.one && W.city.roads[r.i][3] === 'Circle Drive' && !W.city.roads[r.i][6]);
    // The two visible ends of Carmichael and the full length of
    // Atchley are unstriped in NAIP. Retain wear and asphalt repairs.
    // Marion and Historic Preservation use measured dividers below.
    const unmarked = broadway.includes(r) || coliseumLane(r) || southApproach(r) || r.name === 'Historic Preservation Drive' || !r.br && r.cl === 4 &&
      ['Atchley Street', 'Carmichael Street', 'West 5th Avenue', 'Heins Street', 'Marion Street'].includes(W.city.roads[r.i][3]);
    const viaduct = r.br && r.L > 200 && W.city.roads[r.i][3] === 'Clinch Avenue';
    const henley = r.br && r.name === 'Henley Street' && r.p[0][0] === 36;
    const mimosa = r.name === 'Mimosa Avenue Southeast' && r.p[0][0] === 381.3;
    const grandSpan = grand.get(r.dk), exitSide = grand.size && grandExit(r);
    const fork = r.br && r.p[0][0] === -454.5 && r.p.at(-1)[0] === -785.7 && r.p.at(-1)[1] === -733;
    const muroranMouth = r.name === 'Worlds Fair Park Drive' && r.p[0][0] === -284.6;
    const campus = W.city.roads[r.i][3] === 'Cumberland Avenue' && r.cl === 2;
    // The North Gay deck owns the marked parking and stop bar at Jackson.
    const northGay = r.br && W.city.roads[r.i][3] === 'North Gay Street';
    const fifth = W.city.roads[r.i][3] === 'West 5th Avenue' && r.p[0][0] === -643.5;
    const frame = layout.frame(r), profile = highlandProfile(r);
    const median = neylandEast(r);
    const J = [...r.J].sort((a, b) => a[0] - b[0]), ends = [[0, 0, false], ...J.filter(j => j[0] > 3 && j[0] < r.L - 3).map(j => [j[0], j[1], true]), [r.L, 0, false]]; for (const j of J) { if (j[0] <= 3) ends[0] = [0, j[1], true]; if (j[0] >= r.L - 3) ends[ends.length - 1] = [r.L, j[1], true]; }
    const nx = Math.max(2, Math.ceil(r.w / 3)), hw = r.w / 2; for (let e = 0; e + 1 < ends.length; e++) { const a = ends[e], b = ends[e + 1]; if (b[0] - a[0] < 1) continue; let la = a[0] + (a[2] ? a[1] + 2 : -50), lb = b[0] - (b[2] ? b[1] + 2 : -50); for (const c of r.C) { if (a[2] && c.s > a[0] && c.s < a[0] + 26 && c.s < (a[0] + b[0]) / 2) la = Math.max(la, c.s + 2.4 + reach(c)); if (b[2] && c.s < b[0] && c.s > b[0] - 26 && c.s > (a[0] + b[0]) / 2) lb = Math.min(lb, c.s - 2.4 - reach(c)); }
      // The westbound lanes and eastbound exit run through the gantry.
      if (interstate) {
        const [x,z] = r.p[0];
        if (r === west) lb = -1;
        if (r === east) la = Math.max(la,208.7);
        if (x === -955.3 && z === -487.3) la = Math.max(la,65.5);
        if (x === -865.4 && z === -940.2) lb = Math.min(lb,409.21);
        if (x === -648.3 && z === -739.4) lb = Math.min(lb,343.29);
      }
      // Both sides of the parkway use the measured median below.
      if (southBend && northBend) {
        if (r === southBend) la = Math.max(la, 190);
        if (r === northBend) lb = Math.min(lb, 342.16);
      }
      // Keep the double yellow behind the stop on Fulmer and clear of
      // the checkerboard on the first block of Peyton Manning Pass.
      if (r.name === 'Phillip Fulmer Way') {
        // The stadium zebra straddles the split in the mapped street.
        if (r.p.at(-1)[0] === -589) lb = Math.min(lb, r.L - 1.32);
        if (r.p[0][0] === -589) {
          la = Math.max(la, 2.92);
          lb = Math.min(lb, r.L - 14.4);
        }
      }
      const halfWalk = r.name === 'Peyton Manning Pass' && r.p[0][0] === -542.9 ? 1.95 : 1.6;
      const gaps = streetMarks(r).some(m => m.left || m.right) ? mouths.get(r.i) ?? [] : [], bare = r.C.filter(c => marked(c) && Math.abs(c.slant) < .35 && c.s > a[0] + 2 && c.s < b[0] - 2).map(c => c.s), S = [a[0]]; for (const s of [...r.s, ...(profile ?? []).map(p => p[0]), ...(median ? [medianStart,medianEnd] : []), ...bare.flatMap(s => [s - halfWalk, s + halfWalk]), ...gaps.flatMap(g => [g.from, g.to])].sort((p, q) => p - q)) if (s > S.at(-1) + .3 && s < b[0] - .3) S.push(s); S.push(b[0]); const S2 = [S[0]]; for (let k = 1; k < S.length; k++) { const n = Math.ceil((S[k] - S[k - 1]) / 3.6); for (let m = 1; m <= n; m++) S2.push(S[k - 1] + (S[k] - S[k - 1]) * m / n); }
      const rows = S2.map((s, k) => { let [x, z, dx, dz] = at(r, s); if (k && k < S2.length - 1) { const [, , ex, ez] = at(r, s + .02); dx += ex; dz += ez; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; } const o = [], lo = frame.lo(s), hi = frame.hi(s), section = highlandFrame(profile, s); for (let m = 0; m <= nx; m++) { const v = -hw + r.w * m / nx;
        // Scale the moving lanes and both parking strips together
        // where the measured curb tapers. Keep the stationing for driveways.
        // Between the two banks Henley has 18.8 m between the edge
        // stripes. Ease the paint back into each approach (J14).
        const inset = henley ? .8 * Math.max(0, Math.min(1, (s-144)/36, (496-s)/36)) : 0;
        const across = section ? section.center + section.half * v / hw : inset ? v * (1 - inset / (hw-.75)) : v;
        let X = x - dz * across, Z = z + dx * across;
        if (mimosa) [X,Z] = mimosaPoint(X,Z);
        if (!m && r.name === 'Historic Preservation Drive') [X,Z] = parkwayShoulder(X,Z);
        if (exitSide && s<31) [X,Z] = grandExitPoint(exitSide,s,v,X,Z);
        let Y = yAt(r, X, Z, s);
        if (grandSpan) [X,Y,Z] = grandRibbon(grandSpan,s/r.L,v,X,Y,Z);
        if (fork) {
          [X,Y,Z] = forkRibbon(X, Y, Z, r.L - s, v);
          [X,Y,Z] = gantryRibbon(X, Y, Z, r.L - s, v, dx, dz);
        }
        o.push([X, Y, Z, v, s, v - (lo + hi) / 2, (hi - lo) / 2, layout.clear(r, s, X, Z)]); }
        // a ramp crosses this edge line where it joins
        o.joined = [lo + .75, hi - .75].map(v => r.cl < 3 && layout.joined(r, s, x - dz * v, z + dx * v)); return o; });
      // Keep the measured part separate from the rest of each long
      // road ribbon. Retain the surface wear through the intersections.
      if (campus && r.p[0][0] === -745.1) lb = -1; // Agee to 16th
      // The Oak and Broadway deck ends have stop bars ahead of the
      // mapped junction. End their centerlines before the crossings.
      if (r.name === 'Oak Avenue' && r.p[0][0] === -349) la = Math.max(la, 7.65);
      if (r.name === 'Oak Avenue' && r.p[0][0] === -340.6) lb = -1;
      if (r.br && r.name === 'Broadway Viaduct' && r.p[0][0] === -339.6) la = Math.max(la, 16.4);
      // Keep the Broadway lane lines behind the Cooper stop bars.
      if (r.name === 'North Broadway' && r.p[0][0] === -308.2) la = Math.max(la, 11.55);
      if (r.name === 'Cooper Street' && r.p[0][0] === -308.2) la = Math.max(la, 12.8);
      if (r.name === 'West Depot Avenue' && r.p.at(-1)[0] === -308.2) lb = Math.min(lb,r.L-13.65);
      // Clear the walk over the south end of the Hall of Fame bridge
      // and stop the ramp markings short of the west crosswalk.
      if (r.br && r.name === 'Hall of Fame Drive' && r.p[0][0] === 813.3) la = Math.max(la, 6.8);
      if (!r.name && r.p.at(-1)[0] === 814.7 && r.p.at(-1)[1] === -74.8) lb = Math.min(lb, r.L - 12.8);
      // At Poplar the outer lines meet the stops at different angles.
      if (r.name === 'Cumberland Avenue' && r.p[0][0] === -211.1) la = Math.max(la, 19.1);
      if (r.name === 'Cumberland Avenue' && r.p[0][0] === -69) lb = Math.min(lb, 187.2);
      if (r.name === 'Main Street' && r.p[0][0] === -211.1) la = Math.max(la, 11.9);
      // The dotted guides replace the through stripes across Henley at Main.
      if (r.name === 'Henley Street') {
        if (r.p[0][0] === -69) lb = Math.min(lb,r.L-22.4);
        if (r.p[0][0] === -7.7) la = Math.max(la,18.4);
        if (r.p[0][0] === -23.5) la = Math.max(la,17.8);
        if (r.p[0][0] === 32.3) lb = Math.min(lb,r.L-16);
      }
      if (r.name === 'Main Street' && r.p[0][0] === -23.5) lb = -1;
      if (r.name === 'Main Street West' && r.p[0][0] === -7.7) la = Math.max(la,12.8);
      if (r.name === 'West Hill Avenue' && r.p[0][0] === 532.9) lb = Math.min(lb, r.L-15.6);
      if (r.name === 'South Gay Street' && r.p[0][0] === 379.4) lb = Math.min(lb, r.L-14.6);
      if (r.name === 'Western Avenue' && r.p[0][0] === -945.1) lb = Math.min(lb, 43.5); // Dale stop
      // Keep the Commerce parking line and centerline behind the stop.
      if (r.name === 'Commerce Avenue Southwest' && r.p[0][0] === 299.2) la = Math.max(la, 9.4);
      // The northbound State Street stalls end behind the Union stop.
      if (r.name === 'State Street' && r.p[0][0] === 392.6 && Math.abs(b[0]-227.6) < .5) lb = Math.min(lb, 215);
      // The Highland yellow gap extends farther east of 14th than west.
      if (profile && r.name === 'Highland Avenue') {
        if (Math.abs(a[0]-194.49)<.1) la = 199.79;
        if (Math.abs(b[0]-194.49)<.1) lb = 186.35;
      }
      // End the 14th Street parking lines behind the Highland stop.
      if (r.name === '14th Street' && r.p.at(-1)[0] === -803.5) lb = Math.min(lb, r.L - 11.9);
      // The two carriageways beside the Nelson refuge have measured
      // markings. The automatic four-lane lines cross the island.
      if (r.name === 'East Summit Hill Drive' &&
          (r.p[0][0] === 1027 && r.p[0][1] === -828.5 ||
           r.p[0][0] === 959.2 && r.p[0][1] === -817.3)) lb = -1;
      // The Summit Hill exit flares into three staggered stops.
      if (!r.name && !r.br && r.p[0][0] === 350 && r.p[0][1] === -750.1) lb = Math.min(lb, 9);
      // The two ground links between the Summit Hill spans are an
      // unpainted junction. The northern edge line would cross the zebra.
      if (!r.br && (r.name === 'East Summit Hill Drive' && r.p[0][0] === 352.9 ||
                    r.name === 'West Summit Hill Drive' && r.p[0][0] === 335.8)) lb = -1;
      // Stop the generic lines at the measured Gay and Sevier walks.
      if (r.name === 'Council Place Southeast' && r.p[0][0] === 922.4) lb = Math.min(lb, r.L - 38);
      if (!r.name && r.p[0][0] === 656.3 && r.p[0][1] === 711.2) lb = Math.min(lb, 18);
      if (r.name === 'East Blount Avenue' && r.p[0][0] === 616.2) la = Math.max(la, 15);
      if (!r.name && r.p.at(-1)[0] === 622.5 && r.p.at(-1)[1] === 754.6) lb = Math.min(lb, r.L - 17);
      // Leave the intersection at Walnut clear between the two bars.
      if (median) lb = Math.min(lb,361.54);
      if (r.name === 'Neyland Drive' && r.p[0][0] === 270.1) la = Math.max(la,14.4);
      if (!r.name && r.p[0][0] === 217.1 && r.p[0][1] === 436) lb = -1;
      if (r.name === 'Walnut Street' && r.p[0][0] === 279.9) lb = -1;
      if (r.name === 'Neyland Drive' && r.p[0][0] === 465 && b[0] === r.L) lb = 201.86;
      // Keep the lane lines behind the two measured stops at Second Creek.
      if (r.name === 'Neyland Drive') {
        if (r.p[0][0] === -135 && r.p[0][1] === 732.2) {
          if (r.one) la = r.L;
          else la = Math.max(la,10.42);
        }
        if (r.p[0][0] === -145.7 && r.p[0][1] === 752) lb = -1;
        if (r.p[0][0] === -147.2 && r.p[0][1] === 754.1) lb = -1;
        if (r.br && r.p[0][0] === -164 && r.p[0][1] === 778.6) lb = r.L-3.6;
      }
      // At Callaway the two mapped approaches share one slab and
      // the lanes split only after crossing the carriageway below.
      if (callaway) {
        if (r.p[0][0] === -900.6 && r.p[0][1] === -958.4) lb = Math.min(lb, r.L - 75);
        if (r.p[0][0] === -878.7 && r.p[0][1] === -827) lb = -1;
        if (r.br && (r.p[0][0] === -873.2 && r.p[0][1] === -794.2 ||
                     r.p[0][0] === -868.4 && r.p[0][1] === -795.4)) la = Math.max(la,86);
      }
      // Two branches and a short ground link beyond the viaduct.
      if (r.p[0][0] === -786.7 && r.p[0][1] === -735.6) la = Math.max(la, 96);
      if (r.p[0][0] === -785.7 && r.p[0][1] === -733) lb = -1;
      // Keep lane dividers south of the angled Blackstock stop line.
      if (r.name === 'Blackstock Avenue Southwest' && r.p[0][0] === -773.2) la = Math.max(la, 17.8);
      if (campus && r.p.at(-1)[0] === -745.1) lb = Math.min(lb, r.L - 139.42);
      const fl = [hw, (viaduct ? 2 : r.nl) + (r.one ? 16 : 0) + r.cl * 32 + (r.br ? 256 : 0) + (circle || viaduct ? 512 : 0)], lim = [fifth ? Math.max(la, 73.54) : la, unmarked || northGay ? -1 : lb, a[2] ? a[0] : -999, b[2] ? b[0] : 9999]; for (let k = 0; k + 1 < rows.length; k++) {
        const mid = (S2[k] + S2[k + 1]) / 2, marks = frame.marks(mid), edged = r.cl < 3 && !marks.left && !marks.right;
        const [left, right] = [0, 1].map(e => {
          if (!edged || landingGores?.edge(r, e, mid)) return 0;
          if (exitSide && mid<31 && e===Number(exitSide<0)) return exitSide<0 ? 3 : 0;
          if (!e && grandSpan?.grand.inner===-1 && mid>r.L*.5) return 1;
          // No yellow edge across the westbound turn arrows at Walnut.
          if (!e && r.name === 'Neyland Drive' && r.p[0][0] === 465 && mid > 132) return 0;
          // White diagonal stripes replace the inside edge at Atchley.
          if (!e && r.name === 'Sevier Avenue Southeast' && r.p[0][0] === 622.5 && mid > 283 && mid < 310) return 0;
          // a bay's own line parts it from the road: none where it tapers
          const side = e ? 1 : -1, bay = extra.beside(r, mid, side) > .3;
          if (bay) return [0, 3, 1, 2][extra.bays.get(r.i).style(mid)];
          return rows[k].joined[e] && rows[k + 1].joined[e] ? 3 : r.one && !e && !wedges.faces(r, mid, side) ? 2 : 1;
        }), code = packMarks(viaduct ? { ...marks, center: 1, lanes: 2, split: 1 } : marks, left, right, extra.line(r, mid), median && mid>medianStart && mid<medianEnd || muroranMouth && mid > 108 && mid < 137 || bare.some(q => Math.abs(q - mid) < halfWalk));
        // no parking where a driveway leaves the street
        const open = [-1, 1].map(side => gaps.some(g => g.side === side && mid > g.from && mid < g.to) ||
          r.name === 'Highland Avenue' && highlandClear(profile, mid)), flags = fl[1] + 1024 * open[0] + 2048 * open[1];
        // Both lanes descend sharply from the Grand Avenue abutment.
        // Split the ground ribbon on the same triangles as the terrain.
        if (exitSide && S2[k]<31) {
          for (let m=0; m<nx; m++) {
            const poly = [rows[k][m], rows[k][m+1], rows[k+1][m+1], rows[k+1][m]]
              .map(([x,,z,...v])=>[x,z,...v]);
            terrainTriangles(poly, ([x,z,v,s,u,w,clear]) =>
              vert(x,W.groundAt(x,z)+.05,z,[v,s,fl[0],flags],lim,[u,w,code,clear]));
          }
          continue;
        }
        for (let m = 0; m < nx; m++) for (const [q, c] of [[k, m], [k, m + 1], [k + 1, m + 1], [k, m], [k + 1, m + 1], [k + 1, m]]) { const v = rows[q][c]; vert(v[0], v[1], v[2], [v[3], v[4], fl[0], flags], lim, [v[5], v[6], code, v[7]]); }
      } } }
  const near0 = (r, x, z) => { let best = [1e9, 0]; for (let k = 0; k + 1 < r.p.length; k++) { const [ax, az] = r.p[k], ex = r.p[k + 1][0] - ax, ez = r.p[k + 1][1] - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1), d = Math.hypot(ax + ex * t - x, az + ez * t - z); if (d < best[0]) best = [d, r.s[k] + t * (r.s[k + 1] - r.s[k])]; } return best[1]; };
  // Kinds are negative whole numbers. On a bridge they are a quarter
  // higher, which tells onDeck() in tools/deckPaint.js to paint the deck.
  const bar = (ax, az, bx, bz, w, rd, k = 1, s = 0, extra = PLAIN) => { const L = Math.hypot(bx - ax, bz - az); if (L < .05) return; const nx = -(bz - az) / L * w / 2, nz = (bx - ax) / L * w / 2, n = Math.max(1, Math.ceil(L / 3)); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, v = [[ax + (bx - ax) * t0, az + (bz - az) * t0, -1], [ax + (bx - ax) * t0, az + (bz - az) * t0, 1], [ax + (bx - ax) * t1, az + (bz - az) * t1, 1], [ax + (bx - ax) * t1, az + (bz - az) * t1, -1]]; for (const m of [0, 1, 2, 0, 2, 3]) { const x = v[m][0] + nx * v[m][2], z = v[m][1] + nz * v[m][2]; vert(x, rd ? yAt(rd, x, z, s) + .005 : W.groundAt(x, z) + .055, z, [v[m][2] * w / 2, k > 5 ? L * (m > 1 ? t1 : t0) : 0, w / 2, rd?.br ? .25 - k : -k], [0, 0, 0, 0], extra); } } };
  for (const r of broadway) broadwayLanes(r,at,along,bar,span.dk);
  // the striped wedge at each ramp, cut off where the pavement ends
  landingGores?.paint(bar, vert, W.groundAt);
  if (grand.size) {
    grandPaint(grand,vert);
    wedges.bars = wedges.bars.filter(([,,,,r]) => !grandExit(r));
  }
  for (const [ax, az, bx, bz, r] of henleyGores(wedges, vert, W.groundAt)) bar(ax, az, bx, bz, .45, r.br ? r : null, 1, near0(r, (ax + bx) / 2, (az + bz) / 2), [0, 0, r.br ? 0 : 1, 1]);
  // Circle Drive. Keep the full width of the walkway where the
  // crossing below the north stairs runs diagonally across the drive.
  function hillCrossing(ax, az, bx, bz, width, count) {
    const dx = bx - ax, dz = bz - az, s = width / (2 * Math.hypot(dx, dz));
    for (let i = 0; i < count; i++) {
      const t = (i + .5) / count, x = ax + dx * t, z = az + dz * t;
      bar(x + s * dz, z - s * dx, x - s * dz, z + s * dx, .334, null);
    }
  }
  hillCrossing(-580.23, 593.82, -575.51, 591.47, 3, 8);
  hillCrossing(-591.24, 570.46, -584.51, 572.45, 2.49, 10);
  hillCrossing(-564.56, 620.25, -559.84, 617.95, 2.54, 8);
  // Angled parking in front of Austin Peay. In the local frame the
  // first row of points follows the sidewalk and the second the drive.
  const mark = (x, z, u, v, w = .13) => {
    const c = Math.cos(.443), s = Math.sin(.443);
    const pos = (a, b) => [-604.01 - s * a + c * b, 599.37 - c * a - s * b];
    bar(...pos(x, z), ...pos(u, v), w, null);
  };
  for (const x of [-2.91, -.26, 2.41, 5.05, 7.77, 10.41, 13.08]) {
    mark(x, 19.35 + .024 * x, x + 2.85, 23.94);
  }
  // Hatched aisle beside the last accessible space and the curb ramp.
  mark(15.93, 23.94, 23.42, 23.31, .153);
  mark(13.08, 19.66, 21.09, 19.85, .151);
  mark(21.09, 19.85, 23.42, 23.31, .153);
  for (let i = 0; i < 5; i++) {
    mark(17.18 + i * 1.265, 23.83 - i * .107, 14.415 + i * 1.335, 19.69 + i * .032, .173);
  }
  if (W.city.roads.some(r => r[3] === 'West Jackson Avenue')) jacksonLotPaint(bar);
  if (W.city.roads.some(r => r[3] === 'West Depot Avenue')) {
    const { first, spaces, pitch, width } = depotParking;
    const line = depotPath.curb - width, start = first - pitch / 2;
    bar(...terminalPoint(start, line), ...terminalPoint(start + spaces * pitch, line), .1, null, 2);
    for (let i = 0; i <= spaces; i++) {
      const u = start + i * pitch;
      bar(...terminalPoint(u, line + .05), ...terminalPoint(u, depotPath.curb - .25), .1, null, 2);
    }
    regasPaint(bar, roads.find(r => r.br && r.name === 'North Gay Street'));
  }
  if (W.city.roads.some(r => r[3] === 'East Summit Hill Drive' && r[0][0] === 4634)) summitPaint(bar);
  if (W.city.roads.some(r => r[3] === 'Cumberland Avenue' && r[0][0] === -7451)) campusPaint(bar);
  if (W.city.roads.some(r => r[3] === 'West 5th Avenue' && r[0][0] === -6049)) fifthPaint(bar);
  if (W.city.roads.some(r => r[3] === 'Neyland Drive' && r[0][0] === -2641)) {
    neylandStops(bar);
    stadiumMedianPaint(bar);
  }
  if (W.city.roads.some(r => r[3] === 'Mimosa Avenue Southeast' && r[0][0] === 3813)) mimosaLines(vert, W.groundAt);
  if (W.city.roads.some(r => r[3] === 'Sherrod Road Southeast' && r[0][0] === 7108)) sherrodStops(bar);
  if (W.city.roads.some(r => r[3] === 'Sevier Avenue Southeast' && r[0][0] === 9224)) sevierPaint(bar, vert, W.groundAt);
  if (W.city.roads.some(r => r[3] === 'Riverfront Way' && r[0][0] === 9842)) riverfrontParkingLines(bar);
  const hall = roads.find(r => r.br && r.name === 'Hall of Fame Drive' && r.p[0][0] === 813.3);
  if (hall?.dk) hallBridgePaint({ br: true, height: (x, z) => along(hall.dk, x, z)[1] + .075 }, bar);
  const muroran = W.city.roads.some(r => r[3] === 'Muroran Drive');
  if (muroran) muroranPaint(bar, vert, W.groundAt);
  if (callaway) callawayPaint(vert,W);
  if (roads.some(r => r.p[0][0] === -786.7 && r.p[0][1] === -735.6)) forkPaint(vert, W.groundAt);
  if (interstate) interstatePaint(vert, W.groundAt);
  if (southBend && northBend) parkwayPaint(vert, W.groundAt);
  if (roads.some(coliseumLane)) coliseumPaint(bar, vert, W.groundAt);
  if (roads.some(r => r.name === 'Marion Street')) marionPaint(bar, vert, W.groundAt);
  for (const r of roads) if (r.name === 'Historic Preservation Drive') preservationPaint(r, at, bar, vert, W.groundAt);
  if (roads.some(r => r.name === 'Florida Street')) floridaPaint(bar, vert, W.groundAt);
  if (roads.some(r => r.name === 'Council Place Southeast')) councilPaint(vert, W.groundAt);
  drawDriveways(W.city, vert, W.groundAt);
  if (W.city.roads.some(r => r[3] === 'Estabrook Road' && r[0][0] === -2421)) estabrookPaint(bar, vert, W.groundAt);
  if (roads.some(southApproach)) southApproachPaint(bar, vert, W.groundAt);
  medianPaint(bar, W.city);
  // Neyland Drive at Walnut. The westbound bar ends at the modeled
  // curb, inside the northern flare visible in the aerial.
  if (roads.some(neylandEast)) {
    bar(263.4,399.62,269.04,411.02,.58,null);
    bar(277.79,375.13,282.91,385.48,.58,null);
    // The southern approach is a two-way service drive with a
    // short bar against the rounded corner under the footbridge.
    bar(284.58,406.23,288.98,403.87,.54,null);
    bar(269.49,410.71,276.55,407.49,.15,null);
  }
  if (W.city.roads.some(r => r[3] === 'South Gay Street')) junctionPavers(bar);
  const taken = [];
  for (const c of painted) {
    const { r, dx, dz, x, z } = c, hw = r.w / 2;
    if (x === -562.2 && z === 619.1 || x === -588.1 && z === 571) continue;
    if (x === 588.9 && z === -793.2 || x === 575.4 && z === -791.7 || x === 696.5 && z === -783.5) continue;
    // regasPaint supplies all four arms, including the two skew crossings.
    if (x === -111.7 && z === -806.6 || x === -118.4 && z === -801.8 || x === -116.5 && z === -812.5) continue;
    if (muroran && (x === -333.7 && z === -86.7 || x === -340.6 && z === -100.5)) continue;
    // The mapped point on the south arm had no corresponding road.
    // One survey covers all four arms and the slip lane.
    if (x === 414.5 && z === 210.6) {
      hillCrosswalks(bar);
      continue;
    }
    if (x === 431.9 && z === 204.6 || x === 436.9 && z === 216 ||
        x === 417.7 && z === 200.9 || x === 424.7 && z === 217.3 || x === 420.9 && z === 208.1) continue;
    // The Riverwalk zebra sits on the 7 m runout. The top of the slab
    // in bridge.js is 25 mm above the last deck station. At the west
    // curb, exposed terrain rises slightly above the slab.
    if (x === 594.1 && z === 692.7) {
      const deck = W.city.decks.find(isGayBridge);
      if (deck) {
        const top = deck[0].at(-1)/10 + .025;
        const height = (a,b) => Math.max(top, W.groundAt(a,b)) + .05;
        drawCrossing({ ...c, r: { ...r, height } }, bar, taken);
        continue;
      }
    }
    if (x === 999.8 && z === -817.1) {
      nelsonPaint(bar);
      continue;
    }
    if (x === 1000.3 && z === -829.5) continue;
    if (x === 344.9 && z === -717) {
      summitRampPaint(bar);
      continue;
    }
    if (gayWalk(x, z)) {
      if (x === 611.5) sevierJunction(bar, vert, W.groundAt);
      continue;
    }
    // One skew walk spans both mapped carriageways at Second Creek.
    if (x===-151.1 && z===745.1) {
      for (let i = 0; i < 25; i++) {
        const a = -152.84+.411*i, b = 743.19+.454*i;
        const t = i===24 ? .65 : 1; // end at the modeled riverside curb
        bar(a-1.11,b+.95,a+1.11*t,b-.95*t,.31,null);
      }
      continue;
    }
    if (x===-145.7 && z===752) {
      // The eastbound stop sits three meters onto the bridge deck.
      const deck = roads.find(o => o.br && o.name==='Neyland Drive' && o.p[0][0]===-164 && o.p[0][1]===778.6);
      bar(-151.7,754.4,-145.9,759,.55,deck,1,deck ? deck.L-3 : 0);
      continue;
    }
    if (x===-135 && z===732.2) {
      bar(-133.46,720.4,-128.79,724.25,.55,null);
      continue;
    }
    if (circleParkPaint(c, bar)) continue;
    if (measuredPaint(c, bar)) continue;
    if (campusCrossing(x, z)) continue;
    if (x === -650.8 && z === -928.6) continue;
    if (jacksonPaint(x, z, bar, vert, W.groundAt)) continue;
    if (blackstockCrossing(x, z, bar)) continue;
    if (cityCountyCrossing(x, z)) {
      // Main Street has red pavers bordered in white, with a tactile strip
      // on the south curb ramp. Center the crossing between the bollards.
      const X = x + .62 * dx, Z = z + .62 * dz;
      const strip = (a, b, width, kind) => bar(X - dz * a, Z + dx * a, X - dz * b, Z + dx * b, width, r, kind, c.s);
      strip(-hw - c.d, hw - c.d - 1.02, 5.94, 3);
      strip(hw - c.d - .48, hw - c.d + .11, 2.57, 4);
      continue;
    }
    drawCrossing(c, bar, taken);
    if (x === -891.5 && z === 566.8) continue; // campusPaint spans the turn lane at 16th
    let j = null; for (const q of r.J) if (Math.abs(q[0] - c.s) < 26 && (!j || Math.abs(q[0] - c.s) < Math.abs(j[0] - c.s))) j = q; if (!j) continue; const d = j[0] > c.s ? 1 : -1; if (r.one && d < 0) continue; const back = 3.1 + reach(c), X = x - dx * d * back, Z = z - dz * d * back, o0 = r.one ? -hw + .5 : .3, o1 = hw - .5; bar(X - dz * d * o0, Z + dx * d * o0, X - dz * d * o1, Z + dx * d * o1, .5, r, 1, c.s - d * back); }
  // the outer line of each turn or merge lane
  for (const r of roads) {
    const bay = extra.bays.get(r.i);
    if (!bay || interstate && r === east) continue;
    const point = s => {
      const [x, z, dx, dz] = at(r, s);
      // The inside yellow bends toward the raised median at Walnut.
      const flare = neylandEast(r) ? 1.45 * clamp((s-304)/21,0,1) : 0;
      const v = bay.side * (r.w / 2 - .75 + bay.width(s) + flare);
      return [x - dz * v, z + dx * v];
    };
    // The northbound Henley turn lane ends before the Western zebra.
    const setback = r.name === 'Henley Street' && r.p[0][0] === -163.2 ? 2.2 : 0;
    const first = neylandEast(r) ? medianEnd : bay.from;
    if (neylandEast(r)) neylandMedianPaint(bar,vert,W.groundAt);
    const end = Math.min(neylandEast(r) ? 362.39 : bay.to, r.L), n = Math.ceil((end - first) / 4);
    for (let k = 0; k < n; k++) {
      const [a, b] = [k, k + 1].map(q => point(first + (end - first) * q / n - (q === n ? setback : 0)));
      if (r === landingGores?.bay && a[0] < 511) continue;
      bar(...a, ...b, .12, null, bay.side < 0 ? 5 : 1);
    }
  }
  if (W.city.roads.some(r => r[4] && summitSpan(r))) summitBridgePaint(W, bar, vert);
  // arrows in the lanes
  const lanesOf = arrowRoads(W.city.roads);
  for (const [k, [, , list]] of arrows.entries()) {
    const r = roads.find(q => q.i === lanesOf[k]);
    if (!r) continue;
    const frame = layout.frame(r);
    for (const { s, lane, way, shape, slight } of parseArrows(list)) {
      const [x, z, dx, dz] = at(r, s), lo = frame.lo(s), hi = frame.hi(s), v = laneMiddle(frame.marks(s), lane, lo, hi, extra.bays.get(r.i), s);
      for (const t of arrowShape(shape, slight)) for (const [a, b] of t) {
        const u = a * way, q = v + b * way, X = x + dx * u - dz * q, Z = z + dz * u + dx * q;
        vert(X, yAt(r, X, Z, s + u) + .005, Z, [0, 0, .5, r.br ? -.75 : -1], [0, 0, 0, 0]);
      }
    }
  }
  // Adjacent stalls can supply the same divider from either side. Compare
  // endpoints at mesh precision after placement so parking stays seeded.
  const stallLines = new Set();
  for (const l of lots) for (const [ax, az, bx, bz] of l) {
    // The east end of the old parking row is inside the excavation
    // behind the Daylight Building. Keep the lines west of the fence.
    const x = (ax + bx) / 2, z = (az + bz) / 2;
    if (jacksonStall(x, z) || regasStall(x, z)) continue;
    if (x > -66 && x < 21 && z > -222 && z < -135) {
      const u = (x - 10.3) * .908966 - (z + 176.3) * .416871;
      const v = (x - 10.3) * .416871 + (z + 176.3) * .908966;
      if (u > -60 && u < 3 && v > -49 && v < -30) continue;
    }
    const a = [Math.fround(ax), Math.fround(az)].join(), b = [Math.fround(bx), Math.fround(bz)].join();
    const key = a < b ? a + '/' + b : b + '/' + a;
    if (stallLines.has(key)) continue;
    stallLines.add(key);
    bar(ax, az, bx, bz, .1, false, 2);
  }
  drawCovers(W.city, vert, W.groundAt);   // last, so that no paving covers them
  // The measured streets at Depot and Central carry their own markings.
  if (W.city.roads.some(r => r[3] === 'West Depot Avenue')) {
    const p = [], a = [], b = [], c = []; const put = v => { p.push(v[0], v[1], v[2]); a.push(...v.slice(3, 7)); b.push(...v.slice(7, 11)); c.push(...v.slice(11, 15)); };
    for (let i = 0; i < P.length / 3; i += 3) {
      const tri = [i, i + 1, i + 2].map(k => [...P.slice(k * 3, k * 3 + 3), ...A.slice(k * 4, k * 4 + 4), ...B.slice(k * 4, k * 4 + 4), ...C.slice(k * 4, k * 4 + 4)]);
      if (tri.every(v => v[0] < -24 || v[0] > 225 || v[2] > -870)) tri.forEach(put); else outsideZone(tri).flat().forEach(put);
    }
    for (const [to, from] of [[P, p], [A, a], [B, b], [C, c]]) { to.length = 0; for (const v of from) to.push(v); }
  }
  // paint that runs off a deck's edge would hang down to the river: leave out whatever is steeper than any street
  { let o = 0; const cp = (a, n, i) => { for (let k = 0; k < n * 3; k++) a[o * n * 3 + k] = a[i * n * 3 + k]; }; for (let i = 0; i * 9 < P.length; i++) { const j = i * 9, y0 = Math.min(P[j + 1], P[j + 4], P[j + 7]), y1 = Math.max(P[j + 1], P[j + 4], P[j + 7]), l = Math.max(Math.hypot(P[j] - P[j + 3], P[j + 2] - P[j + 5]), Math.hypot(P[j] - P[j + 6], P[j + 2] - P[j + 8])); if (y1 - y0 > .6 + l * .3) continue; cp(P, 3, i); cp(A, 4, i); cp(B, 4, i); cp(C, 4, i); o++; } P.length = o * 9; A.length = B.length = C.length = o * 12; }
  const g = new T.BufferGeometry(), F = (a, n) => new T.Float32BufferAttribute(a, n); g.setAttribute('position', F(P, 3)); const nn = new Float32Array(P.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 1; g.setAttribute('normal', new T.BufferAttribute(nn, 3)); g.setAttribute('aA', F(A, 4)); g.setAttribute('aB', F(B, 4)); g.setAttribute('aC', F(C, 4)); void X; void pip;
  const m = new T.Mesh(g, patch(new T.MeshStandardMaterial({ roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8, envMapIntensity: .4 }), { uniforms: u, vpars: 'attribute vec4 aA,aB,aC; varying vec4 vA,vB,vC; varying vec2 vXZ;', v: { begin_vertex: 'vXZ=position.xz; vA=aA; vB=aB; vC=aC;' }, fpars: LAND + 'varying vec4 vA,vB,vC; varying vec2 vXZ;\n' + ROADS, f: { color_fragment: 'road();\n#if MARKS==1\ngO=vec4(gM,0.,1.);\n#endif\nif(gO.a<.004) discard; diffuseColor.rgb=gO.rgb/max(gO.a,.001)*mix(1.,1.,gO.a); diffuseColor.a=gO.a*(1.-smoothstep(900.,1700.,length(vHz)));', roughnessmap_fragment: 'float roughnessFactor=gR;', emissivemap_fragment: LIT } }));
  m.receiveShadow = true; m.renderOrder = 1; return m;
}
export { HALF };
