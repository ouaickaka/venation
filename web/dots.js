/** The picture to use at a size, as how many dots it is wide and a path through them. */
export function draw(d, size) {
  const bits = atob(d[1] && !(size < 24) ? d[1] : d[0]);
  const side = Math.sqrt(bits.length * 8);
  let path = '';
  for (let y = 0; y < side; y++) {
    for (let x = 0, from; x < side; x++) {
      const on = (k) => k < side && (bits.charCodeAt((y * side + k) >> 3) >> (7 - ((y * side + k) & 7))) & 1;
      if (!on(x)) continue;
      for (from = x; on(x); ) x++;
      path += `M${from} ${y}h${x - from}v1H${from}z`;
    }
  }
  return [side, path];
}

const escape = (s) => String(s).replace(/[&<"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** An icon as SVG text, for pages without React. */
export function svg(d, { size = 24, label = '' } = {}) {
  const [side, path] = draw(d, size);
  const said = label ? `role="img" aria-label="${escape(label)}"` : 'aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${escape(size)}" height="${escape(size)}" viewBox="0 0 ${side} ${side}" fill="currentColor" shape-rendering="crispEdges" ${said}><path d="${path}"/></svg>`;
}
