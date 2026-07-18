import { v4 as uuidv4 } from 'uuid';
import { broadcastSimulationUpdate, broadcastCrowdUpdate } from '../socket/socket.js';
import { saveSnapshot } from '../services/snapshotService.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function trend(prev, next) {
  const diff = next - prev;
  if (diff > 1) return 'rising';
  if (diff < -1) return 'falling';
  return 'stable';
}

export class SimulationEngine {
  constructor() {
    this.state = this.buildInitialState();
    this.tickCount = 0;
    this.intervalId = null;
  }

  getState() {
    return JSON.parse(JSON.stringify(this.state));
  }

  start() {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => {
      void this.tick();
    }, 5_000);
    console.log('[SIM] Simulation engine started (tick every 5 s)');
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('[SIM] Simulation engine stopped');
    }
  }

  buildInitialState() {
    return {
      timestamp: new Date().toISOString(),
      match: {
        homeTeam: 'Brazil',
        awayTeam: 'Argentina',
        score: '2-1',
        minute: 67,
        status: 'Live',
      },
      gates: {
        gateA: { occupancy: 87, trend: 'rising' },
        gateB: { occupancy: 72, trend: 'stable' },
        gateC: { occupancy: 93, trend: 'rising' },
        gateD: { occupancy: 65, trend: 'falling' },
        gateE: { occupancy: 78, trend: 'stable' },
      },
      parking: {
        lot1: { capacity: 2000, occupied: 1650 },
        lot2: { capacity: 1500, occupied: 1320 },
        lot3: { capacity: 1000, occupied: 870 },
        vip: { capacity: 500, occupied: 460 },
      },
      foodCourts: {
        pizza: { queueMinutes: 18, popularity: 'high' },
        tacos: { queueMinutes: 12, popularity: 'medium' },
        burgers: { queueMinutes: 22, popularity: 'high' },
        drinks: { queueMinutes: 8, popularity: 'medium' },
        sushi: { queueMinutes: 5, popularity: 'low' },
      },
      transit: {
        greenLine: { status: 'on-time', nextArrival: '3 min' },
        redLine: { status: 'on-time', nextArrival: '7 min' },
        blueLine: { status: 'delayed', nextArrival: '12 min' },
        shuttleBus: { status: 'on-time', nextArrival: '5 min' },
      },
      medical: {
        activeIncidents: 2,
        availableParamedics: 5,
        recentCases: [
          {
            id: 'med-001',
            type: 'Heat exhaustion',
            location: 'Section 14, Row G',
            time: new Date(Date.now() - 600_000).toISOString(),
            status: 'active',
          },
          {
            id: 'med-002',
            type: 'Minor laceration',
            location: 'Gate C concourse',
            time: new Date(Date.now() - 1_200_000).toISOString(),
            status: 'active',
          },
        ],
      },
      weather: {
        condition: 'Partly Cloudy',
        tempC: 28,
        humidity: 65,
        windKmh: 12,
      },
      volunteers: {
        total: 250,
        deployed: 180,
        available: 70,
        byZone: {
          'North Stand': 45,
          'South Stand': 40,
          'East Wing': 35,
          'West Wing': 30,
          'VIP Lounge': 15,
          'Parking Area': 15,
        },
      },
      lostAndFound: {
        totalReports: 12,
        resolved: 8,
        recent: [
          {
            id: 'lf-001',
            item: 'Blue backpack',
            location: 'Section 22',
            time: new Date(Date.now() - 900_000).toISOString(),
            status: 'open',
          },
          {
            id: 'lf-002',
            item: 'Sunglasses',
            location: 'Food Court B',
            time: new Date(Date.now() - 1_800_000).toISOString(),
            status: 'resolved',
          },
          {
            id: 'lf-003',
            item: 'Phone charger',
            location: 'Gate A entrance',
            time: new Date(Date.now() - 2_700_000).toISOString(),
            status: 'open',
          },
        ],
      },
      carbon: {
        currentKg: 4500,
        offsetPercentage: 35,
      },
      emergencyAlerts: [],
      crowdMood: 'Excited',
      noiseLevel: 89,
    };
  }

  async tick() {
    this.tickCount += 1;
    const s = this.state;
    s.timestamp = new Date().toISOString();

    this.tickMatch(s);
    this.tickGates(s);
    this.tickParking(s);
    this.tickFoodCourts(s);
    this.tickTransit(s);
    this.tickMedical(s);
    this.tickWeather(s);
    this.tickVolunteers(s);
    this.tickLostAndFound(s);
    this.tickCarbon(s);
    this.tickCrowdMood(s);

    const snapshotState = this.getState();
    try {
      await saveSnapshot(snapshotState);
    } catch (error) {
      console.error('[SIM] Snapshot save failed:', error);
    }

    broadcastSimulationUpdate(snapshotState);
    broadcastCrowdUpdate({
      crowdMood: snapshotState.crowdMood,
      noiseLevel: snapshotState.noiseLevel,
      gateOccupancy: snapshotState.gates,
      foodQueueMetrics: snapshotState.foodCourts,
    });
  }

  tickMatch(s) {
    if (s.match.status === 'Full-Time') return;
    if (this.tickCount % 2 === 0) {
      s.match.minute = clamp(s.match.minute + 1, 0, 95);
    }
    if (s.match.minute === 45 && s.match.status === 'Live') {
      s.match.status = 'Half-Time';
    }
    if (s.match.status === 'Half-Time' && s.match.minute >= 47) {
      s.match.status = 'Live';
    }
    if (s.match.minute >= 93) {
      s.match.status = 'Full-Time';
    }
    if (s.match.status === 'Live' && Math.random() < 0.01) {
      const [homeGoals, awayGoals] = s.match.score.split('-').map(Number);
      if (Math.random() < 0.55) {
        s.match.score = `${homeGoals + 1}-${awayGoals}`;
      } else {
        s.match.score = `${homeGoals}-${awayGoals + 1}`;
      }
    }
  }

  tickGates(s) {
    const gateKeys = ['gateA', 'gateB', 'gateC', 'gateD', 'gateE'];
    for (const key of gateKeys) {
      const gate = s.gates[key];
      const prev = gate.occupancy;
      const range = s.match.status === 'Full-Time' ? randInt(2, 6) : randInt(1, 5);
      const bias = s.match.status === 'Full-Time' ? -3 : 0;
      gate.occupancy = clamp(prev + randInt(-range, range) + bias, 0, 100);
      gate.trend = trend(prev, gate.occupancy);
    }
  }

  tickParking(s) {
    const lots = ['lot1', 'lot2', 'lot3', 'vip'];
    for (const key of lots) {
      const lot = s.parking[key];
      if (s.match.status === 'Full-Time') {
        lot.occupied = clamp(lot.occupied - randInt(5, 20), 0, lot.capacity);
      } else if (s.match.minute < 10) {
        lot.occupied = clamp(lot.occupied + randInt(0, 8), 0, lot.capacity);
      } else {
        lot.occupied = clamp(lot.occupied + randInt(-3, 3), 0, lot.capacity);
      }
    }
  }

  tickFoodCourts(s) {
    const courts = ['pizza', 'tacos', 'burgers', 'drinks', 'sushi'];
    for (const key of courts) {
      const court = s.foodCourts[key];
      const bias = s.match.status === 'Half-Time' ? randInt(1, 4) : -1;
      court.queueMinutes = clamp(court.queueMinutes + randInt(-3, 3) + bias, 1, 45);
      if (court.queueMinutes >= 15) court.popularity = 'high';
      else if (court.queueMinutes >= 8) court.popularity = 'medium';
      else court.popularity = 'low';
    }
  }

  tickTransit(s) {
    const lines = ['greenLine', 'redLine', 'blueLine', 'shuttleBus'];
    for (const key of lines) {
      const line = s.transit[key];
      if (Math.random() < 0.03) {
        line.status = pick(['on-time', 'on-time', 'on-time', 'delayed']);
      }
      const mins = line.status === 'delayed' ? randInt(8, 20) : randInt(2, 8);
      line.nextArrival = `${mins} min`;
    }
  }

  tickMedical(s) {
    if (Math.random() < 0.03) {
      const types = [
        'Heat exhaustion',
        'Dehydration',
        'Sprained ankle',
        'Allergic reaction',
        'Minor laceration',
        'Panic attack',
        'Fainting',
      ];
      const locations = [
        'Section 5, Row B',
        'Section 12, Row K',
        'Section 22, Row A',
        'North concourse',
        'South entrance',
        'VIP Level 2',
        'Gate D corridor',
      ];
      const newCase = {
        id: `med-${uuidv4()}`,
        type: pick(types),
        location: pick(locations),
        time: new Date().toISOString(),
        status: 'active',
      };
      s.medical.recentCases.unshift(newCase);
      s.medical.activeIncidents++;
      s.medical.availableParamedics = clamp(s.medical.availableParamedics - 1, 0, 12);
    }
    if (Math.random() < 0.05 && s.medical.recentCases.length > 0) {
      const oldest = s.medical.recentCases.find((c) => c.status === 'active');
      if (oldest) {
        oldest.status = 'resolved';
        s.medical.activeIncidents = Math.max(0, s.medical.activeIncidents - 1);
        s.medical.availableParamedics = clamp(s.medical.availableParamedics + 1, 0, 12);
      }
    }
    s.medical.recentCases = s.medical.recentCases.slice(0, 10);
  }

  tickWeather(s) {
    if (Math.random() < 0.02) {
      s.weather.condition = pick([
        'Clear',
        'Partly Cloudy',
        'Mostly Cloudy',
        'Light Breeze',
        'Sunny',
        'Overcast',
      ]);
    }
    s.weather.tempC = clamp(s.weather.tempC + randInt(-1, 1), 18, 38);
    s.weather.humidity = clamp(s.weather.humidity + randInt(-2, 2), 30, 95);
    s.weather.windKmh = clamp(s.weather.windKmh + randInt(-1, 1), 0, 40);
  }

  tickVolunteers(s) {
    const delta = randInt(-3, 3);
    s.volunteers.deployed = clamp(s.volunteers.deployed + delta, 100, s.volunteers.total);
    s.volunteers.available = s.volunteers.total - s.volunteers.deployed;
    const zones = Object.keys(s.volunteers.byZone);
    for (const zone of zones) {
      s.volunteers.byZone[zone] = clamp(s.volunteers.byZone[zone] + randInt(-2, 2), 5, 60);
    }
  }

  tickLostAndFound(s) {
    if (Math.random() < 0.02) {
      const items = [
        'Wallet',
        'Phone',
        'Jacket',
        'Camera',
        'Bag',
        'Hat',
        'Sunglasses',
        'Water bottle',
        'Jersey',
        'Ticket stub',
      ];
      const locations = [
        'Section 8',
        'Gate B entrance',
        'Restroom Level 2',
        'Food Court A',
        'Parking Lot 2',
        'VIP Lounge',
      ];
      s.lostAndFound.recent.unshift({
        id: `lf-${uuidv4()}`,
        item: pick(items),
        location: pick(locations),
        time: new Date().toISOString(),
        status: 'open',
      });
      s.lostAndFound.totalReports++;
    }
    if (Math.random() < 0.04) {
      const open = s.lostAndFound.recent.find((i) => i.status === 'open');
      if (open) {
        open.status = 'resolved';
        s.lostAndFound.resolved++;
      }
    }
    s.lostAndFound.recent = s.lostAndFound.recent.slice(0, 8);
  }

  tickCarbon(s) {
    s.carbon.currentKg = clamp(s.carbon.currentKg + randInt(-50, 50), 2000, 10000);
    s.carbon.offsetPercentage = clamp(s.carbon.offsetPercentage + randInt(-1, 1), 10, 80);
  }

  tickCrowdMood(s) {
    const moods = ['Ecstatic', 'Excited', 'Tense', 'Nervous', 'Celebratory', 'Anxious', 'Euphoric'];
    if (Math.random() < 0.08) {
      s.crowdMood = pick(moods);
    }
    const moodBias = s.crowdMood === 'Ecstatic' || s.crowdMood === 'Euphoric' ? 2 : s.crowdMood === 'Tense' || s.crowdMood === 'Nervous' ? -1 : 0;
    s.noiseLevel = clamp(s.noiseLevel + randInt(-2, 2) + moodBias, 50, 105);
  }
}
