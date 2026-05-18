// src/app/api/devices/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { geocodeCity } from "@/lib/weather";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.email) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 401 });
  }

  try {
    const { name, protocol, city = "São Paulo" } = await req.json();

    const dbUser = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }

    const coords = await geocodeCity(city);

    const newDevice = await prisma.device.create({
      data: {
        name,
        protocol,
        status: true,
        ownerId: dbUser.id,
        city,
        latitude: coords?.latitude,
        longitude: coords?.longitude,
      },
    });

    return NextResponse.json({ message: "Estação registrada!", device: newDevice }, { status: 201 });
  } catch (error) {
    console.error("Erro ao salvar dispositivo:", error);
    return NextResponse.json({ error: "Erro interno ao cadastrar." }, { status: 500 });
  }
}
