// Runs scripts/check-lesson-steps.ts: writes an entry that imports every lesson scene file, bundles it with rolldown, runs it.
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const ids = readdirSync(resolve(root, 'src/lib/learn/scenes')).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)).sort();
mkdirSync(resolve(root, 'node_modules/.cache'), { recursive: true });
const entry = resolve(root, 'node_modules/.cache/lesson-steps-entry.ts');
writeFileSync(entry, [
  `import { run } from ${JSON.stringify(resolve(root, 'scripts/check-lesson-steps.ts'))};`,
  ...ids.map((id, i) => `import * as m${i} from ${JSON.stringify(resolve(root, `src/lib/learn/scenes/${id}.ts`))};`),
  `run({ ${ids.map((id, i) => `${JSON.stringify(id)}: m${i}`).join(', ')} });`,
].join('\n'));
const out = resolve(root, 'node_modules/.cache/lesson-steps.mjs');
execFileSync('npx', ['rolldown', entry, '--file', out, '--platform', 'node', '--log-level', 'warn'], { cwd: root, stdio: 'inherit' });
try { execFileSync('node', [out], { cwd: root, stdio: 'inherit' }); } catch { process.exit(1); }
