import { createElement as h } from 'react';
import { draw } from './dots.js';

/** An icon as a React component. It has no state and no context, so it also works in server components. */
export const icon = (d) => {
  const kept = {};
  return ({ size = 24, ...rest }) => {
    const [side, path] = (kept[size < 24] ??= draw(d, size));
    return h('svg', {
      width: size, height: size, viewBox: `0 0 ${side} ${side}`, fill: 'currentColor', shapeRendering: 'crispEdges',
      ...(rest['aria-label'] ? { role: 'img' } : { 'aria-hidden': true }),
      ...rest,
    }, h('path', { d: path }));
  };
};
