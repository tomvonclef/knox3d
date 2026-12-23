// Reads the baked map from this package's own folder, for programs that run in Node.
import { readFile } from 'node:fs/promises';
export const read = async p => { const b = await readFile(new URL('../public/' + p, import.meta.url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
