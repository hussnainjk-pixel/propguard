'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabaseClient';

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      router.replace('/');
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace('/');
      } else {
        setAuthorized(true);
      }
      setChecking(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAuthorized(false);
        router.replace('/');
      } else {
        setAuthorized(true);
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  if (checking || !authorized) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-md items-center justify-center p-6">
        <div className="glass-panel rounded-2xl p-6 text-center text-xs text-zinc-400">
          Checking session...
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
