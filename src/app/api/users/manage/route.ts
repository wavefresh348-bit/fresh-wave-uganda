import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET all users (Admin only)
export async function GET() {
  try {
    const session = await auth();
    if ((session?.user as { role?: string })?.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isSuspended: true,
        createdAt: true,
        agentProfile: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(users);
  } catch {
    return NextResponse.json({ message: "Failed to fetch users" }, { status: 500 });
  }
}

// PATCH to suspend/unsuspend a user
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if ((session?.user as { role?: string })?.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { userId, isSuspended } = body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isSuspended },
    });

    return NextResponse.json(updatedUser);
  } catch {
    return NextResponse.json({ message: "Failed to update user" }, { status: 500 });
  }
}