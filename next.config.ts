import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // للفحص المحلي بدون ما نخرب .next تبع سيرفر التطوير: NEXT_DIST_DIR=.next-check npm run build
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    // صور الأغلفة والذكرى رح تيجي من التخزين (S3 أو غيره). أضيفوا الدومين هون لما يتحدد.
    remotePatterns: [],
  },
  // صور القوالب والمؤشر: المتصفح بيحفظها يوم، وبعدها بيعرض المحفوظ وبيتأكد بالخلفية
  headers: async () => [
    { source: '/:dir(templates|brand)/:file(.+\\.(?:webp|png|svg))', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }] },
  ],
  experimental: {
    // رفع الصور والصوت بيمر من Server Actions (الحد الفعلي 10 ميغا بيتحقق على الخادم)
    serverActions: { bodySizeLimit: '12mb' },
  },
};

export default nextConfig;
