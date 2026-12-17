import { Bricolage_Grotesque } from 'next/font/google';
import './globals.css';

// Next.js keeps a copy with our app, so the phone never asks Google for it.
// One file holds every thickness, for headings and all other text.
const mainFont = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-main' });

export const metadata = {
  title: 'ArthSetu',
  description: 'Estimate your loan, see every payment, compare schemes and know your area.',
};

// Colours the phone browser's top bar like our header.
export const viewport = { themeColor: '#fffdf9' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={mainFont.variable}>
      <body>{children}</body>
    </html>
  );
}
