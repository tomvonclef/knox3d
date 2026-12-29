// Opt in separately so the GLB preview stays usable without a city download.
import { downloadCity, latestCity } from '../../src/downloadCity.js';

const source = process.argv[2] ?? await latestCity();
if (!/^[0-9a-f]{40}$/.test(source)) throw new Error('Expected a full Knox3D city commit SHA');
console.log('Preparing the base MeshLoD city for', source);
const city = await downloadCity(source, 'out/block-streaming-city');
console.log(`Ready: ${city.tiles.length} blocks in out/block-streaming-city/`);
