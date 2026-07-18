"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  LayoutDashboard,
  Users,
  MessageCircle,
  Accessibility,
  ShieldAlert,
  Menu,
  X,
  Globe,
  ChevronDown,
} from "lucide-react";
import { useSimulationStore, usePolling } from "@/store/useSimulationStore";

/* ─── Navigation Items ─── */
const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/crowd", label: "Crowd", icon: Users },
  { href: "/assistant", label: "Assistant", icon: MessageCircle },
  { href: "/accessibility", label: "Accessibility", icon: Accessibility },
  { href: "/emergency", label: "Emergency", icon: ShieldAlert },
] as const;

/* ─── Languages ─── */
const languages = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
  { code: "pt", label: "Português", flag: "🇧🇷" },
  { code: "ja", label: "日本語", flag: "🇯🇵" },
  { code: "hi", label: "हिन्दी", flag: "🇮🇳" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const language = useSimulationStore((s) => s.language);
  const setLanguage = useSimulationStore((s) => s.setLanguage);
  const stadium = useSimulationStore((s) => s.stadium);

  /* Start polling loop */
  usePolling();

  const currentLang = languages.find((l) => l.code === language) ?? languages[0];

  /* Close mobile menu on route change */
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  /* Close language dropdown on outside click */
  useEffect(() => {
    const handler = () => setLangOpen(false);
    if (langOpen) {
      document.addEventListener("click", handler);
      return () => document.removeEventListener("click", handler);
    }
  }, [langOpen]);

  return (
    <>
      <nav className="sticky top-0 z-50 glass-nav">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* ── Logo ── */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-fifa-gold/20 to-fifa-emerald/20 border border-fifa-gold/20 group-hover:border-fifa-gold/40 transition-colors">
                <span className="text-lg font-black gradient-text-gold">O</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight gradient-text-gold leading-tight">
                  OneMind AI
                </span>
                <span className="badge-gold !p-0 !px-0 !border-0 !bg-transparent text-[0.55rem] leading-tight tracking-widest">
                  FIFA WORLD CUP 2026
                </span>
              </div>
            </Link>

            {/* ── Desktop Navigation ── */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group ${
                      isActive
                        ? "text-fifa-gold bg-fifa-gold/10"
                        : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    {/* Active underline */}
                    {isActive && (
                      <motion.div
                        layoutId="navbar-indicator"
                        className="absolute bottom-0 left-3 right-3 h-[2px] bg-gradient-to-r from-fifa-gold to-fifa-emerald rounded-full"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* ── Right Section ── */}
            <div className="flex items-center gap-3">
              {/* Live Status */}
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-fifa-emerald/10 border border-fifa-emerald/20">
                <div className="pulse-dot" />
                <span className="text-fifa-emerald text-xs font-semibold">
                  {stadium ? "LIVE" : "OFFLINE"}
                </span>
              </div>

              {/* Language Selector */}
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLangOpen(!langOpen);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-fifa-gold/20 transition-colors text-sm"
                >
                  <Globe className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-xs">{currentLang.flag}</span>
                  <span className="hidden sm:inline text-xs text-gray-300">{currentLang.label}</span>
                  <ChevronDown className={`w-3 h-3 text-gray-500 transition-transform ${langOpen ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                  {langOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-48 rounded-xl overflow-hidden glass-card-static border border-white/10 shadow-2xl"
                    >
                      {languages.map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => {
                            setLanguage(lang.code);
                            setLangOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                            language === lang.code
                              ? "bg-fifa-gold/10 text-fifa-gold"
                              : "text-gray-300 hover:bg-white/5"
                          }`}
                        >
                          <span className="text-base">{lang.flag}</span>
                          <span>{lang.label}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Mobile Hamburger */}
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle navigation"
              >
                {mobileOpen ? (
                  <X className="w-5 h-5 text-gray-300" />
                ) : (
                  <Menu className="w-5 h-5 text-gray-300" />
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Mobile Slide-in Drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-72 glass-card-static border-l border-white/10 lg:hidden overflow-y-auto"
            >
              <div className="p-6 flex flex-col gap-2">
                {/* Close */}
                <div className="flex items-center justify-between mb-6">
                  <span className="gradient-text-gold font-bold text-lg">Menu</span>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-2 rounded-lg hover:bg-white/5"
                  >
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>

                {/* Nav Links */}
                {navItems.map((item, i) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link
                        href={item.href}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                          isActive
                            ? "bg-fifa-gold/10 text-fifa-gold border border-fifa-gold/20"
                            : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </Link>
                    </motion.div>
                  );
                })}

                {/* Live Status in mobile */}
                <div className="mt-6 pt-6 border-t border-white/10">
                  <div className="flex items-center gap-2 px-4">
                    <div className="pulse-dot" />
                    <span className="text-fifa-emerald text-xs font-semibold">
                      {stadium ? "SYSTEM LIVE" : "SYSTEM OFFLINE"}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
