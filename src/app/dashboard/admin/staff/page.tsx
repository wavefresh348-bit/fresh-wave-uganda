"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

type Staff = {
  id: string | number;
  photoUrl?: string | null;
  name: string;
  staffId: string;
  role: string;
  location: string;
  email: string;
  phone: string;
};

export default function AdminStaff() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", location: "", role: "AGENT", photoUrl: ""
  });

   const fetchStaff = async () => {
    try {
      const res = await fetch("/api/admin/staff");
      console.log("Staff API Status:", res.status);
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error("Staff API Error Response:", errorText);
        alert(`Error ${res.status}: ${errorText}`);
        setLoading(false);
        return;
      }

      const data = await res.json();
      console.log("Staff Data:", data);
      setStaff(data);
    } catch (err) {
      console.error("Network Error:", err);
      alert("Network error occurred");
    }
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/staff")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load staff");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setStaff(data);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!e.target.files || e.target.files.length === 0) return;

      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `staff-${Math.random()}.${fileExt}`;

      const { error } = await supabase.storage.from('products').upload(fileName, file);
      if (error) throw error;

      const { data } = supabase.storage.from('products').getPublicUrl(fileName);
      setFormData({ ...formData, photoUrl: data.publicUrl });
    } catch (error) {
      alert("Photo upload failed");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      alert("Worker added successfully! Email has been sent.");
      setIsModalOpen(false);
      setFormData({ name: "", email: "", phone: "", location: "", role: "AGENT", photoUrl: "" });
      fetchStaff();
    } else {
      const err = await res.json();
      alert(err.message || "Failed to add worker");
    }
    setUploading(false);
  };

  if (loading) return <div className="p-8 text-center text-gray-600">Loading staff...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Workers</h1>
          <p className="text-gray-500">Hire Riders and Market Supervisors across Kampala.</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={() => setIsModalOpen(true)} className="bg-purple-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-purple-700 shadow-sm">
            + Add New Worker
          </button>
          <Link href="/dashboard/admin" className="bg-gray-200 text-gray-800 px-5 py-2.5 rounded-lg font-medium">Back</Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-sm text-gray-600 border-b">
            <tr>
              <th className="p-4">Photo</th>
              <th className="p-4">Name & ID</th>
              <th className="p-4">Role</th>
              <th className="p-4">Location</th>
              <th className="p-4">Contact</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {staff.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="p-4">
                  <Image src={s.photoUrl || "https://via.placeholder.com/50"} alt={`Photo of ${s.name}`} width={48} height={48} unoptimized className="w-12 h-12 rounded-full object-cover border" />
                </td>
                <td className="p-4">
                  <span className="font-bold block">{s.name}</span>
                  <span className="text-xs text-gray-500">{s.staffId}</span>
                </td>
                <td className="p-4">
                  <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs font-bold">{s.role}</span>
                </td>
                <td className="p-4 text-gray-700">{s.location}</td>
                <td className="p-4 text-sm text-gray-600">{s.email}<br/>{s.phone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">Hire New Worker</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                <input required type="text" className="w-full border p-3 rounded-lg text-gray-900" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                  <input required type="email" className="w-full border p-3 rounded-lg text-gray-900" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
                  <input required type="tel" className="w-full border p-3 rounded-lg text-gray-900" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Role</label>
                  <select className="w-full border p-3 rounded-lg bg-white text-gray-900" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                    <option value="AGENT">Delivery Rider</option>
                    <option value="SUPERVISOR">Market Supervisor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Location / Market</label>
                  <input required type="text" placeholder="e.g. Nakasero Market" className="w-full border p-3 rounded-lg text-gray-900" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Worker Photo</label>
                <div className="flex items-center space-x-4">
                  {formData.photoUrl && <Image src={formData.photoUrl} alt={`Photo of ${formData.name || "new worker"}`} width={64} height={64} unoptimized className="w-16 h-16 rounded-full object-cover border" />}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-bold file:bg-purple-50 file:text-purple-700" />
                </div>
                {uploading && <p className="text-xs text-purple-600">Uploading...</p>}
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-lg bg-gray-100 text-gray-700">Cancel</button>
                <button type="submit" disabled={uploading} className="bg-purple-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-purple-700">
                  {uploading ? "Saving..." : "Hire & Send Email"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}