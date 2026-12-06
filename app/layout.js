import { Anton, Inter } from 'next/font/google';
import Script from 'next/script';
import { getPortfolio } from '@/lib/backend';
import './globals.css';

const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-anton',
});

const inter = Inter({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  title: 'Mazba Uddin Saif — Software Developer',
  description:
    'Personal portfolio of Mazba Uddin Saif — Junior Software Developer, Instructor, and Computer Science undergraduate at North South University.',
};

/* The admin-chosen light/dark default. theme-init.js reads it off <html>
   before paint, so it is baked into the static markup at build time. */
async function getDefaultMode() {
  const data = await getPortfolio();
  return data?.defaultMode === 'light' ? 'light' : 'dark';
}

export default async function RootLayout({ children }) {
  const defaultMode = await getDefaultMode();

  return (
    <html lang="en" data-default-mode={defaultMode} suppressHydrationWarning>
      <head>
        {/* Every image on the page is remote (uploads on ImgBB, GitHub OG cards), so
            the TLS handshake to those hosts starts with the document instead of with
            the first <img> the browser happens to reach. */}
        {[
          'https://i.ibb.co',
          'https://opengraph.githubassets.com',
          'https://avatars.githubusercontent.com',
          'https://rokbucket.rokomari.io',
          process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
        ].map(
          (host) => (
            <link key={host} rel="preconnect" href={host} crossOrigin="anonymous" />
          )
        )}
      </head>
      <body className={`${anton.variable} ${inter.variable} antialiased`}>
        {/* Sets .dark before paint so the visitor never sees the wrong theme. */}
        <Script src="/theme-init.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
