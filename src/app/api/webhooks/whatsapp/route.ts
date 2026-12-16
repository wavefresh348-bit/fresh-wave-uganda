import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    // 1. Get the incoming message data (This is standard Twilio/WhatsApp format)
    const body = await req.json();
    
    // Extract sender phone and message text
    // If testing manually, we will accept { phone: "07...", message: "Tomatoes 5000" }
    const phone = body.phone;
    const message = body.message;

    if (!phone || !message) {
      return NextResponse.json({ error: "Missing phone or message" }, { status: 400 });
    }

    // 2. Format the message: "Tomatoes 5000"
    const parts = message.trim().split(" ");
    if (parts.length < 2) {
      return NextResponse.json({ 
        reply: "Invalid format. Please send: [Produce Name] [Price]. Example: Tomatoes 5000" 
      });
    }

    const produceName = parts[0];
    const priceStr = parts[1];

    const price = parseFloat(priceStr);
    if (isNaN(price)) {
      return NextResponse.json({ 
        reply: "Invalid price. Please send numbers only. Example: Tomatoes 5000" 
      });
    }

    // 3. Find the farmer by their phone number
    const farmer = await prisma.farmerProfile.findFirst({
      where: { user: { phone: phone } },
      include: { user: true }
    });

    if (!farmer) {
      return NextResponse.json({ 
        reply: "Your phone number is not registered on Fresh Wave. Please register on the website first." 
      });
    }

    // 4. Check if their subscription is active
    if (farmer.subscriptionStatus !== "ACTIVE") {
      return NextResponse.json({ 
        reply: "Your subscription has expired. Please renew on the website to add produce." 
      });
    }

    // 5. Create the product in the database
    await prisma.produceListing.create({
      data: {
        name: produceName,
        category: "Vegetables", // Default category for SMS
        price: price,
        unit: "kg", // Default unit for SMS
        quantity: 50, // Default quantity for SMS
        description: `Listed via WhatsApp by ${farmer.user.name}`,
        imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500", // Default image
        farmerId: farmer.id,
        isWholesale: true,
      }
    });

    // 6. Reply to the farmer
    return NextResponse.json({ 
      reply: `Success! ${produceName} has been listed on Fresh Wave for UGX ${price}.` 
    });

  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}