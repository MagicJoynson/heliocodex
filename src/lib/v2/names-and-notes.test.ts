// Run with: npm run test:names
import { answersTo, GALAXY_NAMES } from './search-names';
import { viewNote } from './view-note';

const failed: string[] = [];
const plain = (t: string) => t.toLowerCase().replace(/-/g, ' ');
const found = (typed: string) => GALAXY_NAMES.filter(([, name, others]) => answersTo(plain(typed), name, others, plain)).map(([, name]) => name);
for (const [typed, want] of [['Large Magellanic', 'Large Magellanic Cloud'], ['Small Magellanic', 'Small Magellanic Cloud'], ['LMC', 'Large Magellanic Cloud'], ['SMC', 'Small Magellanic Cloud'], ['Large Magellanic Cloud', 'Large Magellanic Cloud'],
  ['Andromeda galaxy', 'Andromeda'], ['Messier 31', 'Andromeda'], ['M31', 'Andromeda'], ['NGC 224', 'Andromeda'], ['Triangulum galaxy', 'Triangulum'], ['Messier 33', 'Triangulum'], ['M33', 'Triangulum']]) {
  if (!found(typed).includes(want)) failed.push(`"${typed}" does not find ${want}`);
}
if (found('Magellanic').length !== 2) failed.push('"Magellanic" should find both clouds');

const note = viewNote('A storm wider than the Earth', 'Simulated cloud detail and haze');
if (!note.includes('storm') || !note.includes('Simulated cloud detail')) failed.push(`a view hides what is drawn: ${note}`);
if (viewNote('Under the rings', undefined) !== 'Under the rings') failed.push('a view with nothing drawn says more than its own line');

if (failed.length) { console.error(failed.join('\n')); process.exit(1); }
console.log('Names and view notes OK.');
