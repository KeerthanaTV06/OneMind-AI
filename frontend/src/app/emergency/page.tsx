'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert,
  AlertTriangle,
  Flame,
  HeartPulse,
  Baby,
  Users,
  Eye,
  CloudLightning,
  Building2,
  MapPin,
  FileText,
  Send,
  Loader2,
  Sparkles,
  Shield,
  Megaphone,
  UserCheck,
  AlertCircle,
  Clock,
  ChevronDown,
} from 'lucide-react';
import { useSimulationStore, usePolling } from '@/store/useSimulationStore';
import { Navbar } from '@/components/Navbar';
import { Ticker } from '@/components/Ticker';
import { LoadingSpinner } from '@/components/LoadingSpinner';

const incidentTypes = [
  { value: 'fire', label: 'Fire', icon: Flame, color: 'text-red-500' },
  { value: 'medical', label: 'Medical Emergency', icon: HeartPulse, color: 'text-fifa-crimson' },
  { value: 'lost_child', label: 'Lost Child', icon: Baby, color: 'text-yellow-400' },
  { value: 'crowd_panic', label: 'Crowd Panic', icon: Users, color: 'text-orange-400' },
  { value: 'suspicious', label: 'Suspicious Activity', icon: Eye, color: 'text-fifa-purple' },
  { value: 'structural', label: 'Structural Concern', icon: Building2, color: 'text-fifa-blue' },
  { value: 'weather', label: 'Weather Emergency', icon: CloudLightning, color: 'text-cyan-400' },
];

const severityLevels = [
  { value: 'low', label: 'Low', color: 'bg-fifa-emerald', textColor: 'text-fifa-emerald', bgLight: 'bg-fifa-emerald/10 border-fifa-emerald/30' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-500', textColor: 'text-yellow-400', bgLight: 'bg-yellow-500/10 border-yellow-500/30' },
  { value: 'high', label: 'High', color: 'bg-orange-500', textColor: 'text-orange-400', bgLight: 'bg-orange-500/10 border-orange-500/30' },
  { value: 'critical', label: 'Critical', color: 'bg-red-600', textColor: 'text-red-400', bgLight: 'bg-red-600/10 border-red-600/30' },
];

const quickEmergencies = [
  { label: 'Medical Emergency', type: 'medical', location: 'Section 12', description: 'Medical emergency requiring immediate attention.', severity: 'high' },
  { label: 'Fire Alert', type: 'fire', location: 'Concourse B', description: 'Fire or smoke detected in the area.', severity: 'critical' },
  { label: 'Lost Child', type: 'lost_child', location: 'Food Court', description: 'A child has been reported lost or separated from guardians.', severity: 'high' },
  { label: 'Crowd Surge', type: 'crowd_panic', location: 'Gate C', description: 'Dangerous crowd density detected with potential for crush.', severity: 'critical' },
];

const locationSuggestions = [
  'Gate A - North Entrance',
  'Gate B - East Entrance',
  'Gate C - South Entrance',
  'Gate D - West Entrance',
  'Gate E - Northwest',
  'Section 1-10 (Lower Bowl)',
  'Section 11-20 (Upper Bowl)',
  'Food Court - Level 1',
  'Food Court - Level 2',
  'Concourse A',
  'Concourse B',
  'Parking Lot A',
  'Parking Lot B',
  'VIP Lounge',
  'Media Center',
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function EmergencyPage() {
  const reportEmergency = useSimulationStore((s) => s.reportEmergency);
  const aiLoading = useSimulationStore((s) => s.aiLoading);
  const stadium = useSimulationStore((s) => s.stadium);
  const [incidentType, setIncidentType] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('');
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [responseText, setResponseText] = useState<string | null>(null);

  usePolling();

  const filteredLocations = locationSuggestions.filter((loc) =>
    loc.toLowerCase().includes(location.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!incidentType || !location || !description || !severity) return;
    setSubmitted(true);
    setResponseText(null);
    const report = `[${severity.toUpperCase()}] ${incidentType}: ${description}`;
    const response = await reportEmergency(report, location, incidentType);
    if (response) {
      setResponseText(response);
    }
  };

  const handleQuickEmergency = (quick: typeof quickEmergencies[0]) => {
    setIncidentType(quick.type);
    setLocation(quick.location);
    setDescription(quick.description);
    setSeverity(quick.severity);
  };

  const getSeverityInfo = (sev: string) => severityLevels.find((s) => s.value === sev) || severityLevels[0];
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-fifa-crimson/20 text-fifa-crimson';
      case 'resolved': return 'bg-fifa-emerald/20 text-fifa-emerald';
      case 'monitoring': return 'bg-yellow-500/20 text-yellow-400';
      case 'investigating': return 'bg-fifa-blue/20 text-fifa-blue';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  /* Build recent incidents from live store data */
  const recentIncidents = useMemo(() => {
    const items: Array<{ id: number; type: string; location: string; severity: string; time: string; status: string }> = [];
    if (stadium?.emergencyAlerts) {
      stadium.emergencyAlerts.forEach((alert, i) => {
        items.push({
          id: i + 1,
          type: alert.type,
          location: 'Stadium',
          severity: alert.severity,
          time: alert.time ?? '--',
          status: 'active',
        });
      });
    }
    if (items.length === 0) {
      return [
        { id: 1, type: 'Medical', location: 'Section 14', severity: 'high', time: '14:32', status: 'active' },
        { id: 2, type: 'Lost Child', location: 'Food Court', severity: 'medium', time: '14:15', status: 'resolved' },
        { id: 3, type: 'Crowd Surge', location: 'Gate B', severity: 'high', time: '13:58', status: 'monitoring' },
        { id: 4, type: 'Spill/Hazard', location: 'Concourse 3', severity: 'low', time: '13:42', status: 'resolved' },
        { id: 5, type: 'Suspicious', location: 'Parking Lot D', severity: 'medium', time: '13:30', status: 'investigating' },
      ];
    }
    return items;
  }, [stadium?.emergencyAlerts]);

  const selectedType = incidentTypes.find((t) => t.value === incidentType);

  return (
    <div className="min-h-screen bg-fifa-dark text-white">
      <Navbar />
      <Ticker />

      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fifa-crimson to-red-700 flex items-center justify-center">
              <ShieldAlert className="w-7 h-7 text-white" />
            </div>
            <span className="bg-gradient-to-r from-fifa-crimson to-red-300 bg-clip-text text-transparent">
              Emergency Copilot
            </span>
          </h1>
        </motion.div>

        {/* Warning Banner */}
        <motion.div
          className="mb-8 p-4 rounded-xl bg-fifa-crimson/10 border border-fifa-crimson/30 flex items-start gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <AlertTriangle className="w-6 h-6 text-fifa-crimson flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-fifa-crimson text-sm">Important Safety Notice</p>
            <p className="text-sm text-gray-300">
              For real emergencies, always call local emergency services first (911). This AI copilot provides supplementary analysis and guidance.
            </p>
          </div>
        </motion.div>

        {/* Quick Emergency Buttons */}
        <motion.div
          className="mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Quick Report</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quickEmergencies.map((quick) => {
              const typeInfo = incidentTypes.find((t) => t.value === quick.type);
              return (
                <motion.button
                  key={quick.label}
                  variants={itemVariants}
                  onClick={() => handleQuickEmergency(quick)}
                  className="glass-card p-4 border border-white/5 hover:border-fifa-crimson/30 transition-all text-left group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {typeInfo && <typeInfo.icon className={`w-5 h-5 ${typeInfo.color}`} />}
                    <span className="font-bold text-sm group-hover:text-fifa-crimson transition-colors">{quick.label}</span>
                  </div>
                  <p className="text-xs text-gray-500">{quick.location}</p>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Incident Report Form */}
          <motion.div
            className="lg:col-span-2 glass-card p-6 border border-white/5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-fifa-gold" />
              Incident Report
            </h3>

            <div className="space-y-5">
              {/* Incident Type */}
              <div>
                <label className="text-sm font-semibold text-gray-300 mb-2 block">Incident Type</label>
                <div className="relative">
                  <button
                    onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm hover:bg-white/10 transition-colors text-left"
                  >
                    {selectedType ? (
                      <span className="flex items-center gap-2">
                        <selectedType.icon className={`w-4 h-4 ${selectedType.color}`} />
                        {selectedType.label}
                      </span>
                    ) : (
                      <span className="text-gray-500">Select incident type...</span>
                    )}
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>
                  <AnimatePresence>
                    {showTypeDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className="absolute top-full left-0 right-0 mt-1 glass-card border border-white/10 rounded-xl overflow-hidden z-10"
                      >
                        {incidentTypes.map((type) => (
                          <button
                            key={type.value}
                            onClick={() => {
                              setIncidentType(type.value);
                              setShowTypeDropdown(false);
                            }}
                            className={`w-full flex items-center gap-2 px-4 py-3 text-sm text-left hover:bg-white/10 transition-colors ${
                              incidentType === type.value ? 'bg-white/10' : ''
                            }`}
                          >
                            <type.icon className={`w-4 h-4 ${type.color}`} />
                            <span>{type.label}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="text-sm font-semibold text-gray-300 mb-2 block">Location</label>
                <div className="relative">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      onFocus={() => setShowLocationSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowLocationSuggestions(false), 200)}
                      placeholder="Enter location (e.g. Gate A, Section 12)..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-fifa-gold/40 focus:ring-1 focus:ring-fifa-gold/20 transition-all"
                    />
                  </div>
                  {showLocationSuggestions && filteredLocations.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 glass-card border border-white/10 rounded-xl overflow-hidden z-10 max-h-48 overflow-y-auto">
                      {filteredLocations.slice(0, 6).map((loc) => (
                        <button
                          key={loc}
                          onMouseDown={() => {
                            setLocation(loc);
                            setShowLocationSuggestions(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-gray-300 hover:bg-white/10 transition-colors"
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-semibold text-gray-300 mb-2 block">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the incident in detail..."
                  rows={4}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-fifa-gold/40 focus:ring-1 focus:ring-fifa-gold/20 transition-all resize-none"
                />
              </div>

              {/* Severity */}
              <div>
                <label className="text-sm font-semibold text-gray-300 mb-2 block">Severity Level</label>
                <div className="grid grid-cols-4 gap-2">
                  {severityLevels.map((level) => (
                    <button
                      key={level.value}
                      onClick={() => setSeverity(level.value)}
                      className={`py-2.5 px-3 rounded-xl text-sm font-semibold border transition-all ${
                        severity === level.value
                          ? `${level.bgLight} ${level.textColor} border`
                          : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${level.color}`} />
                        {level.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <motion.button
                onClick={handleSubmit}
                disabled={!incidentType || !location || !description || !severity || aiLoading}
                className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-fifa-crimson to-red-700 text-white font-bold text-lg hover:from-red-500 hover:to-fifa-crimson transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-fifa-crimson/20"
                whileHover={{ scale: !incidentType || !location || !description || !severity ? 1 : 1.01 }}
                whileTap={{ scale: !incidentType || !location || !description || !severity ? 1 : 0.99 }}
              >
                {aiLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
                Analyze &amp; Report
              </motion.button>
            </div>
          </motion.div>

          {/* Recent Incidents */}
          <motion.div
            className="glass-card p-6 border border-white/5"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-400" />
              Recent Incidents
            </h3>
            <div className="space-y-3">
              {recentIncidents.map((inc) => (
                <div key={inc.id} className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="font-semibold text-sm">{inc.type}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${getStatusColor(inc.status)}`}>
                      {inc.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {inc.location}
                    </span>
                    <span>{inc.time}</span>
                  </div>
                  <div className="mt-1.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${getSeverityInfo(inc.severity).bgLight} ${getSeverityInfo(inc.severity).textColor}`}>
                      {inc.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* AI Response Panels */}
        <AnimatePresence>
          {submitted && (
            <motion.div
              className="mt-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {aiLoading ? (
                <div className="glass-card p-12 border border-white/5 text-center">
                  <LoadingSpinner />
                  <p className="text-gray-400 mt-4 text-lg">AI is analyzing the situation...</p>
                  <p className="text-gray-500 text-sm mt-1">Generating risk assessment and response protocols</p>
                </div>
              ) : responseText ? (
                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {/* Risk Assessment */}
                  <motion.div
                    variants={itemVariants}
                    className={`glass-card p-6 border-l-4 ${
                      severity === 'critical' ? 'border-red-500' :
                      severity === 'high' ? 'border-orange-500' :
                      severity === 'medium' ? 'border-yellow-500' : 'border-fifa-emerald'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <AlertCircle className={`w-5 h-5 ${getSeverityInfo(severity).textColor}`} />
                      <h4 className="font-bold text-lg">Risk Assessment</h4>
                      <span className={`ml-auto text-xs px-2 py-0.5 rounded-full border font-medium ${getSeverityInfo(severity).bgLight} ${getSeverityInfo(severity).textColor}`}>
                        {severity.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {responseText}
                    </div>
                  </motion.div>

                  {/* Safety Guidance */}
                  <motion.div variants={itemVariants} className="glass-card p-6 border-l-4 border-fifa-blue">
                    <div className="flex items-center gap-2 mb-4">
                      <Shield className="w-5 h-5 text-fifa-blue" />
                      <h4 className="font-bold text-lg">Safety Guidance</h4>
                    </div>
                    <ul className="space-y-2 text-sm text-gray-300">
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-fifa-blue mt-1.5 flex-shrink-0" />
                        Remain calm and follow stadium staff instructions
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-fifa-blue mt-1.5 flex-shrink-0" />
                        Move away from the affected area via nearest marked exit
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-fifa-blue mt-1.5 flex-shrink-0" />
                        Do not use elevators during fire emergencies
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-fifa-blue mt-1.5 flex-shrink-0" />
                        Assembly point: Parking Lot C (designated safe zone)
                      </li>
                    </ul>
                  </motion.div>

                  {/* Volunteer Instructions */}
                  <motion.div variants={itemVariants} className="glass-card p-6 border-l-4 border-fifa-emerald">
                    <div className="flex items-center gap-2 mb-4">
                      <UserCheck className="w-5 h-5 text-fifa-emerald" />
                      <h4 className="font-bold text-lg">Volunteer Instructions</h4>
                    </div>
                    <ul className="space-y-2 text-sm text-gray-300">
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-fifa-emerald mt-1.5 flex-shrink-0" />
                        Direct nearby fans to the closest safe exit
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-fifa-emerald mt-1.5 flex-shrink-0" />
                        Assist persons with disabilities and senior citizens first
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-fifa-emerald mt-1.5 flex-shrink-0" />
                        Report to your zone captain for further instructions
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-fifa-emerald mt-1.5 flex-shrink-0" />
                        Keep communication lines clear for emergency coordination
                      </li>
                    </ul>
                  </motion.div>

                  {/* Organizer Notification */}
                  <motion.div variants={itemVariants} className="glass-card p-6 border-l-4 border-fifa-gold">
                    <div className="flex items-center gap-2 mb-4">
                      <Megaphone className="w-5 h-5 text-fifa-gold" />
                      <h4 className="font-bold text-lg">Organizer Notification</h4>
                    </div>
                    <div className="space-y-3 text-sm text-gray-300">
                      <div className="p-3 rounded-lg bg-white/5">
                        <p className="text-xs text-gray-400 mb-1">Incident ID</p>
                        <p className="font-mono font-bold text-fifa-gold">INC-{Date.now().toString(36).toUpperCase()}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5">
                        <p className="text-xs text-gray-400 mb-1">Location</p>
                        <p className="font-semibold">{location}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5">
                        <p className="text-xs text-gray-400 mb-1">Type</p>
                        <p className="font-semibold">{selectedType?.label || incidentType}</p>
                      </div>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-fifa-gold" />
                        All relevant teams have been automatically notified
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
