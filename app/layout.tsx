import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PropGuard — Prop-Firm Risk & Drawdown Guard",
  description:
    "Dark-mode risk management workspace for prop-firm traders tracking daily & max drawdown buffers, Gold/Forex lot sizing, and session lockouts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#07080A] text-[#F5F7FA] antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
