// node 19_views.mjs <checkout> <outdir> <port> <views.json> : perspective renders. views.json is [[name,w,h,"x,y,z,tx,ty,tz@tod@fov@roll@overcast@exposure@season"],...]
import { mkdirSync, readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const [repo,out,port,list]=process.argv.slice(2); mkdirSync(out,{recursive:true}); const L=JSON.parse(readFileSync(list));
const req=createRequire(repo+'/package.json'); const { createServer }=await import(req.resolve('vite').replace(/index\.cjs$/,'dist/node/index.js')); const pw=req('playwright');
const server=await createServer({root:repo,logLevel:'error',cacheDir:out+'/.vite',server:{port:+port,strictPort:true,hmr:false,watch:null}}); await server.listen(); const b=await pw.chromium.launch({args:['--use-angle=metal','--ignore-gpu-blocklist']});
try{ const p=await b.newPage({viewport:{width:L[0][1],height:L[0][2]}}); p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200))); await p.goto(`http://localhost:${port}/?cars&q=high&view=${L[0][3].split('@')[0]}`); await p.waitForFunction(()=>document.title==='ready',null,{timeout:600000});
 for(const [n,w,h,c] of L){ await p.setViewportSize({width:w,height:h}); await p.waitForTimeout(300); const [v,t,f,r,o,e,s]=c.split('@');
  await p.evaluate(([v,t,f,r,o,e,s])=>{ V.resize(); V.cam.fov=f; V.cam.updateProjectionMatrix(); return go(v,t,r,o,e,s)},[v,+(t||0),+(f||55),+(r||0),+(o||0),+(e||1),s||'summer']); await p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:88,timeout:150000}); console.log(n); } }finally{ await b.close(); await server.close(); }
