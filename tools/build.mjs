/* node tools/build.mjs : assemble les pages .html à la racine à partir de tools/pages/*.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { page } from './coquille.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(here); const require = createRequire(import.meta.url);
globalThis.window = globalThis; require(path.join(root, 'assets/regles.js')); const R = globalThis.REGLES;
let n = 0; for (const f of fs.readdirSync(here + '/pages').filter(f => f.endsWith('.mjs')).sort()) { const m = await import('./pages/' + f); for (const p of [].concat(await m.default(R))) { fs.writeFileSync(path.join(root, p.fichier), page(p)); n++; } }
console.log(n + ' pages');
