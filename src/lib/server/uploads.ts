/** حفظ الملفات المرفوعة (store.ts: .data/uploads محلياً، وRedis على Vercel). TODO(backend): التخزين الحقيقي مع ضغط الصور */
import 'server-only';
import { randomUUID } from 'node:crypto';
import { SETTINGS } from './settings';
import { readBytes, writeBytes } from './store';

const UPLOAD_TYPES: Record<'image' | 'audio', Record<string, string>> = {
  image: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' },
  audio: { 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a' },
};

/** بعض الأجهزة بتبعت الملف بدون نوع أو بنوع عام، فبنرجع لامتداد اسمه */
function extensionOf(file: File, kind: 'image' | 'audio'): string | undefined {
  const types = UPLOAD_TYPES[kind];
  if (file.type && file.type !== 'application/octet-stream') return types[file.type];
  const ext = file.name.split('.').pop()?.toLowerCase();
  return Object.values(types).find((known) => known === ext);
}

export async function saveUpload(file: File, kind: 'image' | 'audio'): Promise<string> {
  const ext = extensionOf(file, kind);
  if (!ext) throw new Error('نوع الملف غير مدعوم');
  if (file.size > SETTINGS.maxUploadMb * 1024 * 1024) throw new Error(`حجم الملف أكبر من ${SETTINGS.maxUploadMb} ميغابايت`);
  const name = `${randomUUID()}.${ext}`;
  await writeBytes(`uploads/${name}`, Buffer.from(await file.arrayBuffer()));
  return `/api/uploads/${name}`;
}

export const readUpload = (name: string) => readBytes(`uploads/${name}`);
