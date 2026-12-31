import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Header } from '@/common/components/Header';
import './globals.css';

const geist = Geist({ variable: '--font-geist', subsets: ['latin', 'latin-ext', 'cyrillic'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin', 'latin-ext'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://az-jobs-chat.netlify.app'),
  title: 'az-jobs: ask for a job in Azerbaijan',
  description: 'Ask in your own words. az-jobs searches jobsearch.az and links to the original posts.',
};

export const viewport: Viewport = { themeColor: '#090a0d', colorScheme: 'dark', viewportFit: 'cover' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body className="flex min-h-dvh flex-col bg-bg font-sans text-base/[1.55] text-ink antialiased">
        <Header />
        {children}
      </body>
    </html>
  );
}
