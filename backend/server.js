import 'dotenv/config';
import http from 'http';
import app from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './socket/socket.js';
import { startSimulation } from './simulation/index.js';

const PORT = parseInt(process.env.PORT || '4000', 10);
const server = http.createServer(app);
initSocket(server);

async function boot() {
  try {
    await connectDB();
    startSimulation();
    server.listen(PORT, () => {
      console.log('--------------------------------------------------');
      console.log('🧠 OneMind AI Backend started');
      console.log(`🌐 Listening on http://localhost:${PORT}`);
      console.log('📡 Simulation engine active (5s tick)');
      console.log('--------------------------------------------------');
    });
  } catch (error) {
    console.error('[BOOT] Failed to start backend:', error);
    process.exit(1);
  }
}

boot();
