const $ = (id) => document.getElementById(id);
const component = (name) => name[0].toUpperCase() + name.slice(1);
/** An icon as SVG, from the picture made for its size. */
const icon = (name, size = 16, variant = 'line') => svg(size >= 48 ? [ICONS[name][variant][2]] : ICONS[name][variant].slice(0, 2), { size }).replace('<svg ', '<svg class="dots" ');

// Browsers allow no sound before the first press. After that everything marked has its cue, unless it is turned off.
const { play } = tymbal;
let sound = true;
try { sound = localStorage.getItem('sound') !== 'off'; } catch {}
function hear() {
  tymbal.setEnabled(sound);
  $('sound').textContent = `sound: ${sound ? 'on' : 'off'}`;
  $('sound').setAttribute('aria-pressed', sound);
}
$('sound').addEventListener('click', () => {
  sound = !sound;
  try { localStorage.setItem('sound', sound ? 'on' : 'off'); } catch {}
  hear();
  if (sound) play('toggle');
});
hear();
tymbal.bind();
/** Cuts off what is still ringing. The next press brings sound back. */
function hush() {
  tymbal.setEnabled(false);
  const again = () => tymbal.setEnabled(sound);
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, again, { once: true, capture: true });
}
// The engine is made ready as a press begins, so the first one is heard too.
for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { if (sound) tymbal.unlock(); }, { once: true, capture: true });

async function copy(text) {
  try { await navigator.clipboard.writeText(text); play('success', { weight: 'subtle' }); return 'copied'; } catch { return 'copy failed'; }
}
const timers = new WeakMap();
function tell(where, message) {
  clearTimeout(timers.get(where));
  where.textContent = message;
  timers.set(where, setTimeout(() => { where.textContent = ''; }, 2000));
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('.copy-button');
  if (b) tell(b.nextElementSibling, await copy($(b.dataset.copy).innerText.trim()));
});

// Every icon
const chosen = { variant: 'shaded', size: 48, name: 'ghost' };
for (const [id, all] of [['variant', ['shaded', 'line']], ['size', [16, 24, 48]]]) {
  $(id).innerHTML = all.map((x) => `<button type="button" data-tymbal="select" data-pick="${x}">${x}</button>`).join('');
  $(id).addEventListener('click', (e) => { const to = e.target.dataset.pick; if (to) { chosen[id] = id === 'size' ? +to : to; show(); } });
}
$('lens').innerHTML = icon('search');
$('grid').innerHTML = Object.keys(ICONS).sort().map((n) => `<li><button type="button" data-tymbal="tap" data-name="${n}"><span></span>${n}</button></li>`).join('');
const cells = [...$('grid').querySelectorAll('button')];
// Two icons, in either order, set something off. After the first of them the other one drips.
const PAIRS = [['drop', 'vial', 'fill']];
let first = '';
const pair = (name) => PAIRS.find(([a, b]) => name === a || name === b);
const partner = (name) => { const [a, b] = pair(name) ?? []; return name === a ? b : a; };
function drip(on) { for (const b of cells) b.classList.toggle('drips', b.dataset.name === on); }
$('grid').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  chosen.name = b.dataset.name;
  show();
  const set = first && partner(first) === chosen.name && pair(first)[2];
  first = !set && pair(chosen.name) ? chosen.name : '';
  drip(first && partner(first));
  if (set) import(`./eggs/${set}.js`).then((m) => m[set](play, b)?.addEventListener('close', hush), () => {});
});
$('find').addEventListener('input', () => {
  const words = $('find').value.toLowerCase().split(/\s+/).filter(Boolean);
  let found = 0;
  for (const b of cells) {
    const { job, words: more } = ICONS[b.dataset.name];
    const hit = words.every((w) => `${b.dataset.name} ${job} ${more}`.includes(w));
    b.parentElement.hidden = !hit;
    found += hit;
  }
  $('nothing').textContent = found ? '' : 'nothing like that. ask for it on GitHub.';
});

const from = () => `${chosen.variant === 'line' ? '/line' : ''}${chosen.size === 48 ? '/large' : ''}`;
const TAKE = {
  React: () => `import { ${component(chosen.name)} } from '@ouaickaka/purpura/react${from()}';\n\n<${component(chosen.name)} size={${chosen.size}} />`,
  JavaScript: () => `import { svg } from '@ouaickaka/purpura';\nimport { ${component(chosen.name)} } from '@ouaickaka/purpura${from()}';\n\nsvg(${component(chosen.name)}, { size: ${chosen.size} })`,
  SVG: () => icon(chosen.name, chosen.size, chosen.variant).replace('class="dots" ', ''),
  Blood: () => `purpura.Icon.${component(chosen.name)}.picture(.${{ 16: 'Small', 24: 'Medium', 48: 'Large' }[chosen.size]}${chosen.variant === 'line' ? ', .Line' : ''}).text()`,
  character: () => ICONS[chosen.name].glyph,
};
$('shown').addEventListener('click', async (e) => { const how = e.target.dataset.take; if (how) { const said = await copy(TAKE[how]()); tell($('shown').querySelector('output'), said); } });
function show() {
  for (const id of ['variant', 'size']) for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.pick === String(chosen[id]));
  for (const b of cells) {
    b.firstChild.innerHTML = icon(b.dataset.name, chosen.size, chosen.variant);
    b.setAttribute('aria-pressed', b.dataset.name === chosen.name);
  }
  const big = icon(chosen.name, chosen.size, chosen.variant).replace(/width="\d+" height="\d+"/, 'width="96" height="96"');
  $('shown').innerHTML = `${big}<p>${chosen.name} <span>${ICONS[chosen.name].job}</span></p><div class="takes"><span>copy</span>${Object.keys(TAKE).map((t) => `<button type="button" data-take="${t}">${t}</button>`).join('')}<output></output></div>`;
}
show();

// The menu beside the docs shows where you are.
const links = new Map([...document.querySelectorAll('.menu a')].map((a) => [a.hash.slice(1), a]));
const where = new IntersectionObserver((seen) => {
  const now = seen.find((s) => s.isIntersecting);
  if (now) for (const [id, a] of links) id === now.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}, { rootMargin: '-20% 0px -75%' });
for (const id of links.keys()) where.observe($(id));

// The small wordmark comes when the big one has gone.
new IntersectionObserver(([big]) => document.querySelector('.small-mark').classList.toggle('away', big.isIntersecting)).observe(document.querySelector('h1'));

// In an app
const app = { page: 'chat', asked: true, find: '', eye: true, files: [['folder', 'sounds', '4 files'], ['file', 'main.blood', '2 KB'], ['file', 'notes.md', '1 KB'], ['lock', 'keys.env', 'locked'], ['disk', 'chats.db', '18 MB'], ['bag', 'tymbal', 'package']], seen: false };
const pages = { chat: 'chat', files: 'folder', alerts: 'bell', bots: 'bot', settings: 'settings' };
const button = (act, glyph, label, extra = '') => `<button type="button" class="tool" data-act="${act}" aria-label="${label}" title="${label}" ${extra}>${icon(glyph)}</button>`;
const alerts = [['warning', 'the disk is nearly full', 'now'], ['vial', 'one test failed', '4 min'], ['skull', 'moth crashed', '6 min'], ['check', 'the build is done', '9 min'], ['clock', 'a routine starts at 09:00', '1 h']];
/** What a setting looks like when it is off. */
const off = { eye: 'hide', lock: 'unlock', sound: 'mute' };
const panes = {
  chat: () => `<div class="say">${icon('user', 24, 'shaded')}<p>tidy the sounds folder</p></div>
    <div class="say">${icon('bot', 24, 'shaded')}<div><p>two files are not used anywhere.</p>
      <p class="step">${icon('search')}looked in 41 files</p><p class="step">${icon('vial')}blood test</p><p class="step">${icon(app.asked ? 'clock' : 'check')}${app.asked ? 'waiting for you' : app.said}</p></div></div>
    ${app.asked ? `<div class="wait">${icon('warning', 24, 'shaded')}<p>delete 2 files?</p><button type="button" class="do main" data-act="yes" data-tymbal="success">${icon('trash', 16, 'shaded')}delete</button><button type="button" class="do" data-act="no" data-tymbal="close">${icon('close', 16, 'shaded')}keep</button></div>` : ''}`,
  files: () => {
    const rows = app.files.filter((f) => f[1].includes(app.find));
    return `<label class="bar">${icon('search')}<input id="file" placeholder="find a file" aria-label="find a file" data-tymbal="type" value="${app.find.replace(/[&"<]/g, '')}">${button('add', 'plus', 'new file', 'data-tymbal="open"')}</label>` +
      (rows.map(([g, n, s]) => `<div class="row">${icon(g)}<b>${n}</b><small>${s}</small>${button('delete', 'trash', `delete ${n}`, `data-file="${n}" data-tymbal="close"`)}</div>`).join('') || `<div class="blank">${icon('search', 48, 'shaded')}<p>nothing here</p></div>`);
  },
  alerts: () => alerts.map(([g, t, w]) => `<div class="row">${icon(g, 24, 'shaded')}<b>${t}</b><small>${w}</small></div>`).join(''),
  bots: () => `<div class="blank">${icon('bot', 48, 'shaded')}<p>one bot is working</p><button type="button" class="do main" data-tymbal="join">${icon('plus', 16, 'shaded')}new bot</button></div>`,
  settings: () => [['eye', 'show each step'], ['lock', 'lock when idle'], ['sound', 'sounds']].map(([g, t]) => `<div class="row">${icon(app[g] ? g : off[g], 24, app[g] ? 'shaded' : 'line')}<b>${t}</b><small><button type="button" class="do" data-act="switch" data-key="${g}" data-tymbal="toggle" aria-pressed="${!!app[g]}" aria-label="${t}">${app[g] ? 'on' : 'off'}</button></small></div>`).join(''),
};
function draw() {
  $('nav').innerHTML = Object.entries(pages).map(([p, g]) => `<button type="button" data-page="${p}" aria-label="${p}" data-tymbal="navigate" ${p === app.page ? 'aria-current="page"' : ''}>${icon(g, 24, p === app.page ? 'shaded' : 'line')}<em>${p}</em>${p === 'alerts' && !app.seen ? `<i>${alerts.length}</i>` : ''}</button>`).join('');
  $('pane').innerHTML = panes[app.page]();
}
/** Drawing again replaces what was pressed, so the keyboard is put back where it was. */
function redraw(find) { draw(); document.querySelector(find)?.focus({ preventScroll: true }); }
$('nav').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  app.page = b.dataset.page;
  if (app.page === 'alerts') app.seen = true;
  redraw(`[data-page=${app.page}]`);
});
let added = 0;
$('pane').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { act, file, key } = b.dataset;
  if (act === 'yes' || act === 'no') { app.asked = false; app.said = act === 'yes' ? 'deleted 2 files' : 'kept them'; redraw('[data-page=chat]'); }
  if (act === 'delete') { app.files = app.files.filter((f) => f[1] !== file); redraw('#file'); }
  if (act === 'add') { e.preventDefault(); app.find = ''; app.files.push(['file', `new-${++added}.blood`, '0 KB']); redraw('[data-act=add]'); }
  if (act === 'switch') { app[key] = !app[key]; redraw(`[data-key=${key}]`); }
});
$('pane').addEventListener('input', (e) => {
  if (e.target.id !== 'file') return;
  app.find = e.target.value;
  const at = e.target.selectionStart;
  redraw('#file');
  $('file').setSelectionRange(at, at);
});
draw();

// The picture at the top: an icon's 48 by 48 dots, each a character. It bleeds from one icon into the next.
const canvas = document.querySelector('.face canvas'), g = canvas.getContext('2d');
const SIDE = 48, MARKS = '.:-=+*oa#%@', LEVELS = 24, LAST = 900;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const FACES = ['bot', 'skull', 'ghost', 'candle', 'heart', 'bug', 'lantern', 'crown', 'lock', 'terminal', 'trash', 'web', 'rose', 'eye', 'refresh', 'bell'];
let face = 0, atlas, dot, before = new Float32Array(SIDE * SIDE), after = lights('bot'), start = -LAST, pointer = null, moving = false;

/** How bright each dot is: by how many are lit around it, and from the upper left. */
function lights(name) {
  const bits = atob(ICONS[name].shaded[2]);
  const on = (x, y) => x >= 0 && y >= 0 && x < SIDE && y < SIDE ? (bits.charCodeAt((y * SIDE + x) >> 3) >> (7 - ((y * SIDE + x) & 7))) & 1 : 0;
  return Float32Array.from({ length: SIDE * SIDE }, (_, k) => {
    const x = k % SIDE, y = Math.floor(k / SIDE);
    let near = 0;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) near += on(x + a, y + b);
    return on(x, y) ? 0.3 + 0.7 * (near / 25) ** 1.4 * (1.12 - 0.5 * (x + y) / (2 * SIDE)) : 0;
  });
}
function size() {
  const box = canvas.getBoundingClientRect(), scale = Math.min(devicePixelRatio || 1, 2);
  if (box.width < 1) return false;
  canvas.width = canvas.height = Math.round(box.width * scale);
  dot = canvas.width / SIDE;
  const cell = Math.ceil(dot * 1.6);
  atlas = new OffscreenCanvas(cell * MARKS.length, cell * LEVELS);
  atlas.cell = cell;
  const a = atlas.getContext('2d');
  a.font = `700 ${dot * 1.5}px ui-monospace, Menlo, monospace`; a.textAlign = 'center'; a.textBaseline = 'middle';
  for (let l = 0; l < LEVELS; l++) {
    const t = l / (LEVELS - 1);
    // Dried blood, fresh blood, and the light on it.
    const [from, to, k] = t < 0.6 ? [[96, 10, 26], [218, 34, 60], t / 0.6] : [[218, 34, 60], [255, 214, 204], (t - 0.6) / 0.4];
    a.fillStyle = `rgb(${from.map((v, i) => v + (to[i] - v) * k)})`;
    [...MARKS].forEach((m, i) => a.fillText(m, (i + 0.5) * cell, (l + 0.5) * cell));
  }
  return true;
}
function paint(now) {
  g.clearRect(0, 0, canvas.width, canvas.height);
  const since = calm.matches ? LAST : now - start;
  for (let k = 0; k < SIDE * SIDE; k++) {
    if (!before[k] && !after[k]) continue;
    const x = k % SIDE, y = Math.floor(k / SIDE);
    // It runs down, some columns sooner than others.
    const wait = (y / SIDE) * 0.45 + ((x * 7919) % 13) / 13 * 0.25;
    const t = Math.min(1, Math.max(0, (since / LAST - wait) / 0.3));
    const near = pointer ? Math.max(0, 1 - Math.hypot(pointer.x - x - 0.5, pointer.y - y - 0.5) / 7) : 0;
    const light = before[k] + (after[k] - before[k]) * t;
    if (light < 0.04) continue;
    const lit = Math.min(1, light + near * 0.45);
    const mark = Math.min(MARKS.length - 1, Math.round(lit * (MARKS.length - 1))), tone = Math.min(LEVELS - 1, Math.round(lit * (LEVELS - 1)));
    g.drawImage(atlas, mark * atlas.cell, tone * atlas.cell, atlas.cell, atlas.cell, (x + 0.5) * dot - atlas.cell / 2, (y + 0.5) * dot - atlas.cell / 2 + Math.sin(t * Math.PI) * dot * 1.5, atlas.cell, atlas.cell);
  }
  moving = since < LAST;
  if (moving) requestAnimationFrame(paint);
}
const repaint = () => { if (atlas && !moving) { moving = true; requestAnimationFrame(paint); } };
function title() { $('face-name').textContent = FACES[face]; $('face-job').textContent = ICONS[FACES[face]].job; }
document.querySelector('.face').addEventListener('click', () => {
  face = (face + 1) % FACES.length;
  before = after; after = lights(FACES[face]); start = performance.now();
  title(); repaint(); play('navigate', { weight: 'subtle' });
});
canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const b = canvas.getBoundingClientRect(); pointer = { x: (e.clientX - b.left) / b.width * SIDE, y: (e.clientY - b.top) / b.height * SIDE }; repaint(); });
canvas.addEventListener('pointerleave', () => { pointer = null; repaint(); });
new ResizeObserver(() => { if (size()) repaint(); }).observe(canvas);
title();
