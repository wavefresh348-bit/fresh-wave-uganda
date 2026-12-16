"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

// Dynamically import Leaflet map to avoid SSR issues
const MapContainer = dynamic(() => import("react-leaflet").then((m) => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then((m) => m.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), { ssr: false });

interface WorkerLocation {
  id: string;
  name: string;
  role: string;
  phone: string;
  location: string | null;
  latitude: number;
  longitude: number;
  lastLocationAt: string | null;
}

export default function AdminMap() {
  const [workers, setWorkers] = useState<WorkerLocation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLocations = async () => {
    const res = await fetch("/api/admin/locations");
    if (res.ok) {
      setWorkers(await res.json());
    }
    setLoading(false);
  };

  useEffect(() => {
    const initialFetch = setTimeout(() => void fetchLocations(), 0);
    // Refresh every 10 seconds
    const interval = setInterval(fetchLocations, 10000);
    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-600">Loading map...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Live Worker Map</h1>
          <p className="text-gray-500">Track your riders and market supervisors in real time.</p>
        </div>
        <Link href="/dashboard/admin" className="text-green-700 font-medium hover:underline">← Back to Admin</Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden" style={{ height: "600px" }}>
        <MapContainer center={[0.3476, 32.5825]} zoom={12} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          {workers.map((worker) => (
            <Marker key={worker.id} position={[worker.latitude, worker.longitude]}>
              <Popup>
                <strong>{worker.name}</strong><br />
                Role: {worker.role}<br />
                Phone: {worker.phone}<br />
                Area: {worker.location || "N/A"}<br />
                Last seen: {worker.lastLocationAt ? new Date(worker.lastLocationAt).toLocaleString() : "Unknown"}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {workers.length === 0 && (
        <p className="text-center text-gray-500 mt-4">No workers have shared their location yet.</p>
      )}
    </div>
  );
}