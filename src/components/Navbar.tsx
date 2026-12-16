"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { getCart } from "@/lib/utils";
import { useEffect, useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const updateCart = () => setCartCount(getCart().length);
    updateCart();
    window.addEventListener("cartUpdated", updateCart);
    return () => window.removeEventListener("cartUpdated", updateCart);
  }, []);

  // Hide navbar on dashboards to keep them clean
  if (pathname?.startsWith("/dashboard")) return null;

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-green-700 tracking-tight">
          Fresh Wave
        </Link>
        
        <div className="flex items-center space-x-6">
          <Link href="/" className="text-gray-600 hover:text-green-700 font-medium">Shop</Link>
          <Link href="/cart" className="text-gray-600 hover:text-green-700 font-medium relative">
            Cart
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {session ? (
            <div className="flex items-center space-x-4 border-l pl-6">
              <Link href="/dashboard" className="text-sm font-semibold text-green-700 bg-green-50 px-3 py-1 rounded">
                Dashboard
              </Link>
              <button onClick={() => signOut({ callbackUrl: '/' })} className="text-sm text-gray-500 hover:text-red-600">
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-4 border-l pl-6">
              <Link href="/login" className="text-gray-600 hover:text-green-700 font-medium">Login</Link>
              <Link href="/register" className="bg-green-700 text-white px-4 py-2 rounded hover:bg-green-800 transition">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}