import './globals.css';

export const metadata = {
  title: 'ArthSetu',
  description: 'Check if your business can repay a loan, before you take it.',
};

// Colours the phone browser's top bar like our header.
export const viewport = { themeColor: '#ffb3c7' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
