"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { getCart, saveCart, CartItem, formatUGX } from "@/lib/utils";
import Link from "next/link";

export default function CheckoutPage() {
  const { status } = useSession();
  const router = useRouter();
  const [cart] = useState<CartItem[]>(() => getCart());
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState("Kampala Central");
  const [payment, setPayment] = useState("CASH_ON_DELIVERY");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    
    if (cart.length === 0) {
      router.push("/cart");
    }
  }, [status, router, cart.length]);

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  
  // Dynamic Delivery Fee based on zone
  const getDeliveryFee = () => {
    if (zone === "Kampala Central" || zone === "Nakasero") return 5000;
    if (zone === "Nakawa" || zone === "Wakiso") return 8000;
    return 10000; // Other areas
  };
  
  const deliveryFee = getDeliveryFee();
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart,
        deliveryAddress: `${address} (Phone: ${phone}) - Notes: ${notes}`,
        deliveryZone: zone,
        paymentMethod: payment,
        subtotal,
        deliveryFee,
        total,
      }),
    });

    if (res.ok) {
      saveCart([]); // Clear cart
      router.push("/checkout/success");
    } else {
      alert("Failed to place order. Please try again.");
      setLoading(false);
    }
  };

  if (status === "loading" || cart.length === 0) return <div className="p-8 text-center text-gray-600">Loading checkout...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Link href="/cart" className="text-green-700 hover:underline font-medium">← Back to Cart</Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-2">Secure Checkout</h1>
        </div>
        
        <form onSubmit={handlePlaceOrder} className="flex flex-col lg:flex-row gap-8">
          
          {/* LEFT: Delivery Details */}
          <div className="lg:w-2/3 space-y-6">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center">
                <span className="bg-green-100 text-green-700 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">1</span>
                Delivery Details
              </h2>
              
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number (for rider)</label>
                    <input required type="tel" className="w-full border border-gray-300 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none" placeholder="e.g. 0770123456" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Delivery Zone</label>
                    <select className="w-full border border-gray-300 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white" value={zone} onChange={(e) => setZone(e.target.value)}>
                      <option value="Kampala Central">Kampala Central (5,000 UGX)</option>
                      <option value="Nakasero">Nakasero (5,000 UGX)</option>
                      <option value="Nakawa">Nakawa (8,000 UGX)</option>
                      <option value="Wakiso">Wakiso (8,000 UGX)</option>
                      <option value="Mukono">Mukono (10,000 UGX)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Exact Address</label>
                  <textarea required className="w-full border border-gray-300 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="e.g. Plot 5, Ntinda Road, near Capital Shoppers"></textarea>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Delivery Notes (Optional)</label>
                  <input type="text" className="w-full border border-gray-300 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none" placeholder="e.g. Call me when you reach the gate" value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center">
                <span className="bg-green-100 text-green-700 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">2</span>
                Payment Method
              </h2>
              
              <div className="space-y-3">
                <label className={`flex items-center space-x-4 p-4 border rounded-lg cursor-pointer transition ${payment === "CASH_ON_DELIVERY" ? "border-green-600 bg-green-50 ring-1 ring-green-600" : "border-gray-200 hover:bg-gray-50"}`}>
                  <input type="radio" name="payment" value="CASH_ON_DELIVERY" checked={payment === "CASH_ON_DELIVERY"} onChange={() => setPayment("CASH_ON_DELIVERY")} className="w-5 h-5 text-green-600" />
                  <div>
                    <span className="block font-bold text-gray-900">Cash on Delivery</span>
                    <span className="block text-sm text-gray-500">Pay the rider when your order arrives.</span>
                  </div>
                </label>

                <label className={`flex items-center space-x-4 p-4 border rounded-lg cursor-pointer transition ${payment === "MOMO" ? "border-green-600 bg-green-50 ring-1 ring-green-600" : "border-gray-200 hover:bg-gray-50"}`}>
                  <input type="radio" name="payment" value="MOMO" checked={payment === "MOMO"} onChange={() => setPayment("MOMO")} className="w-5 h-5 text-green-600" />
                  <div>
                    <span className="block font-bold text-gray-900">Mobile Money (MTN / Airtel)</span>
                    <span className="block text-sm text-gray-500">You will receive a prompt on your phone to approve.</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* RIGHT: Order Summary */}
          <div className="lg:w-1/3">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-24">
              <h2 className="text-xl font-bold mb-4 text-gray-800 border-b pb-3">Order Summary</h2>
              
              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-2">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm items-center">
                    <div className="flex items-center space-x-2">
                       <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-bold">{item.quantity}x</span>
                       <span className="text-gray-700 font-medium truncate w-32">{item.name}</span>
                    </div>
                    <span className="font-bold text-gray-900">{formatUGX(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm mb-4 border-t pt-4">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatUGX(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span>{formatUGX(deliveryFee)}</span>
                </div>
              </div>

              <div className="flex justify-between font-extrabold text-xl border-t pt-4 mb-6">
                <span>Total</span>
                <span className="text-green-700">{formatUGX(total)}</span>
              </div>

              <button type="submit" disabled={loading} className="w-full bg-green-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-green-700 transition shadow-md disabled:bg-green-400">
                {loading ? "Processing..." : "Confirm Order"}
              </button>
              
              <p className="text-xs text-center text-gray-500 mt-4 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Secure Checkout
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}