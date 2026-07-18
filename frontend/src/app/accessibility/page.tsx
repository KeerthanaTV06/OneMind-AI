'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  EarOff,
  Heart,
  Baby,
  Accessibility,
  Globe,
  Sparkles,
  MapPin,
  Building2,
  UserCheck,
  Star,
  Phone,
  Headphones,
  Users,
  Loader2,
  ChevronDown,
  Navigation,
  Shield,
} from 'lucide-react';
import { useSimulationStore, usePolling } from '@/store/useSimulationStore';
import { Navbar } from '@/components/Navbar';
import { Ticker } from '@/components/Ticker';
import { LoadingSpinner } from '@/components/LoadingSpinner';

interface ProfileOption {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  borderColor: string;
}

const profiles: ProfileOption[] = [
  {
    id: 'wheelchair',
    title: 'Wheelchair User',
    description: 'Accessible routes, ramps, elevators, and designated seating areas.',
    icon: <span className="text-4xl">♿</span>,
    color: 'from-fifa-blue/20 to-blue-600/10',
    borderColor: 'border-fifa-blue/50',
  },
  {
    id: 'visual',
    title: 'Visual Impairment',
    description: 'Audio descriptions, tactile guides, and companion assistance.',
    icon: <Eye className="w-10 h-10 text-fifa-purple" />,
    color: 'from-fifa-purple/20 to-purple-600/10',
    borderColor: 'border-fifa-purple/50',
  },
  {
    id: 'hearing',
    title: 'Hearing Impairment',
    description: 'Sign language support, visual alerts, and captioning services.',
    icon: <EarOff className="w-10 h-10 text-fifa-emerald" />,
    color: 'from-fifa-emerald/20 to-green-600/10',
    borderColor: 'border-fifa-emerald/50',
  },
  {
    id: 'senior',
    title: 'Senior Citizen',
    description: 'Priority seating, rest areas, medical proximity, and escort services.',
    icon: <Heart className="w-10 h-10 text-fifa-crimson" />,
    color: 'from-fifa-crimson/20 to-red-600/10',
    borderColor: 'border-fifa-crimson/50',
  },
  {
    id: 'family',
    title: 'Family with Children',
    description: 'Family zones, stroller parking, child-friendly amenities, and play areas.',
    icon: <Baby className="w-10 h-10 text-fifa-gold" />,
    color: 'from-fifa-gold/20 to-yellow-600/10',
    borderColor: 'border-fifa-gold/50',
  },
];

const languages = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'pt', label: 'Português', flag: '🇧🇷' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
];

const infoCards = [
  {
    title: 'Emergency Contact',
    description: 'Stadium accessibility hotline available 24/7 on match days.',
    detail: '+1-800-FIFA-ACC',
    icon: Phone,
    color: 'text-fifa-crimson',
  },
  {
    title: 'Accessibility Helpdesk',
    description: 'Dedicated support at every gate with multilingual assistants.',
    detail: 'Gate A, B & D',
    icon: Headphones,
    color: 'text-fifa-blue',
  },
  {
    title: 'Companion Services',
    description: 'Request a trained volunteer companion for stadium navigation.',
    detail: 'Free of charge',
    icon: Users,
    color: 'text-fifa-emerald',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function AccessibilityPage() {
  const getAccessibility = useSimulationStore((s) => s.getAccessibility);
  const aiLoading = useSimulationStore((s) => s.aiLoading);
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [guideGenerated, setGuideGenerated] = useState(false);
  const [guideText, setGuideText] = useState<string | null>(null);

  usePolling();

  const handleGenerateGuide = async () => {
    if (!selectedProfile) return;
    setGuideGenerated(true);
    setGuideText(null);
    const guide = await getAccessibility(selectedProfile, selectedLanguage);
    if (guide) {
      setGuideText(guide);
    }
  };

  const currentLang = languages.find((l) => l.code === selectedLanguage) || languages[0];

  const guideSections = [
    { title: 'Navigation', icon: Navigation, color: 'text-fifa-blue' },
    { title: 'Facilities', icon: Building2, color: 'text-fifa-emerald' },
    { title: 'Volunteer Support', icon: UserCheck, color: 'text-fifa-gold' },
    { title: 'Special Accommodations', icon: Star, color: 'text-fifa-purple' },
  ];

  return (
    <div className="min-h-screen bg-fifa-dark text-white">
      <Navbar />
      <Ticker />

      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-fifa-purple/10 border border-fifa-purple/30 mb-6">
            <Accessibility className="w-4 h-4 text-fifa-purple" />
            <span className="text-fifa-purple text-sm font-medium">Inclusive Experience</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            <span className="bg-gradient-to-r from-fifa-purple to-purple-300 bg-clip-text text-transparent">
              Accessibility Assistant
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Everyone deserves an unforgettable World Cup experience. Select your profile below
            and receive a personalized accessibility guide tailored to your needs.
          </p>
        </motion.div>

        {/* Profile Selection */}
        <motion.div
          className="mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <h2 className="text-xl font-bold mb-4 text-center text-gray-300">Select Your Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {profiles.map((profile) => (
              <motion.button
                key={profile.id}
                variants={itemVariants}
                onClick={() => setSelectedProfile(profile.id)}
                className={`glass-card p-6 text-center border-2 transition-all duration-300 cursor-pointer group ${
                  selectedProfile === profile.id
                    ? `${profile.borderColor} shadow-lg ring-2 ring-fifa-gold/20`
                    : 'border-white/5 hover:border-white/20'
                }`}
                whileHover={{ scale: 1.03, y: -4 }}
                whileTap={{ scale: 0.97 }}
              >
                {/* Selected indicator */}
                {selectedProfile === profile.id && (
                  <motion.div
                    className="absolute inset-0 rounded-2xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{
                      boxShadow: '0 0 30px rgba(212,175,55,0.15)',
                    }}
                  />
                )}

                <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${profile.color} flex items-center justify-center mb-4 border border-white/10`}>
                  {profile.icon}
                </div>
                <h3 className={`font-bold text-sm mb-2 ${selectedProfile === profile.id ? 'text-fifa-gold' : 'text-white'}`}>
                  {profile.title}
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed">{profile.description}</p>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Language + Generate Button */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => setShowLangDropdown(!showLangDropdown)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-sm hover:bg-white/10 transition-colors"
            >
              <Globe className="w-4 h-4 text-gray-400" />
              <span>{currentLang.flag} {currentLang.label}</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>

            <AnimatePresence>
              {showLangDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 mt-2 w-48 glass-card border border-white/10 rounded-xl overflow-hidden z-10"
                >
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setSelectedLanguage(lang.code);
                        setShowLangDropdown(false);
                      }}
                      className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm text-left hover:bg-white/10 transition-colors ${
                        selectedLanguage === lang.code ? 'bg-white/10 text-fifa-gold' : 'text-gray-300'
                      }`}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Generate Button */}
          <motion.button
            onClick={handleGenerateGuide}
            disabled={!selectedProfile || aiLoading}
            className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-fifa-purple to-purple-600 text-white font-bold text-lg hover:from-purple-500 hover:to-fifa-purple transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-fifa-purple/20"
            whileHover={{ scale: selectedProfile ? 1.03 : 1 }}
            whileTap={{ scale: selectedProfile ? 0.97 : 1 }}
          >
            {aiLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            Get Personalized Guide
          </motion.button>
        </motion.div>

        {/* Guide Display */}
        <AnimatePresence>
          {guideGenerated && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="mb-12"
            >
              {aiLoading ? (
                <div className="glass-card p-12 border border-white/5 text-center">
                  <LoadingSpinner />
                  <p className="text-gray-400 mt-4">Creating your personalized accessibility guide...</p>
                </div>
              ) : guideText ? (
                <div className="space-y-6">
                  <div className="glass-card p-6 border border-fifa-purple/20">
                    <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
                      <Shield className="w-6 h-6 text-fifa-gold" />
                      <span className="bg-gradient-to-r from-fifa-gold to-yellow-300 bg-clip-text text-transparent">
                        Your Personalized Guide
                      </span>
                    </h3>
                    <p className="text-xs text-gray-500 mb-4">
                      Profile: {profiles.find((p) => p.id === selectedProfile)?.title} · Language: {currentLang.label}
                    </p>
                    <div className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm">
                      {guideText}
                    </div>
                  </div>

                  {/* Guide Section Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {guideSections.map((section, i) => (
                      <motion.div
                        key={section.title}
                        className="glass-card p-5 border border-white/5"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <section.icon className={`w-5 h-5 ${section.color}`} />
                          <h4 className="font-bold text-sm">{section.title}</h4>
                        </div>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          {section.title === 'Navigation' && 'Accessible routes and pathfinding optimized for your profile.'}
                          {section.title === 'Facilities' && 'Nearby accessible facilities including restrooms and rest areas.'}
                          {section.title === 'Volunteer Support' && 'Dedicated volunteers available for escort and assistance.'}
                          {section.title === 'Special Accommodations' && 'Reserved seating, sensory rooms, and medical proximity.'}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="glass-card p-8 border border-white/5 text-center">
                  <p className="text-gray-400">No guide generated yet. Select a profile and click the button above.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Info Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {infoCards.map((card) => (
            <motion.div
              key={card.title}
              variants={itemVariants}
              className="glass-card p-6 border border-white/5 hover:border-white/10 transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                  <card.icon className={`w-6 h-6 ${card.color}`} />
                </div>
                <div>
                  <h4 className="font-bold text-sm mb-1">{card.title}</h4>
                  <p className="text-xs text-gray-400 mb-2 leading-relaxed">{card.description}</p>
                  <p className={`text-sm font-bold ${card.color}`}>{card.detail}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Footer */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/5">
            <Sparkles className="w-4 h-4 text-fifa-gold/60" />
            <span className="text-xs text-gray-500">
              AI-generated guides are supplementary. Stadium staff are always available to assist.
            </span>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
