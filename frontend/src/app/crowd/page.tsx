'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Brain,
  MapPin,
  Clock,
  X,
  Loader2,
  ChevronRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useSimulationStore, usePolling } from '@/store/useSimulationStore';
import { Navbar } from '@/components/Navbar';
import { Ticker } from '@/components/Ticker';
import { LoadingSpinner } from '@/components/LoadingSpinner';

interface GateDisplay {
  id: string;
  name: string;
  occupancy: number;
  trend: string;
  waitTimeMinutes: number;
  position: { x: number; y: number };
}

const gatePositions: Record<string, { x: number; y: number }> = {
  '0': { x: 300, y: 30 },
  '1': { x: 560, y: 180 },
  '2': { x: 300, y: 330 },
  '3': { x: 40, y: 180 },
  '4': { x: 100, y: 60 },
  '5': { x: 500, y: 60 },
  '6': { x: 500, y: 300 },
  '7': { x: 100, y: 300 },
};

const zones = [
  { name: 'North Stand', density: 78, cx: 300, cy: 110, rx: 120, ry: 40 },
  { name: 'South Stand', density: 92, cx: 300, cy: 260, rx: 120, ry: 40 },
  { name: 'East Stand', density: 55, cx: 460, cy: 185, rx: 50, ry: 70 },
  { name: 'West Stand', density: 42, cx: 140, cy: 185, rx: 50, ry: 70 },
];

function getDensityColor(density: number): string {
  if (density > 90) return '#EF4444';
  if (density > 75) return '#F97316';
  if (density > 50) return '#EAB308';
  return '#10B981';
}

function getDensityLabel(density: number): string {
  if (density > 90) return 'Critical';
  if (density > 75) return 'High';
  if (density > 50) return 'Moderate';
  return 'Normal';
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function CrowdPage() {
  const stadium = useSimulationStore((s) => s.stadium);
  const askAssistant = useSimulationStore((s) => s.askAssistant);
  const aiLoading = useSimulationStore((s) => s.aiLoading);
  const [selectedGate, setSelectedGate] = useState<GateDisplay | null>(null);
  const [crowdAnalysis, setCrowdAnalysis] = useState<string | null>(null);
  const [analysisRequested, setAnalysisRequested] = useState(false);

  usePolling();

  /* Build gate display data from live state */
  const gatesData: GateDisplay[] = useMemo(() => {
    if (!stadium?.gates?.length) {
      return [
        { id: 'A', name: 'Gate A — North', occupancy: 0, trend: 'stable', waitTimeMinutes: 0, position: { x: 300, y: 30 } },
        { id: 'B', name: 'Gate B — East', occupancy: 0, trend: 'stable', waitTimeMinutes: 0, position: { x: 560, y: 180 } },
        { id: 'C', name: 'Gate C — South', occupancy: 0, trend: 'stable', waitTimeMinutes: 0, position: { x: 300, y: 330 } },
        { id: 'D', name: 'Gate D — West', occupancy: 0, trend: 'stable', waitTimeMinutes: 0, position: { x: 40, y: 180 } },
        { id: 'E', name: 'Gate E — NW', occupancy: 0, trend: 'stable', waitTimeMinutes: 0, position: { x: 100, y: 60 } },
      ];
    }
    return stadium.gates.map((g, i) => ({
      id: g.id ?? String.fromCharCode(65 + i),
      name: g.name,
      occupancy: g.occupancy,
      trend: g.trend ?? 'stable',
      waitTimeMinutes: g.waitTimeMinutes,
      position: gatePositions[String(i)] ?? { x: 300, y: 185 },
    }));
  }, [stadium?.gates]);

  const fetchAnalysis = useCallback(async () => {
    if (analysisRequested) return;
    setAnalysisRequested(true);
    const response = await askAssistant(
      'Analyze current crowd distribution and provide congestion predictions and alternative route suggestions',
      'en'
    );
    if (response) {
      setCrowdAnalysis(response);
    }
  }, [analysisRequested, askAssistant]);

  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  const occupancyChartData = gatesData.map((g) => ({
    gate: g.id,
    occupancy: g.occupancy,
    color: getDensityColor(g.occupancy),
  }));

  /* Predictions from gate data */
  const predictions = useMemo(() => {
    return [
      {
        time: '+15 min',
        gates: gatesData.map((g) => ({
          id: g.id,
          predicted: Math.min(100, Math.round(g.occupancy + (g.trend === 'up' ? 8 : g.trend === 'down' ? -6 : 2))),
        })),
      },
      {
        time: '+30 min',
        gates: gatesData.map((g) => ({
          id: g.id,
          predicted: Math.min(100, Math.round(g.occupancy + (g.trend === 'up' ? 12 : g.trend === 'down' ? -10 : 0))),
        })),
      },
      {
        time: '+45 min',
        gates: gatesData.map((g) => ({
          id: g.id,
          predicted: Math.min(100, Math.max(0, Math.round(g.occupancy + (g.trend === 'up' ? 5 : g.trend === 'down' ? -15 : -3)))),
        })),
      },
    ];
  }, [gatesData]);

  return (
    <div className="min-h-screen bg-fifa-dark text-white">
      <Navbar />
      <Ticker />

      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-2">
            <span className="bg-gradient-to-r from-fifa-emerald to-green-300 bg-clip-text text-transparent">
              Crowd Intelligence
            </span>
            <span className="text-white"> &amp; Flow Analysis</span>
          </h1>
          <p className="text-gray-400 text-lg">Live crowd density monitoring with AI-powered predictions</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* SVG Stadium Map */}
          <motion.div
            className="lg:col-span-2 glass-card p-6 border border-white/5"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-fifa-gold" />
              Interactive Stadium Map
            </h3>

            <div className="relative w-full" style={{ paddingBottom: '60%' }}>
              <svg
                viewBox="0 0 600 370"
                className="absolute inset-0 w-full h-full"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Stadium outer boundary */}
                <ellipse cx="300" cy="185" rx="270" ry="160" fill="none" stroke="#D4AF37" strokeWidth="2" opacity="0.3" />
                <ellipse cx="300" cy="185" rx="250" ry="145" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

                {/* Pitch / Field */}
                <rect x="200" y="130" width="200" height="110" rx="8" fill="rgba(16,185,129,0.1)" stroke="#10B981" strokeWidth="1" opacity="0.5" />
                <line x1="300" y1="130" x2="300" y2="240" stroke="#10B981" strokeWidth="0.5" opacity="0.3" />
                <circle cx="300" cy="185" r="25" fill="none" stroke="#10B981" strokeWidth="0.5" opacity="0.3" />
                <text x="300" y="188" textAnchor="middle" fill="#10B981" fontSize="10" opacity="0.6">PITCH</text>

                {/* Zones with density-based coloring */}
                {zones.map((zone) => (
                  <g key={zone.name}>
                    <ellipse
                      cx={zone.cx}
                      cy={zone.cy}
                      rx={zone.rx}
                      ry={zone.ry}
                      fill={getDensityColor(zone.density)}
                      opacity={0.15}
                      stroke={getDensityColor(zone.density)}
                      strokeWidth="1"
                    >
                      {zone.density > 75 && (
                        <animate attributeName="opacity" values="0.1;0.25;0.1" dur="2s" repeatCount="indefinite" />
                      )}
                    </ellipse>
                    <text
                      x={zone.cx}
                      y={zone.cy - 8}
                      textAnchor="middle"
                      fill="white"
                      fontSize="11"
                      fontWeight="bold"
                    >
                      {zone.name}
                    </text>
                    <text
                      x={zone.cx}
                      y={zone.cy + 10}
                      textAnchor="middle"
                      fill={getDensityColor(zone.density)}
                      fontSize="13"
                      fontWeight="bold"
                    >
                      {zone.density}%
                    </text>
                  </g>
                ))}

                {/* Gates from live data */}
                {gatesData.map((gate) => (
                  <g
                    key={gate.id}
                    onClick={() => setSelectedGate(gate)}
                    className="cursor-pointer"
                  >
                    {/* Gate pulse for high occupancy */}
                    {gate.occupancy > 75 && (
                      <circle cx={gate.position.x} cy={gate.position.y} r="18" fill="none" stroke={getDensityColor(gate.occupancy)} strokeWidth="1.5">
                        <animate attributeName="r" values="18;28;18" dur="2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.8;0;0.8" dur="2s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      cx={gate.position.x}
                      cy={gate.position.y}
                      r="16"
                      fill={getDensityColor(gate.occupancy)}
                      opacity="0.8"
                      stroke="white"
                      strokeWidth="2"
                    />
                    <text
                      x={gate.position.x}
                      y={gate.position.y + 5}
                      textAnchor="middle"
                      fill="white"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {gate.id}
                    </text>
                  </g>
                ))}

                {/* Legend */}
                <g>
                  <rect x="10" y="310" width="12" height="12" rx="2" fill="#10B981" />
                  <text x="28" y="320" fill="#9CA3AF" fontSize="9">&lt; 50%</text>
                  <rect x="80" y="310" width="12" height="12" rx="2" fill="#EAB308" />
                  <text x="98" y="320" fill="#9CA3AF" fontSize="9">50-75%</text>
                  <rect x="160" y="310" width="12" height="12" rx="2" fill="#F97316" />
                  <text x="178" y="320" fill="#9CA3AF" fontSize="9">75-90%</text>
                  <rect x="240" y="310" width="12" height="12" rx="2" fill="#EF4444" />
                  <text x="258" y="320" fill="#9CA3AF" fontSize="9">&gt; 90%</text>
                </g>
              </svg>
            </div>
          </motion.div>

          {/* AI Crowd Analysis Panel */}
          <motion.div
            className="glass-card p-6 border border-white/5"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-fifa-gold" />
              AI Crowd Analysis
            </h3>
            {aiLoading && !crowdAnalysis ? (
              <div className="flex flex-col items-center py-8">
                <LoadingSpinner />
                <p className="text-sm text-gray-400 mt-3">Analyzing crowd patterns...</p>
              </div>
            ) : (
              <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10">
                {crowdAnalysis || 'AI analysis loading...'}
              </div>
            )}
          </motion.div>
        </div>

        {/* Gate Detail Cards */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {gatesData.map((gate) => (
            <motion.div
              key={gate.id}
              variants={itemVariants}
              className="glass-card p-5 border-l-4 cursor-pointer hover:scale-[1.02] transition-transform"
              style={{ borderLeftColor: getDensityColor(gate.occupancy) }}
              onClick={() => setSelectedGate(gate)}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-sm">{gate.name}</h4>
                {gate.trend === 'up' ? (
                  <TrendingUp className="w-4 h-4 text-fifa-crimson" />
                ) : gate.trend === 'down' ? (
                  <TrendingDown className="w-4 h-4 text-fifa-emerald" />
                ) : (
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                )}
              </div>
              <div className="text-3xl font-extrabold mb-1" style={{ color: getDensityColor(gate.occupancy) }}>
                {Math.round(gate.occupancy)}%
              </div>
              <span
                className="text-xs px-2 py-0.5 rounded-full inline-block mb-2"
                style={{
                  backgroundColor: `${getDensityColor(gate.occupancy)}20`,
                  color: getDensityColor(gate.occupancy),
                }}
              >
                {getDensityLabel(gate.occupancy)}
              </span>
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Clock className="w-3 h-3" />
                ~{gate.waitTimeMinutes} min wait
              </div>
              {/* Progress bar */}
              <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: getDensityColor(gate.occupancy) }}
                  initial={{ width: 0 }}
                  animate={{ width: `${gate.occupancy}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                />
              </div>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Occupancy Bar Chart */}
          <motion.div
            className="glass-card p-6 border border-white/5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-fifa-emerald" />
              Gate Occupancy Comparison
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={occupancyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="gate" stroke="#6b7280" tick={{ fontSize: 12 }} />
                <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="occupancy" radius={[8, 8, 0, 0]}>
                  {occupancyChartData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Predictions Section */}
          <motion.div
            className="glass-card p-6 border border-white/5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-fifa-purple" />
              Congestion Predictions
            </h3>
            <div className="space-y-4">
              {predictions.map((pred) => (
                <div key={pred.time} className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <p className="text-sm font-semibold text-fifa-gold mb-3 flex items-center gap-1">
                    <ChevronRight className="w-4 h-4" />
                    {pred.time}
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {pred.gates.slice(0, 5).map((g) => (
                      <div key={g.id} className="text-center">
                        <p className="text-xs text-gray-400 mb-1">Gate {g.id}</p>
                        <p className="text-lg font-bold" style={{ color: getDensityColor(g.predicted) }}>{g.predicted}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      {/* Gate Detail Popup */}
      <AnimatePresence>
        {selectedGate && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedGate(null)}
          >
            <motion.div
              className="glass-card max-w-md w-full p-8 border border-white/10"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">{selectedGate.name}</h2>
                <button onClick={() => setSelectedGate(null)} className="p-2 rounded-lg hover:bg-white/10">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="text-center mb-6">
                <div
                  className="text-6xl font-extrabold mb-2"
                  style={{ color: getDensityColor(selectedGate.occupancy) }}
                >
                  {Math.round(selectedGate.occupancy)}%
                </div>
                <span
                  className="text-sm px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: `${getDensityColor(selectedGate.occupancy)}20`,
                    color: getDensityColor(selectedGate.occupancy),
                  }}
                >
                  {getDensityLabel(selectedGate.occupancy)} Density
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/5 text-center">
                  <p className="text-xs text-gray-400 mb-1">Wait Time</p>
                  <p className="text-2xl font-bold text-fifa-gold">{selectedGate.waitTimeMinutes} min</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 text-center">
                  <p className="text-xs text-gray-400 mb-1">Trend</p>
                  <div className="flex items-center justify-center gap-1 text-xl font-bold">
                    {selectedGate.trend === 'up' ? (
                      <><TrendingUp className="w-5 h-5 text-fifa-crimson" /><span className="text-fifa-crimson">Rising</span></>
                    ) : selectedGate.trend === 'down' ? (
                      <><TrendingDown className="w-5 h-5 text-fifa-emerald" /><span className="text-fifa-emerald">Falling</span></>
                    ) : (
                      <><ArrowRight className="w-5 h-5 text-gray-400" /><span className="text-gray-400">Stable</span></>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 p-4 rounded-xl bg-white/5">
                <p className="text-xs text-gray-400 mb-2">Capacity Progress</p>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: getDensityColor(selectedGate.occupancy) }}
                    initial={{ width: 0 }}
                    animate={{ width: `${selectedGate.occupancy}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
