// node 02_ortho.mjs <checkout> <outdir> [port] [i0 i1 j0 j1]
// True top-down orthographic captures of the whole model at 0.25 m: height without trees or cars, height with trees, and color.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs'; import { createRequire } from 'node:module';
const [repo,out,port='5631',i0='0',i1='8',j0='0',j1='8']=process.argv.slice(2); mkdirSync(out,{recursive:true});
const req=createRequire(repo+'/package.json'); const { createServer }=await import(req.resolve('vite').replace(/index\.cjs$/,'dist/node/index.js')); const pw=req('playwright');
const server=await createServer({root:repo,logLevel:'error',cacheDir:out+'/.vite',server:{port:+port,strictPort:true,hmr:false,watch:null}}); await server.listen();
const b=await pw.chromium.launch({args:['--use-angle=metal','--ignore-gpu-blocklist']});
try{
 const p=await b.newPage({viewport:{width:1024,height:1024}}); p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));
 await p.goto(`http://localhost:${port}/?q=high&view=0,900,0,0,0,0.01`); await p.waitForFunction(()=>document.title==='ready',null,{timeout:600000});
 console.log('ready',await p.evaluate(()=>{const g=V.r.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e&&g.getParameter(e.UNMASKED_RENDERER_WEBGL)}));
 await p.evaluate(()=>{ const T=V.scene.constructor; V.scene.onBeforeRender=()=>{}; V.scene.onAfterRender=()=>{};
  const NEAR=1,FAR=1001,H=700;
  window.shot=async(cx,cz,trees,depth,season)=>{ setSeason(season); const c=V.cam; V.resize(); c.near=NEAR;c.far=FAR; c.position.set(cx,H,cz); c.up.set(0,0,-1); c.lookAt(cx,0,cz);
   const r=128,e=c.projectionMatrix.elements; e.fill(0); e[0]=1/r; e[5]=1/r; e[10]=-2/(FAR-NEAR); e[14]=-(FAR+NEAR)/(FAR-NEAR); e[15]=1; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
   for(const t of city.trees) for(const m of [t.hi,t.lo,t.bare?.hi,t.bare?.lo]) if(m) m.visible=false;
   if(trees) for(const t of city.trees) { if(season==='winter'&&t.bare) t.bare.hi.visible=true; else t.hi.visible=true; }
   U.uTime.value=12; V.time(0,true); V.render(.016,V.cam.position.clone().set(cx,30,cz),city.far);
   if(!depth) return null;
   const {cameraDepth}=await import('/tools/cameraDepth.js'); const d=cameraDepth(V); const f=new Float32Array(Uint8Array.from(atob(d.base64),x=>x.charCodeAt(0)).buffer); const o=new Int16Array(f.length);
   for(let i=0;i<f.length;i++){ const t=(f[i]-1/NEAR)/(1/FAR-1/NEAR); o[i]=f[i]===0?-32768:Math.round((H-(NEAR+t*(FAR-NEAR)))*100); }
   const u=new Uint8Array(o.buffer); let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode(...u.subarray(i,i+32768)); return btoa(s); }; });
 for(let j=+j0;j<+j1;j++)for(let i=+i0;i<+i1;i++){ const cx=-1024+256*i+128,cz=-1024+256*j+128,n=`${out}/${i}_${j}`; if(existsSync(n+'_tree.png')) continue; const t=Date.now();
  writeFileSync(n+'_bare.i16',Buffer.from(await p.evaluate(([x,z])=>shot(x,z,false,true,'summer'),[cx,cz]),'base64')); await p.screenshot({path:n+'_bare.png'});
  writeFileSync(n+'_tree.i16',Buffer.from(await p.evaluate(([x,z])=>shot(x,z,true,true,'summer'),[cx,cz]),'base64')); await p.screenshot({path:n+'_tree.png'});
  console.log(i,j,Date.now()-t,'ms'); }
}finally{ await b.close(); await server.close(); }
