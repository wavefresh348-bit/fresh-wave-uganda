"use client";
import { useState } from "react";
import { getCart, saveCart, CartItem } from "@/lib/utils";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function CartPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>(() => getCart());

  const updateQuantity = (id: string, newQty: number) => {
    if (newQty < 1) return;
    const updated = cart.map((item) => 
      item.id === id ? { ...item, quantity: newQty } : item
    );
    setCart(updated);
    saveCart(updated);
  };

  const removeItem = (id: string) => {
    const updated = cart.filter((item) => item.id !== id);
    setCart(updated);
    saveCart(updated);
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const deliveryFee = 5000; // Flat fee for now
  const total = subtotal + (cart.length > 0 ? deliveryFee : 0);

    const handleCheckout = () => {
    if (!session) {
      router.push("/login");
      return;
    }
    router.push("/checkout"); // <-- Send to the new page
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h1>
        <Link href="/" className="bg-green-700 text-white px-6 py-2 rounded hover:bg-green-800">
          Go Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Your Cart</h1>
        
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center border-b p-4 last:border-b-0">
              <Image
                src={item.imageUrl}
                alt={item.name}
                width={80}
                height={80}
                className="object-cover rounded"
              />
              
              <div className="flex-1 ml-4">
                <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
                <p className="text-gray-500 text-sm">UGX {item.price.toLocaleString()} / {item.unit}</p>
              </div>

              <div className="flex items-center space-x-2">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-2 py-1 border rounded hover:bg-gray-100">-</button>
                <span className="w-8 text-center font-medium">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-2 py-1 border rounded hover:bg-gray-100">+</button>
              </div>

              <div className="w-24 text-right font-bold text-gray-800">
                UGX {(item.price * item.quantity).toLocaleString()}
              </div>

              <button onClick={() => removeItem(item.id)} className="ml-6 text-red-500 hover:text-red-700 font-medium text-sm">
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between mb-2">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium">UGX {subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between mb-4">
            <span className="text-gray-600">Delivery Fee</span>
            <span className="font-medium">UGX {deliveryFee.toLocaleString()}</span>
          </div>
          <div className="flex justify-between border-t pt-4 mb-6">
            <span className="text-xl font-bold">Total</span>
            <span className="text-xl font-bold text-green-700">UGX {total.toLocaleString()}</span>
          </div>

          <button onClick={handleCheckout} className="w-full bg-green-700 text-white py-3 rounded font-bold hover:bg-green-800 transition text-lg">
            Proceed to Checkout
          </button>
          
          <div className="text-center mt-4">
            <Link href="/" className="text-green-600 hover:underline">← Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}