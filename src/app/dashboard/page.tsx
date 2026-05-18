// src/app/dashboard/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  let devices;

  if (session.user.role === "ADMIN") {
    devices = await prisma.device.findMany({
      include: {
        readings: { orderBy: { timestamp: "desc" }, take: 1 },
      },
    });
  } else if (session.user.role === "USER") {
    devices = await prisma.device.findMany({
      where: {
        OR: [
          { ownerId: session.user.id },
          { owner: { parentId: session.user.id } },
        ],
      },
      include: {
        readings: { orderBy: { timestamp: "desc" }, take: 1 },
      },
    });
  } else {
    const visitor = await prisma.user.findUnique({ where: { id: session.user.id } });
    devices = visitor?.parentId
      ? await prisma.device.findMany({
          where: { ownerId: visitor.parentId },
          include: {
            readings: { orderBy: { timestamp: "desc" }, take: 1 },
          },
        })
      : [];
  }

  const stations = devices.map((d) => ({
    id: d.id,
    name: d.name,
    city: d.city,
    protocol: d.protocol,
    status: d.status,
    latitude: d.latitude,
    longitude: d.longitude,
    lastReading: d.readings[0]
      ? {
          temperature: d.readings[0].temperature,
          humidity: d.readings[0].humidity,
          timestamp: d.readings[0].timestamp.toISOString(),
        }
      : null,
  }));

  return <DashboardClient stations={stations} userRole={session.user.role} />;
}
