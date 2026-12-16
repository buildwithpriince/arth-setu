import './globals.css';

export const metadata = {
  title: 'ArthSetu',
  description: 'Check if your business can repay a loan, before you take it.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
