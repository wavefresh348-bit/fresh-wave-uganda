import { NextResponse } from "next/server";
import type { PaymentMethod } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { generateOrderNumber } from "@/lib/utils";

interface SessionUser {
  id: string;
  role?: string;
}

interface OrderItemRequest {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      items,
      deliveryAddress,
      deliveryZone,
      paymentMethod,
      subtotal,
      deliveryFee,
      total,
    } = body as {
      items: OrderItemRequest[];
      deliveryAddress: string;
      deliveryZone: string;
      paymentMethod: PaymentMethod;
      subtotal: number;
      deliveryFee: number;
      total: number;
    };

    const customerId = (session.user as SessionUser).id;

    // Calculate Fresh Wave Commission (10% of subtotal)
    const commissionRate = 0.10;
    const commission = subtotal * commissionRate;

    // Create the order in the database
    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        type: "RETAIL",
        status: "PENDING",
        paymentMethod,
        paymentStatus: "UNPAID",
        subtotal,
        deliveryFee,
        commission, // Save the calculated commission
        total,
        deliveryZone,
        deliveryAddress,
        customerId,
        items: {
          create: items.map((item: OrderItemRequest) => ({
            listingId: item.id,
            listingName: item.name,
            unitPrice: item.price,
            quantity: item.quantity,
            lineTotal: item.price * item.quantity,
          })),
        },
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("Order error:", error);
    return NextResponse.json({ message: "Failed to create order" }, { status: 500 });
  }
}
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = session.user as SessionUser;
    const userRole = user.role;
    const userId = user.id;

    let orders;
    if (userRole === "ADMIN" || userRole === "SUPPORT") {
      orders = await prisma.order.findMany({
        include: { 
          customer: true, 
          items: true,
          agent: true // <-- Include the assigned rider
        },
        orderBy: { createdAt: "desc" },
      });
    } else {
      orders = await prisma.order.findMany({
        where: { customerId: userId },
        include: { items: true, agent: true },
        orderBy: { createdAt: "desc" },
      });
    }

    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ message: "Failed to fetch orders" }, { status: 500 });
  }
}