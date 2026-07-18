import SimulationSnapshot from '../models/SimulationSnapshot.js';

export async function saveSnapshot(state) {
  try {
    const snapshot = await SimulationSnapshot.create({ state });
    return snapshot;
  } catch (error) {
    console.error('[SNAPSHOT] Failed to save simulation snapshot:', error);
    throw error;
  }
}
