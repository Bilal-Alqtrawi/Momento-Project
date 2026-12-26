import { CELL, cypress, CYPRESS, diamond, star, threads, UNIT, zigzag, type Motif, type Thread } from './stitches';

/** تطريز فلاحي: الوحدة (20 غرزة) متناظرة فبتتكرر بدون قطع. نجمة كنعان بالنص، وسروة بين النجمات */
const COLS = 400 / CELL;
const STAR_ROWS = 19;
const BAND = STAR_ROWS + 8;

/** بُعد العمود عن أقرب مركز وحدة (المركز بنص الوحدة، والحواف متناظرة) */
const fromCentre = (x: number, shift = 0) => ((x + shift) % UNIT) - UNIT / 2;

const band: Motif = (x, y) => {
  if (y < 3) return zigzag(x, y);
  if (y >= BAND - 3) return zigzag(x, BAND - 1 - y);
  const row = y - 4 - 9;
  return star(fromCentre(x), row) || diamond(fromCentre(x, UNIT / 2), row) || (Math.abs(row) === 7 ? diamond(fromCentre(x, UNIT / 2), 0) : 0);
};

const TREES = CYPRESS.length + 1;
const TOP = threads(COLS, BAND + 5, (x, y) => (y < BAND ? band(x, y) : diamond(fromCentre(x), y - BAND - 2)));
const BOTTOM = threads(COLS, BAND + TREES, (x, y) =>
  y >= TREES ? band(x, y - TREES) : cypress(fromCentre(x, UNIT / 2), y) || diamond(fromCentre(x), y - 9),
);

export function Stitches({ paths }: { paths: Record<Thread, string> }) {
  return (
    <g className="scene-stitch fill-none" strokeWidth={1.7} strokeLinecap="round">
      <path d={paths[1]} stroke="var(--sc-1)" />
      <path d={paths[2]} stroke="var(--sc-2)" />
      <path d={paths[3]} stroke="var(--sc-3)" />
    </g>
  );
}

export const TatreezTop = () => (
  <g transform="translate(0 6)">
    <Stitches paths={TOP} />
  </g>
);

export const TatreezBottom = () => (
  <g transform={`translate(0 ${254 - (BAND + TREES) * CELL})`}>
    <Stitches paths={BOTTOM} />
  </g>
);

/** نسيج الكتّان ورا التطريز */
export const TatreezBackdrop = ({ id }: { id: string }) => (
  <svg className="absolute inset-0 size-full opacity-10">
    <defs>
      <pattern id={`${id}-linen`} width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 .5h4M.5 0v4" stroke="var(--art-main)" strokeWidth=".6" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${id}-linen)`} />
  </svg>
);
