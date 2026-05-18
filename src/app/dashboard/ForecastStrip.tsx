"use client";

import { getWeatherIcon } from "@/lib/weather";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ForecastDay {
  time: string;
  maxTemp: number;
  minTemp: number;
  precipSum: number;
  precipProbability: number;
  weatherCode: number;
}

export default function ForecastStrip({ days }: { days: ForecastDay[] }) {
  if (!days.length) return null;

  return (
    <div
      className="rounded-xl p-4 animate-slide-in"
      style={{ background: "#142035", border: "1px solid #1e3050" }}
    >
      <p className="font-display font-bold text-xs uppercase tracking-widest mb-4" style={{ color: "#4a6080" }}>
        Previsão 7 Dias
      </p>
      <div className="grid grid-cols-7 gap-2">
        {days.map((day, i) => {
          const date = parseISO(day.time);
          const dayName = i === 0
            ? "Hoje"
            : format(date, "EEE", { locale: ptBR });

          const rainRisk = day.precipProbability > 70 ? "danger" : day.precipProbability > 40 ? "warning" : "safe";
          const rainColor = rainRisk === "danger" ? "#ef4444" : rainRisk === "warning" ? "#f59e0b" : "#4a6080";

          return (
            <div
              key={day.time}
              className="flex flex-col items-center gap-1 rounded-lg py-3 px-1 transition-all"
              style={{
                background: i === 0 ? "#1e3050" : "transparent",
                border: i === 0 ? "1px solid #2a4060" : "1px solid transparent",
              }}
            >
              <span
                className="text-xs font-display font-bold uppercase"
                style={{ color: i === 0 ? "#f59e0b" : "#64748b" }}
              >
                {dayName}
              </span>
              <span className="text-xl">{getWeatherIcon(day.weatherCode)}</span>
              <div className="text-center">
                <span className="font-data text-xs font-bold" style={{ color: "#e2e8f0" }}>
                  {Math.round(day.maxTemp)}°
                </span>
                <span className="font-data text-xs" style={{ color: "#4a6080" }}>
                  /{Math.round(day.minTemp)}°
                </span>
              </div>
              {day.precipProbability > 0 && (
                <span className="text-xs font-data" style={{ color: rainColor }}>
                  {day.precipProbability}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
