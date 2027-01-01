import { palette } from '@/constants/palette';

/**
 * SVG for the widgets. Android draws a widget as a still picture with a simple SVG renderer:
 * no filters and no `#RRGGBBAA` colors, so glows are stacked see-through lines.
 */

const svg = (width: number, height: number, body: string, box = `0 0 ${width} ${height}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box}">${body}</svg>`;

/** Android rounds the corners of widgets. A cut this deep stays inside that curve. */
const CUT = 18;

function glow(shape: string, color: string, width: number) {
  return [
    [width * 5, 0.07],
    [width * 3, 0.14],
    [width, 1],
  ]
    .map(
      ([size, opacity]) =>
        `<path d="${shape}" fill="none" stroke="${color}" stroke-width="${size}" stroke-opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`,
    )
    .join('');
}

/** System window background, filling the whole widget. */
export function panelSvg(width: number, height: number, color: string = palette.system) {
  const inset = 4;
  const r = width - inset;
  const b = height - inset;
  const shape = `M${inset + CUT} ${inset} H${r - CUT} L${r} ${inset + CUT} V${b - CUT} L${r - CUT} ${b} H${inset + CUT} L${inset} ${b - CUT} V${inset + CUT}Z`;
  let grid = '';
  for (let x = inset + 24; x < r; x += 24) grid += `M${x} ${inset} V${b} `;
  for (let y = inset + 24; y < b; y += 24) grid += `M${inset} ${y} H${r} `;

  return svg(
    width,
    height,
    `<defs>
      <radialGradient id="sky" gradientUnits="userSpaceOnUse" cx="${width / 2}" cy="0" r="${width * 0.7}">
        <stop offset="0" stop-color="${color}" stop-opacity="0.3"/>
        <stop offset="1" stop-color="${color}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="abyss" gradientUnits="userSpaceOnUse" cx="${width}" cy="${height}" r="${width * 0.6}">
        <stop offset="0" stop-color="${palette.accent}" stop-opacity="0.38"/>
        <stop offset="1" stop-color="${palette.accent}" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="panel"><path d="${shape}"/></clipPath>
    </defs>
    <path d="${shape}" fill="${palette.canvas}" fill-opacity="0.94"/>
    <g clip-path="url(#panel)">
      <path d="${grid}" fill="none" stroke="${color}" stroke-opacity="0.07" stroke-width="1"/>
      <rect width="${width}" height="${height}" fill="url(#sky)"/>
      <rect width="${width}" height="${height}" fill="url(#abyss)"/>
    </g>
    <path d="${shape}" fill="none" stroke="${color}" stroke-opacity="0.4" stroke-width="1"/>
    ${glow(`M${inset} ${inset + CUT + 16} V${inset + CUT} L${inset + CUT} ${inset} H${inset + CUT + 26}`, color, 2)}
    ${glow(`M${r} ${b - CUT - 16} V${b - CUT} L${r - CUT} ${b} H${r - CUT - 26}`, color, 2)}`,
  );
}

export function badgeSvg(size: number, color: string) {
  return svg(
    size,
    size,
    `<path d="M50 3 L91 26 V74 L50 97 L9 74 V26Z" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-width="4"/>
     <path d="M50 14 L81 32 V68 L50 86 L19 68 V32Z" fill="none" stroke="${color}" stroke-opacity="0.45" stroke-width="2"/>`,
    '0 0 100 100',
  );
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Slanted energy bar. */
export function barSvg(width: number, height: number, progress: number, color: string = palette.system) {
  const slant = height * 0.7;
  const bar = (length: number) => `M${slant} 0 H${length} L${length - slant} ${height} H0Z`;
  const fill = clamp(progress) * width;
  return svg(
    width,
    height,
    `<path d="${bar(width)}" fill="${color}" fill-opacity="0.14" stroke="${color}" stroke-opacity="0.35" stroke-width="1"/>
     ${fill > slant * 2 ? `<path d="${bar(fill)}" fill="${color}"/><path d="M${slant} 1.5 H${fill - 1}" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="1.5"/>` : ''}`,
  );
}

/** Ring with one segment per quest. */
export function ringSvg(size: number, done: number, total: number, color: string) {
  const radius = 42;
  const count = Math.max(1, total);
  const gap = count > 1 ? 9 : 0;
  const point = (degrees: number) => {
    const angle = ((degrees - 90) * Math.PI) / 180;
    return `${(50 + radius * Math.cos(angle)).toFixed(2)} ${(50 + radius * Math.sin(angle)).toFixed(2)}`;
  };
  let parts = '';
  for (let index = 0; index < count; index++) {
    const from = (index * 360) / count + gap / 2;
    // A full circle cannot be one arc: it would start and end at the same point.
    const to = Math.min(((index + 1) * 360) / count - gap / 2, from + 359.9);
    const arc = `M${point(from)} A${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to)}`;
    parts +=
      index < done
        ? glow(arc, color, 5)
        : `<path d="${arc}" fill="none" stroke="${color}" stroke-opacity="0.22" stroke-width="5" stroke-linecap="round"/>`;
  }
  return svg(size, size, parts, '-4 -4 108 108');
}

export function checkSvg(size: number, done: boolean, color: string) {
  return svg(
    size,
    size,
    `<path d="M6 2 H22 V18 L18 22 H2 V6Z" fill="${color}" fill-opacity="${done ? 0.22 : 0.05}" stroke="${color}" stroke-opacity="${done ? 1 : 0.6}" stroke-width="1.6"/>
     ${done ? `<path d="M7 12.5 L10.8 16 L17.5 8.5" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`,
    '0 0 24 24',
  );
}

export function flameSvg(size: number, lit: boolean) {
  return svg(
    size,
    size,
    `<path d="M12 1.5 C13 6 18.5 8.5 18.5 14.5 A6.5 7 0 0 1 5.5 14.5 C5.5 11.5 7 10 8 8 C9 9.5 9.5 10 10 10.5 C11.5 8 12 5 12 1.5Z" fill="${lit ? palette.gold : palette.line}"/>
     <path d="M12 12 C13 14 15 15 15 17.5 A3 3.4 0 0 1 9 17.5 C9 15.5 11 14.5 12 12Z" fill="${lit ? '#FFF1D0' : palette.muted}"/>`,
    '0 0 24 24',
  );
}
