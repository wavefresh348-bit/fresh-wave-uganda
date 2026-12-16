"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect, use } from "react";

type Product = {
  id: string;
  name: string;
  price: number | string;
  quantity?: number;
  imageUrl: string;
  unit: string;
  category?: string;
  description?: string;
};
import { saveCart, getCart } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params); 
  const { data: session } = useSession();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all products and find the one matching the ID
    fetch(`http://localhost:3000/api/products`)
      .then((res) => res.json())
      .then((products) => {
        const found = products.find((p: Product) => p.id === id);
        setProduct(found);
        setLoading(false);
      });
  }, [id]);

  const handleAddToCart = () => {
    if (!session) {
      router.push("/login");
      return;
    }
    if (!product) return;

    const cart = getCart();
    const existingItem = cart.find((item) => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: 1,
        imageUrl: product.imageUrl,
        unit: product.unit,
      });
    }

    saveCart(cart);
    alert("Added to cart!");
    router.push("/cart");
  };

  if (loading) return <div className="p-8 text-center">Loading product...</div>;
  if (!product) return <div className="p-8 text-center">Product not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md overflow-hidden flex flex-col md:flex-row">
        <div className="relative min-h-75 md:w-1/2">
          <Image src={product.imageUrl} alt={product.name} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        </div>
        <div className="md:w-1/2 p-8 flex flex-col justify-center">
          <span className="text-sm font-semibold text-green-600 mb-2">{product.category}</span>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">{product.name}</h1>
          <p className="text-gray-600 mb-6">{product.description}</p>
          
          <div className="text-3xl font-bold text-gray-900 mb-8">
            UGX {Number(product.price).toLocaleString()} <span className="text-lg text-gray-500 font-normal">/ {product.unit}</span>
          </div>

          <button onClick={handleAddToCart} className="w-full bg-green-700 text-white py-3 rounded font-bold hover:bg-green-800 transition text-lg">
            Add to Cart
          </button>
          {!session && (
            <p className="text-xs text-center text-gray-500 mt-4">You will be asked to login before checking out.</p>
          )}
          <div className="mt-6 text-center">
            <Link href="/" className="text-green-600 hover:underline">← Back to Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}