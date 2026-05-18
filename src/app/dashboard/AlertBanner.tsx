"use client";

interface Alert {
  type: string;
  message: string;
  severity: "warning" | "danger";
}

export default function AlertBanner({ alerts }: { alerts: Alert[] }) {
  if (!alerts.length) return null;

  return (
    <div className="space-y-2 mb-4">
      {alerts.map((alert, i) => (
        <div
          key={i}
          className="flex items-start gap-3 px-4 py-3 rounded-lg text-sm animate-slide-in"
          style={{
            background: alert.severity === "danger" ? "#ef444415" : "#f59e0b15",
            border: `1px solid ${alert.severity === "danger" ? "#ef444440" : "#f59e0b40"}`,
            color: alert.severity === "danger" ? "#fca5a5" : "#fcd34d",
          }}
        >
          <span className="text-base mt-0.5 animate-pulse-amber">
            {alert.severity === "danger" ? "🚨" : "⚠️"}
          </span>
          <div>
            <span className="font-display font-bold uppercase tracking-wider text-xs block mb-0.5"
              style={{ color: alert.severity === "danger" ? "#ef4444" : "#f59e0b" }}>
              {alert.type === "HIGH_TEMPERATURE" && "Temperatura Crítica"}
              {alert.type === "LOW_HUMIDITY" && "Umidade Baixa"}
              {alert.type === "RAIN_FORECAST" && "Chuva Prevista"}
              {alert.type === "HEAVY_RAIN" && "Chuva Intensa"}
            </span>
            {alert.message}
          </div>
        </div>
      ))}
    </div>
  );
}
