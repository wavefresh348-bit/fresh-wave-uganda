"use client";
import { useEffect, useState, use } from "react";
import { formatUGX } from "@/lib/utils";
import Link from "next/link";

interface Order {
  orderNumber: string;
  status: string;
  deliveryAddress: string;
  deliveryZone: string;
  total: string | number;
  paymentMethod: string;
}

export default function TrackOrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We fetch the orders and find this specific one (we will optimize this API later)
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => {
        const found = data.find((o: Order) => o.orderNumber === orderNumber);
        setOrder(found);
        setLoading(false);
      });
  }, [orderNumber]);

  if (loading) return <div className="p-8 text-center text-gray-600">Loading tracking info...</div>;
  if (!order) return <div className="p-8 text-center text-red-500">Order not found</div>;

  const steps = ["PENDING", "CONFIRMED", "ASSIGNED", "PICKED_UP", "DELIVERED"];
  const currentStepIndex = steps.indexOf(order.status);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard" className="text-green-700 hover:underline">← Back to Dashboard</Link>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Track Order</h1>
            <p className="text-gray-500 mt-2 font-mono text-lg">{order.orderNumber}</p>
          </div>

          {/* Visual Timeline */}
          <div className="relative mb-12">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2"></div>
            <div 
              className="absolute top-1/2 left-0 h-1 bg-green-500 -translate-y-1/2 transition-all duration-500" 
              style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
            ></div>
            
            <div className="relative flex justify-between">
              {steps.map((step, index) => (
                <div key={step} className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold z-10 transition-colors ${
                    index <= currentStepIndex ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
                  }`}>
                    {index + 1}
                  </div>
                  <span className="text-xs font-semibold text-gray-600 mt-2 uppercase tracking-wide">
                    {step.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Order Details */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="font-bold text-gray-800 mb-4">Delivery Details</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Delivery Address</p>
                <p className="font-medium text-gray-900">{order.deliveryAddress}, {order.deliveryZone}</p>
              </div>
              <div>
                <p className="text-gray-500">Total Amount</p>
                <p className="font-bold text-green-700">{formatUGX(Number(order.total))}</p>
              </div>
              <div>
                <p className="text-gray-500">Payment Method</p>
                <p className="font-medium text-gray-900">{order.paymentMethod.replace("_", " ")}</p>
              </div>
              <div>
                <p className="text-gray-500">Status</p>
                <p className="font-bold text-gray-900">{order.status}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}