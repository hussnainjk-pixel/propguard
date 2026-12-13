import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'PropGuard — Drawdown & Tilt-Shield Guard',
  description: 'Live prop-firm drawdown buffer, lot size calculator, and Tilt-Shield',
};

const navItems = [
  { href: '/', label: 'Guard' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/accounts', label: 'Accounts' },
  { href: '/trades', label: 'Trades' },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 pb-20 md:pb-6">
        <nav className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
            <Link href="/" className="font-bold tracking-tight text-zinc-100">
              PropGuard
            </Link>
            <div className="hidden md:flex items-center gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        {children}

        <nav className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 md:hidden">
          <div className="flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900/90 px-3 py-2 shadow-xl backdrop-blur-md">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-1 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </body>
    </html>
  );
}
