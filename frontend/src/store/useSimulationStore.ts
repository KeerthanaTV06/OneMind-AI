import { create } from "zustand";

/* ═══════════════════════════════════════════════════════════
   TYPESCRIPT INTERFACES — matches the BACKEND StadiumState
   ═══════════════════════════════════════════════════════════ */

/** Raw gate state from backend */
export interface GateState {
  occupancy: number;
  trend: "rising" | "falling" | "stable";
}

export interface ParkingLot {
  capacity: number;
  occupied: number;
}

export interface FoodCourt {
  queueMinutes: number;
  popularity: "low" | "medium" | "high";
}

export interface TransitLine {
  status: "on-time" | "delayed" | "suspended";
  nextArrival: string;
}

export interface MedicalCase {
  id: string;
  type: string;
  location: string;
  time: string;
  status: "active" | "resolved";
}

export interface LostItem {
  id: string;
  item: string;
  location: string;
  time: string;
  status: "open" | "resolved";
}

export interface EmergencyAlert {
  id: string;
  type: string;
  message: string;
  severity: "low" | "medium" | "high" | "critical";
  time: string;
}

/** The raw StadiumState exactly as returned by GET /api/simulation */
export interface BackendStadiumState {
  timestamp: string;
  match: {
    homeTeam: string;
    awayTeam: string;
    score: string;
    minute: number;
    status: "Pre-Match" | "Live" | "Half-Time" | "Full-Time";
  };
  gates: {
    gateA: GateState;
    gateB: GateState;
    gateC: GateState;
    gateD: GateState;
    gateE: GateState;
  };
  parking: {
    lot1: ParkingLot;
    lot2: ParkingLot;
    lot3: ParkingLot;
    vip: ParkingLot;
  };
  foodCourts: {
    pizza: FoodCourt;
    tacos: FoodCourt;
    burgers: FoodCourt;
    drinks: FoodCourt;
    sushi: FoodCourt;
  };
  transit: {
    greenLine: TransitLine;
    redLine: TransitLine;
    blueLine: TransitLine;
    shuttleBus: TransitLine;
  };
  medical: {
    activeIncidents: number;
    availableParamedics: number;
    recentCases: MedicalCase[];
  };
  weather: {
    condition: string;
    tempC: number;
    humidity: number;
    windKmh: number;
  };
  volunteers: {
    total: number;
    deployed: number;
    available: number;
    byZone: Record<string, number>;
  };
  lostAndFound: {
    totalReports: number;
    resolved: number;
    recent: LostItem[];
  };
  carbon: {
    currentKg: number;
    offsetPercentage: number;
  };
  emergencyAlerts: EmergencyAlert[];
  crowdMood: string;
  noiseLevel: number;
}

/* ═══════════════════════════════════════════════════════════
   DERIVED / VIEW-FRIENDLY INTERFACES
   (used by frontend components like Ticker, Dashboard, etc.)
   ═══════════════════════════════════════════════════════════ */

export interface GateInfo {
  id: string;
  name: string;
  occupancy: number;
  trend: "rising" | "falling" | "stable";
  waitTimeMinutes: number;
}

export interface TransitLineInfo {
  name: string;
  status: "on-time" | "delayed" | "suspended";
  nextArrival: string;
}

export interface FoodCourtInfo {
  name: string;
  queueMinutes: number;
  popularity: "low" | "medium" | "high";
}

export interface ParkingLotInfo {
  name: string;
  capacity: number;
  occupied: number;
  percent: number;
}

/** Enriched state for component consumption */
export interface StadiumView {
  raw: BackendStadiumState;
  /* Match */
  match: {
    homeTeam: string;
    awayTeam: string;
    homeScore: number;
    awayScore: number;
    minute: number;
    status: string;
  };
  /* Gates as array */
  gates: GateInfo[];
  /* Parking as array */
  parkingLots: ParkingLotInfo[];
  totalParkingPercent: number;
  /* Food as array */
  foodCourts: FoodCourtInfo[];
  avgQueueMinutes: number;
  /* Transit as array */
  transitLines: TransitLineInfo[];
  /* Medical */
  medical: BackendStadiumState["medical"];
  /* Weather */
  weather: BackendStadiumState["weather"];
  /* Volunteers */
  volunteers: BackendStadiumState["volunteers"];
  /* Emergency */
  emergencyAlerts: EmergencyAlert[];
  hasActiveEmergency: boolean;
  /* Carbon */
  carbon: BackendStadiumState["carbon"];
  /* Crowd */
  crowdMood: string;
  noiseLevel: number;
  /* Lost & Found */
  lostAndFound: BackendStadiumState["lostAndFound"];
  /* Timestamp */
  timestamp: string;
  /* Derived */
  avgGateOccupancy: number;
}

/* ═══════════════════════════════════════════════════════════
   TRANSFORMER  — raw backend → view-friendly shape
   ═══════════════════════════════════════════════════════════ */

function transformState(raw: BackendStadiumState): StadiumView {
  const scoreParts = raw.match.score.split("-");
  const homeScore = parseInt(scoreParts[0]) || 0;
  const awayScore = parseInt(scoreParts[1]) || 0;

  const gateEntries: [string, string, GateState][] = [
    ["gateA", "Gate A", raw.gates.gateA],
    ["gateB", "Gate B", raw.gates.gateB],
    ["gateC", "Gate C", raw.gates.gateC],
    ["gateD", "Gate D", raw.gates.gateD],
    ["gateE", "Gate E", raw.gates.gateE],
  ];

  const gates: GateInfo[] = gateEntries.map(([id, name, g]) => ({
    id,
    name,
    occupancy: g.occupancy,
    trend: g.trend,
    waitTimeMinutes: Math.max(1, Math.round(g.occupancy / 10)),
  }));

  const parkingEntries: [string, string, ParkingLot][] = [
    ["lot1", "Lot 1", raw.parking.lot1],
    ["lot2", "Lot 2", raw.parking.lot2],
    ["lot3", "Lot 3", raw.parking.lot3],
    ["vip", "VIP", raw.parking.vip],
  ];

  const parkingLots: ParkingLotInfo[] = parkingEntries.map(([, name, p]) => ({
    name,
    capacity: p.capacity,
    occupied: p.occupied,
    percent: Math.round((p.occupied / p.capacity) * 100),
  }));

  const totalParkingCapacity = parkingLots.reduce((s, p) => s + p.capacity, 0);
  const totalParkingOccupied = parkingLots.reduce((s, p) => s + p.occupied, 0);
  const totalParkingPercent = Math.round(
    (totalParkingOccupied / totalParkingCapacity) * 100
  );

  const foodEntries: [string, FoodCourt][] = [
    ["Pizza", raw.foodCourts.pizza],
    ["Tacos", raw.foodCourts.tacos],
    ["Burgers", raw.foodCourts.burgers],
    ["Drinks", raw.foodCourts.drinks],
    ["Sushi", raw.foodCourts.sushi],
  ];

  const foodCourts: FoodCourtInfo[] = foodEntries.map(([name, f]) => ({
    name,
    queueMinutes: f.queueMinutes,
    popularity: f.popularity,
  }));

  const avgQueueMinutes = Math.round(
    foodCourts.reduce((s, f) => s + f.queueMinutes, 0) / foodCourts.length
  );

  const transitEntries: [string, TransitLine][] = [
    ["Green Line", raw.transit.greenLine],
    ["Red Line", raw.transit.redLine],
    ["Blue Line", raw.transit.blueLine],
    ["Shuttle Bus", raw.transit.shuttleBus],
  ];

  const transitLines: TransitLineInfo[] = transitEntries.map(([name, t]) => ({
    name,
    status: t.status,
    nextArrival: t.nextArrival,
  }));

  const avgGateOccupancy = Math.round(
    gates.reduce((s, g) => s + g.occupancy, 0) / gates.length
  );

  return {
    raw,
    match: {
      homeTeam: raw.match.homeTeam,
      awayTeam: raw.match.awayTeam,
      homeScore,
      awayScore,
      minute: raw.match.minute,
      status: raw.match.status,
    },
    gates,
    parkingLots,
    totalParkingPercent,
    foodCourts,
    avgQueueMinutes,
    transitLines,
    medical: raw.medical,
    weather: raw.weather,
    volunteers: raw.volunteers,
    emergencyAlerts: raw.emergencyAlerts,
    hasActiveEmergency: raw.emergencyAlerts.length > 0,
    carbon: raw.carbon,
    crowdMood: raw.crowdMood,
    noiseLevel: raw.noiseLevel,
    lostAndFound: raw.lostAndFound,
    timestamp: raw.timestamp,
    avgGateOccupancy,
  };
}

/* ═══════════════════════════════════════════════════════════
   STORE INTERFACE
   ═══════════════════════════════════════════════════════════ */

interface SimulationStore {
  /* State */
  stadium: StadiumView | null;
  isLoading: boolean;
  aiLoading: boolean;
  error: string | null;
  language: string;

  /* AI response fields — all plain strings from the backend */
  aiResponse: string | null;
  dashboardSummary: string | null;
  accessibilityGuide: string | null;
  emergencyResponse: string | null;

  /* Actions */
  setLanguage: (lang: string) => void;
  fetchState: () => Promise<void>;
  askAssistant: (
    question: string,
    language: string
  ) => Promise<string | null>;
  generateSummary: () => Promise<string | null>;
  getAccessibility: (
    profile: string,
    language: string
  ) => Promise<string | null>;
  reportEmergency: (
    report: string,
    location: string,
    type: string
  ) => Promise<string | null>;
}

const API_BASE = "http://localhost:4000";

/* ═══════════════════════════════════════════════════════════
   ZUSTAND STORE
   ═══════════════════════════════════════════════════════════ */

export const useSimulationStore = create<SimulationStore>((set) => ({
  stadium: null,
  isLoading: false,
  aiLoading: false,
  error: null,
  language: "en",
  aiResponse: null,
  dashboardSummary: null,
  accessibilityGuide: null,
  emergencyResponse: null,

  setLanguage: (lang: string) => set({ language: lang }),

  fetchState: async () => {
    try {
      const res = await fetch(`${API_BASE}/api/simulation`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw: BackendStadiumState = await res.json();
      const stadium = transformState(raw);
      set({ stadium, error: null });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch simulation state";
      set({ error: message });
    }
  },

  askAssistant: async (question: string, language: string) => {
    set({ aiLoading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/api/ai/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, language }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      // Backend returns { answer: string, language: string }
      const answer: string = data.answer ?? data.reply ?? "";
      set({ aiResponse: answer, aiLoading: false });
      return answer;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "AI assistant request failed";
      set({ error: message, aiLoading: false });
      return null;
    }
  },

  generateSummary: async () => {
    set({ aiLoading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/api/ai/dashboard-summary`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      // Backend returns { summary: string }
      const summary: string = data.summary ?? "";
      set({ dashboardSummary: summary, aiLoading: false });
      return summary;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Summary generation failed";
      set({ error: message, aiLoading: false });
      return null;
    }
  },

  getAccessibility: async (profile: string, language: string) => {
    set({ aiLoading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/api/ai/accessibility`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, language }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      // Backend returns { guide: string, language: string }
      const guide: string = data.guide ?? "";
      set({ accessibilityGuide: guide, aiLoading: false });
      return guide;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Accessibility request failed";
      set({ error: message, aiLoading: false });
      return null;
    }
  },

  reportEmergency: async (report: string, location: string, type: string) => {
    set({ aiLoading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/api/ai/emergency`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report, location, type }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      // Backend returns { aiResponse: string, incident: object }
      const response: string = data.aiResponse ?? "";
      set({ emergencyResponse: response, aiLoading: false });
      return response;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Emergency report failed";
      set({ error: message, aiLoading: false });
      return null;
    }
  },
}));

/* ═══════════════════════════════════════════════════════════
   POLLING HOOK — auto-fetch every 5 s
   ═══════════════════════════════════════════════════════════ */

import { useEffect, useRef } from "react";

export function usePolling(intervalMs: number = 5000) {
  const fetchState = useSimulationStore((s) => s.fetchState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetchState();
    intervalRef.current = setInterval(() => {
      fetchState();
    }, intervalMs);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchState, intervalMs]);
}
