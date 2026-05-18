// src/app/api/weather/sync/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { fetchWeather, geocodeCity } from "@/lib/weather";

export async function GET() {
  try {
    const devices = await prisma.device.findMany({ where: { status: true } });

    if (devices.length === 0) {
      return NextResponse.json({ message: "Nenhuma estação ativa para sincronizar." });
    }

    const results = [];

    for (const device of devices) {
      let latitude = device.latitude;
      let longitude = device.longitude;

      if (!latitude || !longitude) {
        const coords = await geocodeCity(device.city);
        if (coords) {
          latitude = coords.latitude;
          longitude = coords.longitude;
          await prisma.device.update({
            where: { id: device.id },
            data: { latitude, longitude },
          });
        } else {
          latitude = -23.5505;
          longitude = -46.6333;
        }
      }

      const weather = await fetchWeather(latitude, longitude);

      await prisma.sensorReading.create({
        data: {
          deviceId: device.id,
          temperature: weather.current.temperature,
          humidity: weather.current.humidity,
          rainfall: weather.current.precipitation,
          windSpeed: weather.current.windSpeed,
        },
      });

      results.push({ device: device.name, city: device.city, temperature: weather.current.temperature });
    }

    return NextResponse.json({ message: "Sincronização concluída.", results });
  } catch (error) {
    console.error("Erro na sincronização:", error);
    return NextResponse.json({ error: "Erro na sincronização" }, { status: 500 });
  }
}
