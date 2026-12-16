import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, password, role } = body;

    if (!email || !password || !name) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ message: "Email already registered" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Create the user AND their specific profile in one transaction
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role,
        // Automatically create the profile based on their role
        ...(role === "FARMER" && {
          farmerProfile: {
            create: {
              farmName: `${name}'s Farm`,
              district: "Kampala", // Default for now
            }
          }
        }),
        ...(role === "TRADER" && {
          traderProfile: {
            create: {
              businessName: `${name}'s Business`,
              market: "Kampala Market",
            }
          }
        }),
        ...(role === "AGENT" && {
          agentProfile: {
            create: {
              vehicle: "Boda Boda",
            }
          }
        })
      },
    });

    return NextResponse.json({ message: "User created successfully", user: { id: user.id, email: user.email } }, { status: 201 });
  } catch (error: unknown) {
    console.error("Register error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ message }, { status: 500 });
  }
}