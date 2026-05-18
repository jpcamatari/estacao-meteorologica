"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

interface ChartPoint {
  label: string;
  value: number;
  value2?: number;
}

interface WeatherChartProps {
  data: ChartPoint[];
  type: "line" | "area" | "bar";
  color?: string;
  color2?: string;
  unit?: string;
  referenceValue?: number;
  referenceLabel?: string;
  height?: number;
}

const CustomTooltip = ({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: { value: number; color: string }[];
  label?: string;
  unit?: string;
}) => {
  if (active && payload?.length) {
    return (
      <div
        className="rounded-lg px-3 py-2 text-xs font-data"
        style={{ background: "#0f1c2e", border: "1px solid #1e3050", color: "#e2e8f0" }}
      >
        <p style={{ color: "#4a6080" }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>
            {p.value}
            {unit}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function WeatherChart({
  data,
  type,
  color = "#f59e0b",
  color2 = "#3b82f6",
  unit = "",
  referenceValue,
  referenceLabel,
  height = 220,
}: WeatherChartProps) {
  const gridColor = "#1e3050";
  const axisColor = "#4a6080";

  const commonProps = {
    data,
    margin: { top: 5, right: 10, left: -20, bottom: 0 },
  };

  const axisProps = {
    tick: { fill: axisColor, fontSize: 10, fontFamily: "var(--font-mono)" },
    axisLine: { stroke: gridColor },
    tickLine: false,
  };

  const gridProps = {
    stroke: gridColor,
    strokeDasharray: "3 3",
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      {type === "bar" ? (
        <BarChart {...commonProps}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="label" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          {referenceValue !== undefined && (
            <ReferenceLine
              y={referenceValue}
              stroke={color}
              strokeDasharray="4 4"
              label={{ value: referenceLabel, fill: color, fontSize: 10 }}
            />
          )}
          <Bar dataKey="value" fill={color} radius={[3, 3, 0, 0]} />
        </BarChart>
      ) : type === "area" ? (
        <AreaChart {...commonProps}>
          <defs>
            <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="grad2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color2} stopOpacity={0.2} />
              <stop offset="95%" stopColor={color2} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="label" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          {referenceValue !== undefined && (
            <ReferenceLine y={referenceValue} stroke="#ef4444" strokeDasharray="4 4" />
          )}
          <Area type="monotone" dataKey="value" stroke={color} fill="url(#grad1)" strokeWidth={2} dot={false} />
          {data[0]?.value2 !== undefined && (
            <Area type="monotone" dataKey="value2" stroke={color2} fill="url(#grad2)" strokeWidth={2} dot={false} />
          )}
        </AreaChart>
      ) : (
        <LineChart {...commonProps}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="label" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          {referenceValue !== undefined && (
            <ReferenceLine y={referenceValue} stroke="#ef4444" strokeDasharray="4 4" />
          )}
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} />
          {data[0]?.value2 !== undefined && (
            <Line type="monotone" dataKey="value2" stroke={color2} strokeWidth={2} dot={false} strokeDasharray="5 5" />
          )}
        </LineChart>
      )}
    </ResponsiveContainer>
  );
}
