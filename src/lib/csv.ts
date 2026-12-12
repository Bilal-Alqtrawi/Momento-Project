/** CSV بسيط يفتح بـ Excel. الـ BOM عشان العربي ما يخرب */

const BOM = '\uFEFF';

export function toCsv(rows: string[][]): string {
  const cell = (value: string) => {
    // خلية بتبلّش بـ = + - @ بيعتبرها Excel معادلة
    const safe = /^[=+\-@\t]/.test(value) ? `'${value}` : value;
    return /[",;\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return BOM + rows.map((row) => row.map(cell).join(',')).join('\r\n');
}

/** بيقبل الفاصلة أو الفاصلة المنقوطة أو Tab (حسب إعدادات Excel)، وبيتجاهل الأسطر الفاضية */
export function parseCsv(text: string): string[][] {
  const body = text.startsWith(BOM) ? text.slice(1) : text;
  const delimiter = body.split(/\r?\n/, 1)[0].match(/[,;\t]/)?.[0] ?? ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let value = '';
  let quoted = false;

  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quoted) {
      if (ch !== '"') value += ch;
      else if (body[i + 1] === '"') value += body[++i];
      else quoted = false;
    } else if (ch === '"' && !value) quoted = true;
    else if (ch === delimiter) {
      row.push(value);
      value = '';
    } else if (ch === '\n') {
      rows.push([...row, value]);
      row = [];
      value = '';
    } else if (ch !== '\r') value += ch;
  }
  rows.push([...row, value]);
  return rows.filter((r) => r.some((c) => c.trim()));
}
