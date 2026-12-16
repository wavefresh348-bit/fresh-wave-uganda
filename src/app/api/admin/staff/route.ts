import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import bcrypt from "bcryptjs";
import { sendCongratsEmail } from "@/lib/mailer";

export async function GET() {
  try {
    const session = await auth();
    if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const staff = await prisma.user.findMany({
      where: { role: { in: ["AGENT", "SUPERVISOR"] } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(staff);
  } catch {
    return NextResponse.json({ message: "Failed to fetch staff" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, email, phone, location, role, photoUrl } = body;

    if (!name || !email || !phone || !location || !role) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ message: "Email already exists" }, { status: 400 });
    }

    // Generate a temporary password
    const tempPassword = Math.random().toString(36).slice(-8);
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    // Generate Staff ID
    const prefix = role === "AGENT" ? "FW-RIDER" : "FW-SUP";
    const count = await prisma.user.count({ where: { role } });
    const staffId = `${prefix}-${String(count + 1).padStart(3, "0")}`;

    // Create the user
    const newStaff = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role,
        location,
        photoUrl,
        staffId,
        ...(role === "AGENT" && {
          agentProfile: {
            create: { vehicle: "Boda Boda" },
          },
        }),
      },
    });

    // Send the congratulatory email
    try {
      await sendCongratsEmail(email, name, role, tempPassword);
    } catch (emailError) {
      console.error("Email failed to send:", emailError);
      // Still return success; the user was created. Admin can share the password manually.
    }

    return NextResponse.json({ message: "Staff created and email sent!", staff: newStaff }, { status: 201 });
  } catch (error: unknown) {
    console.error("Create staff error:", error);
    const message = error instanceof Error ? error.message : "Failed to create staff";
    return NextResponse.json({ message }, { status: 500 });
  }
}