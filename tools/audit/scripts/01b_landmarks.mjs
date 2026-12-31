// node 01b_landmarks.mjs <checkout> <workdir> : names and boxes of the individually modeled objects
import { writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const [repo,out,port='5632']=process.argv.slice(2); const req=createRequire(repo+'/package.json'); const { createServer }=await import(req.resolve('vite').replace(/index\.cjs$/,'dist/node/index.js')); const pw=req('playwright');
const server=await createServer({root:repo,logLevel:'error',cacheDir:out+'/ortho/.vite2',server:{port:+port,strictPort:true,hmr:false,watch:null}}); await server.listen();
const b=await pw.chromium.launch({args:['--use-angle=metal','--ignore-gpu-blocklist']});
try{ const p=await b.newPage({viewport:{width:400,height:300}}); await p.goto(`http://localhost:${port}/?q=low&view=0,900,0,0,0,0.01`); await p.waitForFunction(()=>document.title==='ready',null,{timeout:900000});
 const r=await p.evaluate(async()=>{ const o=[]; const Box=land.g.children.find(c=>c.isMesh)?.geometry; const T=await import('/node_modules/three/build/three.module.js').catch(()=>null);
  const box=m=>{ let a=[1e9,1e9,1e9],z=[-1e9,-1e9,-1e9]; m.updateMatrixWorld(true); m.traverse(q=>{ if(!q.isMesh)return; const g=q.geometry; g.computeBoundingBox(); const B=(q.isInstancedMesh?(q.computeBoundingBox(),q.boundingBox):g.boundingBox).clone().applyMatrix4(q.matrixWorld); ['x','y','z'].forEach((k,i)=>{a[i]=Math.min(a[i],B.min[k]);z[i]=Math.max(z[i],B.max[k]);}); }); return [...a,...z].map(v=>+v.toFixed(1)); };
  const walk=(m,d,path)=>{ if(m.name) { o.push({name:m.name,path,box:box(m)}); return; } if(d<4) m.children.forEach(c=>walk(c,d+1,path)); }; land.g.children.forEach(c=>walk(c,0,'land')); city.scene.children.forEach(c=>walk(c,0,'city')); return o; });
 writeFileSync(out+'/model/landmarks.json',JSON.stringify(r)); console.log(r.length); for(const q of r) console.log(q.path,q.name,q.box.join(',')); } finally{ await b.close(); await server.close(); }
