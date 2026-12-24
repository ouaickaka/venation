// Press the picture at the top of the site often enough, and this happens.
// The tune is our own. Its instruments are made by tymbal: see main.blood.

const BPM = 116, STEP = 60 / BPM / 4, BARS = 28, BEATS = BARS * 4;
const INSTRUMENTS = ['kick', 'snare', 'hat', 'bass', 'organ', 'theremin', 'bell', 'wind', 'howl', 'step', 'creak'];

/** Dm, Bb, Gm, A7: the bass note, and the three above it, in half tones from D. */
const CHORDS = [[0, [0, 3, 7]], [-4, [-4, 0, 3]], [5, [0, 5, 8]], [-5, [-1, 2, 5]]];
/** What the bass does in a bar: when, and how far above its note. */
const BASS = [[0, 0], [3, 12], [6, 0], [8, 7], [10, 12], [11, 0]];
/** Eight bars for the theremin: when, and which note. */
const TUNE = [
  [[0, 7], [6, 8], [8, 7], [12, 3]], [[0, 8], [6, 12], [10, 10], [14, 8]], [[0, 5], [4, 8], [8, 12], [12, 14]], [[0, 11], [8, 14], [12, 11]],
  [[0, 12], [6, 15], [8, 14], [12, 12]], [[0, 10], [6, 8], [8, 12]], [[0, 8], [4, 7], [8, 5], [12, 3]], [[0, 2], [8, -1]],
];

/** Every note there is: when in steps, which instrument, how loud, and how many half tones up. */
export function score() {
  const out = [], on = (bar, step, what, loud = 1, up = 0) => out.push([bar * 16 + step, what, loud, up]);
  for (let bar = 0; bar < BARS; bar++) {
    const [root, chord] = CHORDS[bar % 4], last = bar === BARS - 1;
    if (bar < 4) {
      if (bar % 2 === 0) on(bar, 0, 'wind', 0.9);
      on(bar, 0, 'bell', 0.8, bar === 3 ? -1 : 0);
      if (bar > 0) for (const s of [4, 12]) on(bar, s, 'step');
      if (bar === 1) on(bar, 6, 'creak');
      if (bar === 2) on(bar, 8, 'howl', 0.7);
      if (bar === 3) for (const s of [8, 10, 12, 13, 14, 15]) on(bar, s, 'snare', 0.3 + s / 25);
      continue;
    }
    if (last) { for (const n of chord) on(bar, 0, 'organ', 1, n - root); on(bar, 0, 'kick'); on(bar, 0, 'bell', 1); on(bar, 0, 'bass', 1, 0); on(bar, 3, 'howl'); on(bar, 8, 'wind'); continue; }
    for (const s of [0, 4, 8, 12]) on(bar, s, 'kick');
    if (bar % 4 === 3) on(bar, 14, 'kick', 0.8);
    for (const s of [4, 12]) on(bar, s, 'snare');
    for (let s = 2; s < 16; s += 4) on(bar, s, 'hat');
    if (bar >= 8) for (let s = 1; s < 16; s += 2) on(bar, s, 'hat', 0.4);
    for (const [s, up] of BASS) on(bar, s, 'bass', s ? 0.85 : 1, root + up);
    // One half tone away from where it goes next.
    on(bar, 14, 'bass', 0.8, CHORDS[(bar + 1) % 4][0] + 1);
    if (bar >= 8) for (const s of [3, 6, 11]) for (const n of chord) on(bar, s, 'organ', 0.7, n);
    if (bar >= 12 && bar < 16) on(bar, 0, 'organ', 0.6, chord[2] + 12);
    if (bar >= 16) for (const [s, n] of TUNE[(bar - 16) % 8]) on(bar, s, 'theremin', 0.9, n);
    if (bar >= 24) for (const s of [6, 14]) on(bar, s, 'snare', 0.5);
    if (bar % 8 === 0) on(bar, 0, 'bell', 0.7);
  }
  return out;
}

/** Plans the whole tune on any audio context. */
export function plan(context, sounds, to, at) {
  for (const [step, what, loud, up] of score()) {
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = sounds[what];
    source.playbackRate.value = 2 ** (up / 12);
    gain.gain.value = loud;
    source.connect(gain).connect(to);
    source.start(at + step * STEP);
  }
}

export async function load(context) {
  const all = await Promise.all(INSTRUMENTS.map(async (name) => {
    const r = await fetch(new URL(`${name}.wav`, import.meta.url));
    if (!r.ok) throw new Error(name);
    return [name, await context.decodeAudioData(await r.arrayBuffer())];
  }));
  return Object.fromEntries(all);
}

// The dancing. Everyone keeps to the same dots as their icon, and gets arms and legs.

const ease = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
const mix = (a, b, t) => a + (b - a) * t;
/** Arms are [shoulder, elbow] in degrees: 0 hangs down, 90 is straight out, 180 is up. Legs are how high the knee is. */
const REST = { x: 0, up: 0, lean: 0, turn: 1, left: [18, 20], right: [18, 20], legs: [0, 0] };

/** Each move takes the beat within it, and says how to stand once that beat has landed. */
const MOVES = {
  shamble: (b) => { const s = b % 2 ? 1 : -1; return { x: s * 4, up: 1, lean: s * 0.16, left: [96, s > 0 ? 150 : 100], right: [96, s > 0 ? 100 : 150], legs: s > 0 ? [5, 0] : [0, 5] }; },
  claws: (b) => { const s = b % 4 < 2 ? -1 : 1, d = b % 2 ? 3 : 0; return { x: s * (3 + d), up: d, lean: s * 0.24, left: s < 0 ? [140, 215] : [60, 175], right: s > 0 ? [140, 215] : [60, 175], legs: b % 2 ? [2, 2] : [0, 0] }; },
  shoulders: (b) => { const s = b % 2 ? 1 : -1; return { x: 0, up: s > 0 ? 2 : 0, lean: s * 0.3, left: [s > 0 ? 50 : 20, 120], right: [s > 0 ? 20 : 50, 120], legs: [1, 1] }; },
  rise: (b) => { const k = b % 4; return { up: k * 1.5, lean: k % 2 ? 0.1 : -0.1, left: [30 + k * 48, 40 + k * 50], right: [30 + k * 48, 40 + k * 50], legs: [k === 1 ? 6 : 0, k === 3 ? 6 : 0] }; },
  clap: (b) => (b % 2 ? { up: 5, left: [165, 200], right: [165, 200], legs: [3, 3] } : { left: [95, 95], right: [95, 95], lean: b % 4 ? 0.12 : -0.12 }),
  stomp: (b) => { const s = b % 2 ? 1 : -1; return { x: s * 2, up: 3, lean: -s * 0.12, left: s > 0 ? [150, 170] : [70, 20], right: s > 0 ? [70, 20] : [150, 170], legs: s > 0 ? [10, 0] : [0, 10] }; },
  spin: (b) => ({ up: b % 2 ? 4 : 0, turn: [1, 0.15, -1, 0.15][b % 4], left: [120, 150], right: [120, 150], legs: [b % 2 ? 5 : 0, 0] }),
  freeze: () => ({ up: 0, lean: 0.12, left: [150, 215], right: [120, 190], legs: [0, 7] }),
};
/** What everyone does in every two bars, once they are up. */
const ROUTINE = ['shamble', 'claws', 'shoulders', 'claws', 'rise', 'clap', 'stomp', 'spin', 'shamble', 'claws', 'clap'];

function stand(beat) {
  if (beat < 16) return { ...REST, lean: Math.floor(beat) % 2 ? 0.08 : -0.08, left: [100, 160], right: [100, 160] };
  if (beat >= BEATS - 4) return { ...REST, ...MOVES.freeze() };
  const k = Math.floor(beat - 16);
  return { ...REST, ...MOVES[ROUTINE[Math.floor(k / 8) % ROUTINE.length]](k % 8) };
}
/** Between two beats: a snap to the new pose, then a hold. */
function pose(beat) {
  const a = stand(Math.floor(beat) - 1), b = stand(Math.floor(beat)), t = ease((beat % 1) * 2.6);
  const both = (k) => [mix(a[k][0], b[k][0], t), mix(a[k][1], b[k][1], t)];
  return { x: mix(a.x, b.x, t), up: mix(a.up, b.up, t), lean: mix(a.lean, b.lean, t), turn: mix(a.turn, b.turn, t), left: both('left'), right: both('right'), legs: both('legs') };
}

function bitmap(packed, colour) {
  const bits = atob(packed), side = Math.sqrt(bits.length * 8), c = new OffscreenCanvas(side, side), g = c.getContext('2d');
  g.fillStyle = colour;
  for (let k = 0; k < side * side; k++) if ((bits.charCodeAt(k >> 3) >> (7 - (k & 7))) & 1) g.fillRect(k % side, Math.floor(k / side), 1, 1);
  return c;
}

const STARS = ['bot', 'skull', 'ghost', 'lantern', 'heart', 'bug', 'crown', 'trash', 'eye'];
const ROWS = [
  { size: 48, picture: 2, colour: '#f2f2f2', thick: 3, gap: 88, deep: 0 },
  { size: 24, picture: 1, colour: '#b9b5b1', thick: 2, gap: 48, deep: 1 },
  { size: 24, picture: 1, colour: '#8b8683', thick: 2, gap: 48, deep: 2 },
  { size: 16, picture: 0, colour: '#686361', thick: 1, gap: 32, deep: 3 },
  { size: 16, picture: 0, colour: '#4b4745', thick: 1, gap: 32, deep: 4 },
];

/** Who stands where, drawn from the back to the front. Whoever does not fit in a row goes behind it. */
function places(icons, wide, tall) {
  const names = [...STARS, ...Object.keys(icons).filter((n) => !STARS.includes(n))], rows = [], out = [];
  while (names.length) {
    const row = ROWS[Math.min(rows.length, ROWS.length - 1)];
    rows.push([row, names.splice(0, Math.max(1, Math.floor((wide - 8) / row.gap) - (rows.length % 2)))]);
  }
  const floor = tall - Math.max(10, tall * 0.06), back = tall * 0.5;
  rows.forEach(([row, some], r) => {
    // The first of a row is in its middle, and the rest go out from there.
    const sides = some.map((_, k) => k - (some.length - 1) / 2).sort((a, b) => Math.abs(a) - Math.abs(b));
    some.forEach((name, k) => out.push({
      name, row, x: wide / 2 + sides[k] * row.gap, y: mix(floor, back, rows.length > 1 ? 1 - (1 - r / (rows.length - 1)) ** 1.6 : 0),
      late: Math.abs(sides[k]) * 0.035 + r * 0.03, art: bitmap(icons[name].shaded[row.picture], row.colour),
    }));
  });
  return out.reverse();
}

function limb(g, x, y, long, thick, first, second, side, claw) {
  const joint = (a) => [Math.sin(a * Math.PI / 180) * side, Math.cos(a * Math.PI / 180)];
  const dots = (x0, y0, x1, y1, w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) g.fillRect(Math.round(x0 + (x1 - x0) * k / n - w / 2), Math.round(y0 + (y1 - y0) * k / n - w / 2), w, w); };
  const [ax, ay] = joint(first), [bx, by] = joint(second), ex = x + ax * long, ey = y + ay * long, hx = ex + bx * long, hy = ey + by * long;
  dots(x, y, ex, ey, thick); dots(ex, ey, hx, hy, thick);
  if (claw) for (const turn of [-45, 0, 45]) { const [cx, cy] = joint(second + turn); dots(hx, hy, hx + cx * long * 0.42, hy + cy * long * 0.42, Math.max(1, thick - 2)); }
}

function dancer(g, d, beat, out) {
  const { size, thick, colour } = d.row, p = pose(Math.max(0, beat - d.late)), k = size / 48, leg = size * 0.36;
  const x = Math.round(d.x + p.x * k * 2), foot = Math.round(d.y + out * (size + leg + 4)), hip = foot - leg - p.up * k * 1.6, top = hip - size;
  g.save();
  g.beginPath(); g.rect(0, 0, g.canvas.width, d.y + 1); g.clip();
  g.fillStyle = colour;
  for (const [s, up] of [[-1, p.legs[0]], [1, p.legs[1]]]) {
    // A lifted knee goes out, and its foot comes with it.
    const hx = x + s * size * 0.17, lift = up * k * 1.3, kx = hx + s * (1 + lift * 0.5), ky = (hip + foot) / 2 - lift * 0.6, fy = foot - lift;
    const n = Math.ceil(leg);
    for (let i = 0; i <= n; i++) { const t = i / n, px = t < 0.5 ? mix(hx, kx, t * 2) : mix(kx, hx + s, t * 2 - 1), py = t < 0.5 ? mix(hip - 2 * k, ky, t * 2) : mix(ky, fy, t * 2 - 1); g.fillRect(Math.round(px - thick / 2), Math.round(py - thick / 2), thick, thick); }
    g.fillRect(Math.round(hx + (s > 0 ? 0 : -thick * 2)), Math.round(fy - thick / 2), thick * 2 + 1, thick);
  }
  const wide = Math.max(2, Math.round(size * Math.abs(p.turn)));
  // Leaning is each line of dots a little further over than the one below.
  for (let r = 0; r < size; r++) {
    const over = Math.round(p.lean * (size - r));
    if (p.turn < 0) { g.save(); g.scale(-1, 1); g.drawImage(d.art, 0, r, size, 1, -(x + over) - wide / 2, top + r, wide, 1); g.restore(); }
    else g.drawImage(d.art, 0, r, size, 1, Math.round(x + over - wide / 2), Math.round(top + r), wide, 1);
  }
  const shoulder = top + size * 0.56, over = p.lean * size * 0.44, reach = size * 0.36 * Math.max(0.35, Math.abs(p.turn));
  limb(g, x - reach + over, shoulder, size * 0.24, thick, p.left[0], p.left[1], -1, true);
  limb(g, x + reach + over, shoulder, size * 0.24, thick, p.right[0], p.right[1], 1, true);
  g.restore();
}

const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** A low moon, in dots. */
function moon(wide, tall) {
  const c = new OffscreenCanvas(wide, tall), g = c.getContext('2d'), r = Math.min(wide * 0.3, tall * 0.3), cx = wide / 2, cy = tall * 0.36;
  g.fillStyle = '#7d1224';
  for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) {
    const u = (x - cx) / r, v = (y - cy) / r, far = u * u + v * v;
    if (far > 1) continue;
    const pits = [[-0.35, -0.2, 0.2], [0.3, 0.15, 0.26], [0.05, -0.55, 0.13], [-0.2, 0.45, 0.16]].some(([a, b, s]) => (u - a) ** 2 + (v - b) ** 2 < s * s);
    if ((0.75 - 0.3 * (u + v)) * (pits ? 0.5 : 1) * (1 - ease((v + 0.1) * 0.9)) > (ORDER[y % 4 * 4 + x % 4] + 0.5) / 16) g.fillRect(x, y, 1, 1);
  }
  return c;
}
function fog(g, now, deep) {
  const { width, height } = g.canvas;
  g.fillStyle = '#4a0d19';
  for (let y = Math.floor(height * 0.6); y < height; y++) {
    const low = (y / height - 0.6) / 0.4;
    for (let x = 0; x < width; x += 1) {
      const w = Math.sin(x * 0.021 + now * 0.5 + y * 0.05) + Math.sin(x * 0.047 - now * 0.31 + y * 0.09);
      if (low * 0.5 + w * 0.13 - deep > (ORDER[y % 4 * 4 + x % 4] + 0.5) / 16) g.fillRect(x, y, 1, 1);
    }
  }
}

let going = false;
/** Everybody up, with music unless `sound` is off. `icons` is what the page has. Comes back when it is over or stopped. */
export async function dance(icons, sound = true) {
  if (going) return;
  going = true;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, before = document.activeElement;
  const box = document.createElement('div');
  box.className = 'dance';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Every icon is dancing');
  box.innerHTML = '<canvas aria-hidden="true"></canvas><button type="button">stop</button>';
  const canvas = box.querySelector('canvas'), stop = box.querySelector('button'), g = canvas.getContext('2d');
  document.body.append(box);
  const page = document.querySelector('.shell');
  page.inert = true;
  document.documentElement.style.overflow = 'hidden';
  stop.focus();
  let crowd, sky;
  const fit = () => {
    const dot = innerWidth >= 1700 ? 3 : innerWidth >= 760 ? 2 : 1;
    canvas.width = Math.ceil(innerWidth / dot); canvas.height = Math.ceil(innerHeight / dot);
    canvas.style.width = `${canvas.width * dot}px`; canvas.style.height = `${canvas.height * dot}px`;
    crowd = places(icons, canvas.width, canvas.height); sky = moon(canvas.width, canvas.height);
  };
  fit();
  addEventListener('resize', fit);

  let context, start;
  try {
    if (!sound) throw new Error('turned off');
    context = new (globalThis.AudioContext ?? globalThis.webkitAudioContext)();
    const out = context.createGain(), limit = context.createDynamicsCompressor();
    out.gain.value = 0.8;
    out.connect(limit).connect(context.destination);
    const [sounds] = await Promise.all([load(context), Promise.race([context.resume(), new Promise((r) => setTimeout(r, 1000))])]);
    if (context.state !== 'running') throw new Error('no sound');
    start = context.currentTime + 0.15;
    plan(context, sounds, out, start);
  } catch { context?.close(); context = null; }
  // Without sound they dance all the same.
  const from = performance.now(), time = () => (context ? context.currentTime - start : (performance.now() - from) / 1000);

  await new Promise((done) => {
    let over = false;
    const end = () => { if (over) return; over = true; removeEventListener('keydown', key); done(); };
    const key = (e) => { if (e.key === 'Escape') end(); };
    addEventListener('keydown', key);
    stop.addEventListener('click', end);
    const frame = () => {
      if (over) return;
      const now = time(), beat = Math.max(0, now / (STEP * 4));
      if (beat > BEATS + 2) return end();
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.drawImage(sky, 0, 0);
      fog(g, calm ? 0 : now, 0.1);
      for (const d of crowd) {
        // Up out of the ground from the second bar, back rows last, and down again at the end.
        const up = ease((beat - 5 - d.row.deep * 1.4 - d.late * 12) / 4), down = ease((beat - BEATS + 1) / 2.5);
        dancer(g, d, calm ? 16 : beat, calm ? 0 : 1 - up + down);
      }
      requestAnimationFrame(frame);
    };
    frame();
  });
  context?.close();
  removeEventListener('resize', fit);
  box.remove();
  page.inert = false;
  document.documentElement.style.overflow = '';
  before?.focus({ preventScroll: true });
  going = false;
}
