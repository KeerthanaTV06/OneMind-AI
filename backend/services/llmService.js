import { getState } from '../simulation/index.js';
import {
  buildAssistantPrompt,
  buildDashboardPrompt,
  buildAccessibilityPrompt,
  buildEmergencyPrompt,
} from '../prompts/prompts.js';

async function callGemini(systemPrompt, userPrompt, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  const body = {
    system_instruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 2048,
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  if (!text) {
    throw new Error('Gemini returned an empty response');
  }
  return text;
}

export class PromptManager {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    if (this.apiKey && this.apiKey !== 'your_key_here') {
      console.log('[LLM] Gemini API key detected — using live AI');
    } else {
      console.log('[LLM] No Gemini API key configured. AI endpoints will return an error until GEMINI_API_KEY is set.');
      this.apiKey = undefined;
    }
  }

  async askAssistant(question, language = 'en') {
    const state = getState();
    const systemPrompt = buildAssistantPrompt(state, language);
    return this.generate(systemPrompt, question);
  }

  async generateDashboardSummary() {
    const state = getState();
    const systemPrompt = buildDashboardPrompt(state);
    return this.generate(systemPrompt, 'Generate the current operational summary.');
  }

  async getAccessibilityGuide(profile, language = 'en') {
    const state = getState();
    const systemPrompt = buildAccessibilityPrompt(profile, state, language);
    return this.generate(systemPrompt, `Please help me navigate the stadium. My profile: ${profile}`);
  }

  async handleEmergency(report) {
    const state = getState();
    const systemPrompt = buildEmergencyPrompt(report, state);
    return this.generate(systemPrompt, `INCIDENT REPORT: ${report}`);
  }

  async generate(systemPrompt, userPrompt) {
    if (!this.apiKey) {
      throw new Error('Gemini API key is not configured. Please set GEMINI_API_KEY in your environment.');
    }
    return callGemini(systemPrompt, userPrompt, this.apiKey);
  }
}

export const promptManager = new PromptManager();
