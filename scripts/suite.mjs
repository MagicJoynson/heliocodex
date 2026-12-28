// The full set of checks a release needs, side by side. Run after `npm run build`:
//   NODE_PATH=$(npm root -g) npm run suite
// It serves dist itself. Three lanes run at once: the chart check (the longest, three pages at a time), the
// outside-link report (it only waits on other people's servers), and everything else one after another.
// Every check runs whole, each with its own log in the folder printed at the end. Exits 1 if any check fails.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, mkdtempSync, openSync, closeSync } from 'node:fs';
import { join, dirname, extname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
if (!existsSync(join(dist, 'index.html'))) { console.error('No dist folder: run npm run build first.'); process.exit(1); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'text/xml' };
const server = createServer((q, r) => {
  const path = resolve(dist, '.' + decodeURIComponent(q.url.split('?')[0]));
  const file = path.startsWith(dist) && [path, `${path}.html`, join(path, 'index.html')].find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(r);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const BASE = `http://127.0.0.1:${server.address().port}`;

const LANES = [
  ['check:charts'],
  ['check:links'],
  ['check', 'check:type', 'check:steps', 'check:questions', 'check:lesson-ld', 'check:dates', 'check:barred-sources', 'check:events', 'check:object-bar', 'check:budget',
    'check:rides', 'test:content', 'test:sky', 'test:search', 'test:governor', 'test:moons', 'test:atlas', 'test:phone-line', 'test:names', 'test:pick', 'test:keep', 'test:worlds', 'test:credit', 'test:calc', 'test:handover', 'test:labels', 'check:shapes', 'check:atlas-labels',
    'check:corrections', 'check:old-values', 'check:star-counts', 'check:routes', 'check:tryit', 'check:first-things', 'check:pleiades', 'check:large-text', 'check:buttons', 'check:home-sky', 'check:moons', 'check:ride-list', 'check:ride-words'],
];
// these two are given the address as an argument; the others read BASE where they need a server
const WANTS_ADDRESS = new Set(['check:shapes', 'check:atlas-labels']);
const LIMIT = 40 * 60 * 1000;
const logs = mkdtempSync(join(tmpdir(), 'suite-'));
const began = Date.now();
const failed = [];
const mins = (ms) => `${Math.floor(ms / 60000)}m ${String(Math.round(ms / 1000) % 60).padStart(2, '0')}s`;
function run(name) {
  const t = Date.now();
  const log = openSync(join(logs, `${name.replace(':', '-')}.log`), 'w');
  const args = ['run', '-s', name, ...(WANTS_ADDRESS.has(name) ? ['--', BASE] : [])];
  return new Promise((done) => {
    const child = spawn('npm', args, { cwd: root, env: { ...process.env, BASE }, stdio: ['ignore', log, log], detached: true });
    const stop = setTimeout(() => process.kill(-child.pid), LIMIT);
    child.on('close', (code) => {
      clearTimeout(stop); closeSync(log);
      if (code !== 0) failed.push(name);
      console.log(`${code === 0 ? 'ok  ' : 'FAIL'} ${name} (${mins(Date.now() - t)})`);
      done();
    });
  });
}
await Promise.all(LANES.map(async (lane) => { for (const name of lane) await run(name); }));
server.close();
console.log(`${failed.length ? `FAILED: ${failed.join(', ')}` : 'All checks passed'} in ${mins(Date.now() - began)}. Logs: ${logs}`);
process.exit(failed.length ? 1 : 0);
