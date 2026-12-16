import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    // Only admins can fetch the list of all agents
    if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const agents = await prisma.user.findMany({
      where: { role: "AGENT" },
      select: { id: true, name: true, phone: true },
    });

    return NextResponse.json(agents);
  } catch {
    return NextResponse.json({ message: "Failed to fetch agents" }, { status: 500 });
  }
}