// October 2025 NAIP, rotated to the Southern Railway axes. Coordinates
// are quarter metres from the upper left of the inspection crop.
function point(i,j) {
  const u=(i-360)/4, v=(j-146)/4;
  return [95+.79016*u+.61291*v,-925-.61291*u+.79016*v];
}

export function depotLotPaint(bar) {
  const line=(x,y,a,b)=>bar(...point(x,y),...point(a,b),.105,false,2);
  // Station parking. The opposing angled rows share a centre stripe.
  line(166,209,365,209);
  for(let x=168;x<=360;x+=12) {
    line(x,209,x+13,188);
    line(x,209,x-12,230);
  }
  for(const first of [146,309]) for(let x=first;x<=first+108 && x<=374;x+=12) {
    line(x,143,x+12,165);
  }
  for(const [a,b] of [[54,109],[193,254],[316,372]]) {
    for(let x=a;x<=b;x+=11) line(x,83,x,104);
  }
  // Central Street side. Keep the entrances and the central aisle open.
  line(564,116,564,227);
  for(let y=116;y<=227;y+=11) {
    for(const x of [477,542,564,628]) line(x,y,x+22,y);
  }
  for(let x=533;x<=646;x+=11) line(x,59,x,80);
  for(let x=435;x<=645;x+=11) {
    const y=264-(x-435)*.115;
    if(x<480||x>487) line(x,y,x+3,y+21);
  }
}
