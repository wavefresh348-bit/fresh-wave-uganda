import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import * as dotenv from "dotenv";

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Clearing old products...");
  await prisma.produceListing.deleteMany({});

  const products = [
    // VEGETABLES
    { name: "Fresh Tomatoes", category: "Vegetables", price: 5000, unit: "kg", imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500", description: "Juicy red tomatoes from Wakiso." },
    { name: "Red Onions", category: "Vegetables", price: 4000, unit: "kg", imageUrl: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=500", description: "High quality red onions." },
    { name: "Cabbage", category: "Vegetables", price: 3000, unit: "head", imageUrl: "https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=500", description: "Fresh green cabbage." },
    { name: "Carrots", category: "Vegetables", price: 3500, unit: "kg", imageUrl: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=500", description: "Crunchy orange carrots." },
    { name: "Green Pepper", category: "Vegetables", price: 6000, unit: "kg", imageUrl: "https://images.unsplash.com/photo-1563565152-8e8b8c1e04a4?w=500", description: "Fresh green bell peppers." },
    { name: "Nakati (Greens)", category: "Vegetables", price: 2000, unit: "bunch", imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500", description: "Fresh local greens." },
    
    // FRUITS
    { name: "Sweet Bananas (Ndiizi)", category: "Fruits", price: 8000, unit: "bunch", imageUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500", description: "Sweet ripe bananas." },
    { name: "Mangoes", category: "Fruits", price: 10000, unit: "basket", imageUrl: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500", description: "Sweet juicy mangoes." },
    { name: "Pineapple", category: "Fruits", price: 5000, unit: "piece", imageUrl: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=500", description: "Ripe sweet pineapple." },
    { name: "Watermelon", category: "Fruits", price: 12000, unit: "piece", imageUrl: "https://images.unsplash.com/photo-1587049352847-4d4b1a24c4f1?w=500", description: "Large fresh watermelon." },
    
    // FOODSTUFFS & GRAINS
    { name: "Matooke", category: "Foodstuff", price: 15000, unit: "bunch", imageUrl: "https://images.unsplash.com/photo-1601648764658-cf37e8c89b70?w=500", description: "Fresh green matooke." },
    { name: "Irish Potatoes", category: "Foodstuff", price: 7000, unit: "kg", imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500", description: "Clean Irish potatoes." },
    { name: "Rice (Super)", category: "Grains", price: 18000, unit: "kg", imageUrl: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500", description: "Premium super rice." },
    { name: "Beans (Nambale)", category: "Grains", price: 6000, unit: "kg", imageUrl: "https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=500", description: "High-quality Nambale beans." },
    { name: "Maize Flour", category: "Grains", price: 4500, unit: "kg", imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500", description: "Fine maize flour for posho." },
  ];

  console.log("Adding new products...");
  for (const p of products) {
    await prisma.produceListing.create({
      data: {
        ...p,
        quantity: 100, // Default stock
        stockStatus: "IN_STOCK",
        isActive: true,
        isWholesale: false,
      }
    });
  }
  console.log("Supermarket seeded successfully!");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());