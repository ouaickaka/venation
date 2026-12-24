// What the owner still has to look at. seen.json keeps a mark for each icon as it was last shown, and which are undecided.
//   node review/status.mjs              what is new, changed or undecided
//   node review/status.mjs seen         all of it has been shown; new icons stay undecided
//   node review/status.mjs keep NAME..  decided, so they join the set
//   node review/status.mjs ask NAME..   undecided again
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const file = `${import.meta.dirname}/seen.json`;
const svg = `${import.meta.dirname}/../svg`;

/** One short mark for each icon, made from all its pictures. */
function marks() {
  const folders = readdirSync(svg).sort();
  return Object.fromEntries(readdirSync(`${svg}/${folders[0]}`).sort().map((name) => {
    const all = createHash('sha256');
    for (const f of folders) all.update(readFileSync(`${svg}/${f}/${name}`));
    return [name.replace('.svg', ''), all.digest('hex').slice(0, 12)];
  }));
}

const load = () => existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { marks: {}, undecided: [] };

/** For each icon: its tag, `new`, `changed` or none, and whether it is undecided. */
export function status() {
  const before = load();
  return Object.fromEntries(Object.entries(marks()).map(([n, m]) => {
    const tag = !before.marks[n] ? 'new' : before.marks[n] !== m ? 'changed' : '';
    return [n, { tag, undecided: tag === 'new' || before.undecided.includes(n) }];
  }));
}

if (process.argv[1] === import.meta.filename) {
  const [, , what, ...names] = process.argv;
  const now = status();
  const unknown = names.filter((n) => !now[n]);
  if (unknown.length) throw new Error(`no icon called ${unknown.join(', ')}`);
  const undecided = new Set(Object.keys(now).filter((n) => now[n].undecided));
  const save = (m) => writeFileSync(file, JSON.stringify({ marks: m, undecided: [...undecided].sort() }, null, 1) + '\n');
  if (what === 'seen') save(marks());
  if (what === 'keep') { names.forEach((n) => undecided.delete(n)); save({ ...load().marks, ...Object.fromEntries(names.map((n) => [n, marks()[n]])) }); }
  if (what === 'ask') { names.forEach((n) => undecided.add(n)); save(load().marks); }
  for (const [n, s] of Object.entries(status())) if (s.tag || s.undecided) console.log(n, s.tag, s.undecided ? 'undecided' : '');
}
