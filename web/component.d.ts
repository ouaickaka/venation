import type { ReactElement, SVGProps } from 'react';
import type { IconData } from './dots.js';
/** `size` is in pixels, or any CSS length. Sharpest at 16, 24 and 48 (from `react/large`), and at twice those. */
export type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };
export type Icon = (props: IconProps) => ReactElement;
export function icon(data: IconData): Icon;
