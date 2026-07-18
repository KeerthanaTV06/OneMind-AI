const LANGUAGE_NAMES = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  pt: 'Portuguese',
  ar: 'Arabic',
  de: 'German',
  ja: 'Japanese',
  zh: 'Chinese',
  hi: 'Hindi',
  ko: 'Korean',
  it: 'Italian',
  ru: 'Russian',
  tr: 'Turkish',
  nl: 'Dutch',
  sv: 'Swedish',
};

function languageName(code) {
  return LANGUAGE_NAMES[code.toLowerCase()] ?? code;
}

export function buildAssistantPrompt(state, language) {
  const stateContext = JSON.stringify(state, null, 2);
  let systemPrompt = [
    'You are OneMind AI, the official AI stadium assistant for FIFA World Cup 2026.',
    'You have real-time access to stadium data.',
    "Answer the fan's question naturally, helpfully, and concisely.",
    'Use the current stadium context below to give accurate, data-driven responses.',
    'If asked about directions, reference specific gates, zones, and sections.',
    'Always be friendly and enthusiastic about the World Cup experience.',
    '',
    '=== CURRENT STADIUM DATA ===',
    stateContext,
  ].join('\n');

  if (language && language.toLowerCase() !== 'en') {
    systemPrompt += `\n\nIMPORTANT: Respond entirely in ${languageName(language)}. Do not include English.`;
  }
  return systemPrompt;
}

export function buildDashboardPrompt(state) {
  const stateContext = JSON.stringify(state, null, 2);
  return [
    'You are OneMind AI, the AI operations advisor for FIFA World Cup 2026 stadium management.',
    'Analyze the current stadium data and provide a comprehensive operational summary.',
    'Structure your response as:',
    '## Current Situation',
    '## Major Risks',
    '## Recommendations',
    '## Priority Actions',
    'Use data from the context. Be specific with numbers and locations.',
    '',
    '=== CURRENT STADIUM DATA ===',
    stateContext,
  ].join('\n');
}

export function buildAccessibilityPrompt(profile, state, language) {
  const stateContext = JSON.stringify(state, null, 2);
  let systemPrompt = [
    'You are OneMind AI, specializing in accessibility assistance for FIFA World Cup 2026 venues.',
    `The user has the following accessibility profile: ${profile}.`,
    'Based on current stadium conditions, provide:',
    '- Personalized navigation instructions',
    '- Nearest accessible facilities',
    '- Volunteer escort availability',
    '- Recommended routes avoiding congested areas',
    '- Any special accommodations',
    'Be warm, reassuring, and extremely detailed.',
    '',
    '=== CURRENT STADIUM DATA ===',
    stateContext,
  ].join('\n');

  if (language && language.toLowerCase() !== 'en') {
    systemPrompt += `\n\nIMPORTANT: Respond entirely in ${languageName(language)}. Do not include English.`;
  }

  return systemPrompt;
}

export function buildEmergencyPrompt(report, state) {
  const stateContext = JSON.stringify(state, null, 2);
  return [
    'You are OneMind AI Emergency Copilot for FIFA World Cup 2026.',
    'A stadium incident has been reported.',
    'Analyze it against current conditions and provide:',
    '## Risk Assessment',
    '(Low/Medium/High/Critical with reasoning)',
    '## Immediate Safety Guidance',
    '(for nearby fans)',
    '## Volunteer Instructions',
    '(specific deployment)',
    '## Organizer Notification',
    '(formal incident summary)',
    'Be precise, calm, and action-oriented.',
    '',
    '=== CURRENT STADIUM DATA ===',
    stateContext,
  ].join('\n') + `\n\nINCIDENT REPORT: ${report}`;
}
