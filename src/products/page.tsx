"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { formatUGX } from "@/lib/utils";

type Product = {
  id: string | number;
  name: string;
  category: string;
  imageUrl: string;
  price: string | number;
};

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("search")?.toLowerCase() || "";
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data: Product[]) => {
        // Filter products based on search query
        const filtered = data.filter((p: Product) => 
          p.name.toLowerCase().includes(query) || 
          p.category.toLowerCase().includes(query)
        );
        setProducts(filtered);
        setLoading(false);
      });
  }, [query]);

  if (loading) return <div className="p-12 text-center text-gray-500">Searching...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Search Results for &ldquo;{query}&rdquo;
        </h1>
        <p className="text-gray-500 mt-2">{products.length} items found</p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <p className="text-xl text-gray-600">No products found matching your search.</p>
          <Link href="/" className="inline-block mt-4 text-green-700 font-bold hover:underline">← Back to Home</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col">
              <div className="relative w-full h-56">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5 flex flex-col grow">
                <span className="text-xs font-bold text-green-600 mb-1">{product.category}</span>
                <h3 className="text-lg font-bold text-gray-900 mb-1">{product.name}</h3>
                <div className="flex items-center justify-between mt-auto pt-4">
                  <span className="text-xl font-extrabold text-gray-900">{formatUGX(Number(product.price))}</span>
                  <Link href={`/products/${product.id}`} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-700">
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
      <SearchResults />
    </Suspense>
  );
}