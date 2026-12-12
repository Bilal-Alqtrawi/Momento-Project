/** حفظ الملفات المرفوعة بـ .data/uploads. TODO(backend): التخزين الحقيقي مع ضغط الصور */
import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from './db';
import { SETTINGS } from './settings';

export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

const UPLOAD_TYPES: Record<'image' | 'audio', Record<string, string>> = {
  image: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' },
  audio: { 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a' },
};

export async function saveUpload(file: File, kind: 'image' | 'audio'): Promise<string> {
  const ext = UPLOAD_TYPES[kind][file.type];
  if (!ext) throw new Error('نوع الملف غير مدعوم');
  if (file.size > SETTINGS.maxUploadMb * 1024 * 1024) throw new Error(`حجم الملف أكبر من ${SETTINGS.maxUploadMb} ميغابايت`);
  const name = `${randomUUID()}.${ext}`;
  mkdirSync(UPLOAD_DIR, { recursive: true });
  writeFileSync(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/api/uploads/${name}`;
}
