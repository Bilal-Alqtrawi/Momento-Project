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

const cache = globalThis as unknown as { __momentoWrites?: Promise<void>; __momentoDb?: { data: Db; version: number } };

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

// Serialize writes within this process. Multiple instances still need a database transaction.
export function mutate<T>(change: (data: Db) => T): Promise<T> {
  const operation = (cache.__momentoWrites ?? Promise.resolve()).then(() => commit(change));
  cache.__momentoWrites = operation.then(
    () => undefined,
    () => undefined,
  );
  return operation;
}

async function commit<T>(change: (data: Db) => T): Promise<T> {
  const source = await db();
  // Don't expose a partially applied change to readers when a callback throws.
  const data = usesRedis ? source : structuredClone(source);
  const result = change(data);
  if (usesRedis) {
    await writeText(KEY, JSON.stringify(data));
    return result;
  }
  try {
    await writeText(KEY, JSON.stringify(data));
  } catch (error) {
    // Keep the demo's in-memory fallback only for a read-only deployment.
    if ((error as NodeJS.ErrnoException).code !== 'EROFS') throw error;
  }
  cache.__momentoDb = { data, version: localVersion(KEY) };
  return result;
}
