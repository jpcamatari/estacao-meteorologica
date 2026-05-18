// src/app/api/weather/route.ts
import { NextRequest, NextResponse } from "next/server";
import { fetchWeather, geocodeCity } from "@/lib/weather";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city") || "São Paulo";
  const latParam = searchParams.get("lat");
  const lonParam = searchParams.get("lon");

  try {
    let latitude: number;
    let longitude: number;

    if (latParam && lonParam) {
      latitude = parseFloat(latParam);
      longitude = parseFloat(lonParam);
    } else {
      const coords = await geocodeCity(city);
      if (!coords) {
        // Fallback to São Paulo
        latitude = -23.5505;
        longitude = -46.6333;
      } else {
        latitude = coords.latitude;
        longitude = coords.longitude;
      }
    }

    const weather = await fetchWeather(latitude, longitude);
    return NextResponse.json({ weather, city, latitude, longitude });
  } catch (error) {
    console.error("Erro ao buscar clima:", error);
    return NextResponse.json({ error: "Erro ao buscar dados meteorológicos" }, { status: 500 });
  }
}
