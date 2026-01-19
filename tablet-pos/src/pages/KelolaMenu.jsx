import React, { useState, useRef } from "react";

const API_URL = "http://localhost:8000/api";

export default function KelolaMenu({ menus, setMenus }) {
  const [form, setForm] = useState({ id: null, name: "", price: "", image: "", category: "Makanan" });
  const [previewImage, setPreviewImage] = useState(null);
  const fileRef = useRef(null);

  const categories = ["Makanan", "Minuman", "Snack"];

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validasi ukuran file (Maksimal 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran gambar terlalu besar! Harap gunakan gambar di bawah 2MB.");
      e.target.value = ""; // Reset input file
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((p) => ({ ...p, image: reader.result }));
      setPreviewImage(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const price = parseFloat(form.price) || 0;
    const payload = { ...form, price };
    const token = localStorage.getItem("token");
    
    try {
      if (form.id == null) {
        // CREATE (POST)
        const res = await fetch(`${API_URL}/menus`, {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const newMenu = await res.json();
          setMenus((prev) => [...prev, newMenu]); // Update UI
          clearForm();
        } else {
          try {
            const err = await res.json();
            alert("Gagal menambah menu: " + (err.message || res.statusText));
          } catch (e) {
            const text = await res.text();
            console.error("Server Error Raw:", text);
            alert("Gagal menambah menu: " + res.statusText + ". Cek Console (F12) untuk detail.");
          }
        }
      } else {
        // UPDATE (PUT)
        const res = await fetch(`${API_URL}/menus/${form.id}`, {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          setMenus((prev) => prev.map((m) => (m.id === form.id ? { ...form, price } : m)));
          clearForm();
        } else {
          try {
            const err = await res.json();
            alert("Gagal mengupdate menu: " + (err.message || res.statusText));
          } catch (e) {
            const text = await res.text();
            console.error("Server Error Raw:", text);
            alert("Gagal mengupdate menu: " + res.statusText + ". Cek Console (F12) untuk detail.");
          }
        }
      }
    } catch (error) {
      alert("Gagal menghubungi server. Pastikan server berjalan dan ukuran gambar tidak terlalu besar.");
      console.error(error);
    }
  }

  function clearForm() {
    setForm({ id: null, name: "", price: "", image: "", category: "Makanan" });
    setPreviewImage(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function editItem(item) {
    setForm({ ...item, price: String(item.price) });
    setPreviewImage(item.image);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteItem(id) {
    if (window.confirm("Hapus menu ini?")) {
      try {
        const token = localStorage.getItem("token");
        await fetch(`${API_URL}/menus/${id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${token}` }
        });
        setMenus((prev) => prev.filter((m) => m.id !== id));
      } catch (error) {
        console.error("Gagal menghapus menu:", error);
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Form Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold mb-4">Tambah Menu</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-4">
            <input name="name" value={form.name} onChange={handleChange} placeholder="Nama Menu" className="w-full p-2 border rounded" required />
            <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="Harga" className="w-full p-2 border rounded" required />
            <select name="category" value={form.category} onChange={handleChange} className="w-full p-2 border rounded">
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="file" ref={fileRef} onChange={handleFileChange} className="w-full p-2 border rounded text-sm" />
          </div>
          
          <div className="flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-4 bg-gray-50">
            {previewImage ? (
              <img src={previewImage} className="max-h-32 rounded shadow-sm" alt="preview" />
            ) : (
              <span className="text-gray-400 text-sm">Preview Gambar</span>
            )}
          </div>

          <div className="md:col-span-2 flex gap-2">
            <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition">
              {form.id ? "Simpan Perubahan" : "Tambah Menu"}
            </button>
            {form.id && <button type="button" onClick={clearForm} className="bg-gray-200 px-6 py-2 rounded-lg">Batal</button>}
          </div>
        </form>
      </div>

      {/* List Section */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Daftar Menu</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400 bg-white px-3 py-1 rounded-full border">{menus.length} item</span>
          </div>
        </div>

        {categories.map((cat) => {
          const catMenus = menus.filter((m) => m.category === cat);
          if (catMenus.length === 0) return null;

          return (
            <div key={cat} className="space-y-4">
              <div className="flex items-center gap-3 border-b pb-2">
                <h3 className="font-bold text-gray-800">{cat}</h3>
                <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full uppercase tracking-wider">{catMenus.length} Item</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {catMenus.map((item) => (
                  <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
                    <div className="h-32 bg-gray-50">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs italic">No Image</div>
                      )}
                    </div>
                    <div className="p-4">
                      <h4 className="font-bold text-gray-800 truncate text-sm">{item.name}</h4>
                      <p className="text-blue-600 font-bold text-sm">Rp {item.price.toLocaleString()}</p>
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => editItem(item)} className="flex-1 py-1.5 bg-blue-50 text-blue-600 rounded-md text-[11px] font-bold">Edit</button>
                        <button onClick={() => deleteItem(item.id)} className="flex-1 py-1.5 bg-red-50 text-red-600 rounded-md text-[11px] font-bold">Hapus</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}   