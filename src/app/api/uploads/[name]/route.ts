import { readUpload } from '@/lib/server/uploads';

const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', m4a: 'audio/mp4' };

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  // أسماءنا uuid.ext بس، فأي شي غيرها مرفوض
  const match = /^[0-9a-f-]{36}\.(jpg|png|webp|mp3|m4a)$/.exec(name);
  if (!match) return new Response(null, { status: 404 });
  const body = await readUpload(name);
  if (!body) return new Response(null, { status: 404 });
  return new Response(body as BodyInit, {
    headers: { 'Content-Type': TYPES[match[1]], 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
