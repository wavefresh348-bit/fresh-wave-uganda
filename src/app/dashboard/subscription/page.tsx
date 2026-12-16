"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatUGX } from "@/lib/utils";

export default function SubscriptionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (plan: "MONTHLY" | "ANNUAL") => {
    setLoading(true);
    const res = await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });

    if (res.ok) {
      alert(`Successfully subscribed to the ${plan} plan!`);
      router.push("/dashboard/farmer");
    } else {
      alert("Subscription failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 mt-10">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900">Farmer Subscriptions</h1>
        <p className="text-gray-600 mt-2">Choose a plan to start selling your fresh produce on Fresh Wave.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Monthly Plan */}
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 flex flex-col items-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Monthly</h2>
          <p className="text-4xl font-extrabold text-green-700 mb-6">{formatUGX(25000)}<span className="text-lg text-gray-500 font-normal">/mo</span></p>
          <ul className="text-gray-600 mb-8 space-y-3 w-full">
            <li className="flex items-center">✓ List unlimited produce</li>
            <li className="flex items-center">✓ Direct WhatsApp alerts</li>
            <li className="flex items-center">✓ Verified Farmer Badge</li>
          </ul>
          <button 
            onClick={() => handleSubscribe("MONTHLY")} 
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 rounded font-bold hover:bg-green-700 transition"
          >
            {loading ? "Processing..." : "Pay with Mobile Money"}
          </button>
        </div>

        {/* Annual Plan */}
        <div className="bg-green-900 p-8 rounded-xl shadow-lg border border-green-800 flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full">SAVE 20%</div>
          <h2 className="text-2xl font-bold text-white mb-2">Annual</h2>
          <p className="text-4xl font-extrabold text-white mb-6">{formatUGX(240000)}<span className="text-lg text-green-300 font-normal">/yr</span></p>
          <ul className="text-green-100 mb-8 space-y-3 w-full">
            <li className="flex items-center">✓ Everything in Monthly</li>
            <li className="flex items-center">✓ Priority support</li>
            <li className="flex items-center">✓ Featured on Homepage</li>
          </ul>
          <button 
            onClick={() => handleSubscribe("ANNUAL")} 
            disabled={loading}
            className="w-full bg-yellow-400 text-yellow-900 py-3 rounded font-bold hover:bg-yellow-300 transition"
          >
            {loading ? "Processing..." : "Pay with Mobile Money"}
          </button>
        </div>
      </div>
    </div>
  );
}