import { getState } from '../simulation/index.js';

export function getSimulationState(req, res) {
  try {
    const state = getState();
    return res.json(state);
  } catch (error) {
    console.error('[SIM] Get state error:', error);
    return res.status(500).json({ error: 'Failed to fetch simulation state.' });
  }
}
