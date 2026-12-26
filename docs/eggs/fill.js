// Drop and vial: the page fills with blood from the bottom as a vial does, the icons float on it, a hand pushes it
// about, and left alone it drains away.
import { shell } from './shell.js';

const RISE = 3.2, ALONE = 9, LONGEST = 40, DRAIN = 2.6, APART = 12;

export function fill(play, back) {
  const egg = shell({ label: 'the page is filling with blood', hint: 'push the blood about. arrow keys too.', play, back });
  if (!egg) return null;
  const { g, canvas, calm } = egg;
  const icons = egg.lift();
  // The surface: how far each column stands off the level, and how fast it moves.
  const n = Math.ceil(innerWidth / APART) + 2, off = new Float32Array(n), speed = new Float32Array(n);
  let age = 0, draining = 0, level = 0, hand = null;
  const column = (x) => Math.max(0, Math.min(n - 1, Math.round(x / APART)));
  const surface = (x) => egg.tall - level + off[column(x)];
  const push = (x, by, reach = 4) => { if (!calm) for (let k = -reach; k <= reach; k++) { const at = column(x) + k; if (at >= 0 && at < n) speed[at] += by * (1 - Math.abs(k) / (reach + 1)); } };

  canvas.addEventListener('pointermove', (e) => {
    const from = hand ?? { x: e.clientX, y: e.clientY };
    hand = { x: e.clientX, y: e.clientY };
    if (e.clientY < surface(e.clientX) - 60) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    push(e.clientX, Math.max(-90, Math.min(90, dy * 7 + Math.abs(dx) * 2.5)));
    for (const i of icons) if (Math.hypot(i.x + i.w / 2 - e.clientX, i.y + i.h / 2 - e.clientY) < 70) { i.vx += dx * 9; i.vy += dy * 5; }
  });
  canvas.addEventListener('pointerdown', (e) => { push(e.clientX, 260, 7); egg.play('tap', { weight: 'strong' }); });
  canvas.addEventListener('pointerleave', () => { hand = null; });
  egg.box.addEventListener('keydown', (e) => {
    const x = { ArrowLeft: egg.wide * 0.08, ArrowRight: egg.wide * 0.92, ArrowUp: egg.wide * (0.3 + Math.random() * 0.4), ArrowDown: egg.wide * (0.3 + Math.random() * 0.4) }[e.key];
    if (x === undefined) return;
    e.preventDefault();
    push(x, e.key === 'ArrowUp' ? -260 : 260, 9);
    for (const i of icons) i.vx += e.key === 'ArrowLeft' ? 120 : e.key === 'ArrowRight' ? -120 : 0;
    if (!e.repeat) egg.play('tap');
  });

  egg.play('loading', { weight: 'strong' });
  egg.loop((ms, passed) => {
    age += passed;
    if (!draining && (egg.idle > ALONE || age > LONGEST)) { draining = age; egg.play('navigate', { way: 'back' }); }
    const up = Math.min(1, age / RISE), down = draining ? Math.min(1, (age - draining) / DRAIN) : 0;
    const full = egg.tall * 0.72;
    level = full * up * up * (3 - 2 * up) * (1 - down * down);
    // Each column is a spring that drags its neighbours.
    for (let k = 0; k < n; k++) {
      speed[k] += (-28 * off[k] + 420 * ((off[k - 1] ?? off[k]) + (off[k + 1] ?? off[k]) - 2 * off[k])) * passed;
      speed[k] *= 1 - 1.6 * passed;
    }
    for (let k = 0; k < n; k++) off[k] += speed[k] * passed * (calm ? 0 : 1);

    g.clearRect(0, 0, egg.wide, egg.tall);
    if (level > 1) {
      const swell = (k) => egg.tall - level + off[k] + (calm ? 0 : Math.sin(age * 2 + k * 0.45) * 2.5);
      g.beginPath(); g.moveTo(0, egg.tall);
      for (let k = 0; k < n; k++) g.lineTo(k * APART, swell(k));
      g.lineTo(n * APART, egg.tall); g.closePath();
      g.fillStyle = 'rgb(150 12 36 / 0.86)'; g.fill();
      // The light on the top of it, in dots as the icons are.
      g.fillStyle = '#f0435b';
      for (let x = 0; x < egg.wide; x += 6) { g.fillRect(x, swell(column(x)) - 3, 4, 4); if (x % 18 === 0) g.fillRect(x + 2, swell(column(x)) + 7, 3, 3); }
    }

    for (const i of icons) {
      const middle = i.x + i.w / 2, top = surface(middle);
      const floating = level > 1 && i.y + i.h * 0.6 > top;
      if (floating) {
        // Carried up to the top, where it bobs and leans with the slope.
        i.vy += ((top - i.h * 0.65 - i.y) * 26 - i.vy * 5) * passed;
        i.vx *= 1 - 1.5 * passed;
        i.vx += (off[column(middle - 30)] - off[column(middle + 30)]) * -6 * passed;
        i.turn += ((off[column(middle + 24)] - off[column(middle - 24)]) / 60 - i.turn) * 4 * passed;
      } else if (draining || i.y !== i.homeY || i.x !== i.homeX) {
        // Left high and dry, it finds its way home.
        i.vx += ((i.homeX - i.x) * 14 - i.vx * 6) * passed;
        i.vy += ((i.homeY - i.y) * 14 - i.vy * 6) * passed;
        i.turn *= 1 - 3 * passed;
      }
      i.x = Math.max(0, Math.min(egg.wide - i.w, i.x + i.vx * passed));
      i.y += i.vy * passed;
      i.put();
    }
    if (down === 1 && age - draining > DRAIN + 0.9) egg.close();
  });
  return egg.box;
}
