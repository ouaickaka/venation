// Makes review/sheet.html: every icon at every size, undecided ones apart, new and changed ones marked. node review/sheet.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { status } from './status.mjs';

const here = import.meta.dirname;
const is = status();
const names = execFileSync(`${here}/../venation-bin`, ['list'], { encoding: 'utf8' }).trim().split('\n').map((l) => l.split('\t')[0]);
const picture = (folder, name, to) => readFileSync(`${here}/../svg/${folder}/${name}.svg`, 'utf8').replace(/width="\d+" height="\d+"/, `width="${to}" height="${to}"`);
const sizes = [['shaded', ''], ['line', '-line']].flatMap(([v, end]) => [[48, 96], [24, 72], [16, 48]].map(([z, to]) => [z === 48 ? `${v}<br>48` : z, `${z}${end}`, to]));

function section(title, all) {
  let out = all.length ? `<h2>${title} <small>${all.length}</small></h2>` : '';
  for (let k = 0; k < all.length; k += 12) {
    const some = all.slice(k, k + 12);
    out += `<table><tr><th></th>${some.map((n) => `<td class="name ${is[n].tag}">${names.indexOf(n) + 1}. ${n}${is[n].tag ? `<br><b>${is[n].tag}</b>` : ''}</td>`).join('')}</tr>`;
    for (const [label, folder, to] of sizes) out += `<tr class="${to === 96 ? 'first' : ''}"><th>${label}</th>${some.map((n) => `<td class="${is[n].tag}">${picture(folder, n, to)}</td>`).join('')}</tr>`;
    out += '</table>';
  }
  return out;
}

writeFileSync(`${here}/sheet.html`, `<!doctype html><meta charset="utf-8"><title>venation: every icon</title><style>
body { margin: 0; padding: 8px 20px 24px; background: #0c0c0c; color: #e8e6e0; font: 14px Menlo, monospace; width: 1500px; box-sizing: border-box; }
h2 { margin: 24px 0 12px; font-size: 22px; text-transform: uppercase; } small { color: #8d8885; }
table { border-spacing: 0; margin-bottom: 20px; } td, th { width: 116px; padding: 7px 10px; text-align: center; font-weight: 400; box-sizing: border-box; }
th { text-align: left; width: 80px; } .name { font-size: 13px; font-weight: 700; vertical-align: top; } .first > * { border-top: 1px solid #444; } svg { display: block; margin: auto; }
.new, .changed { background: #2a0d13; } b { display: inline-block; background: #da223c; color: #0a0a0a; padding: 0 6px; margin-top: 3px; }
</style>${section('Undecided', names.filter((n) => is[n].undecided))}${section('The set', names.filter((n) => !is[n].undecided))}`);
