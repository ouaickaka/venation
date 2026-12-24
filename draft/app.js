import * as shaded from '../web/icons.js';
import * as shadedLarge from '../web/icons-large.js';
import * as line from '../web/icons-line.js';
import * as lineLarge from '../web/icons-line-large.js';
import { svg } from '../web/dots.js';
import { bind, play, setEnabled } from 'tymbal';

/** What each icon stands for, put in by build.mjs. */
const jobs = JOBS;
/** Which icons are new, changed or undecided, from status.mjs. */
const STATUS = SEEN;
const $ = (id) => document.getElementById(id);
const names = Object.keys(shaded);
const sets = { shaded: [shaded, shadedLarge], line: [line, lineLarge] };
const icon = (name, size = 16, variant = 'line') => svg(sets[variant][size >= 48 ? 1 : 0][name[0].toUpperCase() + name.slice(1)], { size });

for (const e of document.querySelectorAll('[data-icon]')) e.innerHTML = icon(e.dataset.icon, +e.dataset.size, 'shaded');

// See them
const chosen = { variant: 'shaded', size: 48, name: 'bot' };
function choices(id, all) {
  $(id).innerHTML = all.map((x) => `<button type="button" data-tymbal="select" data-pick="${x}">${x}</button>`).join('');
  $(id).addEventListener('click', (e) => { const to = e.target.dataset.pick; if (to) { chosen[id] = id === 'size' ? +to : to; show(); } });
}
choices('variant', ['shaded', 'line']);
choices('size', [16, 24, 48]);
const cell = (n) => `<button type="button" data-tymbal="tap" data-name="${n}"><span></span>${n}${STATUS[n].tag ? `<b>${STATUS[n].tag}</b>` : ''}</button>`;
const part = (title, all) => all.length ? `<h3>${title} <small>${all.length}</small></h3><div class="grid">${all.map(cell).join('')}</div>` : '';
const lower = names.map((n) => n.toLowerCase());
$('grid').innerHTML = part('undecided', lower.filter((n) => STATUS[n].undecided)) + part('the set', lower.filter((n) => !STATUS[n].undecided));
$('grid').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { chosen.name = b.dataset.name; show(); } });
function show() {
  for (const id of ['variant', 'size']) for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.pick === String(chosen[id]));
  for (const b of $('grid').querySelectorAll('button')) {
    b.firstChild.innerHTML = icon(b.dataset.name, chosen.size, chosen.variant);
    b.setAttribute('aria-pressed', b.dataset.name === chosen.name);
  }
  $('hero').innerHTML = icon(chosen.name, 48, chosen.variant);
  $('hero-name').textContent = `${chosen.name}: ${jobs[chosen.name]}`;
}
show();

// In an app
const app = { page: 'chat', asked: true, find: '', files: [['folder', 'sounds', '4 files'], ['file', 'main.blood', '2 KB'], ['file', 'notes.md', '1 KB'], ['lock', 'keys.env', 'locked'], ['disk', 'chats.db', '18 MB'], ['bag', 'tymbal', 'package']], seen: false };
const pages = { chat: 'chat', files: 'folder', alerts: 'bell', bots: 'bot', settings: 'settings' };
const button = (act, glyph, label, extra = '') => `<button type="button" class="tool" data-act="${act}" aria-label="${label}" title="${label}" ${extra}>${icon(glyph)}</button>`;
const alerts = [['warning', 'the disk is nearly full', 'now'], ['vial', 'one test failed', '4 min'], ['skull', 'moth crashed', '6 min'], ['check', 'the build is done', '9 min'], ['clock', 'a routine starts at 09:00', '1 h']];
/** What a setting looks like when it is off, where that is a picture of its own. */
const off = { eye: 'hide', lock: 'unlock', sound: 'mute' };
const panes = {
  chat: () => `<div class="say">${icon('user', 24, 'shaded')}<p>tidy the sounds folder</p></div>
    <div class="say">${icon('bot', 24, 'shaded')}<div><p>two files are not used anywhere.</p>
      <p class="step">${icon('search')}looked in 41 files</p><p class="step">${icon('vial')}blood test</p><p class="step">${icon(app.asked ? 'clock' : 'check')}${app.asked ? 'waiting for you' : app.said}</p></div></div>
    ${app.asked ? `<div class="ask">${icon('warning', 24, 'shaded')}<p>delete 2 files?</p><button type="button" class="do main" data-act="yes" data-tymbal="success">${icon('trash', 16, 'shaded')}delete</button><button type="button" class="do" data-act="no" data-tymbal="close">${icon('close')}keep</button></div>` : ''}`,
  files: () => {
    const rows = app.files.filter((f) => f[1].includes(app.find));
    return `<label class="bar">${icon('search')}<input id="find" placeholder="find a file" aria-label="find a file" data-tymbal="type" value="${app.find.replace(/[&"<]/g, '')}">${button('add', 'plus', 'new file', 'data-tymbal="open"')}</label>` +
      (rows.map(([g, n, s]) => `<div class="row">${icon(g)}<b>${n}</b><small>${s}</small>${button('delete', 'trash', `delete ${n}`, `data-file="${n}" data-tymbal="close"`)}</div>`).join('') || `<div class="empty">${icon('search', 48, 'shaded')}<p>nothing here</p></div>`);
  },
  alerts: () => alerts.map(([g, t, w]) => `<div class="row">${icon(g, 24, 'shaded')}<b>${t}</b><small>${w}</small></div>`).join(''),
  bots: () => `<div class="empty">${icon('bot', 48, 'shaded')}<p>one bot is working</p><button type="button" class="do main" data-tymbal="join">${icon('plus', 16, 'shaded')}new bot</button></div>`,
  settings: () => [['eye', 'show each step'], ['lock', 'lock when idle'], ['sound', 'sounds']].map(([g, t]) => `<div class="row">${icon(off[g] && !app[g] ? off[g] : g, 24, app[g] ? 'shaded' : 'line')}<b>${t}</b><small><button type="button" class="do" data-act="switch" data-key="${g}" data-tymbal="toggle" aria-pressed="${!!app[g]}" aria-label="${t}">${app[g] ? 'on' : 'off'}</button></small></div>`).join(''),
};
function draw() {
  $('nav').innerHTML = Object.entries(pages).map(([p, g]) => `<button type="button" data-page="${p}" aria-label="${p}" data-tymbal="navigate" ${p === app.page ? 'aria-current="page"' : ''}>${icon(g, 24, p === app.page ? 'shaded' : 'line')}<em>${p}</em>${p === 'alerts' && !app.seen ? `<i>${alerts.length}</i>` : ''}</button>`).join('');
  $('pane').innerHTML = panes[app.page]();
}
/** Drawing again replaces what was pressed, so the keyboard is put back where it was. */
function redraw(find) { draw(); document.querySelector(find)?.focus(); }
$('nav').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  app.page = b.dataset.page;
  if (app.page === 'alerts') app.seen = true;
  redraw(`[data-page=${app.page}]`);
});
$('pane').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { act, file, key } = b.dataset;
  if (act === 'yes' || act === 'no') { app.asked = false; app.said = act === 'yes' ? 'deleted 2 files' : 'kept them'; draw(); }
  if (act === 'delete') { app.files = app.files.filter((f) => f[1] !== file); redraw('#find'); }
  if (act === 'add') { e.preventDefault(); app.find = ''; app.files.push(['file', `new-${++added}.blood`, '0 KB']); redraw('[data-act=add]'); }
  if (act === 'switch') { app[key] = !app[key]; redraw(`[data-key=${key}]`); }
});
let added = 0;
$('pane').addEventListener('input', (e) => {
  if (e.target.id !== 'find') return;
  app.find = e.target.value;
  const at = e.target.selectionStart;
  redraw('#find');
  $('find').setSelectionRange(at, at);
});
draw();

let sound = true;
$('sound').addEventListener('click', () => {
  sound = !sound;
  setEnabled(sound);
  $('sound').textContent = `sound: ${sound ? 'on' : 'off'}`;
  $('sound').setAttribute('aria-pressed', sound);
  if (sound) play('toggle');
});
bind();
