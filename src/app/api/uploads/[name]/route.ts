import { readUpload } from '@/lib/server/uploads';

const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', m4a: 'audio/mp4' };

export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  // أسماءنا uuid.ext بس، فأي شي غيرها مرفوض
  const match = /^[0-9a-f-]{36}\.(jpg|png|webp|mp3|m4a)$/.exec(name);
  if (!match) return new Response(null, { status: 404 });
  const body = await readUpload(name);
  if (!body) return new Response(null, { status: 404 });
  const headers = {
    'Content-Type': TYPES[match[1]],
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Accept-Ranges': 'bytes',
  };
  // سفاري ما بيشغّل الصوت إلا إذا الخادم بيرد على طلبات Range
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') ?? '');
  if (range && (range[1] || range[2])) {
    const size = body.length;
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    return new Response(body.subarray(start, end + 1) as BodyInit, { status: 206, headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}` } });
  }
  return new Response(body as BodyInit, { headers });
}
