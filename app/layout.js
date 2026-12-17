import { Newsreader, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

// Next.js keeps copies with our app, so the phone never asks Google for them.
// Headings use one thickness, because one is less than half the size of all of them.
const headingFont = Newsreader({ subsets: ['latin'], weight: '600', variable: '--font-heading' });
const mainFont = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-main' });

export const metadata = {
  title: 'ArthSetu',
  description: 'Estimate your loan, see every payment, compare schemes and know your area.',
};

// Colours the phone browser's top bar like our header.
export const viewport = { themeColor: '#fffdf9' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${headingFont.variable} ${mainFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
