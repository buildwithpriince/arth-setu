import { Manrope } from 'next/font/google';
import './globals.css';

// Next.js keeps a copy with our app, so the phone never asks Google for it.
// One file holds every thickness.
const manrope = Manrope({ subsets: ['latin'], variable: '--font-main' });

export const metadata = {
  title: 'ArthSetu',
  description: 'Estimate your loan, see every payment, compare schemes and know your area.',
};

// Colours the phone browser's top bar white, like our header.
export const viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
