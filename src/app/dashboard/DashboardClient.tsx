"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { getWeatherIcon, getWeatherCondition, checkAlerts, WeatherData } from "@/lib/weather";
import WeatherCard from "./WeatherCard";
import AlertBanner from "./AlertBanner";
import ForecastStrip from "./ForecastStrip";
import StationsList from "./StationsList";
import NewDeviceModal from "./NewDeviceModal";

const WeatherChart = dynamic(() => import("./WeatherChart"), { ssr: false });

type Tab = "inicio" | "temperatura" | "umidade" | "chuvas" | "estacoes";

interface Station {
  id: string;
  name: string;
  city: string;
  protocol: string;
  status: boolean;
  latitude?: number | null;
  longitude?: number | null;
  lastReading?: { temperature: number; humidity: number; timestamp: string } | null;
}

interface DashboardClientProps {
  stations: Station[];
  userRole: string;
}

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "inicio", label: "Início", icon: "🏠" },
  { id: "temperatura", label: "Temperatura", icon: "🌡️" },
  { id: "umidade", label: "Umidade", icon: "💧" },
  { id: "chuvas", label: "Chuvas", icon: "🌧️" },
  { id: "estacoes", label: "Estações", icon: "📡" },
];

export default function DashboardClient({ stations, userRole }: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState<Tab>("inicio");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const fetchWeather = useCallback(async (station: Station) => {
    setLoading(true);
    try {
      const params = station.latitude && station.longitude
        ? `lat=${station.latitude}&lon=${station.longitude}`
        : `city=${encodeURIComponent(station.city)}`;
      const res = await fetch(`/api/weather?${params}`);
      if (!res.ok) throw new Error("Falha");
      const data = await res.json();
      setWeather(data.weather);
      setLastUpdate(new Date());
    } catch {
      console.error("Erro ao buscar clima");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const first = stations[0] ?? { id: "__default__", name: "São Paulo", city: "São Paulo", protocol: "WIFI", status: true };
    setSelectedStation(first);
    fetchWeather(first);
  }, [stations, fetchWeather]);

  const handleSelectStation = (id: string) => {
    const station = stations.find((s) => s.id === id);
    if (!station) return;
    setSelectedStation(station);
    fetchWeather(station);
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fetch("/api/weather/sync");
      if (selectedStation) await fetchWeather(selectedStation);
    } finally {
      setSyncing(false);
    }
  };

  const alerts = weather
    ? checkAlerts(
        weather.current,
        weather.hourly.precipProbability[weather.hourly.time.findIndex((t) => t > weather.current.time) + 1] ?? 0
      )
    : [];

  // Prepara dados dos gráficos: últimas 24h + próximas 24h do array hourly
  const now = weather?.current.time ?? "";
  const nowIndex = weather?.hourly.time.findIndex((t) => t >= now) ?? 24;
  const past24 = weather ? weather.hourly.time.slice(Math.max(0, nowIndex - 24), nowIndex + 1) : [];
  const next48 = weather ? weather.hourly.time.slice(nowIndex, nowIndex + 48) : [];

  const tempHistory = past24.map((t, i) => ({
    label: format(parseISO(t), "HH:mm"),
    value: weather!.hourly.temperature[Math.max(0, nowIndex - 24) + i],
  }));

  const tempForecast = next48.map((t, i) => ({
    label: format(parseISO(t), "HH:mm"),
    value: weather!.hourly.temperature[nowIndex + i],
  }));

  const humidHistory = past24.map((t, i) => ({
    label: format(parseISO(t), "HH:mm"),
    value: weather!.hourly.humidity[Math.max(0, nowIndex - 24) + i],
  }));

  const humidForecast = next48.map((t, i) => ({
    label: format(parseISO(t), "HH:mm"),
    value: weather!.hourly.precipProbability[nowIndex + i],
  }));

  const rainDaily = weather
    ? weather.daily.time.map((t, i) => ({
        label: format(parseISO(t), "EEE", { locale: ptBR }),
        value: weather.daily.precipSum[i] ?? 0,
      }))
    : [];

  const rainProb = weather
    ? weather.daily.time.map((t, i) => ({
        label: format(parseISO(t), "EEE", { locale: ptBR }),
        value: weather.daily.precipProbability[i] ?? 0,
      }))
    : [];

  const tempStatus = weather
    ? weather.current.temperature > 35
      ? "danger"
      : weather.current.temperature > 30
      ? "warning"
      : "safe"
    : "neutral";

  const humidStatus = weather
    ? weather.current.humidity < 30
      ? "danger"
      : weather.current.humidity < 50
      ? "warning"
      : "safe"
    : "neutral";

  const rainStatus = weather
    ? weather.current.precipitation > 20
      ? "danger"
      : weather.current.precipitation > 5
      ? "warning"
      : "safe"
    : "neutral";

  const forecastDays = weather
    ? weather.daily.time.map((t, i) => ({
        time: t,
        maxTemp: weather.daily.maxTemp[i],
        minTemp: weather.daily.minTemp[i],
        precipSum: weather.daily.precipSum[i],
        precipProbability: weather.daily.precipProbability[i],
        weatherCode: weather.daily.weatherCode[i],
      }))
    : [];

  const stationsWithReadings = stations.map((s) => ({
    ...s,
    lastReading: s.lastReading ?? null,
  }));

  return (
    <div className="h-full flex flex-col" style={{ background: "#08111e" }}>
      {/* Header */}
      <div className="px-6 pt-6 pb-0 flex flex-col gap-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display font-bold text-3xl tracking-tight" style={{ color: "#e2e8f0" }}>
              Painel Meteorológico
            </h1>
            <p className="text-sm mt-0.5" style={{ color: "#4a6080" }}>
              {selectedStation?.city ?? "—"} ·{" "}
              {lastUpdate
                ? `Atualizado às ${format(lastUpdate, "HH:mm:ss")}`
                : "Carregando..."}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* Seletor de estação */}
            {stations.length > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: "#142035", border: "1px solid #1e3050" }}>
                <span className="text-xs font-display font-bold uppercase tracking-wider hidden sm:block" style={{ color: "#4a6080" }}>
                  Estação
                </span>
                <span className="text-sm">📡</span>
                <select
                  value={selectedStation?.id ?? ""}
                  onChange={(e) => handleSelectStation(e.target.value)}
                  className="text-sm outline-none bg-transparent"
                  style={{ color: "#e2e8f0" }}
                >
                  {stations.map((s) => (
                    <option key={s.id} value={s.id} style={{ background: "#0f1c2e" }}>
                      {s.name} — {s.city}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {weather && (
              <div
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
                style={{ background: "#142035", border: "1px solid #1e3050" }}
              >
                <span className="text-2xl">{getWeatherIcon(weather.current.weatherCode)}</span>
                <div>
                  <p className="font-data font-bold leading-none" style={{ color: "#e2e8f0" }}>
                    {weather.current.temperature}°C
                  </p>
                  <p className="text-xs" style={{ color: "#4a6080" }}>
                    {getWeatherCondition(weather.current.weatherCode)}
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={handleSync}
              disabled={syncing}
              className="px-4 py-2 rounded-lg text-sm font-display font-bold uppercase tracking-wider transition-all"
              style={{
                background: syncing ? "#142035" : "#f59e0b15",
                border: "1px solid #f59e0b40",
                color: "#f59e0b",
                opacity: syncing ? 0.7 : 1,
              }}
            >
              {syncing ? "⟳ Sincronizando..." : "⟳ Sincronizar"}
            </button>

            {userRole !== "VISITOR" && (
              <button
                onClick={() => setShowModal(true)}
                className="px-4 py-2 rounded-lg text-sm font-display font-bold uppercase tracking-wider transition-all"
                style={{ background: "#f59e0b", color: "#08111e" }}
              >
                + Estação
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b" style={{ borderColor: "#1e3050" }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="px-4 py-2.5 text-sm font-display font-bold uppercase tracking-wider transition-all relative"
              style={{
                color: activeTab === tab.id ? "#f59e0b" : "#4a6080",
                background: "transparent",
              }}
            >
              <span className="hidden md:inline mr-1">{tab.icon}</span>
              {tab.label}
              {activeTab === tab.id && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t"
                  style={{ background: "#f59e0b" }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="flex flex-col items-center gap-3">
              <div
                className="w-10 h-10 rounded-full border-4 border-t-transparent animate-spin"
                style={{ borderColor: "#1e3050", borderTopColor: "#f59e0b" }}
              />
              <p className="font-display font-bold text-sm" style={{ color: "#4a6080" }}>
                Buscando dados meteorológicos...
              </p>
            </div>
          </div>
        ) : !weather ? (
          <div className="flex items-center justify-center h-48">
            <p style={{ color: "#4a6080" }}>Erro ao carregar dados. Tente novamente.</p>
          </div>
        ) : (
          <>
            {/* TAB: INÍCIO */}
            {activeTab === "inicio" && (
              <div className="space-y-4 animate-slide-in">
                <AlertBanner alerts={alerts} />

                {/* Cards de métricas */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <WeatherCard
                    label="Temperatura"
                    value={weather.current.temperature}
                    unit="°C"
                    icon="🌡️"
                    status={tempStatus}
                    sublabel={getWeatherCondition(weather.current.weatherCode)}
                  />
                  <WeatherCard
                    label="Umidade"
                    value={weather.current.humidity}
                    unit="%"
                    icon="💧"
                    status={humidStatus}
                    sublabel="Umidade relativa do ar"
                  />
                  <WeatherCard
                    label="Chuva Acumulada"
                    value={weather.current.precipitation}
                    unit="mm"
                    icon="🌧️"
                    status={rainStatus}
                    sublabel="Precipitação atual"
                  />
                  <WeatherCard
                    label="Vento"
                    value={weather.current.windSpeed}
                    unit="km/h"
                    icon="💨"
                    status="neutral"
                    sublabel="Velocidade do vento"
                  />
                </div>

                {/* Previsão 7 dias */}
                <ForecastStrip days={forecastDays} />

                {/* Condição atual */}
                <div
                  className="rounded-xl p-4 flex items-center gap-4"
                  style={{ background: "#142035", border: "1px solid #1e3050" }}
                >
                  <span className="text-5xl">{getWeatherIcon(weather.current.weatherCode)}</span>
                  <div>
                    <p className="font-display font-bold text-xl" style={{ color: "#e2e8f0" }}>
                      {getWeatherCondition(weather.current.weatherCode)}
                    </p>
                    <p className="text-sm mt-0.5" style={{ color: "#4a6080" }}>
                      {selectedStation?.name ?? selectedStation?.city} · {format(parseISO(weather.current.time), "EEEE, d 'de' MMMM · HH:mm", { locale: ptBR })}
                    </p>
                    <p className="text-sm mt-1" style={{ color: "#64748b" }}>
                      Máx {Math.round(weather.daily.maxTemp[0])}° · Mín {Math.round(weather.daily.minTemp[0])}° · Chuva: {weather.daily.precipProbability[0]}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: TEMPERATURA */}
            {activeTab === "temperatura" && (
              <div className="space-y-4 animate-slide-in">
                <div className="rounded-xl p-4" style={{ background: "#142035", border: "1px solid #1e3050" }}>
                  <div className="flex items-center justify-between mb-4">
                    <p className="font-display font-bold text-sm uppercase tracking-widest" style={{ color: "#4a6080" }}>
                      Histórico — Últimas 24h
                    </p>
                    <span className="font-data text-2xl font-bold" style={{ color: "#f59e0b" }}>
                      {weather.current.temperature}°C
                    </span>
                  </div>
                  <WeatherChart
                    data={tempHistory}
                    type="line"
                    color="#f59e0b"
                    unit="°C"
                    referenceValue={35}
                    referenceLabel="35°C"
                  />
                </div>

                <div className="rounded-xl p-4" style={{ background: "#142035", border: "1px solid #1e3050" }}>
                  <p className="font-display font-bold text-sm uppercase tracking-widest mb-4" style={{ color: "#4a6080" }}>
                    Previsão — Próximas 48h
                  </p>
                  <WeatherChart
                    data={tempForecast}
                    type="line"
                    color="#3b82f6"
                    color2="#f59e0b"
                    unit="°C"
                    referenceValue={35}
                  />
                </div>

                {/* Guia de risco */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Confortável", range: "< 28°C", color: "#10b981" },
                    { label: "Atenção", range: "28–35°C", color: "#f59e0b" },
                    { label: "Crítico", range: "> 35°C", color: "#ef4444" },
                  ].map((r) => (
                    <div
                      key={r.label}
                      className="rounded-lg p-3 text-center"
                      style={{ background: `${r.color}10`, border: `1px solid ${r.color}30` }}
                    >
                      <p className="font-data font-bold text-lg" style={{ color: r.color }}>
                        {r.range}
                      </p>
                      <p className="text-xs font-display font-bold uppercase" style={{ color: r.color }}>
                        {r.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: UMIDADE */}
            {activeTab === "umidade" && (
              <div className="space-y-4 animate-slide-in">
                <div className="rounded-xl p-4" style={{ background: "#142035", border: "1px solid #1e3050" }}>
                  <div className="flex items-center justify-between mb-4">
                    <p className="font-display font-bold text-sm uppercase tracking-widest" style={{ color: "#4a6080" }}>
                      Umidade Relativa — Últimas 24h
                    </p>
                    <span className="font-data text-2xl font-bold" style={{ color: "#3b82f6" }}>
                      {weather.current.humidity}%
                    </span>
                  </div>
                  <WeatherChart
                    data={humidHistory}
                    type="area"
                    color="#3b82f6"
                    unit="%"
                    referenceValue={30}
                  />
                </div>

                <div className="rounded-xl p-4" style={{ background: "#142035", border: "1px solid #1e3050" }}>
                  <p className="font-display font-bold text-sm uppercase tracking-widest mb-4" style={{ color: "#4a6080" }}>
                    Prob. de Chuva — Próximas 48h
                  </p>
                  <WeatherChart
                    data={humidForecast}
                    type="area"
                    color="#60a5fa"
                    unit="%"
                    referenceValue={70}
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Seco / Risco", range: "< 30%", color: "#ef4444" },
                    { label: "Atenção", range: "30–50%", color: "#f59e0b" },
                    { label: "Ideal", range: "> 50%", color: "#10b981" },
                  ].map((r) => (
                    <div
                      key={r.label}
                      className="rounded-lg p-3 text-center"
                      style={{ background: `${r.color}10`, border: `1px solid ${r.color}30` }}
                    >
                      <p className="font-data font-bold text-lg" style={{ color: r.color }}>
                        {r.range}
                      </p>
                      <p className="text-xs font-display font-bold uppercase" style={{ color: r.color }}>
                        {r.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: CHUVAS */}
            {activeTab === "chuvas" && (
              <div className="space-y-4 animate-slide-in">
                <div className="rounded-xl p-4" style={{ background: "#142035", border: "1px solid #1e3050" }}>
                  <div className="flex items-center justify-between mb-4">
                    <p className="font-display font-bold text-sm uppercase tracking-widest" style={{ color: "#4a6080" }}>
                      Volume de Chuvas — 7 Dias
                    </p>
                    <span className="font-data text-2xl font-bold" style={{ color: "#60a5fa" }}>
                      {weather.current.precipitation}mm
                    </span>
                  </div>
                  <WeatherChart
                    data={rainDaily}
                    type="bar"
                    color="#60a5fa"
                    unit="mm"
                    referenceValue={20}
                    referenceLabel="Risco"
                  />
                </div>

                <div className="rounded-xl p-4" style={{ background: "#142035", border: "1px solid #1e3050" }}>
                  <p className="font-display font-bold text-sm uppercase tracking-widest mb-4" style={{ color: "#4a6080" }}>
                    Probabilidade de Chuva — 7 Dias
                  </p>
                  <WeatherChart
                    data={rainProb}
                    type="bar"
                    color="#3b82f6"
                    unit="%"
                    referenceValue={70}
                  />
                </div>

                <div
                  className="rounded-xl p-4"
                  style={{ background: "#142035", border: "1px solid #1e3050" }}
                >
                  <p className="font-display font-bold text-sm uppercase tracking-widest mb-3" style={{ color: "#4a6080" }}>
                    Impacto na Obra
                  </p>
                  <div className="space-y-2 text-sm" style={{ color: "#94a3b8" }}>
                    <p>🟢 <strong style={{ color: "#10b981" }}>0–5mm:</strong> Operações normais. Nenhuma restrição.</p>
                    <p>🟡 <strong style={{ color: "#f59e0b" }}>5–20mm:</strong> Atenção a escavações e movimentação de terra.</p>
                    <p>🔴 <strong style={{ color: "#ef4444" }}>{">"} 20mm:</strong> Suspender concretagem, terraplanagem e transporte de insumos.</p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: ESTAÇÕES */}
            {activeTab === "estacoes" && (
              <div className="space-y-4 animate-slide-in">
                <div className="flex items-center justify-between">
                  <p className="font-display font-bold text-sm uppercase tracking-widest" style={{ color: "#4a6080" }}>
                    {stations.length} estação{stations.length !== 1 ? "ões" : ""} cadastrada{stations.length !== 1 ? "s" : ""}
                  </p>
                  {userRole !== "VISITOR" && (
                    <button
                      onClick={() => setShowModal(true)}
                      className="px-3 py-1.5 rounded-lg text-xs font-display font-bold uppercase tracking-wider"
                      style={{ background: "#f59e0b15", border: "1px solid #f59e0b40", color: "#f59e0b" }}
                    >
                      + Nova Estação
                    </button>
                  )}
                </div>
                <StationsList stations={stationsWithReadings} />
              </div>
            )}
          </>
        )}
      </div>

      {showModal && <NewDeviceModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
