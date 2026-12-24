/** Dots as base64: the 16 and 24 pictures, or the 48 one alone. */
export type IconData = readonly string[];
export function draw(data: IconData, size: number | string): [side: number, path: string];
export function svg(data: IconData, how?: { size?: number | string; label?: string }): string;
