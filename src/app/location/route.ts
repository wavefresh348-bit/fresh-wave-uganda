import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { latitude, longitude } = body;
    const userId = session.user.id;

    await prisma.user.update({
      where: { id: userId },
      data: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        lastLocationAt: new Date(),
      },
    });

    return NextResponse.json({ message: "Location updated" });
  } catch (error) {
    console.error("Location update error:", error);
    return NextResponse.json({ message: "Failed to update location" }, { status: 500 });
  }
}