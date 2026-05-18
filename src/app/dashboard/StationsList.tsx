"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Station {
  id: string;
  name: string;
  city: string;
  protocol: string;
  status: boolean;
  lastReading?: {
    temperature: number;
    humidity: number;
    timestamp: string;
  } | null;
}

export default function StationsList({ stations }: { stations: Station[] }) {
  const router = useRouter();
  const [toggling, setToggling] = useState<string | null>(null);

  const handleToggle = async (id: string) => {
    setToggling(id);
    await fetch(`/api/devices/${id}/toggle`, { method: "PATCH" });
    router.refresh();
    setToggling(null);
  };

  if (!stations.length) {
    return (
      <div
        className="rounded-xl p-8 text-center"
        style={{ background: "#142035", border: "1px solid #1e3050" }}
      >
        <p className="text-4xl mb-3">📡</p>
        <p className="font-display font-bold text-lg" style={{ color: "#e2e8f0" }}>
          Nenhuma estação cadastrada
        </p>
        <p className="text-sm mt-1" style={{ color: "#4a6080" }}>
          Adicione uma estação para começar o monitoramento
        </p>
      </div>
    );
  }

  const protocolIcon: Record<string, string> = {
    WIFI: "📶",
    ZIGBEE: "🔷",
    BLUETOOTH: "🔵",
  };

  return (
    <div className="space-y-3">
      {stations.map((station) => (
        <div
          key={station.id}
          className="rounded-xl p-4 flex items-center justify-between gap-4 animate-slide-in"
          style={{ background: "#142035", border: "1px solid #1e3050" }}
        >
          <div className="flex items-center gap-4">
            {/* Status dot */}
            <div className="relative flex-shrink-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                style={{ background: station.status ? "#10b98115" : "#ef444415" }}
              >
                {protocolIcon[station.protocol] || "📡"}
              </div>
              <span
                className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2"
                style={{
                  background: station.status ? "#10b981" : "#ef4444",
                  borderColor: "#142035",
                }}
              />
            </div>

            <div>
              <p className="font-display font-bold" style={{ color: "#e2e8f0" }}>
                {station.name}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs" style={{ color: "#4a6080" }}>
                  📍 {station.city}
                </span>
                <span className="text-xs" style={{ color: "#4a6080" }}>·</span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded font-mono uppercase"
                  style={{ background: "#1e3050", color: "#64748b" }}
                >
                  {station.protocol}
                </span>
              </div>
            </div>
          </div>

          {/* Readings */}
          <div className="text-right flex-shrink-0">
            {station.lastReading ? (
              <>
                <div className="flex items-center gap-3 justify-end">
                  <div>
                    <span className="font-data font-bold text-lg" style={{ color: "#e2e8f0" }}>
                      {station.lastReading.temperature}°C
                    </span>
                  </div>
                  <div>
                    <span className="font-data font-bold text-lg" style={{ color: "#3b82f6" }}>
                      {station.lastReading.humidity}%
                    </span>
                  </div>
                </div>
                <p className="text-xs mt-1" style={{ color: "#4a6080" }}>
                  {format(new Date(station.lastReading.timestamp), "dd/MM HH:mm", { locale: ptBR })}
                </p>
              </>
            ) : (
              <span className="text-xs" style={{ color: "#4a6080" }}>
                Sem leituras
              </span>
            )}

            <button
              onClick={() => handleToggle(station.id)}
              disabled={toggling === station.id}
              className="mt-2 text-xs px-3 py-1 rounded-full transition-all"
              style={{
                background: station.status ? "#10b98115" : "#ef444415",
                color: station.status ? "#10b981" : "#ef4444",
                border: `1px solid ${station.status ? "#10b98130" : "#ef444430"}`,
                opacity: toggling === station.id ? 0.5 : 1,
              }}
            >
              {toggling === station.id ? "..." : station.status ? "● Online" : "○ Offline"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
