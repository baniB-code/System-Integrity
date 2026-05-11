import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: {
    default: 'ZamboWorks — Hire and get hired in Zamboanga City',
    template: '%s · ZamboWorks',
  },
  description:
    'The trusted local platform connecting employers and job seekers in Zamboanga City — from remote freelance gigs to on-site service and skilled-trade work.',
  keywords: [
    'Zamboanga City jobs',
    'jobs Philippines',
    'hire workers Zamboanga',
    'freelance Zamboanga',
    'construction jobs Zamboanga',
    'cashier Zamboanga',
  ],
  openGraph: {
    title: 'ZamboWorks',
    description:
      'Your local portal connecting job seekers with employers across Zamboanga City.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#0F766E',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#FAFAF7] font-sans antialiased">
        {children}
        <Toaster
          position="top-right"
          richColors
          toastOptions={{
            classNames: {
              toast:
                '!rounded-2xl !border !border-[rgba(11,27,43,0.08)] !shadow-soft-lg !font-sans',
            },
          }}
        />
      </body>
    </html>
  );
}
