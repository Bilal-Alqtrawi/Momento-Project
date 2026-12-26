/*
  غرز التطريز الفلاحي: كل غرزة × على شبكة، وكل زخرفة دالة بتقول لون الخيط لكل خانة.
  الخيوط: 1 الأساسي، 2 الغامق، 3 الذهبي (tones بنفس الترتيب).
*/
export const CELL = 4;
export const UNIT = 20;

export type Thread = 1 | 2 | 3;
export type Motif = (x: number, y: number) => Thread | 0;

export const zigzag: Motif = (x, y) => (Math.abs((x % 4) - 2) === y ? 1 : 0);

/** نجمة كنعان. x,y من مركزها: 8 بتلات، وكل اتجاه بلون */
export const star: Motif = (x, y) => {
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  const far = Math.max(ax, ay);
  const near = Math.min(ax, ay);
  if (ax + ay === 0) return 3;
  return near >= 1 && near <= 4 && far > near && far <= near + 4 ? (ax > ay ? 1 : 2) : 0;
};

/** معيّن صغير بالفراغ بين النجمات */
export const diamond: Motif = (x, y) => {
  const d = Math.abs(x) + Math.abs(y);
  return d === 2 ? 3 : d === 0 ? 1 : 0;
};

export const CYPRESS = [0, 0, 1, 1, 2, 1, 2, 2, 1, 2, 2, 1, 0, 0, 0];
export const cypress: Motif = (x, y) => (Math.abs(x) <= (CYPRESS[y] ?? -1) ? (y > 11 ? 1 : 2) : 0);

/** أرقام 5×7، كل خانة غرزة */
const GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '–': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
};
export const DIGIT_ROWS = 7;
export const digitsWidth = (text: string) => text.length * 6 - 1;

/** x,y من زاوية أول رقم */
export const digits =
  (text: string, thread: Thread = 1): Motif =>
  (x, y) =>
    x >= 0 && GLYPHS[text[Math.floor(x / 6)]]?.[y]?.[x % 6] === '1' ? thread : 0;

export function threads(cols: number, rows: number, at: Motif) {
  const paths: Record<Thread, string> = { 1: '', 2: '', 3: '' };
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const thread = at(x, y);
      if (thread) paths[thread] += `M${x * CELL + 0.6} ${y * CELL + 0.6}l2.8 2.8m0-2.8l-2.8 2.8`;
    }
  }
  return paths;
}
