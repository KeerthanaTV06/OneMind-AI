'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Mic,
  Volume2,
  Bot,
  User,
  Globe,
  Sparkles,
  DoorOpen,
  UtensilsCrossed,
  Users,
  LogOut,
  MapPin,
  Car,
  ChevronDown,
} from 'lucide-react';
import { useSimulationStore, usePolling } from '@/store/useSimulationStore';
import { Navbar } from '@/components/Navbar';
import { Ticker } from '@/components/Ticker';
import { VoiceControl } from '@/components/VoiceControl';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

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

const quickActions = [
  { text: 'Where should I enter?', icon: DoorOpen },
  { text: 'Find nearest food', icon: UtensilsCrossed },
  { text: 'How crowded is Gate A?', icon: Users },
  { text: 'Best exit route', icon: LogOut },
  { text: 'Find washroom', icon: MapPin },
  { text: 'Parking status', icon: Car },
];

function getCurrentTime(): string {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export default function AssistantPage() {
  const askAssistant = useSimulationStore((s) => s.askAssistant);
  const aiLoading = useSimulationStore((s) => s.aiLoading);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        '👋 Welcome to the AI Stadium Assistant! I\'m here to help you navigate the FIFA World Cup 2026 experience.\n\nYou can ask me about:\n🚪 Gate status & best entry points\n🍔 Food courts & wait times\n👥 Crowd levels & predictions\n🅿️ Parking availability\n🚻 Nearest facilities\n🚑 Medical & emergency info\n\nHow can I help you today?',
      timestamp: getCurrentTime(),
    },
  ]);
  const [input, setInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  usePolling();

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const handleSend = async (text?: string) => {
    const question = text || input.trim();
    if (!question) return;

    setMessages((prev) => [
      ...prev,
      { role: 'user', content: question, timestamp: getCurrentTime() },
    ]);
    setInput('');
    setIsTyping(true);

    const response = await askAssistant(question, selectedLanguage);

    setIsTyping(false);

    if (response) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: response,
          timestamp: getCurrentTime(),
        },
      ]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVoiceResult = (transcript: string) => {
    setInput(transcript);
    handleSend(transcript);
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = selectedLanguage;
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const currentLang = languages.find((l) => l.code === selectedLanguage) || languages[0];

  return (
    <div className="min-h-screen bg-fifa-dark text-white flex flex-col">
      <Navbar />
      <Ticker />

      <main className="flex-1 flex flex-col pt-24 pb-4 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fifa-blue to-fifa-purple flex items-center justify-center">
              <Bot className="w-7 h-7 text-white" />
            </div>
            <span className="bg-gradient-to-r from-fifa-blue to-fifa-purple bg-clip-text text-transparent">
              AI Stadium Assistant
            </span>
          </h1>
        </motion.div>

        {/* Chat Container */}
        <motion.div
          className="flex-1 glass-card border border-white/5 flex flex-col overflow-hidden"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 scrollbar-thin scrollbar-thumb-white/10">
            <AnimatePresence mode="popLayout">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-br from-fifa-blue to-fifa-purple'
                        : 'bg-gradient-to-br from-fifa-gold/20 to-yellow-600/20 border border-fifa-gold/30'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <User className="w-5 h-5 text-white" />
                    ) : (
                      <Bot className="w-5 h-5 text-fifa-gold" />
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div className={`max-w-[80%] ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                    <div
                      className={`inline-block p-4 rounded-2xl text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-br from-fifa-blue to-fifa-purple text-white rounded-tr-sm'
                          : 'bg-white/5 border border-fifa-gold/10 text-gray-200 rounded-tl-sm'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    </div>
                    <div className="flex items-center gap-2 mt-1 px-1">
                      <p className="text-[10px] text-gray-500">{msg.timestamp}</p>
                      {msg.role === 'assistant' && (
                        <button
                          onClick={() => speakText(msg.content)}
                          className="p-1 rounded hover:bg-white/10 transition-colors"
                          title="Read aloud"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-gray-500 hover:text-fifa-gold" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex gap-3"
                >
                  <div className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-fifa-gold/20 to-yellow-600/20 border border-fifa-gold/30">
                    <Bot className="w-5 h-5 text-fifa-gold" />
                  </div>
                  <div className="bg-white/5 border border-fifa-gold/10 rounded-2xl rounded-tl-sm px-5 py-3 flex items-center gap-1.5">
                    <motion.span
                      className="w-2 h-2 rounded-full bg-fifa-gold"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: 0 }}
                    />
                    <motion.span
                      className="w-2 h-2 rounded-full bg-fifa-gold"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: 0.3 }}
                    />
                    <motion.span
                      className="w-2 h-2 rounded-full bg-fifa-gold"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: 0.6 }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          <div className="px-4 sm:px-6 py-2 border-t border-white/5">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/10">
              {quickActions.map((action) => (
                <button
                  key={action.text}
                  onClick={() => handleSend(action.text)}
                  className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10 hover:border-fifa-gold/30 hover:text-fifa-gold transition-all"
                >
                  <action.icon className="w-3.5 h-3.5" />
                  {action.text}
                </button>
              ))}
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 sm:p-6 border-t border-white/5">
            <div className="flex items-center gap-2">
              {/* Language Selector */}
              <div className="relative">
                <button
                  onClick={() => setShowLangDropdown(!showLangDropdown)}
                  className="flex items-center gap-1 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm hover:bg-white/10 transition-colors"
                >
                  <span>{currentLang.flag}</span>
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </button>

                <AnimatePresence>
                  {showLangDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-full left-0 mb-2 w-48 glass-card border border-white/10 rounded-xl overflow-hidden z-10"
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

              {/* Text Input */}
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about the stadium..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-fifa-gold/40 focus:ring-1 focus:ring-fifa-gold/20 transition-all"
              />

              {/* Voice Control */}
              <VoiceControl onResult={handleVoiceResult} language={selectedLanguage} />

              {/* Send Button */}
              <motion.button
                onClick={() => handleSend()}
                disabled={!input.trim() || aiLoading}
                className="p-2.5 rounded-xl bg-gradient-to-r from-fifa-blue to-fifa-purple text-white disabled:opacity-40 hover:shadow-lg hover:shadow-fifa-blue/20 transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Send className="w-5 h-5" />
              </motion.button>
            </div>

            <div className="flex items-center justify-center gap-2 mt-3">
              <Sparkles className="w-3 h-3 text-fifa-gold/50" />
              <p className="text-[10px] text-gray-600">Powered by Generative AI · Responses may be approximate</p>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
