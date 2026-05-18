// src/app/api/devices/[id]/toggle/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 401 });
  }

  const { id } = await params;

  try {
    const device = await prisma.device.findUnique({ where: { id } });
    if (!device) {
      return NextResponse.json({ error: "Estação não encontrada." }, { status: 404 });
    }

    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!dbUser) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }

    const updated = await prisma.device.update({
      where: { id },
      data: { status: !device.status },
    });

    await prisma.log.create({
      data: {
        action: updated.status ? `Estação "${device.name}" ativada` : `Estação "${device.name}" desativada`,
        deviceId: id,
        userId: dbUser.id,
      },
    });

    return NextResponse.json({ device: updated });
  } catch (error) {
    console.error("Erro ao alternar status:", error);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
