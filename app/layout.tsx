'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabaseClient';
import './globals.css';

const navItems = [
  { href: '/guard', label: 'Guard' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/accounts', label: 'Accounts' },
  { href: '/trades', label: 'Trades' },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthEntryPage = pathname === '/';

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace('/');
  };

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen pb-24 md:pb-10 antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07080a]/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
            <Link
              href={isAuthEntryPage ? '/' : '/guard'}
              className="jelly-pill flex items-center gap-2 text-base font-semibold tracking-tight text-white"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>PropGuard</span>
            </Link>

            {!isAuthEntryPage && (
              <div className="flex items-center gap-2">
                <nav
                  aria-label="Primary navigation"
                  className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1"
                >
                  {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`jelly-pill rounded-full px-3.5 py-1.5 text-xs font-medium ${
                          isActive
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                            : 'text-zinc-300 hover:bg-white/10 hover:text-white border border-transparent'
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="jelly-pill rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-rose-500/15 hover:text-rose-200"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </header>

        {children}

        {!isAuthEntryPage && (
          <nav
            aria-label="Mobile navigation dock"
            className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 md:hidden"
          >
            <div className="flex items-center gap-1 rounded-full border border-white/15 bg-zinc-900/85 px-2.5 py-2 shadow-2xl backdrop-blur-xl">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`jelly-pill rounded-full px-3 py-1.5 text-xs font-medium ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </body>
    </html>
  );
}
