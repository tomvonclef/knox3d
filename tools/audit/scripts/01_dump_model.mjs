// node 01_dump_model.mjs <knox3d checkout> <workdir> : the model's data as plain files
import { writeFileSync } from 'node:fs';
const [repo,out]=process.argv.slice(2);
const { loadWorld } = await import(repo+'/src/world.js'); const { read } = await import(repo+'/src/read-node.js'); const { drawnTrees } = await import(repo+'/tools/drawnTrees.js');
const W=await loadWorld(read);
const g=new Float32Array(1024*1024), s=new Float32Array(1024*1024), w=new Float32Array(1024*1024);
for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){const x=i*2+1-1024,z=j*2+1-1024,k=j*1024+i;g[k]=W.groundAt(x,z);s[k]=W.surfAt(x,z);w[k]=W.walkAt(x,z);}
for(const [n,a] of [['ground',g],['surf',s],['walk',w]])writeFileSync(`${out}/model_${n}.f32`,Buffer.from(a.buffer));
writeFileSync(`${out}/model_nodes.f32`,Buffer.from(Float32Array.from(W.ground).buffer)); // the 4 m ground after everything loadWorld() does to it
writeFileSync(`${out}/model_cost.u8`,Buffer.from(W.cost0));
writeFileSync(`${out}/city.json`,JSON.stringify(W.city));
writeFileSync(`${out}/trees.json`,JSON.stringify(drawnTrees(W)));
// rim: outAt on an 8 m lattice between 1024 and 1216, and the coarse land
const rim=[];for(let z=-1500;z<=1500;z+=10)for(let x=-1500;x<=1500;x+=10){const d=Math.max(Math.abs(x),Math.abs(z));if(d>1026)rim.push([x,z,+W.outAt(x,z).toFixed(2)]);}
writeFileSync(`${out}/rim.json`,JSON.stringify(rim));
writeFileSync(`${out}/farB.json`,JSON.stringify(W.farB));
for(const k in W.city){const v=W.city[k];console.log(k,Array.isArray(v)?`[${v.length}] `+JSON.stringify(v[0]).slice(0,240):JSON.stringify(v).slice(0,160));}
console.log(drawnTrees(W).length,JSON.stringify(drawnTrees(W)[0]));
