import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'PropGuard — Risk & Drawdown Guard',
  description: 'Prop-firm drawdown buffer, lot size calculator, and Tilt-Shield',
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
      <body className="min-h-screen pb-24 md:pb-8 antialiased">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-zinc-950/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
            <Link
              href="/"
              className="text-base font-semibold tracking-tight text-white"
            >
              PropGuard
            </Link>
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 p-1"
            >
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        {children}

        <nav
          aria-label="Mobile navigation dock"
          className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 md:hidden"
        >
          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-zinc-900/80 px-2.5 py-2 shadow-2xl backdrop-blur-xl">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/15"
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
