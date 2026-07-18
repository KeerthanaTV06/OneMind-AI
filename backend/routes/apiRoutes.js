import { Router } from 'express';
import {
  getSimulationState,
} from '../controllers/simulationController.js';
import {
  askAssistant,
  generateDashboardSummary,
  getAccessibilityGuide,
  handleEmergency,
} from '../controllers/aiController.js';
import {
  getIncidents,
  createIncident,
} from '../controllers/incidentController.js';
import {
  getChatHistory,
  saveChatMessage,
} from '../controllers/chatController.js';

const router = Router();

router.get('/simulation', getSimulationState);
router.post('/ai/assistant', askAssistant);
router.post('/ai/dashboard-summary', generateDashboardSummary);
router.post('/ai/accessibility', getAccessibilityGuide);
router.post('/ai/emergency', handleEmergency);
router.get('/incidents', getIncidents);
router.post('/incidents', createIncident);
router.get('/chat-history', getChatHistory);
router.post('/chat-history', saveChatMessage);

export default router;
