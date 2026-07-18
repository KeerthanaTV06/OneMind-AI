"use client";

import { useSimulationStore } from "@/store/useSimulationStore";

export function Ticker() {
  const stadium = useSimulationStore((s) => s.stadium);

  /* ─── Build ticker items from live state ─── */
  const buildTickerItems = (): string[] => {
    if (!stadium) {
      return [
        "⚽ Connecting to stadium systems…",
        "📡 Awaiting live data feed…",
        "🏟️ OneMind AI Stadium Intelligence loading…",
      ];
    }

    const items: string[] = [];

    /* Match Score */
    items.push(
      `⚽ ${stadium.match.homeTeam} ${stadium.match.homeScore}–${stadium.match.awayScore} ${stadium.match.awayTeam} • ${stadium.match.minute}'`
    );

    /* Match Status */
    const statusMap: Record<string, string> = {
      "Pre-Match": "🕐 Pre-Match",
      "Live": "🟢 Live",
      "Half-Time": "🟡 Half-Time",
      "Full-Time": "🔴 Full Time",
    };
    items.push(statusMap[stadium.match.status] ?? `🟢 ${stadium.match.status}`);

    /* Stadium Occupancy */
    items.push(`🏟️ Stadium ${Math.round(stadium.avgGateOccupancy)}% Avg Occupancy`);

    /* Gate alerts */
    stadium.gates.forEach((gate) => {
      if (gate.occupancy >= 85) {
        items.push(`🚨 ${gate.name}: ${Math.round(gate.occupancy)}% Full — ${gate.waitTimeMinutes}min wait`);
      } else if (gate.occupancy >= 70) {
        items.push(`⚠️ ${gate.name}: ${Math.round(gate.occupancy)}% — ${gate.waitTimeMinutes}min wait`);
      }
    });

    /* Weather */
    items.push(`🌤️ ${stadium.weather.tempC}°C • ${stadium.weather.condition}`);

    /* Transit */
    stadium.transitLines.forEach((line) => {
      const statusIcon = line.status === "on-time" || line.status === "operational" ? "🟢" : line.status === "delayed" ? "🟡" : "🔴";
      items.push(`🚇 ${line.name}: ${statusIcon} ${line.status} — Next: ${line.nextArrival}`);
    });

    /* Parking */
    items.push(`🅿️ Parking ${Math.round(stadium.totalParkingPercent)}% Full`);

    /* Medical */
    if (stadium.medical.activeIncidents > 0) {
      items.push(`🏥 ${stadium.medical.activeIncidents} active medical incident${stadium.medical.activeIncidents > 1 ? "s" : ""}`);
    }

    /* Emergency */
    if (stadium.hasActiveEmergency) {
      stadium.emergencyAlerts.forEach((alert) => {
        items.push(`🚨 ${alert.message}`);
      });
    }

    return items;
  };

  const tickerItems = buildTickerItems();
  /* Duplicate items for infinite scroll illusion */
  const displayItems = [...tickerItems, ...tickerItems];

  const hasCritical = stadium?.hasActiveEmergency &&
    stadium.emergencyAlerts.some((a) => a.severity === "critical" || a.severity === "warning");

  return (
    <div
      className={`ticker-bar py-2 ${hasCritical ? "border-t-fifa-crimson/50" : ""}`}
    >
      <div className="animate-ticker inline-flex items-center gap-8 whitespace-nowrap">
        {displayItems.map((item, i) => {
          const isCritical =
            item.includes("🚨") || item.includes("🔴");
          return (
            <span
              key={i}
              className={`text-xs font-medium ${
                isCritical
                  ? "text-red-400 font-semibold"
                  : "text-gray-400"
              }`}
            >
              {item}
              <span className="ml-8 text-fifa-gold/30">|</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
