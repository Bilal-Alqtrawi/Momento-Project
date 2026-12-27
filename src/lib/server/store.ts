/**
 * مكان حفظ البيانات الوهمية:
 * - محلياً: ملفات بـ .data/
 * - على الاستضافة (Vercel): Redis، لأن القرص هناك للقراءة بس
 *   وكل طلب ممكن يروح لنسخة خادم مختلفة.
 * بيشتغل Redis تلقائياً لما تكون متغيراته موجودة (بتنضاف لحالها من تكامل Redis على Vercel).
 * TODO(backend): بيتبدّل بقاعدة البيانات والتخزين الحقيقي.
 */
import 'server-only';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createClient } from 'redis';

export const DATA_DIR = path.join(process.cwd(), '.data');

// نوعين: REST (Upstash: KV_REST_API_* أو UPSTASH_REDIS_REST_*) أو اتصال عادي (REDIS_URL، تكامل Redis على Vercel)
const REST_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const TCP_URL = process.env.REDIS_URL;
const PREFIX = 'momento:';

const usesRest = Boolean(REST_URL && REST_TOKEN);
export const usesRedis = usesRest || Boolean(TCP_URL);

if (!usesRedis && process.env.VERCEL) {
  console.warn('[momento] لا يوجد Redis: البيانات لن تُحفظ بين الطلبات على Vercel. أضيفوا تكامل Redis للمشروع.');
}

type TcpClient = ReturnType<typeof createClient>;
const shared = globalThis as unknown as { __momentoRedis?: Promise<TcpClient> };

/** اتصال واحد لكل نسخة خادم، وبيتجدد إذا انقطع */
function tcp(): Promise<TcpClient> {
  shared.__momentoRedis ??= createClient({ url: TCP_URL })
    .on('error', (e) => console.error('[momento] Redis:', e))
    .connect()
    .catch((e) => {
      shared.__momentoRedis = undefined;
      throw e;
    }) as Promise<TcpClient>;
  return shared.__momentoRedis;
}

async function redis<T>(command: string[]): Promise<T> {
  if (!usesRest) return (await tcp()).sendCommand(command) as Promise<T>;
  const res = await fetch(REST_URL!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REST_TOKEN}` },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  const body = (await res.json()) as { result?: T; error?: string };
  if (!res.ok || body.error) throw new Error(`Redis: ${body.error ?? res.status}`);
  return body.result as T;
}

/** نص مخزّن بمفتاح، أو null */
export async function readText(key: string): Promise<string | null> {
  if (usesRedis) return redis<string | null>(['GET', PREFIX + key]);
  const file = path.join(DATA_DIR, key);
  return existsSync(file) ? readFileSync(file, 'utf8') : null;
}

export async function writeText(key: string, value: string): Promise<void> {
  if (usesRedis) {
    await redis(['SET', PREFIX + key, value]);
    return;
  }
  const file = path.join(DATA_DIR, key);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(`${file}.tmp`, value);
  // ويندوز بيرفض الاستبدال إذا برنامج ثاني فاتح الملف بنفس اللحظة
  for (let attempt = 1; ; attempt++) {
    try {
      renameSync(`${file}.tmp`, file);
      return;
    } catch (error) {
      if (attempt === 5 || !['EPERM', 'EBUSY', 'EACCES'].includes((error as NodeJS.ErrnoException).code ?? '')) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 40));
    }
  }
}

/** وقت آخر تعديل للملف المحلي (للكاش). مع Redis ما في كاش */
export function localVersion(key: string): number {
  const file = path.join(DATA_DIR, key);
  return existsSync(file) ? statSync(file).mtimeMs : 0;
}

/** ملفات (صور وصوت). مع Redis بتنحفظ base64 */
export async function readBytes(key: string): Promise<Uint8Array | null> {
  if (usesRedis) {
    const value = await redis<string | null>(['GET', PREFIX + key]);
    return value === null ? null : new Uint8Array(Buffer.from(value, 'base64'));
  }
  const file = path.join(DATA_DIR, key);
  return existsSync(file) ? new Uint8Array(readFileSync(file)) : null;
}

export async function writeBytes(key: string, value: Buffer): Promise<void> {
  if (usesRedis) {
    await redis(['SET', PREFIX + key, value.toString('base64')]);
    return;
  }
  const file = path.join(DATA_DIR, key);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, value);
}
