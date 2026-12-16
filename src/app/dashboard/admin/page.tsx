"use client";
import { useState, useEffect } from "react";
import { formatUGX } from "@/lib/utils";
import Link from "next/link";

interface Agent {
  id: string;
  name: string;
  phone: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  commission?: number | string;
  deliveryFee: number | string;
  customer: {
    name: string;
    phone: string;
  };
  deliveryAddress: string;
  agent?: Agent;
  total: number | string;
  paymentMethod: string;
  items: Array<{
    id: string;
    quantity: number;
    listingName: string;
    lineTotal: number | string;
  }>;
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const [ordersRes, agentsRes] = await Promise.all([
      fetch("/api/orders"),
      fetch("/api/users/agents")
    ]);

    if (ordersRes.ok && agentsRes.ok) {
      setOrders(await ordersRes.json());
      setAgents(await agentsRes.json());
    }
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const [ordersRes, agentsRes] = await Promise.all([
          fetch("/api/orders"),
          fetch("/api/users/agents"),
        ]);

        if (ordersRes.ok && agentsRes.ok) {
          const [nextOrders, nextAgents] = await Promise.all([
            ordersRes.json(),
            agentsRes.json(),
          ]);

          if (!cancelled) {
            setOrders(nextOrders);
            setAgents(nextAgents);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateOrderStatus = async (orderId: string, newStatus: string, agentId?: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus, agentId }),
    });

    if (res.ok) {
      fetchData();
    } else {
      alert("Failed to update order status");
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-700">Loading dispatch center...</div>;

  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.commission || 0), 0);
  const totalDeliveryFees = orders.reduce((sum, order) => sum + Number(order.deliveryFee || 0), 0);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dispatch Center</h1>
          <p className="text-gray-500">Manage all customer orders and assign riders.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/admin/inventory" className="bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700 transition">
            Manage Inventory
          </Link>
          <Link href="/dashboard/admin/users" className="bg-gray-800 text-white px-4 py-2 rounded font-medium hover:bg-gray-900 transition">
            Manage Users
          </Link>
          <Link href="/dashboard/admin/staff" className="bg-purple-600 text-white px-4 py-2 rounded font-medium hover:bg-purple-700 transition">
            Manage Staff
          </Link>
          <Link href="/dashboard/admin/map" className="bg-indigo-600 text-white px-4 py-2 rounded font-medium hover:bg-indigo-700 transition">
  Live Map
</Link>
        </div>
      </div>
      
      {/* Revenue Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-green-50 p-6 rounded-xl border border-green-200">
          <h3 className="text-green-800 font-semibold mb-1">Fresh Wave Revenue</h3>
          <p className="text-3xl font-bold text-green-900">{formatUGX(totalRevenue)}</p>
          <p className="text-xs text-green-600 mt-2">10% commission from sales</p>
        </div>
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
          <h3 className="text-blue-800 font-semibold mb-1">Total Orders</h3>
          <p className="text-3xl font-bold text-blue-900">{orders.length}</p>
        </div>
        <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200">
          <h3 className="text-yellow-800 font-semibold mb-1">Delivery Fees Collected</h3>
          <p className="text-3xl font-bold text-yellow-900">{formatUGX(totalDeliveryFees)}</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl shadow-sm border border-gray-100 text-gray-500">
          No orders yet. When customers checkout, they will appear here for dispatch.
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex flex-col md:flex-row justify-between items-start mb-4 border-b pb-4 gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    Order {order.orderNumber}
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                      order.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' :
                      order.status === 'ASSIGNED' ? 'bg-purple-100 text-purple-800' :
                      order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                      'bg-gray-200 text-gray-800'
                    }`}>
                      {order.status}
                    </span>
                  </h2>
                  <p className="text-sm text-gray-600 mt-2">
                    <span className="font-semibold">Customer:</span> {order.customer.name} ({order.customer.phone})
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-semibold">Address:</span> {order.deliveryAddress}
                  </p>
                  {order.agent && (
                    <p className="text-sm font-semibold text-purple-700 mt-2 bg-purple-50 p-2 rounded inline-block">
                      🏍️ Assigned Rider: {order.agent.name} ({order.agent.phone})
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">{formatUGX(Number(order.total))}</p>
                  <p className="text-xs text-gray-500">Delivery Fee: {formatUGX(Number(order.deliveryFee))}</p>
                  <p className="text-xs text-gray-500">Payment: {order.paymentMethod}</p>
                </div>
              </div>

              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Items to Pick & Pack:</h3>
                <ul className="text-sm text-gray-600 space-y-1 bg-gray-50 p-4 rounded-lg">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>{item.quantity}x {item.listingName}</span>
                      <span className="font-medium">{formatUGX(Number(item.lineTotal))}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap justify-end gap-3 mt-4 pt-4 border-t">
                {order.status === "PENDING" && (
                  <button onClick={() => updateOrderStatus(order.id, "CONFIRMED")} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium transition">
                    Confirm Order
                  </button>
                )}
                
                {order.status === "CONFIRMED" && (
                  <div className="flex items-center space-x-2 w-full md:w-auto">
                    <select 
                      id={`agent-select-${order.id}`}
                      className="border text-gray-900 p-2 rounded-lg text-sm bg-white grow"
                      defaultValue=""
                    >
                      <option value="" disabled>Select a Rider...</option>
                      {agents.map(agent => (
                        <option key={agent.id} value={agent.id}>{agent.name} ({agent.phone})</option>
                      ))}
                    </select>
                    <button 
                      onClick={() => {
                        const select = document.getElementById(`agent-select-${order.id}`) as HTMLSelectElement;
                        if (select.value) {
                          updateOrderStatus(order.id, "ASSIGNED", select.value);
                        } else {
                          alert("Please select a rider first");
                        }
                      }} 
                      className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 font-medium transition whitespace-nowrap"
                    >
                      Assign Rider
                    </button>
                  </div>
                )}

                {order.status === "ASSIGNED" && (
                   <button onClick={() => updateOrderStatus(order.id, "PICKED_UP")} className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 font-medium transition">
                    Mark as Picked Up
                  </button>
                )}
                {order.status === "PICKED_UP" && (
                   <button onClick={() => updateOrderStatus(order.id, "DELIVERED")} className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium transition">
                    Mark as Delivered
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}