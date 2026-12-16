import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET all products (for the homepage)
export async function GET() {
  try {
    const products = await prisma.produceListing.findMany({
      where: { isActive: true },
      include: {
        farmer: true,
        trader: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ message: "Failed to fetch products" }, { status: 500 });
  }
}

// POST a new product (for Farmers and Traders)
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, category, price, unit, quantity, description, imageUrl } = body;

    const { role: userRole, id: userId } = session.user as typeof session.user & {
      role: string;
      id: string;
    };

    // Link the product to the logged-in Farmer or Trader
    let farmerId = null;
    let traderId = null;

    if (userRole === "FARMER") {
      const farmer = await prisma.farmerProfile.findUnique({ where: { userId } });
      if (!farmer) return NextResponse.json({ message: "Farmer profile not found" }, { status: 404 });
      farmerId = farmer.id;
    } else if (userRole === "TRADER") {
      const trader = await prisma.traderProfile.findUnique({ where: { userId } });
      if (!trader) return NextResponse.json({ message: "Trader profile not found" }, { status: 404 });
      traderId = trader.id;
    } else {
      return NextResponse.json({ message: "Only farmers and traders can add products" }, { status: 403 });
    }
        if (userRole === "FARMER") {
      const farmer = await prisma.farmerProfile.findUnique({ where: { userId } });
      if (!farmer) return NextResponse.json({ message: "Farmer profile not found" }, { status: 404 });
      
      // NEW: Check subscription status
      if (farmer.subscriptionStatus !== "ACTIVE") {
        return NextResponse.json({ message: "You must have an active subscription to list produce." }, { status: 403 });
      }
      
      farmerId = farmer.id;
    }

    const newProduct = await prisma.produceListing.create({
      data: {
        name,
        category,
        price: parseFloat(price),
        unit,
        quantity: parseInt(quantity),
        description,
        imageUrl: imageUrl || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500",
        isWholesale: userRole === "FARMER", // Farmers default to wholesale
        farmerId,
        traderId,
      },
    });

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json({ message: "Failed to create product" }, { status: 500 });
  }
}