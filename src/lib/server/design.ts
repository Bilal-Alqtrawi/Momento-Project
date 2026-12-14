import 'server-only';
import { z } from 'zod';
import { labels, fonts, type Design, type Kind } from '../studio';

const color = z
  .string()
  .regex(/^#[0-9a-f]{6}$/i)
  .optional();
const layerSchema = z
  .object({
    id: z.string().regex(/^[\w-]{1,64}$/),
    kind: z.custom<Kind>((v) => typeof v === 'string' && Object.hasOwn(labels, v)),
    face: z.enum(['inside', 'cover']),
    x: z.number().min(0),
    y: z.number().min(0).max(660),
    w: z.number().min(24).max(360),
    size: z.number().min(8).max(96),
    spacing: z.number().min(-2).max(15),
    opacity: z.number().min(0).max(100),
    align: z.enum(['right', 'center', 'left']),
    bold: z.boolean(),
    locked: z.boolean(),
    hidden: z.boolean(),
    color,
    text: z.object({ ar: z.string().max(300), en: z.string().max(300).optional() }),
    src: z
      .string()
      .regex(/^\/api\/uploads\/[\w-]+\.\w+$/)
      .optional(),
    url: z
      .string()
      .max(500)
      .optional()
      .transform((v) => (v?.startsWith('https://') ? v : undefined)),
  })
  .refine((l) => l.x + l.w <= 360);
const font = z
  .number()
  .int()
  .min(0)
  .max(fonts.length - 1);
const schema = z.object({
  layers: z
    .array(layerSchema)
    .max(100)
    .refine((rows) => new Set(rows.map((l) => l.id)).size === rows.length),
  head: font,
  body: font,
  frame: z.boolean(),
  blank: z.boolean(),
  background: color,
  ink: color,
  opening: z.enum(['instant', 'split', 'fade']),
});
export function sanitizeDesign(input: unknown): Design | null {
  const parsed = schema.safeParse(input);
  return parsed.success ? parsed.data : null;
}
