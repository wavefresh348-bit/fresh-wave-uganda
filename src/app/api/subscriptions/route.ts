import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = session.user as typeof session.user & { id: string; role: string };
    const userId = user.id;
    const role = user.role;

    if (role !== "FARMER") {
      return NextResponse.json({ message: "Only farmers need a subscription" }, { status: 403 });
    }

    const body = await req.json();
    const { plan } = body; // "MONTHLY" or "ANNUAL"

    // Calculate expiry date
    const now = new Date();
    const expiry = new Date();
    if (plan === "MONTHLY") expiry.setMonth(now.getMonth() + 1);
    if (plan === "ANNUAL") expiry.setFullYear(now.getFullYear() + 1);

    // Update the Farmer Profile
    const updatedProfile = await prisma.farmerProfile.update({
      where: { userId },
      data: {
        subscriptionStatus: "ACTIVE",
        subscriptionPlan: plan,
        subscriptionExpiresAt: expiry,
        verified: true, // Auto-verify them once they pay
      },
    });

    return NextResponse.json({ message: "Subscription activated", profile: updatedProfile });
  } catch (error) {
    console.error("Subscription error:", error);
    return NextResponse.json({ message: "Failed to activate subscription" }, { status: 500 });
  }
}