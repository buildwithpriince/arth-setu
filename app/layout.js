import { Hind_Vadodara } from 'next/font/google';
import './globals.css';

// Next.js keeps a copy with our app, so the phone never asks Google for it.
const hind = Hind_Vadodara({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-hind' });

export const metadata = {
  title: 'ArthSetu',
  description: 'Estimate your loan, see every payment, compare schemes and know your area.',
};

// Colours the phone browser's top bar white, like our header.
export const viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={hind.variable}>
      <body>{children}</body>
    </html>
  );
}
