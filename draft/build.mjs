// Makes draft/index.html, one file that opens without a server.
// Needs esbuild, tymbal beside this folder, and ./venation-bin: node draft/build.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { status } from './status.mjs';

const here = import.meta.dirname;
const tymbal = `${here}/../../tymbal`;
// A browser's space is not as wide as its dots, so gaps are the braille character with no dots.
const icon = (...how) => execFileSync(`${here}/../venation-bin`, how, { encoding: 'utf8' }).slice(0, -1).replaceAll(' ', '\u2800').split('\n');
const beside = (names, ...how) => {
  const all = names.map((n) => icon(n, ...how));
  return all[0].map((_, row) => all.map((a) => a[row]).join('\u2800\u2800')).join('\n');
};
const bot = icon('bot', 'small');
const said = ['', '<u>midge</u>  3 bots', '<i>2 working, 1 waiting for you</i>', ''];
const term = [
  bot.map((l, k) => `${l}   ${said[k]}`).join('\n'),
  '<i>─────────────────────────────────────────────────────────────</i>',
  '✓ fabre    <i>the build is done</i>\n⧗ wren     <i>starts at 09:00</i>\n<u>! moth     delete 2 files?</u>\n❯ <i>type to answer</i>',
  '', '<i>small, shaded</i>', beside(['trash', 'skull', 'lock', 'chat', 'cell', 'bone'], 'small'),
  '', '<i>medium, line</i>', beside(['trash', 'skull', 'vial', 'chat', 'pulse'], 'medium', 'line'),
  '', '<i>large, shaded</i>', beside(['bot', 'skull'], 'large'),
].join('\n');
const jobs = Object.fromEntries(execFileSync(`${here}/../venation-bin`, ['list'], { encoding: 'utf8' }).trim().split('\n').map((l) => l.split('\t')));
const code = await build({ define: { JOBS: JSON.stringify(jobs), SEEN: JSON.stringify(status()) }, entryPoints: [`${here}/app.js`], bundle: true, minify: true, format: 'esm', write: false, alias: { tymbal: `${tymbal}/web/tymbal.js` } });
const put = { __FONT__: readFileSync(`${tymbal}/docs/fonts/BloodMono.woff2`, 'base64'), __TERM__: term, __CODE__: code.outputFiles[0].text.replaceAll('</script', '<\\/script') };
writeFileSync(`${here}/index.html`, readFileSync(`${here}/page.html`, 'utf8').replace(/__(FONT|TERM|CODE)__/g, (k) => put[k]));
