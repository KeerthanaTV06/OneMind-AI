"use client";

import { motion } from "framer-motion";

interface LoadingSpinnerProps {
  text?: string;
  fullPage?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: { ring: "w-8 h-8", container: "gap-2", textSize: "text-xs" },
  md: { ring: "w-12 h-12", container: "gap-3", textSize: "text-sm" },
  lg: { ring: "w-16 h-16", container: "gap-4", textSize: "text-base" },
};

export function LoadingSpinner({
  text,
  fullPage = false,
  size = "md",
}: LoadingSpinnerProps) {
  const s = sizeMap[size];

  const spinner = (
    <div className={`flex flex-col items-center justify-center ${s.container}`}>
      {/* Spinner Ring */}
      <div className="relative">
        {/* Outer glow */}
        <div
          className={`absolute inset-0 ${s.ring} rounded-full blur-md bg-gradient-to-tr from-fifa-gold/40 to-fifa-emerald/40 animate-spin`}
          style={{ animationDuration: "3s" }}
        />

        {/* Main ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className={`relative ${s.ring}`}
        >
          <svg className="w-full h-full" viewBox="0 0 50 50">
            <defs>
              <linearGradient id="spinner-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#d4af37" />
                <stop offset="50%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
            <circle
              cx="25"
              cy="25"
              r="20"
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="3"
            />
            <circle
              cx="25"
              cy="25"
              r="20"
              fill="none"
              stroke="url(#spinner-gradient)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="80 45"
            />
          </svg>
        </motion.div>

        {/* Center dot */}
        <motion.div
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="w-2 h-2 rounded-full bg-fifa-gold/60" />
        </motion.div>
      </div>

      {/* Loading text */}
      {text && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className={`${s.textSize} text-gray-500 font-medium`}
        >
          {text}
        </motion.p>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-fifa-dark/80 backdrop-blur-sm">
        {spinner}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      {spinner}
    </div>
  );
}
