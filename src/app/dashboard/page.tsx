"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatUGX } from "@/lib/utils";

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=2000&auto=format&fit=crop", 
  "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?q=80&w=2000&auto=format&fit=crop", 
  "https://images.unsplash.com/photo-1518843875459-f738682238a6?q=80&w=2000&auto=format&fit=crop", 
  "https://images.unsplash.com/photo-1601648764658-cf37e8c89b70?q=80&w=2000&auto=format&fit=crop", 
];

interface Product {
  id: string | number;
  name: string;
  description?: string;
  category: string;
  price: number | string;
  unit: string;
  imageUrl?: string;
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK";
}

export default function Home() {
  const router = useRouter();
  const [currentImage, setCurrentImage] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Slideshow Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000); 
    return () => clearInterval(timer);
  }, []);

  // Fetch products for the store
  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/products?search=${encodeURIComponent(search)}`);
    }
  };

  // Filter products by category
  const filteredProducts = activeCategory === "All" 
    ? products 
    : products.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HERO SECTION WITH SLIDESHOW */}
      <div className="relative h-150 w-full overflow-hidden">
        {HERO_IMAGES.map((img, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentImage ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={img}
              alt="Fresh Produce"
              fill
              sizes="100vw"
              unoptimized
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/50"></div>
          </div>
        ))}

        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight drop-shadow-lg">
            Fresh From the Farm <br className="hidden md:block" /> to Your Doorstep
          </h1>
          <p className="text-lg md:text-2xl text-gray-100 mb-10 max-w-2xl drop-shadow-md">
            Buy fresh vegetables, fruits, and raw foodstuffs directly from Fresh Wave Uganda.
          </p>

          <form onSubmit={handleSearch} className="w-full max-w-2xl flex bg-white rounded-full overflow-hidden shadow-2xl">
            <input
              type="text"
              placeholder="Search for tomatoes, matooke, onions..."
              className="grow px-6 py-4 text-gray-900 outline-none text-lg"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="bg-green-600 text-white px-8 py-4 font-bold text-lg hover:bg-green-700 transition">
              Search
            </button>
          </form>
          
          <div className="mt-8 flex space-x-4">
            <Link href="/register" className="bg-white text-green-800 font-bold py-3 px-8 rounded-full hover:bg-green-50 transition shadow-lg">
              Create Account
            </Link>
            <Link href="/login" className="bg-transparent border-2 border-white text-white font-bold py-3 px-8 rounded-full hover:bg-white hover:text-green-800 transition">
              Login to Buy
            </Link>
          </div>
        </div>

        <div className="absolute bottom-6 left-0 right-0 z-10 flex justify-center space-x-3">
          {HERO_IMAGES.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImage(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentImage ? "bg-white scale-125" : "bg-white/50 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </div>

      {/* PRODUCTS SECTION */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Available Today</h2>
            <p className="text-gray-500 mt-2">Freshly harvested from local farmers</p>
          </div>
          <Link href="/products" className="text-green-700 font-semibold hover:underline hidden md:block">
            View All →
          </Link>
        </div>

        {/* Category Tabs */}
        <div className="flex overflow-x-auto space-x-3 pb-4 mb-6">
          {["All", "Vegetables", "Fruits", "Foodstuff", "Grains"].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-full whitespace-nowrap font-medium transition ${
                activeCategory === cat
                  ? "bg-green-600 text-white shadow-md"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading fresh produce...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center text-gray-500 py-12 bg-white rounded-lg shadow-sm">
            No products available in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.slice(0, 8).map((product) => (
              <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col group">
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={product.imageUrl || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500"}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    unoptimized
                    className={`w-full h-full object-cover ${
                      product.stockStatus === "OUT_OF_STOCK" 
                        ? "opacity-50 grayscale" 
                        : "group-hover:scale-105 transition-transform duration-300"
                    }`} 
                  />
                  
                  {/* Out of Stock Badge */}
                  {product.stockStatus === "OUT_OF_STOCK" && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="bg-red-600 text-white px-4 py-2 rounded-full font-bold shadow-lg transform -rotate-12">
                        OUT OF STOCK
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3 left-3">
                    <span className="bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                      {product.category}
                    </span>
                  </div>
                </div>
                <div className="p-5 flex flex-col grow">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{product.name}</h3>
                  <p className="text-gray-500 text-sm mb-3 grow line-clamp-2">{product.description}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <div>
                      <span className="text-xl font-extrabold text-gray-900">{formatUGX(Number(product.price))}</span>
                      <span className="text-sm text-gray-500"> / {product.unit}</span>
                    </div>
                    <Link href={`/products/${product.id}`} className={`p-2 rounded-full transition ${
                      product.stockStatus === "OUT_OF_STOCK" 
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                        : "bg-green-50 text-green-700 hover:bg-green-600 hover:text-white"
                    }`}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="mt-8 text-center md:hidden">
          <Link href="/products" className="inline-block bg-green-700 text-white font-bold py-3 px-8 rounded-full">
            View All Products
          </Link>
        </div>
      </div>

      {/* WHY CHOOSE US SECTION */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Why Choose Fresh Wave Uganda?</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">100% Fresh</h3>
              <p className="text-gray-600">Directly from farms in Wakiso, Mukono, and Kampala markets.</p>
            </div>
            <div className="p-6">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Fast Delivery</h3>
              <p className="text-gray-600">We handle all deliveries using our verified boda boda agents.</p>
            </div>
            <div className="p-6">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Secure Payments</h3>
              <p className="text-gray-600">Pay with Mobile Money or Cash on Delivery safely.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}