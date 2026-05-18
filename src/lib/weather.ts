// src/lib/weather.ts
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export async function geocodeCity(city: string): Promise<{ latitude: number; longitude: number } | null> {
  try {
    const url = `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;
    const res = await fetch(url);
    const data = await res.json();
    if (!data.results?.length) return null;
    return { latitude: data.results[0].latitude, longitude: data.results[0].longitude };
  } catch {
    return null;
  }
}

export interface WeatherCurrent {
  temperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  weatherCode: number;
  time: string;
}

export interface WeatherHourly {
  time: string[];
  temperature: number[];
  humidity: number[];
  precipProbability: number[];
}

export interface WeatherDaily {
  time: string[];
  maxTemp: number[];
  minTemp: number[];
  precipSum: number[];
  precipProbability: number[];
  weatherCode: number[];
}

export interface WeatherData {
  current: WeatherCurrent;
  hourly: WeatherHourly;
  daily: WeatherDaily;
}

export async function fetchWeather(latitude: number, longitude: number): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code",
    hourly: "temperature_2m,relative_humidity_2m,precipitation_probability",
    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code",
    timezone: "America/Sao_Paulo",
    forecast_days: "7",
    past_days: "1",
  });

  const res = await fetch(`${FORECAST_URL}?${params}`);
  if (!res.ok) throw new Error("Falha ao buscar dados meteorológicos");
  const data = await res.json();

  return {
    current: {
      temperature: Math.round(data.current.temperature_2m * 10) / 10,
      humidity: data.current.relative_humidity_2m,
      precipitation: data.current.precipitation,
      windSpeed: Math.round(data.current.wind_speed_10m * 10) / 10,
      weatherCode: data.current.weather_code,
      time: data.current.time,
    },
    hourly: {
      time: data.hourly.time,
      temperature: data.hourly.temperature_2m,
      humidity: data.hourly.relative_humidity_2m,
      precipProbability: data.hourly.precipitation_probability,
    },
    daily: {
      time: data.daily.time,
      maxTemp: data.daily.temperature_2m_max,
      minTemp: data.daily.temperature_2m_min,
      precipSum: data.daily.precipitation_sum,
      precipProbability: data.daily.precipitation_probability_max,
      weatherCode: data.daily.weather_code,
    },
  };
}

export function getWeatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 55) return "🌦️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌦️";
  if (code <= 99) return "⛈️";
  return "🌤️";
}

export function getWeatherCondition(code: number): string {
  if (code === 0) return "Céu limpo";
  if (code <= 3) return "Parcialmente nublado";
  if (code <= 48) return "Neblina";
  if (code <= 55) return "Garoa";
  if (code <= 67) return "Chuva";
  if (code <= 77) return "Neve";
  if (code <= 82) return "Pancadas de chuva";
  if (code <= 99) return "Tempestade";
  return "Variável";
}

export function checkAlerts(current: WeatherCurrent, precipProbabilityNext: number) {
  const alerts: { type: string; message: string; severity: "warning" | "danger" }[] = [];

  if (current.temperature > 35) {
    alerts.push({
      type: "HIGH_TEMPERATURE",
      message: `Temperatura crítica: ${current.temperature}°C — Providenciar hidratação e pausas obrigatórias`,
      severity: "danger",
    });
  }
  if (current.humidity < 30) {
    alerts.push({
      type: "LOW_HUMIDITY",
      message: `Umidade baixa: ${current.humidity}% — Risco de desidratação para trabalhadores`,
      severity: "warning",
    });
  }
  if (precipProbabilityNext > 70) {
    alerts.push({
      type: "RAIN_FORECAST",
      message: `Chuva prevista: ${precipProbabilityNext}% de probabilidade — Planejar atividades cobertas`,
      severity: "warning",
    });
  }
  if (current.precipitation > 20) {
    alerts.push({
      type: "HEAVY_RAIN",
      message: `Chuva intensa: ${current.precipitation}mm — Suspender concretagem e escavações`,
      severity: "danger",
    });
  }

  return alerts;
}
