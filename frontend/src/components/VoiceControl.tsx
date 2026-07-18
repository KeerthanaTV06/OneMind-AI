"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Volume2 } from "lucide-react";

/* ─── Types ─── */
interface VoiceControlProps {
  onResult: (text: string) => void;
  language?: string;
}

/* ─── Language code map for SpeechRecognition ─── */
const langCodeMap: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  ar: "ar-SA",
  pt: "pt-BR",
  ja: "ja-JP",
  hi: "hi-IN",
};

/* ─── Speech Synthesis helper ─── */
export function speakText(text: string, language: string = "en") {
  if (typeof window === "undefined" || !window.speechSynthesis) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langCodeMap[language] ?? "en-US";
  utterance.rate = 0.95;
  utterance.pitch = 1;
  utterance.volume = 0.9;

  /* Try to find a matching voice */
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find((v) => v.lang.startsWith(language));
  if (match) utterance.voice = match;

  window.speechSynthesis.speak(utterance);
}

/* ─── Component ─── */
export function VoiceControl({ onResult, language = "en" }: VoiceControlProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  /* Check browser support */
  useEffect(() => {
    const SpeechRecognition =
      typeof window !== "undefined"
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const results = event.results;
      const lastResult = results[results.length - 1];
      const text = lastResult[0].transcript;
      setTranscript(text);

      if (lastResult.isFinal) {
        onResult(text);
        setIsListening(false);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    return () => {
      recognition.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Update language when prop changes */
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = langCodeMap[language] ?? "en-US";
    }
  }, [language]);

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript("");
      recognitionRef.current.lang = langCodeMap[language] ?? "en-US";
      recognitionRef.current.start();
      setIsListening(true);
    }
  }, [isListening, language]);

  if (!supported) {
    return (
      <button
        disabled
        className="p-3 rounded-xl bg-white/5 border border-white/10 text-gray-600 cursor-not-allowed"
        title="Speech recognition not available in this browser"
      >
        <MicOff className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {/* Microphone Button */}
      <motion.button
        onClick={toggleListening}
        whileTap={{ scale: 0.9 }}
        className={`relative p-3 rounded-xl border transition-all duration-300 ${
          isListening
            ? "bg-fifa-crimson/20 border-fifa-crimson/40 text-fifa-crimson"
            : "bg-white/5 border-white/10 text-gray-400 hover:text-fifa-gold hover:border-fifa-gold/30"
        }`}
        title={isListening ? "Stop listening" : "Start voice input"}
      >
        {/* Pulse rings while listening */}
        <AnimatePresence>
          {isListening && (
            <>
              <motion.span
                initial={{ scale: 1, opacity: 0.4 }}
                animate={{ scale: 2.5, opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                className="absolute inset-0 rounded-xl border-2 border-fifa-crimson/40"
              />
              <motion.span
                initial={{ scale: 1, opacity: 0.3 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
                className="absolute inset-0 rounded-xl border-2 border-fifa-crimson/30"
              />
            </>
          )}
        </AnimatePresence>

        {isListening ? (
          <Mic className="w-5 h-5 relative z-10 animate-pulse" />
        ) : (
          <Mic className="w-5 h-5 relative z-10" />
        )}
      </motion.button>

      {/* Transcript display */}
      <AnimatePresence>
        {transcript && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 max-w-xs"
          >
            <Volume2 className="w-3.5 h-3.5 text-fifa-gold flex-shrink-0" />
            <span className="text-xs text-gray-300 truncate">{transcript}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Global type augmentation for webkit prefix ─── */
declare global {
  interface Window {
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}
