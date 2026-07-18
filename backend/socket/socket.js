import { Server } from 'socket.io';

let io;

export function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: [
        'http://localhost:3000',
        'http://127.0.0.1:3000',
      ],
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log('[SOCKET] Client connected:', socket.id);

    socket.on('disconnect', () => {
      console.log('[SOCKET] Client disconnected:', socket.id);
    });
  });

  return io;
}

function emit(event, payload) {
  if (io) {
    io.emit(event, payload);
  }
}

export function broadcastSimulationUpdate(state) {
  emit('simulation:update', state);
}

export function broadcastCrowdUpdate(crowdState) {
  emit('crowd:update', crowdState);
}

export function broadcastIncidentAlert(alert) {
  emit('incident:alert', alert);
}

export function broadcastDashboardRefresh(summary) {
  emit('dashboard:refresh', summary);
}

export function broadcastNotification(notification) {
  emit('notification', notification);
}
