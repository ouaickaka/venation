// The bite, loaded only when it is set off. The bot's midge flies in and bites, red spots spread from there over the
// page, turn purple and fade like a bruise.
const CSS = 'position:fixed;inset:0;margin:0;padding:0;border:0;inline-size:100%;block-size:100%;max-inline-size:none;max-block-size:none;overflow:hidden;background:none';
// Milliseconds from the start.
const LANDS = 2000, BITES = 2500, BRUISES = 5200, FADES = 6700, ENDS = 9000;
const RED = [218, 34, 60], PURPLE = [86, 24, 108], YELLOW = [128, 112, 50];
/** The size of a spot's dots on the page. */
const DOT = 6;
const SIDE = 48;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));
const ease = (t) => t * t * (3 - 2 * t);

/** The bot icon's own 48 by 48 dots. */
function midge(packed) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), bits = atob(packed);
  c.width = c.height = SIDE;
  g.fillStyle = '#f2f2f2';
  for (let k = 0; k < SIDE * SIDE; k++) if ((bits.charCodeAt(k >> 3) >> (7 - (k & 7))) & 1) g.fillRect(k % SIDE, Math.floor(k / SIDE), 1, 1);
  return c;
}

/** When each dot of the page is reached, from 0 to 1. Infinity is a dot no spot covers. */
function spots(wide, tall, from, apart, big) {
  const at = new Float32Array(wide * tall).fill(Infinity), far = Math.hypot(wide, tall);
  for (let y = 0; y < tall + apart; y += apart) for (let x = 0; x < wide + apart; x += apart) {
    const cx = x + (Math.random() - 0.5) * apart, cy = y + (Math.random() - 0.5) * apart;
    const r = apart * big * (0.85 + Math.random() * 0.3);
    const starts = Math.hypot(cx - from.x, cy - from.y) / far + Math.random() * 0.12;
    for (let j = Math.max(0, Math.floor(cy - r)); j < Math.min(tall, cy + r); j++) for (let i = Math.max(0, Math.floor(cx - r)); i < Math.min(wide, cx + r); i++) {
      const d = Math.hypot(i - cx, j - cy) / r;
      if (d < 1) at[j * wide + i] = Math.min(at[j * wide + i], starts + d * 0.3 + Math.random() * 0.05);
    }
  }
  const last = at.reduce((m, v) => v === Infinity ? m : Math.max(m, v), 0);
  return at.map((v) => v / last);
}

export function bite(packed, play, back) {
  if (document.querySelector('.bite')) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = document.createElement('dialog');
  box.className = 'bite';
  box.style.cssText = CSS;
  box.setAttribute('aria-label', 'a midge bites the page');
  box.innerHTML = '<canvas aria-hidden="true"></canvas><button type="button" autofocus>close</button>';
  document.body.append(box);
  box.showModal();

  const canvas = box.querySelector('canvas'), g = canvas.getContext('2d');
  const wide = canvas.width = Math.ceil(innerWidth / DOT), tall = canvas.height = Math.ceil(innerHeight / DOT);
  const land = { x: innerWidth * 0.5, y: innerHeight * 0.42 };
  // Calm spots stay apart. The others grow until no page is left between them.
  const reach = spots(wide, tall, { x: land.x / DOT, y: land.y / DOT }, 9, calm ? 0.36 : 1.15);
  const image = g.createImageData(wide, tall);
  // Blotched as a bruise is, in patches a few dots wide.
  const patch = Float32Array.from({ length: (wide / 4 + 2 | 0) * (tall / 4 + 2 | 0) }, () => Math.random()), across = wide / 4 + 2 | 0;
  const mottle = Float32Array.from(reach, (_, k) => {
    const x = k % wide / 4, y = Math.floor(k / wide) / 4, i = x | 0, j = y | 0, u = ease(x - i), v = ease(y - j);
    const at = (a, b) => patch[b * across + a];
    return 0.72 + 0.34 * ((at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v) + Math.random() * 0.06;
  });
  const fly = calm ? null : midge(packed), size = Math.min(SIDE * 3, innerWidth * 0.3);
  if (fly) {
    fly.style.cssText = `position:absolute;inset:0 auto auto 0;inline-size:${size}px;block-size:${size}px;image-rendering:pixelated`;
    canvas.after(fly);
  }

  const cues = calm ? [[0, 'open', 'blood']] : [[0, 'loading', 'midge'], [BITES, 'close', 'blood'], [BITES + 500, 'all-done', 'blood']];
  let frame = 0, start = null;

  function draw(now) {
    start ??= now;
    const t = now - start;
    while (cues.length && t >= cues[0][0]) { const [, cue, set] = cues.shift(); play(cue, { set, weight: cue === 'all-done' ? 'subtle' : 'strong' }); }

    if (fly) {
      const way = ease(Math.min(1, t / LANDS)), off = 1 - way;
      // In from the upper left, weaving less the closer it gets.
      const x = -size + (land.x + size / 2) * way - size / 2 * way + Math.sin(t / 130) * 46 * off;
      const y = innerHeight * 0.08 * off + (land.y - size / 2) * way + Math.cos(t / 170) * 60 * off;
      const dip = t > LANDS + 200 && t < BITES + 200 ? Math.sin(Math.min(1, (t - LANDS - 200) / 300) * Math.PI / 2) * size * 0.12 : t >= BITES + 200 ? size * 0.12 : 0;
      fly.style.transform = `translate(${x}px, ${y + dip}px) rotate(${Math.sin(t / 90) * 8 * off}deg)`;
      fly.style.opacity = 1 - Math.min(1, Math.max(0, (t - BITES - 500) / 900));
    }

    const spread = calm ? 1 : Math.max(0, (t - BITES) / (BRUISES - BITES));
    const shown = calm ? Math.min(1, t / 1500) : 1;
    const gone = Math.min(1, Math.max(0, (t - FADES) / (ENDS - FADES)));
    const colour = gone ? mix(PURPLE, YELLOW, gone * 1.6) : mix(RED, PURPLE, (t - BRUISES + 600) / 1400);
    const alpha = 255 * shown * (1 - ease(gone));
    for (let k = 0; k < reach.length; k++) {
      const on = spread > 0 && reach[k] <= spread;
      const m = mottle[k];
      image.data.set([colour[0] * m, colour[1] * m, colour[2] * m, on ? alpha : 0], k * 4);
    }
    g.putImageData(image, 0, 0);
    if (t < ENDS) frame = requestAnimationFrame(draw);
    else box.close();
  }

  box.querySelector('button').addEventListener('click', () => box.close());
  box.addEventListener('close', () => {
    cancelAnimationFrame(frame);
    box.remove();
    back.focus({ preventScroll: true });
  });
  frame = requestAnimationFrame(draw);
  return box;
}
