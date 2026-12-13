/**
 * مكان حفظ البيانات الوهمية:
 * - محلياً: ملفات بـ .data/
 * - على الاستضافة (Vercel): Redis عن طريق Upstash، لأن القرص هناك للقراءة بس
 *   وكل طلب ممكن يروح لنسخة خادم مختلفة.
 * بيشتغل Redis تلقائياً لما تكون متغيراته موجودة (بتنضاف لحالها من تكامل Upstash على Vercel).
 * TODO(backend): بيتبدّل بقاعدة البيانات والتخزين الحقيقي.
 */
import 'server-only';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const DATA_DIR = path.join(process.cwd(), '.data');

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PREFIX = 'momento:';

export const usesRedis = Boolean(REDIS_URL && REDIS_TOKEN);

if (!usesRedis && process.env.VERCEL) {
  console.warn('[momento] لا يوجد Redis: البيانات لن تُحفظ بين الطلبات على Vercel. أضيفوا تكامل Upstash Redis للمشروع.');
}

async function redis<T>(command: (string | number)[]): Promise<T> {
  const res = await fetch(REDIS_URL!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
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
  renameSync(`${file}.tmp`, file);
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
