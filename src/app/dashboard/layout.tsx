"use client";
import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Dashboard Top Bar */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/dashboard" className="text-xl font-bold text-green-800">
            Fresh Wave <span className="text-sm font-normal text-gray-500">Dashboard</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Link href="/" className="text-sm font-medium text-gray-600 hover:text-green-700">
              Back to Shop
            </Link>
            <span className="text-sm text-gray-300">|</span>
            <span className="text-sm font-medium text-gray-700">{session?.user?.name}</span>
            <button 
              onClick={() => signOut({ callbackUrl: '/' })} 
              className="text-sm bg-red-50 text-red-600 px-3 py-1.5 rounded hover:bg-red-100 font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <main>{children}</main>
    </div>
  );
}