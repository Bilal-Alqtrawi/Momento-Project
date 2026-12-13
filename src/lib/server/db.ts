/**
 * قاعدة بيانات وهمية: مستند JSON واحد (ملف بـ .data/ محلياً، وRedis على Vercel، شوفوا store.ts).
 * كل القراءة والكتابة بتمر من هون.
 * للرجوع للبيانات الأولى: احذفوا مجلد .data (أو المفتاح momento:mock-db.json من Redis)
 */
import 'server-only';
import type { Db } from './model';
import { seed } from './seed';
import { localVersion, readText, usesRedis, writeText } from './store';

const KEY = 'mock-db.json';

const cache = globalThis as unknown as { __momentoDb?: { data: Db; version: number } };

export async function db(): Promise<Db> {
  if (usesRedis) {
    // كل نسخة خادم لازم تقرا آخر نسخة، فما في كاش هون
    const raw = await readText(KEY);
    return raw ? (JSON.parse(raw) as Db) : seed();
  }
  const version = localVersion(KEY);
  const hit = cache.__momentoDb;
  if (hit && hit.version === version) return hit.data;
  const raw = version ? await readText(KEY) : null;
  const data: Db = raw ? JSON.parse(raw) : seed();
  cache.__momentoDb = { data, version };
  return data;
}

/**
 * تعديل وحفظ بخطوة وحدة.
 * TODO(backend): طلبين بنفس اللحظة ممكن واحد يغطي على التاني، والقاعدة الحقيقية بتحلها.
 */
export async function mutate<T>(change: (data: Db) => T): Promise<T> {
  const data = await db();
  const result = change(data);
  if (usesRedis) {
    await writeText(KEY, JSON.stringify(data));
    return result;
  }
  try {
    await writeText(KEY, JSON.stringify(data));
    cache.__momentoDb = { data, version: localVersion(KEY) };
  } catch {
    // استضافة بدون كتابة على القرص وبدون Redis: البيانات بتضل بذاكرة هالنسخة بس
  }
  return result;
}
