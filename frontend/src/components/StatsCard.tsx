"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, type LucideIcon } from "lucide-react";
import { AnimatedCounter } from "./AnimatedCounter";

interface StatsCardProps {
  title: string;
  value: number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "stable";
  color?: "gold" | "emerald" | "crimson" | "blue" | "purple";
  onClick?: () => void;
  suffix?: string;
  prefix?: string;
}

const colorMap = {
  gold: {
    card: "stats-card",
    iconBg: "bg-fifa-gold/10",
    iconText: "text-fifa-gold",
    gradient: "gradient-text-gold",
  },
  emerald: {
    card: "stats-card stats-card-emerald",
    iconBg: "bg-fifa-emerald/10",
    iconText: "text-fifa-emerald",
    gradient: "gradient-text-emerald",
  },
  crimson: {
    card: "stats-card stats-card-crimson",
    iconBg: "bg-fifa-crimson/10",
    iconText: "text-fifa-crimson",
    gradient: "gradient-text-crimson",
  },
  blue: {
    card: "stats-card stats-card-blue",
    iconBg: "bg-fifa-blue/10",
    iconText: "text-fifa-blue",
    gradient: "gradient-text-blue",
  },
  purple: {
    card: "stats-card stats-card-purple",
    iconBg: "bg-fifa-purple/10",
    iconText: "text-fifa-purple",
    gradient: "gradient-text-purple",
  },
};

const trendConfig = {
  up: { icon: TrendingUp, color: "text-fifa-emerald", label: "Trending up" },
  down: { icon: TrendingDown, color: "text-fifa-crimson", label: "Trending down" },
  stable: { icon: Minus, color: "text-gray-500", label: "Stable" },
};

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend = "stable",
  color = "gold",
  onClick,
  suffix,
  prefix,
}: StatsCardProps) {
  const colors = colorMap[color];
  const trendInfo = trendConfig[trend];
  const TrendIcon = trendInfo.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ scale: 1.02 }}
      className={`${colors.card} ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${colors.iconBg}`}>
          <Icon className={`w-5 h-5 ${colors.iconText}`} />
        </div>
        <div className="flex items-center gap-1">
          <TrendIcon className={`w-3.5 h-3.5 ${trendInfo.color}`} />
          <span className={`text-xs font-medium ${trendInfo.color}`}>
            {trendInfo.label}
          </span>
        </div>
      </div>

      <div className="space-y-1">
        <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          {title}
        </h3>
        <p className={`text-3xl font-bold ${colors.gradient}`}>
          <AnimatedCounter value={value} prefix={prefix} suffix={suffix} />
        </p>
        {subtitle && (
          <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
}
