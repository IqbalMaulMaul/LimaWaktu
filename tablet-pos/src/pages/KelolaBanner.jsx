import React, { useState, useEffect } from "react";

const API_URL = "http://localhost:8000/api";

export default function KelolaBanner() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState({ title: "", image: "" });
  const [preview, setPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const token = localStorage.getItem("token");
      // Fetch all banners (termasuk yang tidak aktif jika ada fitur toggle nanti)
      const res = await fetch(`${API_URL}/banners?all=true`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBanners(data);
      }
    } catch (error) {
      console.error("Gagal load banner", error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Ukuran file maksimal 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setForm({ ...form, image: reader.result });
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.image) return alert("Pilih gambar banner!");
    
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/banners`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      
      if (res.ok) {
        setForm({ title: "", image: "" });
        setPreview(null);
        fetchBanners();
        alert("Banner berhasil ditambahkan!");
      } else {
        const err = await res.json().catch(() => ({}));
        console.error("Error upload:", err);
        alert(`Gagal upload banner: ${err.message || res.statusText}`);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus banner ini?")) return;
    try {
      const token = localStorage.getItem("token");
      await fetch(`${API_URL}/banners/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      setBanners(prev => prev.filter(b => b.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Kelola Banner Promo</h2>

      {/* Form Upload */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="font-bold mb-4">Tambah Banner Baru</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Judul Promo (Opsional)</label>
              <input 
                type="text" 
                value={form.title}
                onChange={e => setForm({...form, title: e.target.value})}
                placeholder="Contoh: Diskon 20% Hari Ini!"
                className="w-full p-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gambar Banner (Landscape)</label>
              <input 
                type="file" 
                accept="image/*"
                onChange={handleFileChange}
                className="w-full p-2 border rounded-lg text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">Disarankan ukuran 1200x400 px. Max 2MB.</p>
            </div>
            <button 
              type="submit" 
              disabled={isLoading}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isLoading ? "Mengupload..." : "Upload Banner"}
            </button>
          </div>

          {/* Preview */}
          <div className="bg-gray-50 border-2 border-dashed rounded-xl flex items-center justify-center h-48 overflow-hidden relative">
            {preview ? (
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <span className="text-gray-400">Preview Gambar</span>
            )}
          </div>
        </form>
      </div>

      {/* List Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map(banner => (
          <div key={banner.id} className="bg-white rounded-xl shadow-sm border overflow-hidden group relative">
            <div className="h-40 bg-gray-100">
              <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-3 flex justify-between items-center">
              <span className="font-medium text-gray-800 truncate">{banner.title || "Tanpa Judul"}</span>
              <button 
                onClick={() => handleDelete(banner.id)}
                className="text-red-500 hover:bg-red-50 p-2 rounded-lg text-sm font-bold"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
