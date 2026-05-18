"use client";

interface WeatherCardProps {
  label: string;
  value: string | number;
  unit: string;
  icon: string;
  status?: "safe" | "warning" | "danger" | "neutral";
  sublabel?: string;
}

const statusColors = {
  safe: { accent: "#10b981", bg: "#10b98110", border: "#10b98130" },
  warning: { accent: "#f59e0b", bg: "#f59e0b10", border: "#f59e0b30" },
  danger: { accent: "#ef4444", bg: "#ef444410", border: "#ef444430" },
  neutral: { accent: "#3b82f6", bg: "#3b82f610", border: "#3b82f630" },
};

export default function WeatherCard({ label, value, unit, icon, status = "neutral", sublabel }: WeatherCardProps) {
  const colors = statusColors[status];

  return (
    <div
      className="rounded-xl p-5 flex flex-col justify-between transition-all duration-300 animate-slide-in"
      style={{
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        minHeight: "140px",
      }}
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-display font-bold uppercase tracking-widest" style={{ color: colors.accent }}>
          {label}
        </span>
        <span className="text-2xl">{icon}</span>
      </div>

      <div>
        <div className="flex items-end gap-1 mt-2">
          <span
            className="font-data leading-none"
            style={{ fontSize: "2.8rem", fontWeight: 700, color: "#e2e8f0", letterSpacing: "-0.02em" }}
          >
            {value}
          </span>
          <span className="font-display font-bold text-lg mb-1" style={{ color: colors.accent }}>
            {unit}
          </span>
        </div>
        {sublabel && (
          <p className="text-xs mt-1" style={{ color: "#4a6080" }}>
            {sublabel}
          </p>
        )}
      </div>

      {/* Status indicator */}
      <div className="flex items-center gap-1.5 mt-3">
        <div
          className="w-1.5 h-1.5 rounded-full animate-pulse-amber"
          style={{ background: colors.accent }}
        />
        <span className="text-xs" style={{ color: colors.accent }}>
          {status === "safe" && "Normal"}
          {status === "warning" && "Atenção"}
          {status === "danger" && "Crítico"}
          {status === "neutral" && "Monitorando"}
        </span>
      </div>
    </div>
  );
}
