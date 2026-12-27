/** مؤشرات الماوس من علامة Momento ← public/brand/cursor (‎1x و 2x). شغّلوه إذا تغيّر الشعار: npm run cursors */
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const mark = readFileSync('src/components/ui/LogoMark.tsx', 'utf8');
const [ringA, ringB, star] = [...mark.matchAll(/ d="(M[^"]+)"/g)].map((m) => m[1]);
const ARROW = 'M4 3L4 25.5L10 20.2L13.8 28.6L18.2 26.6L14.5 18.4L22.4 17.8Z';
const DEFS = `<defs>
  <linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b8188a"/><stop offset=".55" stop-color="#820355"/><stop offset="1" stop-color="#4e0233"/></linearGradient>
  <linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4900c"/><stop offset=".5" stop-color="#820355"/><stop offset="1" stop-color="#4e0233"/></linearGradient>
  <filter id="s" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.1" flood-color="#2e0120" flood-opacity=".38"/></filter>
</defs>`;
/** العلامة بعرض w، وزاويتها عند x,y */
const logo = (x, y, w, fill) => `<svg x="${x}" y="${y}" width="${w}" height="${(w * 515) / 750}" viewBox="585 140 750 515"><path fill="${fill}" d="${ringA}"/><path fill="${fill}" d="${ringB}"/><path fill="#f4900c" d="${star}"/></svg>`;
const sparkle = (x, y, r) => `<path d="M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z" fill="#f4900c" stroke="#fff" stroke-width="1.1" stroke-linejoin="round" paint-order="stroke"/>`;
const arrow = `<path d="${ARROW}" fill="url(#p)" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" filter="url(#s)"/>`;
const chevron = (x, dir) => `<path d="M${x - 2 * dir} 23.5L${x + 2.5 * dir} 28L${x - 2 * dir} 32.5" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x - 2 * dir} 23.5L${x + 2.5 * dir} 28L${x - 2 * dir} 32.5" fill="none" stroke="#820355" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const disc = (r) => `<circle cx="40" cy="28" r="${r}" fill="#fff" fill-opacity=".95" stroke="url(#r)" stroke-width="2" filter="url(#s)"/>${logo(40 - r * 0.62, 28 - r * 0.46, r * 1.24, '#820355')}`;

const CURSORS = {
  default: [32, 32, arrow + sparkle(25, 8, 5.2)],
  pointer: [44, 44, `<circle cx="30" cy="30" r="11" fill="#fff" stroke="url(#r)" stroke-width="1.8" filter="url(#s)"/>${logo(22.8, 25.4, 14.4, '#820355')}<path d="M4 3L4 23L9.6 18.2L20 17.4Z" fill="url(#p)" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" filter="url(#s)"/>`],
  grab: [80, 56, disc(22) + chevron(9, -1) + chevron(71, 1)],
  grabbing: [80, 56, disc(18) + chevron(14, -1) + chevron(66, 1)],
};

for (const [name, [w, h, body]] of Object.entries(CURSORS))
  for (const [scale, suffix] of [[1, ''], [2, '@2x']]) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">${DEFS}${body}</svg>`;
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(`public/brand/cursor/${name}${suffix}.png`);
  }
