import type { Metadata, Viewport } from 'next';
import { Caveat, Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import FestiveBackdrop from '@/components/FestiveBackdrop';
import './globals.css';

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const caveat = Caveat({
  variable: '--font-caveat',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'SecretCircle — The Confidential North Pole Gift Exchange',
  description:
    'Cozy invite-only Secret Santa party app with 20-wish letters, private PIN access, and a festive gift-unwrap reveal.',
};

export const viewport: Viewport = {
  themeColor: '#061812',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakartaSans.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#061812] text-[#FDF6E7] selection:bg-[#C81E2B]/40 selection:text-[#FDF6E7] relative">
        <FestiveBackdrop />
        <div className="relative z-10 flex-1 flex flex-col pt-7 sm:pt-9">
          {children}
        </div>
      </body>
    </html>
  );
}
