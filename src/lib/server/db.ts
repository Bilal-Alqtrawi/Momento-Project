/**
 * قاعدة بيانات وهمية: ملف JSON بـ .data/ بدل الخادم الحقيقي.
 * كل القراءة والكتابة بتمر من هون، وكلها متزامنة فما في تعارض بين الطلبات.
 * للرجوع للبيانات الأولى: احذفوا مجلد .data
 */
import 'server-only';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Db } from './model';
import { seed } from './seed';

export const DATA_DIR = path.join(process.cwd(), '.data');
const FILE = path.join(DATA_DIR, 'mock-db.json');

const cache = globalThis as unknown as { __momentoDb?: { data: Db; mtime: number } };

export function db(): Db {
  const mtime = existsSync(FILE) ? statSync(FILE).mtimeMs : 0;
  const hit = cache.__momentoDb;
  if (hit && hit.mtime === mtime) return hit.data;
  const data: Db = mtime ? JSON.parse(readFileSync(FILE, 'utf8')) : seed();
  cache.__momentoDb = { data, mtime };
  return data;
}

/** تعديل وحفظ بخطوة وحدة */
export function mutate<T>(change: (data: Db) => T): T {
  const data = db();
  const result = change(data);
  try {
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(`${FILE}.tmp`, JSON.stringify(data));
    renameSync(`${FILE}.tmp`, FILE);
    cache.__momentoDb = { data, mtime: statSync(FILE).mtimeMs };
  } catch {
    // استضافة بدون كتابة على القرص: البيانات بتضل بالذاكرة
  }
  return result;
}
