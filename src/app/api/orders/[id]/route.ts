import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const userRole = (session.user as { role?: string }).role;
    if (!userRole || !["ADMIN", "SUPPORT", "AGENT"].includes(userRole)) {
      return NextResponse.json({ message: "Unauthorized to update orders" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, agentId } = body;

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status,
        ...(agentId && { agentId }),
      },
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Update order error:", error);
    return NextResponse.json({ message: "Failed to update order" }, { status: 500 });
  }
}