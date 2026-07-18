import { promptManager } from '../services/llmService.js';
import { Chat, AISummary, Incident, Notification } from '../models/index.js';
import { broadcastDashboardRefresh, broadcastNotification } from '../socket/socket.js';

function determineSeverity(aiResponse) {
  if (!aiResponse) return 'low';
  const normalized = aiResponse.toLowerCase();
  if (normalized.includes('critical')) return 'critical';
  if (normalized.includes('high')) return 'high';
  if (normalized.includes('medium')) return 'medium';
  return 'low';
}

export async function askAssistant(req, res) {
  try {
    const { question, language } = req.body;
    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return res.status(400).json({ error: 'A non-empty "question" field is required.' });
    }

    const lang = language || 'en';
    const answer = await promptManager.askAssistant(question.trim(), lang);

    await Chat.create({
      role: 'user',
      content: question.trim(),
      language: lang,
      userId: req.user?.id,
    });
    await Chat.create({
      role: 'assistant',
      content: answer,
      language: lang,
      userId: req.user?.id,
    });

    return res.json({ answer, language: lang });
  } catch (error) {
    console.error('[AI] Assistant error:', error);
    return res.status(500).json({ error: 'AI assistant request failed.' });
  }
}

export async function generateDashboardSummary(req, res) {
  try {
    const summary = await promptManager.generateDashboardSummary();
    await AISummary.create({ summary, type: 'dashboard' });
    broadcastDashboardRefresh({ summary, timestamp: new Date().toISOString() });
    broadcastNotification({
      type: 'info',
      message: 'Dashboard summary has been refreshed.',
      severity: 'low',
      targetRole: 'organizer',
    });
    return res.json({ summary });
  } catch (error) {
    console.error('[AI] Dashboard summary error:', error);
    return res.status(500).json({ error: 'Dashboard summary generation failed.' });
  }
}

export async function getAccessibilityGuide(req, res) {
  try {
    const { profile, language } = req.body;
    if (!profile || typeof profile !== 'string' || profile.trim().length === 0) {
      return res.status(400).json({ error: 'A non-empty "profile" field is required.' });
    }

    const lang = language || 'en';
    const guide = await promptManager.getAccessibilityGuide(profile.trim(), lang);
    await AISummary.create({ summary: guide, type: 'accessibility' });
    return res.json({ guide, language: lang });
  } catch (error) {
    console.error('[AI] Accessibility guide error:', error);
    return res.status(500).json({ error: 'Accessibility guide generation failed.' });
  }
}

export async function handleEmergency(req, res) {
  try {
    const { report, location, type } = req.body;
    if (!report || typeof report !== 'string' || report.trim().length === 0) {
      return res.status(400).json({ error: 'A non-empty "report" field is required.' });
    }
    let fullReport = report.trim();
    if (location) fullReport += ` [Location: ${location}]`;
    if (type) fullReport += ` [Type: ${type}]`;

    const aiResponse = await promptManager.handleEmergency(fullReport);
    const severity = determineSeverity(aiResponse);

    const incident = await Incident.create({
      type: type || 'emergency',
      description: report.trim(),
      location: location || 'Unknown',
      severity,
      aiResponse,
      reportedBy: req.user?.id,
    });

    await AISummary.create({ summary: aiResponse, type: 'emergency' });
    await Notification.create({
      type: 'emergency',
      message: `Emergency incident created: ${incident.type} at ${incident.location}`,
      severity: incident.severity,
      targetRole: 'staff',
    });
    broadcastIncidentAlert({
      id: incident._id,
      type: incident.type,
      location: incident.location,
      severity: incident.severity,
      status: incident.status,
      createdAt: incident.createdAt,
    });

    return res.json({ aiResponse, incident });
  } catch (error) {
    console.error('[AI] Emergency handler error:', error);
    return res.status(500).json({ error: 'Emergency analysis failed.' });
  }
}
