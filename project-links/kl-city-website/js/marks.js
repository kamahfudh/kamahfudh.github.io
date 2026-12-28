// Marks: real club badges (TheSportsDB) with a monogram fallback, kits, merch art.
import { clubs } from './data.js';

export function badge(cOrId, size = 32) {
  const c = typeof cOrId === 'string' ? clubs[cOrId] : cOrId;
  if (!c) return '';
  if (c.badge) return `<img class="badge" src="${c.badge}" width="${size}" height="${size}" alt="${c.name} badge" loading="lazy" decoding="async">`;
  const ab = (c.short || c.name).slice(0, 3).toUpperCase();
  return `<span class="badge mono" style="width:${size}px;height:${size}px;font-size:${Math.round(size * (ab.length > 2 ? .3 : .36))}px" role="img" aria-label="${c.name}">${ab}</span>`;
}

export function kit({ fill = '#BC1F28', trim = '#FFFFFF', num = '', size = 64, stripes = false, label = 'Jersey' } = {}) {
  return `<svg class="kit" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${label}">
  <defs><clipPath id="k${fill.slice(1)}${num}"><path d="M35 10 14 20 6 40l14 6 4-9v55h52V37l4 9 14-6-8-20-21-10c-2 7-8 11-15 11s-13-4-15-11Z"/></clipPath></defs>
  <path d="M35 10 14 20 6 40l14 6 4-9v55h52V37l4 9 14-6-8-20-21-10c-2 7-8 11-15 11s-13-4-15-11Z" fill="${fill}"/>
  ${stripes ? `<g clip-path="url(#k${fill.slice(1)}${num})" fill="${trim}" opacity=".9"><rect x="30" y="0" width="6" height="100"/><rect x="47" y="0" width="6" height="100"/><rect x="64" y="0" width="6" height="100"/></g>` : ''}
  <path d="M35 10c2 7 8 11 15 11s13-4 15-11" fill="none" stroke="${trim}" stroke-width="3.5"/>
  ${num !== '' ? `<text x="50" y="72" text-anchor="middle" font-family="Urbanist, sans-serif" font-weight="900" font-style="italic" font-size="34" fill="${trim}" stroke="${fill}" stroke-width="1.5" paint-order="stroke">${num}</text>` : ''}
</svg>`;
}
export function scarfArt(size = 64) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="Scarf"><g transform="rotate(-18 50 50)">
  <rect x="4" y="38" width="92" height="24" rx="3" fill="#BC1F28"/><path d="M10 38h5v24h-5zM85 38h5v24h-5z" fill="#fff"/>
  <path d="M8 62v9M12 62v10M16 62v8M84 62v9M88 62v10M92 62v8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
  <text x="50" y="55" text-anchor="middle" font-family="Urbanist" font-weight="900" font-style="italic" font-size="12" fill="#fff">KL CITY</text></g></svg>`;
}
export function capArt(size = 64) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="Cap">
  <path d="M18 62c0-22 14-36 32-36s32 14 32 36H18Z" fill="#1A1B25"/><path d="M14 62h56c10 0 18 4 22 10H20c-4 0-6-4-6-10Z" fill="#BC1F28"/>
  <circle cx="50" cy="45" r="9" fill="#BC1F28"/><text x="50" y="49" text-anchor="middle" font-family="Urbanist" font-weight="900" font-size="9" fill="#fff">KL</text></svg>`;
}
export const merchArt = (m, size = 120) => m.kind === 'scarf' ? scarfArt(size) : m.kind === 'cap' ? capArt(size) : kit({ fill: m.fill, trim: m.trim, stripes: m.stripes, size, label: m.name });
