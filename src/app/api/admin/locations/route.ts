import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    
    const session = await auth();
    if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const workers = await prisma.user.findMany({
      where: {
        role: { in: ["AGENT", "SUPERVISOR"] },
        latitude: { not: null },
        longitude: { not: null },
      },
      select: {
        id: true,
        name: true,
        role: true,
        phone: true,
        latitude: true,
        longitude: true,
        lastLocationAt: true,
        location: true,
      },
    });

    return NextResponse.json(workers);
  } catch (error) {
    console.error("Fetch locations error:", error);
    return NextResponse.json({ message: "Failed to fetch locations" }, { status: 500 });
  }
}