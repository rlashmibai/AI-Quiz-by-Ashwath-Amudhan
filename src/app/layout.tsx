import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#0f2942',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

const DEFAULT_ORIGIN =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'https://ai-quiz-sigma.vercel.app');

export const metadata: Metadata = {
  metadataBase: new URL(DEFAULT_ORIGIN),
  title: 'Artificial Intelligence Quiz by Tricky Toddlers',
  description:
    'Artificial Intelligence Quiz by Tricky Toddlers for parents, teachers, and students at the School Educarnival.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'AI Quiz by Ashwath Amudhan',
  },
  icons: {
    icon: [
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/pwa-192x192.png',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Artificial Intelligence Quiz by Tricky Toddlers',
    description:
      'Artificial Intelligence Quiz by Tricky Toddlers for parents, teachers, and students at the School Educarnival.',
    type: 'website',
    images: [
      {
        url: '/api/og',
        width: 1200,
        height: 630,
        alt: 'Artificial Intelligence Quiz by Tricky Toddlers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Artificial Intelligence Quiz by Tricky Toddlers',
    description:
      'Artificial Intelligence Quiz by Tricky Toddlers for parents, teachers, and students at the School Educarnival.',
    images: ['/api/og'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#f8fafc] text-[#0f2942] antialiased selection:bg-teal-100 selection:text-[#0f2942]">
        {children}
      </body>
    </html>
  );
}
