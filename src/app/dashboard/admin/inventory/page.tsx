"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatUGX } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  quantity: number;
  description?: string | null;
  imageUrl?: string | null;
  stockStatus: string;
};

export default function AdminInventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  // Modal State for Add/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: "", category: "Vegetables", price: "", unit: "kg", quantity: "100", description: "", imageUrl: ""
  });

  const fetchProducts = async () => {
    const res = await fetch("/api/admin/inventory");
    if (res.ok) {
      const data = await res.json();
      setProducts(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      const res = await fetch("/api/admin/inventory");
      if (res.ok) {
        const data = await res.json();
        if (!cancelled) setProducts(data);
      }
      if (!cancelled) setLoading(false);
    };

    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  // Open modal for adding
  const openAddModal = () => {
    setEditingId(null);
    setFormData({ name: "", category: "Vegetables", price: "", unit: "kg", quantity: "100", description: "", imageUrl: "" });
    setIsModalOpen(true);
  };

  // Open modal for editing
  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      unit: product.unit,
      quantity: product.quantity.toString(),
      description: product.description || "",
      imageUrl: product.imageUrl || "",
    });
    setIsModalOpen(true);
  };

  // Upload image to Supabase
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!e.target.files || e.target.files.length === 0) return;

      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;

      const { error } = await supabase.storage.from('products').upload(fileName, file);
      if (error) throw error;

      const { data } = supabase.storage.from('products').getPublicUrl(fileName);
      setFormData({ ...formData, imageUrl: data.publicUrl });
    } catch (error) {
      alert("Image upload failed. Please check your connection and try again.");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  // Save product (Add or Edit)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    
    const url = "/api/admin/inventory";
    const method = editingId ? "PATCH" : "POST";
    
    const body = editingId 
      ? { id: editingId, ...formData, price: parseFloat(formData.price), quantity: parseInt(formData.quantity, 10) } 
      : { ...formData, price: parseFloat(formData.price), quantity: parseInt(formData.quantity, 10) };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      setIsModalOpen(false);
      fetchProducts();
    } else {
      const err = await res.json();
      alert(err.details || "Failed to save product");
    }
    setUploading(false);
  };

  // Delete product
  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${name}" from the website?`)) return;

    const res = await fetch(`/api/admin/inventory?id=${id}`, { method: "DELETE" });
    if (res.ok) fetchProducts();
    else alert("Failed to delete");
  };

  // Toggle Stock
  const toggleStock = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "IN_STOCK" ? "OUT_OF_STOCK" : "IN_STOCK";
    const res = await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stockStatus: newStatus }),
    });
    if (res.ok) fetchProducts();
  };

  if (loading) return <div className="p-8 text-center text-gray-600">Loading inventory...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Master Inventory</h1>
          <p className="text-gray-500">Add, edit, remove products, and control stock.</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={openAddModal} className="bg-green-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-green-700 transition shadow-sm">
            + Add New Item
          </button>
          <Link href="/dashboard/admin" className="bg-gray-200 text-gray-800 px-5 py-2.5 rounded-lg font-medium hover:bg-gray-300 transition">
            Back to Orders
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-sm border-b">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="p-4 flex items-center space-x-3">
                  <Image src={product.imageUrl || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500"} alt={product.name} width={48} height={48} unoptimized className="w-12 h-12 rounded-lg object-cover border" />
                  <div>
                    <span className="font-bold text-gray-900 block">{product.name}</span>
                    <span className="text-xs text-gray-500">{product.quantity} {product.unit} available</span>
                  </div>
                </td>
                <td className="p-4 text-gray-600">{product.category}</td>
                <td className="p-4 font-bold text-gray-900">{formatUGX(Number(product.price))}</td>
                <td className="p-4">
                  {product.stockStatus === "IN_STOCK" ? (
                    <span className="bg-green-100 text-green-800 px-2.5 py-1 rounded-full text-xs font-bold">In Stock</span>
                  ) : (
                    <span className="bg-red-100 text-red-800 px-2.5 py-1 rounded-full text-xs font-bold">Out of Stock</span>
                  )}
                </td>
                <td className="p-4 text-right space-x-2 whitespace-nowrap">
                  <button onClick={() => toggleStock(product.id, product.stockStatus)} className="text-blue-600 hover:underline text-sm font-medium">
                    {product.stockStatus === "IN_STOCK" ? "Set Out of Stock" : "Set In Stock"}
                  </button>
                  <button onClick={() => openEditModal(product)} className="text-gray-700 hover:underline text-sm font-medium">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(product.id, product.name)} className="text-red-600 hover:underline text-sm font-medium">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>
            
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Product Name</label>
                <input required type="text" className="w-full border text-gray-900 p-3 rounded-lg" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                  <select className="w-full border text-gray-900 p-3 rounded-lg bg-white" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                    <option>Vegetables</option>
                    <option>Fruits</option>
                    <option>Foodstuff</option>
                    <option>Grains</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Unit</label>
                  <select className="w-full border text-gray-900 p-3 rounded-lg bg-white" value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})}>
                    <option value="kg">kg</option>
                    <option value="bunch">bunch</option>
                    <option value="sack">sack</option>
                    <option value="piece">piece</option>
                    <option value="basket">basket</option>
                    <option value="head">head</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Price (UGX)</label>
                  <input required type="number" className="w-full border text-gray-900 p-3 rounded-lg" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Quantity</label>
                  <input required type="number" className="w-full border text-gray-900 p-3 rounded-lg" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} />
                </div>
              </div>

              {/* IMAGE OPTIONS SECTION */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Product Image</label>
                
                {/* Option 1: Upload from Device */}
                <div className="mb-3">
                  <label className="block text-xs text-gray-500 mb-1">Option 1: Upload from your phone or laptop</label>
                  <div className="flex items-center space-x-4">
                    {formData.imageUrl && (
                      <Image src={formData.imageUrl} alt="Preview" width={64} height={64} unoptimized className="w-16 h-16 rounded-lg object-cover border" />
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                      className="text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-bold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" 
                    />
                  </div>
                  {uploading && <p className="text-xs text-green-600 mt-1">Uploading image...</p>}
                </div>

                {/* Option 2: Paste a URL */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Option 2: Or paste an image URL</label>
                  <input 
                    type="text" 
                    className="w-full border text-gray-900 p-3 rounded-lg" 
                    placeholder="https://example.com/image.jpg"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <textarea required className="w-full border text-gray-900 p-3 rounded-lg" rows={3} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-lg font-medium text-gray-600 bg-gray-100 hover:bg-gray-200">
                  Cancel
                </button>
                <button type="submit" disabled={uploading} className="bg-green-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-green-700">
                  {uploading ? "Uploading..." : editingId ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}