import type { Metadata } from 'next';
import { Archivo, Handjet } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { Cells } from '@/components/Cells';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { RevealController } from '@/components/RevealController';
import { ScrollPositionController } from '@/components/ScrollPositionController';
import { site } from '@/lib/site';

const archivo = Archivo({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
// Letters built from squares, for dates and numbers.
const handjet = Handjet({ subsets: ['latin', 'latin-ext'], variable: '--font-handjet', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: site.title,
    description: site.description,
    url: site.url,
    siteName: site.name,
    type: 'website',
    locale: 'en_GB',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${archivo.variable} ${handjet.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Script id="scroll-restoration" strategy="beforeInteractive">
          {`
            try {
              if ('scrollRestoration' in history) {
                history.scrollRestoration = 'manual';
              }
            } catch (_) {}
          `}
        </Script>
        <Navbar />
        <Cells />
        {children}
        <Footer />
        <ScrollPositionController />
        <RevealController />
      </body>
    </html>
  );
}
