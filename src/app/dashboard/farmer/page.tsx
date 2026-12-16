"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function FarmerDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: "", category: "Vegetables", price: "", unit: "kg", quantity: "", description: "", imageUrl: ""
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!e.target.files || e.target.files.length === 0) return;

      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get the public URL
      const { data } = supabase.storage.from('products').getPublicUrl(filePath);
      
      setFormData({ ...formData, imageUrl: data.publicUrl });
      alert("Image uploaded successfully!");
    } catch (error) {
      alert("Error uploading image!");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      alert("Produce added successfully!");
      router.push("/"); 
    } else {
      alert("Failed to add produce.");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 mt-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Farmer Dashboard</h1>
        <p className="text-gray-600 mt-2">Add your fresh produce to the Fresh Wave marketplace.</p>
      </div>
      
      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Produce Name</label>
              <input required type="text" className="w-full border border-gray-300 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition" placeholder="e.g. Fresh Tomatoes"
                onChange={(e) => setFormData({...formData, name: e.target.value})} />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
              <select className="w-full border border-gray-300 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white transition" onChange={(e) => setFormData({...formData, category: e.target.value})}>
                <option>Vegetables</option>
                <option>Fruits</option>
                <option>Foodstuff</option>
                <option>Grains</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Price (UGX)</label>
              <input required type="number" className="w-full border border-gray-300 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition" placeholder="5000"
                onChange={(e) => setFormData({...formData, price: e.target.value})} />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Unit of Measure</label>
              <select className="w-full border border-gray-300 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white transition" onChange={(e) => setFormData({...formData, unit: e.target.value})}>
                <option value="kg">Kilograms (kg)</option>
                <option value="bunch">Bunch</option>
                <option value="sack">Sack</option>
                <option value="crate">Crate</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity Available</label>
              <input required type="number" className="w-full border border-gray-300 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition" placeholder="100"
                onChange={(e) => setFormData({...formData, quantity: e.target.value})} />
            </div>

            {/* NEW IMAGE UPLOAD SECTION */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Produce Photo</label>
              <input 
                type="file" 
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="w-full border border-gray-300 text-gray-900 p-2 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" 
              />
              {uploading && <p className="text-sm text-green-600 mt-1">Uploading image...</p>}
              {formData.imageUrl && <p className="text-sm text-green-600 mt-1">✓ Image attached</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
            <textarea required className="w-full border border-gray-300 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition" rows={4} placeholder="Describe your produce (quality, harvest date, etc.)..."
              onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
          </div>

          <button type="submit" disabled={loading || uploading} className="w-full bg-green-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-green-700 transition shadow-md disabled:bg-green-400">
            {loading ? "Publishing to Marketplace..." : "List Produce on Marketplace"}
          </button>
        </form>
      </div>
    </div>
  );
}