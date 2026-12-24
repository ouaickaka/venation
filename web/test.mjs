// Every icon a website shows has the same dots as its SVG file. node web/test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { svg } from './index.js';

let count = 0;
for (const variant of ['', '-line']) {
  for (const [file, sizes] of [[`icons${variant}`, [16, 24]], [`icons${variant}-large`, [48]]]) {
    const icons = Object.entries(await import(`./${file}.js`));
    for (const size of sizes) {
      const folder = new URL(`../svg/${size}${variant}/`, import.meta.url);
      assert.equal(readdirSync(folder).length, icons.length);
      for (const [name, icon] of icons) {
        const path = (text) => text.match(/ d="([^"]*)"/)[1];
        assert.equal(path(svg(icon, { size })), path(readFileSync(new URL(`${name.toLowerCase()}.svg`, folder), 'utf8')), `${name} at ${size}${variant}`);
        count++;
      }
    }
  }
}
assert.match(svg(['AAA='], { label: '"<' }), /aria-label="&#34;&#60;"/);
console.log(`${count} pictures match`);
