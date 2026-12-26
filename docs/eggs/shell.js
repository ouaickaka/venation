// What the three eggs share: a layer over the page that Escape or a button ends, one loop, the page's own sounds, and
// copies of the icons in view that can be moved about. Closing it puts everything back.
export function shell({ label, hint, play, back }) {
  if (document.querySelector('.egg')) return null;
  const box = document.createElement('dialog');
  box.className = 'egg';
  box.innerHTML = `<canvas tabindex="0" autofocus aria-label="${label}. ${hint}"></canvas><p>${hint}</p><button type="button" class="shut">close</button>`;
  document.body.append(box);
  box.showModal();
  const canvas = box.querySelector('canvas'), g = canvas.getContext('2d');
  const egg = {
    box, canvas, g, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, wide: 0, tall: 0, idle: 0,
    play: (cue, how) => play(cue, { set: 'blood', after: 0.001, ...how }),
    close: () => box.close(),
  };
  const size = () => {
    const scale = Math.min(devicePixelRatio || 1, 2);
    egg.wide = innerWidth; egg.tall = innerHeight;
    canvas.width = egg.wide * scale; canvas.height = egg.tall * scale;
    g.setTransform(scale, 0, 0, scale, 0, 0);
  };
  size();

  // The icons in view, each as a copy that can be moved. The one on the page is hidden, never changed.
  const hidden = [];
  egg.lift = () => [...document.querySelectorAll('#grid li:not([hidden]) button svg')].map((icon) => ({ icon, r: icon.getBoundingClientRect() }))
    .filter(({ r }) => r.bottom > 0 && r.top < innerHeight && r.width)
    .map(({ icon, r }) => {
      const el = document.createElement('span');
      el.className = 'lifted';
      el.append(icon.cloneNode(true));
      el.style.cssText = `inline-size:${r.width}px;block-size:${r.height}px;color:${getComputedStyle(icon).color}`;
      box.append(el);
      icon.style.visibility = 'hidden';
      hidden.push(icon);
      const one = { el, name: icon.closest('button').dataset.name, w: r.width, h: r.height, x: r.x, y: r.y, homeX: r.x, homeY: r.y, vx: 0, vy: 0, turn: 0 };
      one.put = () => { el.style.transform = `translate(${one.x}px, ${one.y}px) rotate(${one.turn}rad)`; };
      one.put();
      return one;
    });

  const undo = [];
  egg.after = (f) => undo.push(f);
  let frame = 0, last = null;
  /** `step` gets the milliseconds since the start, the seconds since the last picture, and the seconds left alone. */
  egg.loop = (step) => {
    let start = null;
    const tick = (now) => {
      start ??= now;
      const passed = Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now; egg.idle += passed;
      step(now - start, passed);
      if (box.open) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  const stir = () => { egg.idle = 0; };
  box.addEventListener('pointerdown', stir);
  box.addEventListener('pointermove', stir);
  box.addEventListener('keydown', stir);
  addEventListener('resize', size);
  box.querySelector('.shut').addEventListener('click', egg.close);
  box.addEventListener('close', () => {
    cancelAnimationFrame(frame);
    removeEventListener('resize', size);
    for (const f of undo) f();
    for (const icon of hidden) icon.style.visibility = '';
    box.remove();
    back.focus({ preventScroll: true });
  });
  return egg;
}
