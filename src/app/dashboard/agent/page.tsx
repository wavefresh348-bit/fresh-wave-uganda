"use client";
import { useState, useEffect } from "react";
import { formatUGX } from "@/lib/utils";
import Link from "next/link";

interface AgentOrderItem {
  id: string;
  quantity: number;
  listingName: string;
}

interface AgentOrder {
  id: string;
  orderNumber: string;
  customer: {
    name: string;
    phone: string;
  };
  deliveryAddress: string;
  deliveryZone: string;
  status: "ASSIGNED" | "PICKED_UP" | "DELIVERED";
  total: string | number;
  items: AgentOrderItem[];
}
export default function AgentDashboard() {
  const [orders, setOrders] = useState<AgentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [tracking, setTracking] = useState(false);

  const startTracking = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setTracking(true);

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await fetch("/api/location", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ latitude, longitude }),
        });
      },
      (error) => {
        console.error("GPS error:", error);
        alert("Please allow location access to track your position");
        setTracking(false);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
    );

    (window as Window & { __watchId?: number }).__watchId = watchId;
  };

  const stopTracking = () => {
    const watchId = (window as Window & { __watchId?: number }).__watchId;
    if (watchId !== undefined) {
      navigator.geolocation.clearWatch(watchId);
    }
    setTracking(false);
  };

  const fetchOrders = async () => {
    const res = await fetch("/api/agent/orders");
    if (res.ok) {
      const data: AgentOrder[] = await res.json();
      return data;
    }
    return null;
  };

  useEffect(() => {
    fetchOrders()
      .then((data) => {
        if (data) setOrders(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (orderId: string, status: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await fetchOrders();
      if (data) setOrders(data);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-700">Loading jobs...</div>;

  return (
    <>
          <div className="mb-6">
        {!tracking ? (
          <button onClick={startTracking} className="bg-green-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-green-700">
            📍 Start Live Location Tracking
          </button>
        ) : (
          <button onClick={stopTracking} className="bg-red-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-red-700">
            🛑 Stop Tracking
          </button>
        )}
        {tracking && <p className="text-sm text-green-600 mt-2">Your location is being sent to Admin...</p>}
      </div>
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Delivery Agent Hub</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={tracking ? stopTracking : startTracking}
            className="text-sm font-medium text-purple-700 hover:underline"
          >
            {tracking ? "Stop location tracking" : "Start location tracking"}
          </button>
          <Link href="/dashboard" className="text-green-700 font-medium hover:underline">
            ← Back to Main Dashboard
          </Link>
        </div>
      </div>
      
      {orders.length === 0 ? (
        <div className="bg-white p-8 text-center rounded-lg shadow border border-gray-100 text-gray-500">
          You have no assigned delivery jobs right now.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 border-l-4 border-l-purple-500">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Order {order.orderNumber}</h2>
                  <p className="text-sm text-gray-500">Customer: {order.customer.name}</p>
                  <p className="text-sm font-medium text-gray-800 mt-1 bg-gray-50 p-2 rounded">
                    📍 {order.deliveryAddress}, {order.deliveryZone}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">Phone: {order.customer.phone}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                    order.status === 'ASSIGNED' ? 'bg-blue-100 text-blue-800' :
                    order.status === 'PICKED_UP' ? 'bg-orange-100 text-orange-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {order.status}
                  </span>
                  <p className="text-lg font-bold text-gray-900 mt-2">{formatUGX(Number(order.total))}</p>
                  <p className="text-xs text-gray-500">Collect on delivery</p>
                </div>
              </div>

              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Items to Pick Up:</h3>
                <ul className="text-sm text-gray-600 space-y-1 list-disc pl-5">
                  {order.items.map((item) => (
                    <li key={item.id}>{item.quantity}x {item.listingName}</li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end space-x-3 mt-4 pt-4 border-t">
                {order.status === "ASSIGNED" && (
                  <button onClick={() => updateStatus(order.id, "PICKED_UP")} className="bg-orange-600 text-white px-6 py-2 rounded hover:bg-orange-700 font-bold">
                    Confirm Pickup
                  </button>
                )}
                {order.status === "PICKED_UP" && (
                  <button onClick={() => updateStatus(order.id, "DELIVERED")} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 font-bold">
                    Confirm Delivery
                  </button>
                )}
                {order.status === "DELIVERED" && (
                  <p className="text-green-700 font-bold">✓ Delivery Completed</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
    </>
  );
}