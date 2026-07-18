'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  AlertTriangle,
  UserCheck,
  Car,
  Clock,
  Leaf,
  Sparkles,
  X,
  Train,
  Loader2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useSimulationStore, usePolling } from '@/store/useSimulationStore';
import { Navbar } from '@/components/Navbar';
import { Ticker } from '@/components/Ticker';
import { StatsCard } from '@/components/StatsCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';

/* Generate sample crowd density data (20 data points across gates) */
function generateCrowdData() {
  const data = [];
  for (let i = 0; i < 20; i++) {
    const minute = i * 5;
    data.push({
      time: `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, '0')}`,
      'Gate A': Math.min(100, Math.max(20, 45 + Math.sin(i * 0.5) * 25 + Math.random() * 10)),
      'Gate B': Math.min(100, Math.max(15, 55 + Math.cos(i * 0.4) * 20 + Math.random() * 8)),
      'Gate C': Math.min(100, Math.max(25, 60 + Math.sin(i * 0.3) * 15 + Math.random() * 12)),
      'Gate D': Math.min(100, Math.max(10, 35 + Math.cos(i * 0.6) * 18 + Math.random() * 9)),
      'Gate E': Math.min(100, Math.max(20, 50 + Math.sin(i * 0.45) * 22 + Math.random() * 7)),
    });
  }
  return data;
}

function generateMedicalData() {
  const data = [];
  for (let i = 0; i < 10; i++) {
    data.push({
      interval: `T-${10 - i}`,
      incidents: Math.floor(Math.random() * 5) + 1,
      resolved: Math.floor(Math.random() * 4),
    });
  }
  return data;
}

const CHART_COLORS = ['#D4AF37', '#10B981', '#3B82F6', '#8B5CF6', '#EF4444', '#F97316', '#EC4899'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
  if (!active || !payload) return null;
  return (
    <div className="glass-card p-3 border border-white/10 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-semibold">
          {p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
        </p>
      ))}
    </div>
  );
};

const severityColor: Record<string, string> = {
  low: 'bg-fifa-emerald/20 text-fifa-emerald border-fifa-emerald/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  high: 'bg-fifa-crimson/20 text-fifa-crimson border-fifa-crimson/30',
  critical: 'bg-red-600/20 text-red-400 border-red-500/30',
  warning: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
};

export default function DashboardPage() {
  const stadium = useSimulationStore((s) => s.stadium);
  const generateSummary = useSimulationStore((s) => s.generateSummary);
  const dashboardSummary = useSimulationStore((s) => s.dashboardSummary);
  const aiLoading = useSimulationStore((s) => s.aiLoading);
  const [showSummary, setShowSummary] = useState(false);
  const crowdData = useMemo(() => generateCrowdData(), []);
  const medicalData = useMemo(() => generateMedicalData(), []);

  usePolling();

  const handleGenerateSummary = async () => {
    setShowSummary(true);
    await generateSummary();
  };

  /* Build food court chart data from live state */
  const foodChartData = useMemo(() => {
    if (!stadium?.foodCourts?.length) {
      return [
        { vendor: 'Burgers', wait: 12, color: '#D4AF37' },
        { vendor: 'Pizza', wait: 8, color: '#10B981' },
        { vendor: 'Tacos', wait: 15, color: '#EF4444' },
        { vendor: 'Sushi', wait: 6, color: '#3B82F6' },
        { vendor: 'Drinks', wait: 4, color: '#8B5CF6' },
      ];
    }
    return stadium.foodCourts.map((fc, i) => ({
      vendor: fc.name,
      wait: fc.queueMinutes,
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));
  }, [stadium?.foodCourts]);

  /* Build parking chart data from live state */
  const parkingChartData = useMemo(() => {
    if (!stadium?.parkingLots?.length) {
      return [
        { name: 'Lot A', value: 320, color: '#D4AF37' },
        { name: 'Lot B', value: 250, color: '#10B981' },
        { name: 'Lot C', value: 180, color: '#3B82F6' },
        { name: 'Lot D', value: 150, color: '#8B5CF6' },
        { name: 'Overflow', value: 100, color: '#EF4444' },
      ];
    }
    return stadium.parkingLots.map((lot, i) => ({
      name: lot.name,
      value: lot.occupied,
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));
  }, [stadium?.parkingLots]);

  /* Build incidents from emergency alerts + medical cases */
  const incidents = useMemo(() => {
    const items: Array<{ id: number; type: string; location: string; severity: string; time: string }> = [];
    if (stadium?.emergencyAlerts) {
      stadium.emergencyAlerts.forEach((alert, i) => {
        items.push({
          id: i + 1,
          type: alert.type,
          location: 'Stadium',
          severity: alert.severity,
          time: alert.time ?? new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        });
      });
    }
    if (stadium?.medical?.recentCases) {
      stadium.medical.recentCases.forEach((c, i) => {
        items.push({
          id: 100 + i,
          type: 'Medical',
          location: (c as Record<string, string>).location ?? 'Medical Bay',
          severity: (c as Record<string, string>).severity ?? 'medium',
          time: (c as Record<string, string>).time ?? '--',
        });
      });
    }
    if (items.length === 0) {
      return [
        { id: 1, type: 'No incidents', location: 'All clear', severity: 'low', time: '--' },
      ];
    }
    return items.slice(0, 6);
  }, [stadium?.emergencyAlerts, stadium?.medical?.recentCases]);

  /* Build transit lines from live state */
  const transitLinesData = useMemo(() => {
    if (!stadium?.transitLines?.length) {
      return [
        { name: 'Metro Line A', status: 'operational', nextArrival: '3 min' },
        { name: 'Bus Route 12', status: 'delayed', nextArrival: '8 min' },
        { name: 'Tram Express', status: 'operational', nextArrival: '5 min' },
      ];
    }
    return stadium.transitLines;
  }, [stadium?.transitLines]);

  return (
    <div className="min-h-screen bg-fifa-dark text-white">
      <Navbar />
      <Ticker />

      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-2">
            <span className="bg-gradient-to-r from-fifa-gold to-yellow-300 bg-clip-text text-transparent">
              Organizer Command Center
            </span>
          </h1>
          <p className="text-gray-400 text-lg">Real-time stadium intelligence &amp; analytics</p>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants}>
            <StatsCard title="Avg Gate Occupancy" value={Math.round(stadium?.avgGateOccupancy ?? 0)} suffix="%" icon={Users} trend="up" color="gold" />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatsCard title="Active Incidents" value={stadium?.medical.activeIncidents ?? 0} subtitle={`${stadium?.emergencyAlerts.length ?? 0} alerts`} icon={AlertTriangle} trend="up" color="crimson" />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatsCard title="Volunteers" value={stadium?.volunteers.deployed ?? 0} subtitle={`${stadium?.volunteers.available ?? 0} available`} icon={UserCheck} trend="stable" color="emerald" />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatsCard title="Parking" value={Math.round(stadium?.totalParkingPercent ?? 0)} suffix="%" icon={Car} trend="up" color="blue" />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatsCard title="Avg Queue" value={Math.round(stadium?.avgQueueMinutes ?? 0)} suffix=" min" icon={Clock} trend="down" color="purple" />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatsCard title="Carbon Offset" value={Math.round(stadium?.carbon.offsetPercentage ?? 0)} suffix="%" icon={Leaf} trend="down" color="emerald" />
          </motion.div>
        </motion.div>

        {/* Charts Grid */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Area Chart - Crowd Density */}
          <motion.div variants={itemVariants} className="glass-card p-6 border border-white/5">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-fifa-gold" />
              Crowd Density Over Time
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={crowdData}>
                <defs>
                  <linearGradient id="gateA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gateB" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gateC" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gateD" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gateE" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="#6b7280" tick={{ fontSize: 11 }} />
                <YAxis stroke="#6b7280" tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="Gate A" stroke="#D4AF37" fill="url(#gateA)" strokeWidth={2} />
                <Area type="monotone" dataKey="Gate B" stroke="#10B981" fill="url(#gateB)" strokeWidth={2} />
                <Area type="monotone" dataKey="Gate C" stroke="#3B82F6" fill="url(#gateC)" strokeWidth={2} />
                <Area type="monotone" dataKey="Gate D" stroke="#8B5CF6" fill="url(#gateD)" strokeWidth={2} />
                <Area type="monotone" dataKey="Gate E" stroke="#EF4444" fill="url(#gateE)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Bar Chart - Food Queue */}
          <motion.div variants={itemVariants} className="glass-card p-6 border border-white/5">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-fifa-emerald" />
              Food Court Queue Times (min)
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={foodChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="vendor" stroke="#6b7280" tick={{ fontSize: 12 }} />
                <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="wait" radius={[6, 6, 0, 0]}>
                  {foodChartData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Pie Chart - Parking */}
          <motion.div variants={itemVariants} className="glass-card p-6 border border-white/5">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <Car className="w-5 h-5 text-fifa-blue" />
              Parking Distribution
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={parkingChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#6b7280' }}
                >
                  {parkingChartData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Line Chart - Medical Incidents */}
          <motion.div variants={itemVariants} className="glass-card p-6 border border-white/5">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-fifa-crimson" />
              Medical Incidents Timeline
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={medicalData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="interval" stroke="#6b7280" tick={{ fontSize: 12 }} />
                <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="incidents" stroke="#EF4444" strokeWidth={2} dot={{ fill: '#EF4444', r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="resolved" stroke="#10B981" strokeWidth={2} dot={{ fill: '#10B981', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        </motion.div>

        {/* Bottom Section: Incidents + Transport + AI Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Incidents Panel */}
          <motion.div
            className="glass-card p-6 border border-white/5 lg:col-span-1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-fifa-crimson" />
              Active Incidents
            </h3>
            <div className="space-y-3">
              {incidents.map((inc) => (
                <div key={inc.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                  <div>
                    <p className="font-semibold text-sm">{inc.type}</p>
                    <p className="text-xs text-gray-400">{inc.location} · {inc.time}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full border font-medium ${severityColor[inc.severity] ?? severityColor.low}`}>
                    {inc.severity}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Transport Overview */}
          <motion.div
            className="glass-card p-6 border border-white/5 lg:col-span-1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Train className="w-5 h-5 text-fifa-blue" />
              Transport Overview
            </h3>
            <div className="space-y-3">
              {transitLinesData.map((line) => (
                <div key={line.name} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                  <Train className="w-5 h-5 text-fifa-blue" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{line.name}</p>
                    <p className="text-xs text-gray-400">Next: {line.nextArrival}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    line.status === 'operational' || line.status === 'on-time'
                      ? 'bg-fifa-emerald/20 text-fifa-emerald'
                      : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {line.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* AI Summary Button + Panel */}
          <motion.div
            className="glass-card p-6 border border-white/5 lg:col-span-1 flex flex-col"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-fifa-gold" />
              AI Intelligence
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              Generate a comprehensive AI-powered summary of current stadium operations, crowd flow, and incident analysis.
            </p>
            <button
              onClick={handleGenerateSummary}
              disabled={aiLoading}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-fifa-gold to-yellow-600 text-fifa-dark font-bold text-lg hover:from-yellow-400 hover:to-fifa-gold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-fifa-gold/20"
            >
              {aiLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
              Generate AI Summary
            </button>
            {dashboardSummary && !showSummary && (
              <button onClick={() => setShowSummary(true)} className="text-sm text-fifa-gold mt-3 underline underline-offset-4">
                View last summary
              </button>
            )}
          </motion.div>
        </div>
      </main>

      {/* AI Summary Modal */}
      <AnimatePresence>
        {showSummary && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSummary(false)}
          >
            <motion.div
              className="glass-card max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8 border border-fifa-gold/20"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-fifa-gold" />
                  <span className="bg-gradient-to-r from-fifa-gold to-yellow-300 bg-clip-text text-transparent">
                    AI Stadium Summary
                  </span>
                </h2>
                <button onClick={() => setShowSummary(false)} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              {aiLoading ? (
                <div className="flex flex-col items-center py-12">
                  <LoadingSpinner />
                  <p className="text-gray-400 mt-4">AI is analyzing stadium data...</p>
                </div>
              ) : (
                <div className="prose prose-invert prose-sm max-w-none">
                  <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                    {dashboardSummary || 'No summary available. Click "Generate AI Summary" to create one.'}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
