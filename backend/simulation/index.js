import { SimulationEngine } from './engine.js';

const simulation = new SimulationEngine();

export function getState() {
  return simulation.getState();
}

export function startSimulation() {
  simulation.start();
}

export function stopSimulation() {
  simulation.stop();
}
