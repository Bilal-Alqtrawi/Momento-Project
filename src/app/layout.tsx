import type { Metadata, Viewport } from 'next';
import { Alexandria, Amiri, IBM_Plex_Sans_Arabic } from 'next/font/google';
import { Suspense } from 'react';
import { NavigationProgress } from '@/components/ui/NavigationProgress';
import './globals.css';

const alexandria = Alexandria({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-alexandria',
  display: 'swap',
});

const plex = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://momento.app'),
  title: { default: 'Momento · دعوات فرح تفاعلية', template: '%s · Momento' },
  icons: { icon: '/brand/logo-plum.svg' },
  description: 'دعوات زفاف وخطوبة وكتب كتاب تفاعلية، باسم كل ضيف.',
};

export const viewport: Viewport = {
  themeColor: '#820355',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${alexandria.variable} ${plex.variable} ${amiri.variable}`}>
      <body className="min-h-dvh">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
