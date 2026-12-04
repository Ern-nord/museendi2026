// Construit le site statique dans dist/ (servi tel quel par Vercel).
import { build } from 'esbuild';
import fs from 'node:fs';

const PARTS = ['p1_core', 'p2_world', 'p3_rooms', 'p4_game', 'p5_casino', 'p6_head', 'p6_fx', 'p7_comm', 'p8_inventions'];
const extra = process.argv.includes('--test') ? ['\n' + fs.readFileSync('test/dbg.js', 'utf8')] : [];
// Les sources du musée partagent une même portée : on les concatène, puis esbuild empaquette.
fs.writeFileSync('src/.main.js', PARTS.map(p => fs.readFileSync(`src/${p}.js`, 'utf8')).concat(extra).join('\n'));

fs.rmSync('dist', { recursive: true, force: true });
fs.cpSync('public', 'dist', { recursive: true });
const common = { bundle: true, format: 'esm', minify: !extra.length, target: 'es2020', legalComments: 'none', logLevel: 'warning' };
await build({ ...common, entryPoints: ['src/.main.js'], outfile: 'dist/game.js', loader: { '.txt': 'text' } });
await build({ ...common, entryPoints: ['src/manette/manette.js'], outfile: 'dist/manette/manette.js' });
fs.copyFileSync('src/manette/index.html', 'dist/manette/index.html');
fs.copyFileSync('src/flopy.txt', 'dist/flopy.txt');
fs.rmSync('src/.main.js');
console.log('Musée construit dans dist/');
