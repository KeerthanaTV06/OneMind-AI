import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Ticker } from "@/components/Ticker";

export const metadata: Metadata = {
  title: "OneMind AI | FIFA World Cup 2026 Stadium Intelligence",
  description:
    "AI-powered stadium operations platform for FIFA World Cup 2026. Real-time crowd management, multilingual assistance, accessibility guidance, and emergency response — all driven by intelligent AI agents.",
  keywords: [
    "FIFA World Cup 2026",
    "Stadium Intelligence",
    "AI",
    "Crowd Management",
    "Smart Stadium",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="font-inter antialiased bg-fifa-dark text-gray-100 min-h-screen flex flex-col">
        {/* Navigation */}
        <Navbar />

        {/* Live Ticker */}
        <Ticker />

        {/* Main Content */}
        <main className="flex-1 w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="w-full border-t border-white/5 bg-fifa-dark/80 backdrop-blur-md">
          <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-fifa-gold font-bold text-sm">
                  OneMind AI
                </span>
                <span className="text-gray-600 text-xs">|</span>
                <span className="text-gray-500 text-xs">
                  FIFA World Cup 2026™ Stadium Intelligence
                </span>
              </div>
              <p className="text-gray-600 text-xs">
                © {new Date().getFullYear()} OneMind AI. All rights reserved.
                Powered by multi-agent artificial intelligence.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
