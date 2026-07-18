'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  MessageSquareText,
  Accessibility,
  ShieldAlert,
  Globe,
  Sparkles,
  Trophy,
  Zap,
  HeartPulse,
  DoorOpen,
  UserCheck,
} from 'lucide-react';
import { useSimulationStore, usePolling } from '@/store/useSimulationStore';
import { AnimatedCounter } from '@/components/AnimatedCounter';
import { Navbar } from '@/components/Navbar';
import { Ticker } from '@/components/Ticker';

const features = [
  {
    title: 'Organizer Dashboard',
    description: 'Real-time analytics, crowd metrics, and AI-generated operational summaries.',
    icon: LayoutDashboard,
    href: '/dashboard',
    color: 'from-fifa-gold/20 to-yellow-500/10',
    borderColor: 'hover:border-fifa-gold/60',
    iconColor: 'text-fifa-gold',
  },
  {
    title: 'Crowd Intelligence',
    description: 'Interactive stadium map with live gate occupancy and flow predictions.',
    icon: Users,
    href: '/crowd',
    color: 'from-fifa-emerald/20 to-green-500/10',
    borderColor: 'hover:border-fifa-emerald/60',
    iconColor: 'text-fifa-emerald',
  },
  {
    title: 'AI Assistant',
    description: 'Multilingual stadium chatbot with voice input for fan guidance.',
    icon: MessageSquareText,
    href: '/assistant',
    color: 'from-fifa-blue/20 to-blue-500/10',
    borderColor: 'hover:border-fifa-blue/60',
    iconColor: 'text-fifa-blue',
  },
  {
    title: 'Accessibility',
    description: 'Personalized accessibility guides for wheelchair, vision, and hearing needs.',
    icon: Accessibility,
    href: '/accessibility',
    color: 'from-fifa-purple/20 to-purple-500/10',
    borderColor: 'hover:border-fifa-purple/60',
    iconColor: 'text-fifa-purple',
  },
  {
    title: 'Emergency Copilot',
    description: 'AI-powered emergency analysis, risk assessment, and response protocols.',
    icon: ShieldAlert,
    href: '/emergency',
    color: 'from-fifa-crimson/20 to-red-500/10',
    borderColor: 'hover:border-fifa-crimson/60',
    iconColor: 'text-fifa-crimson',
  },
  {
    title: 'Multilingual Hub',
    description: 'Seamless support across 8+ languages with live translation.',
    icon: Globe,
    href: '/assistant',
    color: 'from-cyan-500/20 to-teal-500/10',
    borderColor: 'hover:border-cyan-400/60',
    iconColor: 'text-cyan-400',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.3 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export default function HomePage() {
  const stadium = useSimulationStore((s) => s.stadium);

  usePolling();

  const volunteersDeployed = stadium?.volunteers.deployed ?? 0;
  const medicalReady = stadium?.medical.availableParamedics ?? 0;
  const gatesCount = stadium?.gates.length ?? 0;
  const totalFans = stadium ? Math.round(stadium.avgGateOccupancy * 700) : 0;

  return (
    <div className="min-h-screen bg-fifa-dark text-white overflow-hidden">
      <Navbar />
      <Ticker />

      {/* Animated gradient background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-fifa-dark via-gray-900 to-fifa-dark" />
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-fifa-gold/5 blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-fifa-blue/5 blur-[100px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-fifa-purple/3 blur-[150px]" />
      </div>

      <main className="relative pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Hero Section */}
        <motion.section
          className="text-center py-16 sm:py-24"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-fifa-gold/10 border border-fifa-gold/30 mb-8"
          >
            <Trophy className="w-4 h-4 text-fifa-gold" />
            <span className="text-fifa-gold text-sm font-medium">FIFA World Cup 2026™</span>
          </motion.div>

          <motion.h1
            className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold tracking-tight mb-6"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="bg-gradient-to-r from-fifa-gold via-yellow-200 to-white bg-clip-text text-transparent">
              OneMind
            </span>
            <br />
            <span className="bg-gradient-to-r from-white via-gray-300 to-gray-500 bg-clip-text text-transparent text-5xl sm:text-6xl md:text-7xl">
              AI
            </span>
          </motion.h1>

          <motion.p
            className="text-lg sm:text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            The Generative AI Stadium Intelligence Platform for{' '}
            <span className="text-fifa-gold font-semibold">FIFA World Cup 2026</span>
          </motion.p>

          {/* Live Match Banner */}
          <motion.div
            className="glass-card max-w-lg mx-auto p-6 mb-16 border border-fifa-gold/20"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-fifa-crimson animate-pulse" />
              <span className="text-xs font-semibold text-fifa-crimson uppercase tracking-wider">
                {stadium?.match.status === 'Pre-Match' ? 'Pre-Match' : 'Live Now'}
              </span>
            </div>
            <div className="flex items-center justify-center gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold">{stadium?.match.homeTeam ?? 'HOME'}</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-extrabold bg-gradient-to-b from-fifa-gold to-yellow-600 bg-clip-text text-transparent">
                  {stadium?.match.homeScore ?? 0} — {stadium?.match.awayScore ?? 0}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {stadium?.match.minute ?? 0}&apos; — {stadium?.match.status ?? 'Waiting'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{stadium?.match.awayTeam ?? 'AWAY'}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">MetLife Stadium, New Jersey</p>
          </motion.div>
        </motion.section>

        {/* Live Stats Row */}
        <motion.section
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {[
            { label: 'Total Fans', value: totalFans, icon: Users, color: 'text-fifa-gold', suffix: '' },
            { label: 'Active Volunteers', value: volunteersDeployed, icon: UserCheck, color: 'text-fifa-emerald', suffix: '' },
            { label: 'Medical Ready', value: medicalReady, icon: HeartPulse, color: 'text-fifa-crimson', suffix: ' Units' },
            { label: 'Gates Monitored', value: gatesCount, icon: DoorOpen, color: 'text-fifa-blue', suffix: '' },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              className="glass-card p-6 text-center border border-white/5 hover:border-white/10 transition-all"
            >
              <stat.icon className={`w-8 h-8 ${stat.color} mx-auto mb-3`} />
              <div className="text-3xl font-bold text-white mb-1">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} prefix="" />
              </div>
              <p className="text-sm text-gray-400">{stat.label}</p>
            </motion.div>
          ))}
        </motion.section>

        {/* Feature Cards Grid */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-20"
        >
          <motion.h2
            variants={itemVariants}
            className="text-3xl sm:text-4xl font-bold text-center mb-4"
          >
            <span className="bg-gradient-to-r from-fifa-gold to-yellow-300 bg-clip-text text-transparent">
              Intelligent Modules
            </span>
          </motion.h2>
          <motion.p variants={itemVariants} className="text-gray-400 text-center mb-12 max-w-2xl mx-auto">
            Six AI-powered modules working in harmony to deliver a safe, accessible, and unforgettable match-day experience.
          </motion.p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <motion.div key={feature.title} variants={itemVariants}>
                <Link href={feature.href}>
                  <motion.div
                    className={`glass-card p-8 h-full border border-white/5 ${feature.borderColor} transition-all duration-300 cursor-pointer group relative overflow-hidden`}
                    whileHover={{ scale: 1.03, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {/* Hover glow */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                    <div className="relative z-10">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 border border-white/10`}>
                        <feature.icon className={`w-7 h-7 ${feature.iconColor}`} />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-fifa-gold transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        {feature.description}
                      </p>
                    </div>

                    {/* Arrow indicator */}
                    <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                      <Zap className="w-5 h-5 text-fifa-gold" />
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Powered by GenAI Badge */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
        >
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-fifa-gold/10 via-yellow-500/5 to-fifa-gold/10 border border-fifa-gold/20">
            <Sparkles className="w-5 h-5 text-fifa-gold animate-pulse" />
            <span className="text-sm font-medium bg-gradient-to-r from-fifa-gold to-yellow-300 bg-clip-text text-transparent">
              Powered by Generative AI
            </span>
            <Sparkles className="w-5 h-5 text-fifa-gold animate-pulse" />
          </div>
          <p className="text-gray-600 text-xs mt-4">
            © 2026 OneMind AI — Built for FIFA World Cup 2026™
          </p>
        </motion.div>
      </main>
    </div>
  );
}
