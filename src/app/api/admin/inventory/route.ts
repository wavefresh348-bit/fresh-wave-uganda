import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET all products
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || !("role" in session.user) || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const products = await prisma.produceListing.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(products);
  } catch {
    return NextResponse.json({ message: "Failed to fetch inventory" }, { status: 500 });
  }
}

// POST: Add a new product
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user || !("role" in session.user) || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, category, price, unit, quantity, description, imageUrl } = body;

    const newProduct = await prisma.produceListing.create({
      data: {
        name,
        category,
        price: parseFloat(price),
        unit,
        quantity: parseInt(quantity) || 100,
        description,
        imageUrl: imageUrl || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500",
        isActive: true,
        stockStatus: "IN_STOCK",
      },
    });

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error("Add product error:", error);
    return NextResponse.json({ message: "Failed to add product" }, { status: 500 });
  }
}

// PATCH: Edit product details OR update stock status
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user || !("role" in session.user) || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { id, ...dataToUpdate } = body;

    // Convert price to float if it's being updated
        if (dataToUpdate.price) {
      dataToUpdate.price = parseFloat(dataToUpdate.price);
    }
    if (dataToUpdate.quantity) {
      dataToUpdate.quantity = parseInt(dataToUpdate.quantity, 10);
    }

    const updated = await prisma.produceListing.update({
      where: { id },
      data: dataToUpdate,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update product error:", error);
    return NextResponse.json({ message: "Failed to update product" }, { status: 500 });
  }
}

// DELETE: Remove a product
export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session?.user || !("role" in session.user) || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ message: "Missing product ID" }, { status: 400 });

    await prisma.produceListing.delete({ where: { id } });

    return NextResponse.json({ message: "Product deleted" });
  } catch (error) {
    console.error("Delete product error:", error);
    return NextResponse.json({ message: "Failed to delete product" }, { status: 500 });
  }
}